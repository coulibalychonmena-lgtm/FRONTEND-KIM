/** Journal d'audit en lecture seule, filtrable par niveau de gravité. */
import { useState } from 'react';
import { useI18n } from '../../../i18n/i18n';
import { formatDateTime } from '../../../shared/format/locale-formatters';
import { Button } from '../../../shared/ui/Button';
import { DataState } from '../../../shared/ui/DataState';
import { PageHeader } from '../../../shared/ui/PageHeader';
import { SelectField } from '../../../shared/ui/SelectField';
import { useAuditLog } from './api/audit-api';

export function AuditPage() {
  const { t, language } = useI18n();
  const [level, setLevel] = useState('');
  const log = useAuditLog(level === '' ? undefined : Number(level));
  return (
    <>
      <PageHeader title={t('audit.title')} />
      <SelectField label={t('audit.filter_level')} value={level} onValueChange={setLevel} options={[{ value: '', label: t('requests.all') }, ...[1, 2, 3].map((value) => ({ value: String(value), label: t('audit.level', { level: value }) }))]} />
      <DataState query={log} isEmpty={(data) => data.pages[0]?.items.length === 0} emptyTitle="audit.empty">
        {(data) => (
          <div className="stack">
            <div className="table-scroll">
              <table className="table">
                <caption className="visually-hidden">{t('audit.title')}</caption>
                <thead><tr><th scope="col">{t('audit.when')}</th><th scope="col">{t('audit.who')}</th><th scope="col">{t('audit.what')}</th><th scope="col">{t('audit.changes')}</th></tr></thead>
                <tbody>
                  {data.pages.flatMap((page) => page.items).map((entry) => (
                    <tr key={entry.id}>
                      <td>{formatDateTime(entry.created_at, language)}</td><td>{entry.actor_name}</td>
                      <td>{entry.action_label} — {entry.object_label}</td>
                      <td>{entry.changes.map((change) => <div key={change.field_label}>{t('audit.change', { field: change.field_label, before: change.before, after: change.after })}</div>)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {log.hasNextPage ? <Button onClick={() => void log.fetchNextPage()}>{t('chats.older')}</Button> : null}
          </div>
        )}
      </DataState>
    </>
  );
}
