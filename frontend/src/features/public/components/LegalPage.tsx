/** Page légale lue de l'administration. Le texte est affiché comme du texte (jamais comme du HTML, guide F-10). */
import { useI18n } from '../../../i18n/i18n';
import { DataState } from '../../../shared/ui/DataState';
import { usePublicLegalPage } from '../api/public-api';

export function LegalPage({ slug }: { slug: 'privacy' | 'legal-notice' }) {
  const { language } = useI18n();
  const page = usePublicLegalPage(slug);
  return (
    <article lang={language}>
      <DataState query={page} emptyTitle="state.empty">
        {(legal) => (
          <>
            <h1 id="page-title" tabIndex={-1}>{legal.title}</h1>
            {legal.body.split(/\n{2,}/).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </>
        )}
      </DataState>
    </article>
  );
}
