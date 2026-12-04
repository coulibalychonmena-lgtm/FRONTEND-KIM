/** Au premier affichage de l'administration : tente de rouvrir la session grâce au cookie de renouvellement. */
import { useEffect } from 'react';
import { endSession, sessionStore } from '../../../shared/api/auth-session';
import { refreshSession } from '../../../shared/api/client';

export function useSessionBootstrap(): void {
  useEffect(() => {
    if (sessionStore.getState().status !== 'unknown') return;
    void refreshSession().then((isRestored) => {
      if (!isRestored) endSession();
    });
  }, []);
}
