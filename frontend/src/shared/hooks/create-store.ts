/**
 * Petit magasin observable, lisible par React via useSyncExternalStore.
 *
 * À quoi je sers : partager un état hors du cache de requêtes (session en mémoire, toasts, réveil du serveur).
 * Qui m'appelle : auth-session.ts, server-wake-store.ts, undo-toast-store.ts.
 * Ce que je ne fais pas : stocker quoi que ce soit dans le navigateur (guide F-10) ; tout reste en mémoire.
 */
import { useSyncExternalStore } from 'react';

interface Store<State> {
  getState: () => State;
  setState: (updater: (previous: State) => State) => void;
  subscribe: (listener: () => void) => () => void;
}

export function createStore<State>(initialState: State): Store<State> {
  let state = initialState;
  const listeners = new Set<() => void>();
  return {
    getState: () => state,
    setState: (updater) => {
      state = updater(state);
      listeners.forEach((listener) => listener());
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

export function useStore<State>(store: Store<State>): State {
  return useSyncExternalStore(store.subscribe, store.getState, store.getState);
}
