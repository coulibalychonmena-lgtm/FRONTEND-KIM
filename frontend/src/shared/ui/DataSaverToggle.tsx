/** Réglage du mode économie de données : automatique, activé ou désactivé. */
import { useI18n } from '../../i18n/i18n';
import { useDataSaver, type DataSaverPreference } from '../hooks/useDataSaver';

const CHOICES: readonly DataSaverPreference[] = ['auto', 'on', 'off'];

export function DataSaverToggle() {
  const { t } = useI18n();
  const { preference, setPreference } = useDataSaver();
  return (
    <select className="input" style={{ inlineSize: 'auto' }} aria-label={t('data_saver.label')} value={preference} onChange={(event) => setPreference(event.target.value as DataSaverPreference)}>
      {CHOICES.map((choice) => (
        <option key={choice} value={choice}>{t(`data_saver.${choice}`)}</option>
      ))}
    </select>
  );
}
