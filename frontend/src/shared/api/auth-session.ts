/**
 * Session du personnel, gardée UNIQUEMENT en mémoire (guide F-10 : jamais localStorage).
 *
 * À quoi je sers : conserver le jeton d'accès court et l'identité de la personne connectée.
 * Qui m'appelle : client.ts (en-tête Authorization), les écrans d'administration (rôle).
 * Ce que je ne fais pas : appeler le serveur (le renouvellement est dans client.ts).
 */
import { createStore } from '../hooks/create-store';
import type { components } from './generated-api-types';

type StaffUser = components['schemas']['StaffUser'];
export type Role = components['schemas']['Role'];

interface SessionState {
  status: 'unknown' | 'authenticated' | 'anonymous';
  accessToken: string | null;
  user: StaffUser | null;
}

export const sessionStore = createStore<SessionState>({ status: 'unknown', accessToken: null, user: null });

export function startSession(accessToken: string, user: StaffUser): void {
  sessionStore.setState(() => ({ status: 'authenticated', accessToken, user }));
}

export function endSession(): void {
  sessionStore.setState(() => ({ status: 'anonymous', accessToken: null, user: null }));
}

export function getAccessToken(): string | null {
  return sessionStore.getState().accessToken;
}
