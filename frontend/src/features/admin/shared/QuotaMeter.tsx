/** Jauge de consommation (messages WhatsApp, requêtes d'IA) : texte + barre, seuils 70 / 90 / 100 % (CDC §6.6). */
import { useI18n } from '../../../i18n/i18n';
import { formatPercent } from '../../../shared/format/locale-formatters';

const WARNING_PERCENT = 70;
const CRITICAL_PERCENT = 90;

export function QuotaMeter({ label, used, limit }: { label: string; used: number; limit: number }) {
  const { t } = useI18n();
  const percent = formatPercent(used, limit);
  const tone = percent >= CRITICAL_PERCENT ? ' progress__bar--critical' : percent >= WARNING_PERCENT ? ' progress__bar--warning' : '';
  return (
    <div className="stack" style={{ gap: 'var(--space-2)' }}>
      <div className="row row--between"><span>{label}</span><strong>{t('quota.used', { used, limit, percent })}</strong></div>
      <div className="progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
        <div className={`progress__bar${tone}`} style={{ inlineSize: `${percent}%` }} />
      </div>
    </div>
  );
}
