/**
 * Formats de dates et de montants adaptés à la langue (guide §9). Montants : entiers en FCFA.
 */
import type { Language } from '../../i18n/translate';

const LOCALE_BY_LANGUAGE: Record<Language, string> = { fr: 'fr-CI', en: 'en-GB', ko: 'ko-KR' };
const ABIDJAN_TIME_ZONE = 'Africa/Abidjan';

export function formatDateTime(isoDate: string, language: Language): string {
  return new Intl.DateTimeFormat(LOCALE_BY_LANGUAGE[language], { dateStyle: 'medium', timeStyle: 'short', timeZone: ABIDJAN_TIME_ZONE }).format(new Date(isoDate));
}

export function formatDate(isoDate: string, language: Language): string {
  return new Intl.DateTimeFormat(LOCALE_BY_LANGUAGE[language], { dateStyle: 'long', timeZone: ABIDJAN_TIME_ZONE }).format(new Date(isoDate));
}

export function formatFcfa(amount: number, language: Language): string {
  return new Intl.NumberFormat(LOCALE_BY_LANGUAGE[language], { style: 'currency', currency: 'XOF', maximumFractionDigits: 0 }).format(amount);
}

export function formatPercent(used: number, limit: number): number {
  return limit <= 0 ? 0 : Math.min(100, Math.round((used / limit) * 100));
}

/** Nom du jour (1 = lundi … 7 = dimanche) dans la langue demandée. */
export function formatWeekday(weekday: number, language: Language): string {
  const knownMonday = Date.UTC(2024, 0, 1);
  return new Intl.DateTimeFormat(LOCALE_BY_LANGUAGE[language], { weekday: 'long', timeZone: 'UTC' }).format(new Date(knownMonday + (weekday - 1) * 86_400_000));
}
