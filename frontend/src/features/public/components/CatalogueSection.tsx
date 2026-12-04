/** Liste publique (salles, formations, événements, actualités) : même mise en page, quatre états. */
import { useI18n } from '../../../i18n/i18n';
import type { TranslationKey } from '../../../i18n/translate';
import { formatDateTime } from '../../../shared/format/locale-formatters';
import { DataState } from '../../../shared/ui/DataState';
import { ResponsiveImage } from '../../../shared/ui/ResponsiveImage';
import { usePublicCatalogue, type CatalogueKind } from '../api/public-api';

const CARD_IMAGE_WIDTH = 480;
const CARD_IMAGE_HEIGHT = 320;

export function CatalogueSection({ kind, title }: { kind: CatalogueKind; title: TranslationKey }) {
  const { t, language } = useI18n();
  const catalogue = usePublicCatalogue(kind);
  const headingId = `catalogue-${kind}`;
  return (
    <section aria-labelledby={headingId} className="stack">
      <h2 id={headingId}>{t(title)}</h2>
      <DataState query={catalogue} isEmpty={(page) => page.items.length === 0} emptyTitle="home.catalogue_empty">
        {(page) => (
          <ul className="grid" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {page.items.map((entry) => (
              <li key={entry.id} className="card stack">
                {entry.image_url ? <ResponsiveImage src={entry.image_url} alt="" width={CARD_IMAGE_WIDTH} height={CARD_IMAGE_HEIGHT} /> : null}
                <h3>{entry.title}</h3>
                {entry.starts_at ? <p className="muted">{formatDateTime(entry.starts_at, language)}</p> : null}
                {entry.summary ? <p>{entry.summary}</p> : null}
              </li>
            ))}
          </ul>
        )}
      </DataState>
    </section>
  );
}
