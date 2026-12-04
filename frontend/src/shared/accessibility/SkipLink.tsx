/** Lien d'évitement : premier élément focalisable de chaque coque. */
import { useI18n } from '../../i18n/i18n';

export function SkipLink() {
  const { t } = useI18n();
  return <a className="skip-link" href="#main-content">{t('a11y.skip_to_content')}</a>;
}
