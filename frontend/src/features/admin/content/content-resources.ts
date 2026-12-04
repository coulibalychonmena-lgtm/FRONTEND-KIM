/**
 * Description des écrans de saisie des contenus du Centre (CDC §4.4, §9.2).
 *
 * À quoi je sers : dire quels champs afficher pour salles, formations, événements, actualités, questions fréquentes,
 *   pages légales. Je décris la MISE EN PAGE ; les règles (obligatoire, âge, capacité…) restent celles du serveur.
 * Qui m'appelle : ContentListPage, ContentEditorPage, content-form-mapping.ts.
 * Ce que je ne fais pas : contenir une seule valeur du Centre (nom de salle, tarif) : tout vient de l'API.
 */
import type { TranslationKey } from '../../../i18n/translate';
import type { components } from '../../../shared/api/generated-api-types';

export type ContentResource = components['schemas']['ContentResource'];
type ContentFieldType = 'text' | 'textarea' | 'number' | 'datetime' | 'select';

interface ContentFieldOption { value: string; label: TranslationKey }

interface ContentFieldConfig {
  name: string;
  label: TranslationKey;
  help: TranslationKey;
  type: ContentFieldType;
  options?: readonly ContentFieldOption[];
}

export interface ContentResourceConfig {
  resource: ContentResource;
  title: TranslationKey;
  hasImage: boolean;
  fields: readonly ContentFieldConfig[];
}

const text = (name: string, label: TranslationKey, help: TranslationKey): ContentFieldConfig => ({ name, label, help, type: 'text' });
const longText = (name: string, label: TranslationKey, help: TranslationKey): ContentFieldConfig => ({ name, label, help, type: 'textarea' });
const numeric = (name: string, label: TranslationKey, help: TranslationKey): ContentFieldConfig => ({ name, label, help, type: 'number' });
const moment = (name: string, label: TranslationKey, help: TranslationKey): ContentFieldConfig => ({ name, label, help, type: 'datetime' });

export const CONTENT_RESOURCES: readonly ContentResourceConfig[] = [
  {
    resource: 'rooms', title: 'content.rooms', hasImage: true,
    fields: [
      text('name', 'content.field.name', 'content.help.name'),
      longText('description', 'content.field.description', 'content.help.description'),
      numeric('capacity', 'content.field.capacity', 'content.help.capacity'),
      longText('equipment', 'content.field.equipment', 'content.help.equipment'),
      numeric('hourly_rate_fcfa', 'content.field.hourly_rate_fcfa', 'content.help.hourly_rate_fcfa'),
      { name: 'state', label: 'content.field.state', help: 'content.help.state', type: 'select', options: [{ value: 'available', label: 'content.option.state.available' }, { value: 'maintenance', label: 'content.option.state.maintenance' }] },
    ],
  },
  {
    resource: 'activities', title: 'content.activities', hasImage: true,
    fields: [
      text('name', 'content.field.name', 'content.help.name'),
      { name: 'category', label: 'content.field.category', help: 'content.help.category', type: 'select', options: [{ value: 'sport', label: 'content.option.category.sport' }, { value: 'tic', label: 'content.option.category.tic' }, { value: 'language', label: 'content.option.category.language' }, { value: 'culture', label: 'content.option.category.culture' }] },
      longText('description', 'content.field.description', 'content.help.description'),
      numeric('min_age', 'content.field.min_age', 'content.help.min_age'),
      numeric('places', 'content.field.places', 'content.help.places'),
      longText('schedule', 'content.field.schedule', 'content.help.schedule'),
      longText('conditions', 'content.field.conditions', 'content.help.conditions'),
    ],
  },
  {
    resource: 'events', title: 'content.events', hasImage: true,
    fields: [
      text('name', 'content.field.name', 'content.help.name'),
      longText('description', 'content.field.description', 'content.help.description'),
      moment('starts_at', 'content.field.starts_at', 'content.help.starts_at'),
      moment('ends_at', 'content.field.ends_at', 'content.help.ends_at'),
      text('location', 'content.field.location', 'content.help.location'),
    ],
  },
  {
    resource: 'news', title: 'content.news', hasImage: true,
    fields: [text('title', 'content.field.title', 'content.help.title'), longText('body', 'content.field.body', 'content.help.body')],
  },
  {
    resource: 'faq-entries', title: 'content.faq', hasImage: false,
    fields: [text('question', 'content.field.question', 'content.help.question'), longText('answer', 'content.field.answer', 'content.help.answer')],
  },
  {
    resource: 'legal-pages', title: 'content.legal', hasImage: false,
    fields: [text('slug', 'content.field.slug', 'content.help.slug'), text('title', 'content.field.title', 'content.help.title'), longText('body', 'content.field.body', 'content.help.body')],
  },
];

export function findContentResource(resource: string | undefined): ContentResourceConfig | undefined {
  return CONTENT_RESOURCES.find((config) => config.resource === resource);
}
