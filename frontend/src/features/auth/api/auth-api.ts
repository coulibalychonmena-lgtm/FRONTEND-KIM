/** Appels d'authentification. Le jeton reste en mémoire (auth-session.ts) ; le cookie de renouvellement est HttpOnly. */
import { apiClient, unwrap, unwrapEmpty } from '../../../shared/api/client';
import { endSession, startSession } from '../../../shared/api/auth-session';

type LoginOutcome = { kind: 'authenticated' } | { kind: 'two_factor_required'; challengeId: string };

export async function login(email: string, password: string): Promise<LoginOutcome> {
  const result = await unwrap(apiClient.POST('/auth/login', { body: { email, password } }));
  if (result.status === 'authenticated' && result.session) {
    startSession(result.session.access_token, result.session.user);
    return { kind: 'authenticated' };
  }
  return { kind: 'two_factor_required', challengeId: result.challenge_id ?? '' };
}

export async function verifyTwoFactor(challengeId: string, code: string): Promise<void> {
  const session = await unwrap(apiClient.POST('/auth/two-factor', { body: { challenge_id: challengeId, code } }));
  startSession(session.access_token, session.user);
}

/** Déconnexion : on vide aussi les caches hors connexion (guide §9). */
export async function logout(): Promise<void> {
  try {
    await unwrapEmpty(apiClient.POST('/auth/logout'));
  } finally {
    endSession();
    if ('caches' in window) await Promise.all((await caches.keys()).map((name) => caches.delete(name)));
  }
}
