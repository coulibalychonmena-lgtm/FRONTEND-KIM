/**
 * Page « Aujourd'hui » : ce qui demande une action maintenant (CDC §8.5).
 * Ce que je ne fais pas : calculer le niveau de service ni les quotas (le serveur les fournit).
 */
import { Link } from 'react-router-dom';
import { useI18n } from '../../../i18n/i18n';
import { sessionStore } from '../../../shared/api/auth-session';
import { useStore } from '../../../shared/hooks/create-store';
import { DataState } from '../../../shared/ui/DataState';
import { PageHeader } from '../../../shared/ui/PageHeader';
import { StatusBadge } from '../../../shared/ui/StatusBadge';
import { canAccess } from '../../auth/permissions';
import { QuotaMeter } from '../shared/QuotaMeter';
import { useTodaySummary } from './api/today-api';

export function TodayPage() {
  const { t } = useI18n();
  const { user } = useStore(sessionStore);
  const summary = useTodaySummary();
  return (
    <>
      <PageHeader title={t('today.title')} />
      <DataState query={summary} emptyTitle="state.empty">
        {(data) => (
          <div className="stack">
            <div className="grid">
              {canAccess(user?.role, 'requests') ? <Link className="card card--link" to="/admin/demandes"><div className="counter">{data.pending_requests}</div>{t('today.pending_requests')}</Link> : null}
              {canAccess(user?.role, 'conversations') ? <Link className="card card--link" to="/admin/conversations"><div className="counter">{data.flagged_chats}</div>{t('today.flagged_chats')}</Link> : null}
              {canAccess(user?.role, 'unanswered') ? <Link className="card card--link" to="/admin/questions"><div className="counter">{data.unanswered_questions}</div>{t('today.unanswered')}</Link> : null}
              <div className="card">
                <div className="counter">{data.service_level}</div>
                {t('today.service_level')}
                <p className="muted">{t(`service_level.${data.service_level}`)}</p>
                <StatusBadge label={t(data.service_level === 'N0' ? 'today.service_ok' : 'today.service_degraded')} tone={data.service_level === 'N0' ? 'success' : 'warning'} />
              </div>
            </div>
            <section className="card stack" aria-labelledby="usage-title">
              <h2 id="usage-title">{t('today.usage')}</h2>
              <QuotaMeter label={t('today.whatsapp_month')} used={data.whatsapp_month.used} limit={data.whatsapp_month.limit} />
              <QuotaMeter label={t('today.ai_today')} used={data.ai_today.used} limit={data.ai_today.limit} />
            </section>
          </div>
        )}
      </DataState>
    </>
  );
}
