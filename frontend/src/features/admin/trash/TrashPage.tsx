/** Corbeille : éléments supprimés depuis moins de 30 jours, restaurables en un clic. */
import { useI18n } from '../../../i18n/i18n';
import { describeApiError } from '../../../shared/api/describe-api-error';
import { formatDate } from '../../../shared/format/locale-formatters';
import { Button } from '../../../shared/ui/Button';
import { DataState } from '../../../shared/ui/DataState';
import { PageHeader } from '../../../shared/ui/PageHeader';
import { useRestoreFromTrash, useTrash } from './api/trash-api';

export function TrashPage() {
  const { t, language } = useI18n();
  const trash = useTrash();
  const restore = useRestoreFromTrash();
  return (
    <>
      <PageHeader title={t('trash.title')} />
      <p className="muted">{t('trash.help')}</p>
      {restore.error ? <p className="field__error" role="alert">{describeApiError(restore.error, t)}</p> : null}
      <DataState query={trash} isEmpty={(items) => items.length === 0} emptyTitle="trash.empty" emptyHint="trash.empty_hint">
        {(items) => (
          <ul className="stack" style={{ listStyle: 'none', padding: 0 }}>
            {items.map((item) => (
              <li key={item.id} className="card row row--between">
                <div><strong>{item.name}</strong><br /><span className="muted">{t(`content.${resourceTitleKey(item.resource)}`)} · {t('trash.purge_on', { date: formatDate(item.purge_at, language) })}</span></div>
                <Button isBusy={restore.isPending} onClick={() => restore.mutate(item.id)}>{t('trash.restore')}</Button>
              </li>
            ))}
          </ul>
        )}
      </DataState>
    </>
  );
}

function resourceTitleKey(resource: string): 'rooms' | 'activities' | 'events' | 'news' | 'faq' | 'legal' {
  if (resource === 'faq-entries') return 'faq';
  if (resource === 'legal-pages') return 'legal';
  return resource as 'rooms' | 'activities' | 'events' | 'news';
}
