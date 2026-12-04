/** Sélecteur de langue toujours visible (fr, en, ko). Les noms de langue restent dans leur propre langue. */
import { useI18n } from '../../i18n/i18n';
import { LANGUAGES, isLanguage } from '../../i18n/translate';

const LANGUAGE_NAMES = { fr: 'Français', en: 'English', ko: '한국어' } as const;

export function LanguageSwitcher() {
  const { language, setLanguage, t } = useI18n();
  return (
    <select className="input" style={{ inlineSize: 'auto' }} aria-label={t('language.label')} value={language} onChange={(event) => isLanguage(event.target.value) && setLanguage(event.target.value)}>
      {LANGUAGES.map((code) => (
        <option key={code} value={code} lang={code}>{LANGUAGE_NAMES[code]}</option>
      ))}
    </select>
  );
}
