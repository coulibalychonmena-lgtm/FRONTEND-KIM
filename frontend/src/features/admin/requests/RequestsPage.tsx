/** Liste des demandes à traiter, filtrable par type et statut. Ouvre le détail pour décider. */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useI18n } from '../../../i18n/i18n';
import { formatDateTime } from '../../../shared/format/locale-formatters';
import { DataState } from '../../../shared/ui/DataState';
import { PageHeader } from '../../../shared/ui/PageHeader';
import { SelectField } from '../../../shared/ui/SelectField';
import { StatusBadge, type BadgeTone } from '../../../shared/ui/StatusBadge';
import { useRequestList, type RequestKind, type RequestStatus } from './api/requests-api';

const KINDS: readonly RequestKind[] = ['room', 'activity', 'partnership'];
const STATUSES: readonly RequestStatus[] = ['pending_human_validation', 'validated', 'refused'];
export const STATUS_TONES: Record<RequestStatus, BadgeTone> = { pending_human_validation: 'warning', validated: 'success', refused: 'danger' };

export function RequestsPage() {
  const { t, language } = useI18n();
  const [kind, setKind] = useState('');
  const [status, setStatus] = useState<string>('pending_human_validation');
  const requests = useRequestList({ kind: (kind || undefined) as RequestKind | undefined, status: (status || undefined) as RequestStatus | undefined });
  return (
    <>
      <PageHeader title={t('requests.title')} />
      <div className="row" style={{ marginBlockEnd: 'var(--space-4)' }}>
        <SelectField label={t('requests.filter_kind')} value={kind} onValueChange={setKind} options={[{ value: '', label: t('requests.all') }, ...KINDS.map((value) => ({ value, label: t(`requests.kind.${value}`) }))]} />
        <SelectField label={t('requests.filter_status')} value={status} onValueChange={setStatus} options={[{ value: '', label: t('requests.all') }, ...STATUSES.map((value) => ({ value, label: t(`requests.status.${value}`) }))]} />
      </div>
      <DataState query={requests} isEmpty={(page) => page.items.length === 0} emptyTitle="requests.empty" emptyHint="requests.empty_hint">
        {(page) => (
          <ul className="stack" style={{ listStyle: 'none', padding: 0 }}>
            {page.items.map((item) => (
              <li key={item.id}>
                <Link className="card card--link stack" to={`/admin/demandes/${item.id}`}>
                  <div className="row row--between"><strong>{t(`requests.kind.${item.kind}`)}</strong><StatusBadge label={t(`requests.status.${item.status}`)} tone={STATUS_TONES[item.status]} /></div>
                  <span>{item.summary}</span>
                  <span className="muted">{item.contact_label} · {formatDateTime(item.created_at, language)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </DataState>
    </>
  );
}
