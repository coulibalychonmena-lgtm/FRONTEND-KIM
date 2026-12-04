/** Coque du site vitrine : barre légère, langue, économie de données, pied de page légal. */
import { Link, Outlet } from 'react-router-dom';
import { useI18n } from '../i18n/i18n';
import { SkipLink } from '../shared/accessibility/SkipLink';
import { DataSaverToggle } from '../shared/ui/DataSaverToggle';
import { LanguageSwitcher } from '../shared/ui/LanguageSwitcher';
import { SlowConnectionBanner } from '../shared/ui/SlowConnectionBanner';
import { useRouteFocus } from './useRouteFocus';

export function PublicShell() {
  const { t } = useI18n();
  useRouteFocus();
  return (
    <div className="public">
      <SkipLink />
      <SlowConnectionBanner />
      <header className="public__bar">
        <Link to="/" className="admin__brand">Kim</Link>
        <div className="row"><DataSaverToggle /><LanguageSwitcher /></div>
      </header>
      <main id="main-content" tabIndex={-1} className="public__main"><Outlet /></main>
      <footer className="public__footer">
        <Link to="/confidentialite">{t('legal.privacy')}</Link>
        <Link to="/mentions-legales">{t('legal.notice')}</Link>
      </footer>
    </div>
  );
}
