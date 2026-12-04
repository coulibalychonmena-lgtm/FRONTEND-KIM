/** Détail d'une demande : réponses de l'usager, consentement daté, décision (si encore en attente). */
import { Link, useParams } from 'react-router-dom';
import { useI18n } from '../../../i18n/i18n';
import { formatDateTime } from '../../../shared/format/locale-formatters';
import { DataState } from '../../../shared/ui/DataState';
import { PageHeader } from '../../../shared/ui/PageHeader';
import { StatusBadge } from '../../../shared/ui/StatusBadge';
import { useRequestDetail } from './api/requests-api';
import { RequestDecisionPanel } from './RequestDecisionPanel';
import { STATUS_TONES } from './RequestsPage';

export function RequestDetailPage() {
  const { t, language } = useI18n();
  const { id = '' } = useParams();
  const detail = useRequestDetail(id);
  return (
    <>
      <PageHeader title={t('requests.detail_title')} actions={<Link to="/admin/demandes">{t('requests.back')}</Link>} />
      <DataState query={detail} emptyTitle="state.empty">
        {(request) => (
          <div className="stack">
            <section className="card stack">
              <div className="row row--between">
                <strong>{t(`requests.kind.${request.summary.kind}`)} · {request.tracking_number}</strong>
                <StatusBadge label={t(`requests.status.${request.summary.status}`)} tone={STATUS_TONES[request.summary.status]} />
              </div>
              <dl className="stack" style={{ margin: 0 }}>
                {request.answers.map((answer) => (
                  <div key={answer.label}><dt className="muted">{answer.label}</dt><dd style={{ margin: 0 }}>{answer.value}</dd></div>
                ))}
              </dl>
              <p className="muted">{t('requests.consent_at', { date: formatDateTime(request.consent_at, language) })}</p>
              {request.refusal_reason ? <p>{t('requests.refusal_reason', { reason: request.refusal_reason })}</p> : null}
              {request.contact_email ? <a className="button button--secondary" href={`mailto:${request.contact_email}`}>{t('requests.contact_email')}</a> : null}
            </section>
            {request.summary.status === 'pending_human_validation' ? <RequestDecisionPanel requestId={id} trackingNumber={request.tracking_number} /> : null}
          </div>
        )}
      </DataState>
    </>
  );
}
