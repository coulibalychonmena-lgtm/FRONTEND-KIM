/**
 * Traduction pure : cherche la clé dans la langue demandée, puis en français, sinon rend la clé.
 *
 * À quoi je sers : fournir `translate` à I18nProvider et aux tests, sans React.
 * Qui m'appelle : i18n.tsx, describe-api-error.ts (via `t`), les tests.
 * Ce que je ne fais pas : choisir la langue (voir i18n.tsx).
 */
import en from './en.json';
import fr from './fr.json';
import ko from './ko.json';

export type Language = 'fr' | 'en' | 'ko';
export type TranslationKey = keyof typeof fr;
type TranslateParams = Record<string, string | number>;
export type TranslateFunction = (key: TranslationKey, params?: TranslateParams) => string;

export const LANGUAGES: readonly Language[] = ['fr', 'en', 'ko'];
export const DEFAULT_LANGUAGE: Language = 'fr';

const dictionaries: Record<Language, Record<string, string>> = { fr, en, ko };

export function translate(language: Language, key: TranslationKey, params?: TranslateParams): string {
  const template = dictionaries[language][key] ?? dictionaries[DEFAULT_LANGUAGE][key] ?? key;
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (placeholder, name: string) => String(params[name] ?? placeholder));
}

export function isLanguage(value: unknown): value is Language {
  return typeof value === 'string' && (LANGUAGES as readonly string[]).includes(value);
}
