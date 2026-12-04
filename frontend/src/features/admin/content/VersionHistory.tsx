/** Historique des versions d'une fiche avec retour arrière en un clic (CDC §8.5). Restaurer = niveau 1. */
import { useI18n } from '../../../i18n/i18n';
import { formatDateTime } from '../../../shared/format/locale-formatters';
import { Button } from '../../../shared/ui/Button';
import { DataState } from '../../../shared/ui/DataState';
import { useSensitiveAction } from '../shared/useSensitiveAction';
import { useContentVersions, useRestoreVersion } from './api/content-api';
import type { ContentResource } from './content-resources';

export function VersionHistory({ resource, id, currentVersion, entryTitle }: { resource: ContentResource; id: string; currentVersion: number; entryTitle: string }) {
  const { t, language } = useI18n();
  const versions = useContentVersions(resource, id);
  const restore = useRestoreVersion(resource, id);
  const { ask, dialog } = useSensitiveAction();
  return (
    <section className="card stack" aria-labelledby="versions-title">
      <h2 id="versions-title">{t('content.versions')}</h2>
      <DataState query={versions} isEmpty={(items) => items.length === 0} emptyTitle="content.versions_empty">
        {(items) => (
          <ul className="stack" style={{ listStyle: 'none', padding: 0 }}>
            {items.map((item) => (
              <li key={item.version} className="row row--between">
                <span>{t('content.version_line', { version: item.version, date: formatDateTime(item.saved_at, language), author: item.saved_by })} — {item.summary}</span>
                {item.version === currentVersion ? <span className="badge">{t('content.version_current')}</span> : (
                  <Button onClick={() => ask({
                    level: 1, action: null, objectId: id, objectName: entryTitle, requiresTypedName: false,
                    consequence: 'content.restore_consequence', confirmLabel: 'content.restore_confirm',
                    onConfirm: async () => { await restore.mutateAsync(item.version); },
                  })}>{t('content.restore')}</Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </DataState>
      {dialog}
    </section>
  );
}
