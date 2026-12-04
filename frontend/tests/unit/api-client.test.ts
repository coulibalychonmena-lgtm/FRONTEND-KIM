import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../src/shared/api/api-error';
import { endSession, sessionStore, startSession } from '../../src/shared/api/auth-session';
import { apiClient, unwrap } from '../../src/shared/api/client';
import { installFakeApi } from '../mocks/fake-api';

const USER = { id: 'u1', email: 'a@b.ci', display_name: 'Awa', role: 'administrator' as const };

describe('client API', () => {
  it('reprend une lecture après un 503 puis réussit', async () => {
    vi.useFakeTimers();
    let attempts = 0;
    installFakeApi({ 'GET /health/': () => (++attempts < 2 ? { status: 503, json: { error: { code: 'down', message: '' } } } : { json: { status: 'ok' } }) });
    const pending = unwrap(apiClient.GET('/health/'));
    await vi.advanceTimersByTimeAsync(1000);
    await expect(pending).resolves.toEqual({ status: 'ok' });
    expect(attempts).toBe(2);
    vi.useRealTimers();
  });

  it('ne rejoue jamais une écriture (pas de doublon)', async () => {
    const { calls } = installFakeApi({ 'POST /auth/logout': () => ({ status: 503, json: { error: { code: 'down', message: 'x' } } }) });
    await expect(unwrap(apiClient.POST('/auth/logout'))).rejects.toBeInstanceOf(ApiError);
    expect(calls).toHaveLength(1);
  });

  it('renouvelle la session une seule fois sur 401 puis rejoue la requête avec le nouveau jeton', async () => {
    startSession('old-token', USER);
    let refreshCalls = 0;
    const { calls } = installFakeApi({
      'GET /admin/stats': (request) => (request.headers.get('Authorization') === 'Bearer new-token' ? { json: { ok: true } } : { status: 401, json: { error: { code: 'expired', message: '' } } }),
      'POST /auth/refresh': () => { refreshCalls += 1; return { json: { access_token: 'new-token', expires_in_seconds: 600, user: USER } }; },
    });
    const [first, second] = await Promise.all([apiClient.GET('/admin/stats'), apiClient.GET('/admin/stats')]);
    expect(first.response.status).toBe(200);
    expect(second.response.status).toBe(200);
    expect(refreshCalls).toBe(1);
    expect(sessionStore.getState().accessToken).toBe('new-token');
    expect(calls.some((call) => call.headers.get('Accept-Language') === 'fr')).toBe(true);
  });

  it('met fin à la session si le renouvellement échoue', async () => {
    startSession('old-token', USER);
    installFakeApi({ 'GET /admin/stats': () => ({ status: 401, json: { error: { code: 'expired', message: '' } } }), 'POST /auth/refresh': () => ({ status: 401, json: { error: { code: 'expired', message: '' } } }) });
    await apiClient.GET('/admin/stats');
    expect(sessionStore.getState().status).toBe('anonymous');
    endSession();
  });

  it('transforme une panne réseau en erreur « network_error »', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('offline'); }));
    await expect(unwrap(apiClient.POST('/auth/logout'))).rejects.toMatchObject({ code: 'network_error' });
  });

  it('range le message serveur et le champ fautif dans l’erreur', async () => {
    installFakeApi({ 'POST /auth/logout': () => ({ status: 422, json: { error: { code: 'validation', message: 'Capacité invalide.', details: { field: 'capacity' }, trace_id: 't1' } } }) });
    const failure = await unwrap(apiClient.POST('/auth/logout')).catch((error: unknown) => error);
    expect(failure).toMatchObject({ status: 422, code: 'validation', message: 'Capacité invalide.', traceId: 't1' });
    expect((failure as ApiError).fieldName).toBe('capacity');
  });
});
