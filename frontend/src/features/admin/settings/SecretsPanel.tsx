/** État des clés secrètes : jamais leur valeur (guide §9). Rotation = affaire de l'hébergement, pas de cet écran. */
import { useI18n } from '../../../i18n/i18n';
import { formatDate } from '../../../shared/format/locale-formatters';
import { DataState } from '../../../shared/ui/DataState';
import { StatusBadge } from '../../../shared/ui/StatusBadge';
import { useSecretsStatus } from './api/settings-api';

export function SecretsPanel() {
  const { t, language } = useI18n();
  const secrets = useSecretsStatus();
  return (
    <DataState query={secrets} isEmpty={(items) => items.length === 0} emptyTitle="state.empty">
      {(items) => (
        <ul className="stack" style={{ listStyle: 'none', padding: 0 }}>
          {items.map((secret) => (
            <li key={secret.name} className="card row row--between">
              <span><strong>{secret.label}</strong>{secret.last_rotated_at ? <><br /><span className="muted">{t('secrets.rotated', { date: formatDate(secret.last_rotated_at, language) })}</span></> : null}</span>
              <StatusBadge label={t(`secrets.state.${secret.state}`)} tone={secret.state === 'invalid' || secret.state === 'missing' ? 'danger' : 'success'} />
            </li>
          ))}
        </ul>
      )}
    </DataState>
  );
}
