/**
 * Client HTTP unique de l'application (guide F-6, CDC §5.4).
 *
 * À quoi je sers : toutes les requêtes passent ici — types générés, jeton en mémoire, renouvellement automatique
 *   de session, reprises à délais croissants (lectures), annulation transmise par le cache de requêtes,
 *   langue demandée, signal « connexion lente ».
 * Qui m'appelle : tous les hooks `api/` des features.
 * Ce que je ne fais pas : décider d'une règle métier ni afficher un message (voir describe-api-error.ts).
 */
import createClient from 'openapi-fetch';
import { ApiError, buildApiError, buildNetworkError } from './api-error';
import { endSession, getAccessToken, sessionStore, startSession } from './auth-session';
import { serverWakeStore } from './server-wake-store';
import type { components, paths } from './generated-api-types';

/** Délais d'attente avant chaque reprise d'une lecture (ms) : 0,5 s, 1,5 s, 4 s. */
const RETRY_DELAYS_MS = [500, 1500, 4000];
/** Au-delà de ce délai sans réponse, on annonce « Kim se charge… » (serveur qui se réveille). */
const SLOW_REQUEST_THRESHOLD_MS = 4000;
const AUTH_PATH_PREFIX = '/auth/';
const RETRYABLE_STATUSES = [429, 503];

const baseUrl: string = import.meta.env.VITE_API_BASE_URL ?? '/api/v1';
let currentLanguage = 'fr';

export function setApiLanguage(language: string): void {
  currentLanguage = language;
}

function wait(durationMs: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, durationMs));
}

function retryDelayFor(response: Response | null, attemptIndex: number): number {
  const retryAfterSeconds = Number(response?.headers.get('Retry-After'));
  if (Number.isFinite(retryAfterSeconds) && retryAfterSeconds > 0) return Math.min(retryAfterSeconds * 1000, 10_000);
  return RETRY_DELAYS_MS[attemptIndex] ?? 4000;
}

let refreshInFlight: Promise<boolean> | null = null;

/** Renouvelle la session par le cookie HttpOnly ; un seul appel à la fois, partagé entre les requêtes. */
export function refreshSession(): Promise<boolean> {
  refreshInFlight ??= (async () => {
    try {
      const response = await fetch(`${baseUrl}/auth/refresh`, { method: 'POST', credentials: 'include' });
      if (!response.ok) return false;
      const session = (await response.json()) as components['schemas']['Session'];
      startSession(session.access_token, session.user);
      return true;
    } catch {
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();
  return refreshInFlight;
}

function prepare(request: Request): Request {
  const prepared = request.clone();
  prepared.headers.set('Accept-Language', currentLanguage);
  const token = getAccessToken();
  if (token) prepared.headers.set('Authorization', `Bearer ${token}`);
  return prepared;
}

async function sendWithRetries(request: Request): Promise<Response> {
  const canRetry = request.method === 'GET';
  for (let attemptIndex = 0; ; attemptIndex += 1) {
    const isLastAttempt = !canRetry || attemptIndex >= RETRY_DELAYS_MS.length;
    try {
      const response = await fetch(prepare(request), { credentials: 'include', signal: request.signal });
      if (isLastAttempt || !RETRYABLE_STATUSES.includes(response.status)) return response;
      await wait(retryDelayFor(response, attemptIndex));
    } catch (failure) {
      if (request.signal.aborted || isLastAttempt) throw failure;
      await wait(retryDelayFor(null, attemptIndex));
    }
  }
}

async function apiFetch(request: Request): Promise<Response> {
  const slowTimer = setTimeout(() => serverWakeStore.setState(() => ({ isWaiting: true })), SLOW_REQUEST_THRESHOLD_MS);
  try {
    let response = await sendWithRetries(request);
    const isAuthRoute = new URL(request.url, window.location.origin).pathname.includes(AUTH_PATH_PREFIX);
    if (response.status === 401 && !isAuthRoute && sessionStore.getState().status === 'authenticated') {
      if (await refreshSession()) response = await sendWithRetries(request);
      else endSession();
    }
    return response;
  } finally {
    clearTimeout(slowTimer);
    serverWakeStore.setState(() => ({ isWaiting: false }));
  }
}

export const apiClient = createClient<paths>({ baseUrl, fetch: apiFetch });

interface RawResult<Data> { data?: Data; error?: unknown; response: Response }

async function settle<Data>(pending: Promise<RawResult<Data>>): Promise<RawResult<Data>> {
  try {
    return await pending;
  } catch (failure) {
    if (failure instanceof DOMException && failure.name === 'AbortError') throw failure;
    throw buildNetworkError();
  }
}

/** Rend les données, ou lève une ApiError (code stable + message humain). */
export async function unwrap<Data>(pending: Promise<RawResult<Data>>): Promise<Data> {
  const result = await settle(pending);
  if (result.error !== undefined || !result.response.ok) throw buildApiError(result.response.status, result.error);
  return result.data as Data;
}

/** Pour les routes qui répondent 204 sans corps. */
export async function unwrapEmpty(pending: Promise<RawResult<unknown>>): Promise<void> {
  const result = await settle(pending);
  if (result.error !== undefined || !result.response.ok) throw buildApiError(result.response.status, result.error);
}

export { ApiError };
