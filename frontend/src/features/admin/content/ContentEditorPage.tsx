/** Écran d'une fiche : nouvelle (`/nouveau`, éventuellement pré-remplie depuis une question sans réponse) ou existante. */
import { useState } from 'react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { useI18n } from '../../../i18n/i18n';
import { DataState } from '../../../shared/ui/DataState';
import { PageHeader } from '../../../shared/ui/PageHeader';
import { useContentEntry } from './api/content-api';
import { findContentResource } from './content-resources';
import { ContentForm } from './ContentForm';
import { VersionHistory } from './VersionHistory';

const NEW_ENTRY_SEGMENT = 'nouveau';

export function ContentEditorPage() {
  const { t } = useI18n();
  const { resource, id } = useParams();
  const [searchParams] = useSearchParams();
  const config = findContentResource(resource);
  const [isSaved, setIsSaved] = useState(false);
  const isNew = id === NEW_ENTRY_SEGMENT;
  const entry = useContentEntry(config?.resource ?? 'rooms', isNew ? undefined : id);
  if (!config) return <Navigate to="/admin/contenus" replace />;

  const back = <Link to={`/admin/contenus/${config.resource}`}>{t('content.back')}</Link>;
  if (isNew) {
    const question = searchParams.get('question');
    return (
      <>
        <PageHeader title={t('content.new_title', { collection: t(config.title) })} actions={back} />
        <ContentForm config={config} prefill={question ? { question } : undefined} isSaved={isSaved} onSaved={() => setIsSaved(true)} />
      </>
    );
  }
  return (
    <>
      <PageHeader title={t('content.edit_title', { collection: t(config.title) })} actions={back} />
      <DataState query={entry} emptyTitle="state.empty">
        {(data) => (
          <div className="stack">
            <ContentForm key={`${data.id}-${data.version}`} config={config} entry={data} isSaved={isSaved} onSaved={() => setIsSaved(true)} />
            <VersionHistory resource={config.resource} id={data.id} currentVersion={data.version} entryTitle={data.title} />
          </div>
        )}
      </DataState>
    </>
  );
}
