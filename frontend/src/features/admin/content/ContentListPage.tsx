/** Liste des fiches d'une collection (salles, formations…) avec filtre brouillon / publié et recherche. */
import { useState } from 'react';
import { Link, NavLink, Navigate, useParams } from 'react-router-dom';
import { useI18n } from '../../../i18n/i18n';
import type { components } from '../../../shared/api/generated-api-types';
import { formatDateTime } from '../../../shared/format/locale-formatters';
import { DataState } from '../../../shared/ui/DataState';
import { PageHeader } from '../../../shared/ui/PageHeader';
import { SelectField } from '../../../shared/ui/SelectField';
import { StatusBadge } from '../../../shared/ui/StatusBadge';
import { TextField } from '../../../shared/ui/TextField';
import { useContentList } from './api/content-api';
import { CONTENT_RESOURCES, findContentResource } from './content-resources';
import { CsvTools } from './CsvTools';

type PublicationStatus = components['schemas']['PublicationStatus'];

export function ContentListPage() {
  const { t, language } = useI18n();
  const { resource } = useParams();
  const config = findContentResource(resource);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const entries = useContentList(config?.resource ?? 'rooms', { status: (status || undefined) as PublicationStatus | undefined, q: search.trim() || undefined });
  if (!config) return <Navigate to={`/admin/contenus/${CONTENT_RESOURCES[0]?.resource ?? 'rooms'}`} replace />;

  return (
    <>
      <PageHeader title={t('content.title')} actions={<Link className="button button--primary" to={`/admin/contenus/${config.resource}/nouveau`}>{t('content.new')}</Link>} />
      <nav className="tabs" aria-label={t('content.collections')}>
        {CONTENT_RESOURCES.map((item) => <NavLink key={item.resource} className="tabs__tab" to={`/admin/contenus/${item.resource}`}>{t(item.title)}</NavLink>)}
      </nav>
      <div className="row" style={{ marginBlockEnd: 'var(--space-4)' }}>
        <TextField label={t('content.search')} type="search" value={search} onValueChange={setSearch} />
        <SelectField label={t('content.filter_status')} value={status} onValueChange={setStatus} options={[{ value: '', label: t('requests.all') }, { value: 'draft', label: t('content.status.draft') }, { value: 'published', label: t('content.status.published') }]} />
      </div>
      <DataState query={entries} isEmpty={(page) => page.items.length === 0} emptyTitle="content.empty" emptyHint="content.empty_hint" emptyAction={<Link className="button button--primary" to={`/admin/contenus/${config.resource}/nouveau`}>{t('content.new')}</Link>}>
        {(page) => (
          <ul className="stack" style={{ listStyle: 'none', padding: 0 }}>
            {page.items.map((entry) => (
              <li key={entry.id}>
                <Link className="card card--link row row--between" to={`/admin/contenus/${config.resource}/${entry.id}`}>
                  <span><strong>{entry.title}</strong><br /><span className="muted">{formatDateTime(entry.updated_at, language)}</span></span>
                  <span className="row">
                    {entry.is_demo ? <StatusBadge label={t('content.demo')} /> : null}
                    {entry.translation_status === 'pending' ? <StatusBadge label={t('content.translation_pending')} tone="warning" /> : null}
                    <StatusBadge label={t(`content.status.${entry.status}`)} tone={entry.status === 'published' ? 'success' : 'neutral'} />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </DataState>
      <div style={{ marginBlockStart: 'var(--space-5)' }}><CsvTools resource={config.resource} /></div>
    </>
  );
}
