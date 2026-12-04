/** Garde de route : affiche l'écran seulement si le rôle y a droit (confort ; le serveur reste l'autorité). */
import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { sessionStore } from '../../../shared/api/auth-session';
import { useStore } from '../../../shared/hooks/create-store';
import { canAccess, type AdminScreen } from '../permissions';

export function RequireScreen({ screen, children }: { screen: AdminScreen; children: ReactNode }) {
  const { user } = useStore(sessionStore);
  return canAccess(user?.role, screen) ? <>{children}</> : <Navigate to="/admin" replace />;
}
