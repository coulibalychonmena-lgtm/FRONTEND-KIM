/**
 * Indique qu'une requête tarde (serveur gratuit qui se réveille, réseau lent).
 *
 * À quoi je sers : afficher « Kim se charge… » au lieu d'un écran figé (CDC §8.3).
 * Qui m'appelle : client.ts (écrit), SlowConnectionBanner (lit).
 */
import { createStore } from '../hooks/create-store';

export const serverWakeStore = createStore<{ isWaiting: boolean }>({ isWaiting: false });
