/** Consommation : jauges, coût estimé en FCFA et alertes de seuil. Les seuils eux-mêmes se règlent dans Réglages. */
import { useI18n } from '../../../i18n/i18n';
import { formatDateTime, formatFcfa } from '../../../shared/format/locale-formatters';
import { DataState } from '../../../shared/ui/DataState';
import { PageHeader } from '../../../shared/ui/PageHeader';
import { StatusBadge } from '../../../shared/ui/StatusBadge';
import { QuotaMeter } from '../shared/QuotaMeter';
import { useUsage } from './api/usage-api';

export function UsagePage() {
  const { t, language } = useI18n();
  const usage = useUsage(undefined);
  return (
    <>
      <PageHeader title={t('usage.title')} />
      <DataState query={usage} emptyTitle="state.empty">
        {(data) => (
          <div className="stack">
            <section className="card stack">
              <h2>{data.month}</h2>
              <QuotaMeter label={t('usage.whatsapp')} used={data.whatsapp_messages.used} limit={data.whatsapp_messages.limit} />
              <p>{t('usage.ai_requests', { count: data.ai_requests })}</p>
              <p className="counter">{formatFcfa(data.estimated_cost_fcfa, language)}</p>
              <p className="muted">{t('usage.cost_help')}</p>
            </section>
            <section className="card stack" aria-labelledby="alerts-title">
              <h2 id="alerts-title">{t('usage.alerts')}</h2>
              {data.alerts.length === 0 ? <p>{t('usage.no_alerts')}</p> : data.alerts.map((alert) => (
                <p key={alert.id}><StatusBadge label={t(`usage.level.${alert.level}`)} tone={alert.level === 'critical' ? 'danger' : alert.level === 'warning' ? 'warning' : 'neutral'} /> {alert.message} <span className="muted">{formatDateTime(alert.raised_at, language)}</span></p>
              ))}
            </section>
          </div>
        )}
      </DataState>
    </>
  );
}
