/**
 * Passage entre les champs du serveur et les champs de formulaire (tout en texte côté écran).
 * Fonctions pures. Les dates saisies sont des heures d'Abidjan = UTC (guide §16.2).
 * Ce que je ne fais pas : valider (le serveur renvoie l'erreur à afficher à côté du champ).
 */
import type { components } from '../../../shared/api/generated-api-types';
import type { ContentResourceConfig } from './content-resources';

type FieldValue = components['schemas']['FieldValue'];
export type FormValues = Record<string, string>;

const DATETIME_LOCAL_LENGTH = 16; // « 2027-03-05T14:30 »

export function toFormValues(config: ContentResourceConfig, fields: Record<string, FieldValue> | undefined): FormValues {
  const values: FormValues = {};
  for (const field of config.fields) {
    const raw = fields?.[field.name];
    if (raw === null || raw === undefined) values[field.name] = field.type === 'select' ? (field.options?.[0]?.value ?? '') : '';
    else values[field.name] = field.type === 'datetime' ? String(raw).slice(0, DATETIME_LOCAL_LENGTH) : String(raw);
  }
  return values;
}

export function toApiFields(config: ContentResourceConfig, values: FormValues): Record<string, FieldValue> {
  const fields: Record<string, FieldValue> = {};
  for (const field of config.fields) {
    const value = (values[field.name] ?? '').trim();
    if (value === '') fields[field.name] = null;
    else if (field.type === 'number') fields[field.name] = Number(value);
    else if (field.type === 'datetime') fields[field.name] = `${value}:00Z`;
    else fields[field.name] = value;
  }
  return fields;
}
