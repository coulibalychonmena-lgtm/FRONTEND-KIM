import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { describe, expect, it, vi } from 'vitest';
import { translate } from '../../src/i18n/translate';
import { SensitiveActionDialog, isActionAcknowledged } from '../../src/shared/ui/SensitiveActionDialog';
import { DataState } from '../../src/shared/ui/DataState';
import { ApiError } from '../../src/shared/api/api-error';
import { describeApiError } from '../../src/shared/api/describe-api-error';
import { installFakeApi } from '../mocks/fake-api';
import { renderWithProviders } from '../mocks/render-with-providers';

const t = (key: Parameters<typeof translate>[1], params?: Parameters<typeof translate>[2]) => translate('fr', key, params);

describe('SensitiveActionDialog', () => {
  it('niveau 2 : le bouton reste inactif tant que le nom exact n’est pas saisi, puis rend le ticket', async () => {
    const { calls } = installFakeApi({ 'POST /admin/confirmations': () => ({ json: { ticket: 'ticket-1', expires_in_seconds: 60 } }) });
    const onConfirm = vi.fn(async () => undefined);
    const onClose = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<SensitiveActionDialog level={2} action="content_delete" objectId="abc" objectName="Salle A" consequence="content.delete_consequence" confirmLabel="content.delete_confirm" requiresTypedName onConfirm={onConfirm} onClose={onClose} />);

    const confirmButton = screen.getByRole('button', { name: t('content.delete_confirm') });
    expect(confirmButton).toBeDisabled();
    await user.type(screen.getByLabelText(t('dialog.type_name', { name: 'Salle A' })), 'Salle A');
    expect(confirmButton).toBeEnabled();
    await user.click(confirmButton);

    await waitFor(() => expect(onConfirm).toHaveBeenCalledWith('ticket-1'));
    expect(calls[0]?.body).toEqual({ action: 'content_delete', object_id: 'abc' });
    expect(onClose).toHaveBeenCalled();
  });

  it('niveau 3 : ré-authentifie avec le code avant de demander le ticket', async () => {
    const { calls } = installFakeApi({
      'POST /auth/reauthenticate': () => ({ status: 204 }),
      'POST /admin/confirmations': () => ({ json: { ticket: 'ticket-3', expires_in_seconds: 60 } }),
    });
    const onConfirm = vi.fn(async () => undefined);
    const user = userEvent.setup();
    renderWithProviders(<SensitiveActionDialog level={3} action="ai_model_change" objectId="m" objectName="les modèles" consequence="ai.consequence" confirmLabel="ai.confirm" requiresTypedName={false} onConfirm={onConfirm} onClose={() => undefined} />);

    await user.click(screen.getByRole('checkbox', { name: t('dialog.understand') }));
    const confirmButton = screen.getByRole('button', { name: t('ai.confirm') });
    expect(confirmButton).toBeDisabled();
    await user.type(screen.getByLabelText(t('dialog.code')), '123456');
    await user.click(confirmButton);

    await waitFor(() => expect(onConfirm).toHaveBeenCalledWith('ticket-3'));
    expect(calls.map((call) => call.url.pathname.replace('/api/v1', ''))).toEqual(['/auth/reauthenticate', '/admin/confirmations']);
    expect(calls[0]?.body).toEqual({ code: '123456' });
  });

  it('affiche l’erreur humaine et ne ferme pas la boîte si l’action échoue', async () => {
    installFakeApi({});
    const onClose = vi.fn();
    const user = userEvent.setup();
    renderWithProviders(<SensitiveActionDialog level={1} action={null} objectId="x" objectName="Fiche" consequence="content.hide_consequence" confirmLabel="content.hide_confirm" requiresTypedName={false} onConfirm={async () => { throw new ApiError({ status: 429, code: 'rate_limited', message: '' }); }} onClose={onClose} />);
    await user.click(screen.getByRole('button', { name: t('content.hide_confirm') }));
    expect(await screen.findByRole('alert')).toHaveTextContent(t('errors.rate_limited'));
    expect(onClose).not.toHaveBeenCalled();
  });

  it('Échap ferme la boîte, et elle est accessible', async () => {
    installFakeApi({});
    const onClose = vi.fn();
    const user = userEvent.setup();
    const { container } = renderWithProviders(<SensitiveActionDialog level={1} action={null} objectId="x" objectName="Fiche" consequence="content.hide_consequence" confirmLabel="content.hide_confirm" requiresTypedName={false} onConfirm={async () => undefined} onClose={onClose} />);
    expect(await axe(container)).toHaveNoViolations();
    await user.keyboard('{Escape}');
    expect(onClose).toHaveBeenCalled();
  });

  it('règle d’acquittement : niveau 1 libre, niveau 2 nom exact ou case cochée', () => {
    const base = { requiresTypedName: true, typedName: '', objectName: 'A', hasUnderstood: false } as const;
    expect(isActionAcknowledged({ ...base, level: 1 })).toBe(true);
    expect(isActionAcknowledged({ ...base, level: 2 })).toBe(false);
    expect(isActionAcknowledged({ ...base, level: 2, typedName: ' A ' })).toBe(true);
    expect(isActionAcknowledged({ ...base, level: 3, requiresTypedName: false, hasUnderstood: true })).toBe(true);
  });
});

describe('DataState', () => {
  const ready = { data: ['a'], isPending: false, error: null, refetch: vi.fn() };
  const render = (query: Parameters<typeof DataState<string[]>>[0]['query']) =>
    renderWithProviders(<DataState query={query} isEmpty={(items) => items.length === 0} emptyTitle="state.empty" emptyHint="requests.empty_hint">{(items) => <p>{items.join(',')}</p>}</DataState>);

  it('chargement : squelette annoncé', () => {
    render({ ...ready, data: undefined, isPending: true });
    expect(screen.getByRole('status')).toHaveTextContent(t('state.loading'));
  });

  it('vide : message d’aide', () => {
    render({ ...ready, data: [] });
    expect(screen.getByText(t('state.empty'))).toBeInTheDocument();
  });

  it('erreur : phrase humaine et bouton Réessayer', async () => {
    const refetch = vi.fn();
    render({ ...ready, data: undefined, error: new ApiError({ status: 0, code: 'network_error', message: '' }), refetch });
    expect(screen.getByRole('alert')).toHaveTextContent(t('errors.network'));
    await userEvent.setup().click(screen.getByRole('button', { name: t('state.retry') }));
    expect(refetch).toHaveBeenCalled();
  });

  it('succès : rend les données', () => {
    render(ready);
    expect(screen.getByText('a')).toBeInTheDocument();
  });
});

describe('describeApiError', () => {
  it('ne montre jamais un code technique', () => {
    expect(describeApiError(new Error('boom'), t)).toBe(t('errors.unknown'));
    expect(describeApiError(new ApiError({ status: 503, code: 'x', message: '' }), t)).toBe(t('errors.service_unavailable'));
    expect(describeApiError(new ApiError({ status: 422, code: 'validation', message: 'La capacité doit être positive.' }), t)).toBe('La capacité doit être positive.');
    expect(describeApiError(new ApiError({ status: 403, code: 'confirmation_ticket_expired', message: '' }), t)).toBe(t('errors.ticket_expired'));
  });
});
