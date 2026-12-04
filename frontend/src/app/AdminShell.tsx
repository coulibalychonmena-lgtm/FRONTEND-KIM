/**
 * Coque de l'administration : barre, menu filtré par rôle, zone des messages « Annuler ».
 * Qui m'appelle : routes.tsx. Ce que je ne fais pas : décider des droits (le serveur le fait).
 * Chargée à la demande : un visiteur public ne la télécharge jamais (guide F-9).
 */
import { useQueryClient } from '@tanstack/react-query';
import { NavLink, Navigate, Outlet } from 'react-router-dom';
import { useI18n } from '../i18n/i18n';
import { logout } from '../features/auth/api/auth-api';
import { ADMIN_NAV, canAccess } from '../features/auth/permissions';
import { useSessionBootstrap } from '../features/auth/hooks/useSessionBootstrap';
import { sessionStore } from '../shared/api/auth-session';
import { useStore } from '../shared/hooks/create-store';
import { SkipLink } from '../shared/accessibility/SkipLink';
import { Button } from '../shared/ui/Button';
import { DataSaverToggle } from '../shared/ui/DataSaverToggle';
import { LanguageSwitcher } from '../shared/ui/LanguageSwitcher';
import { SlowConnectionBanner } from '../shared/ui/SlowConnectionBanner';
import { Skeleton } from '../shared/ui/Skeleton';
import { UndoToastRegion } from '../shared/ui/UndoToastRegion';
import { useRouteFocus } from './useRouteFocus';

export function AdminShell() {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const session = useStore(sessionStore);
  useSessionBootstrap();
  useRouteFocus();

  if (session.status === 'unknown') return <div role="status" className="admin__main"><span className="visually-hidden">{t('state.loading')}</span><Skeleton /></div>;
  if (session.status === 'anonymous') return <Navigate to="/admin/connexion" replace />;

  const signOut = async () => {
    await logout();
    queryClient.clear();
  };
  const role = session.user?.role;

  return (
    <div className="admin">
      <SkipLink />
      <SlowConnectionBanner />
      <header className="admin__bar">
        <span className="admin__brand">Kim · {t('admin.title')}</span>
        <div className="row">
          <span className="muted">{session.user?.display_name}{role ? ` · ${t(`role.${role}`)}` : ''}</span>
          <DataSaverToggle />
          <LanguageSwitcher />
          <Button onClick={() => void signOut()}>{t('admin.sign_out')}</Button>
        </div>
      </header>
      <nav className="admin__nav" aria-label={t('admin.menu')}>
        {ADMIN_NAV.filter((item) => canAccess(role, item.screen)).map((item) => (
          <NavLink key={item.screen} to={item.path} end={item.path === '/admin'}>{t(item.label)}</NavLink>
        ))}
      </nav>
      <main id="main-content" tabIndex={-1} className="admin__main"><Outlet /></main>
      <UndoToastRegion />
    </div>
  );
}
