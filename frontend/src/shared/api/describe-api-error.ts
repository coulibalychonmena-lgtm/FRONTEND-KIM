/**
 * Transforme une erreur en phrase humaine traduite (guide §9 : jamais de code ni de trace affichés).
 *
 * À quoi je sers : un seul endroit décide du texte d'erreur montré à l'écran.
 * Qui m'appelle : DataState, SensitiveActionDialog, les formulaires.
 * Ce que je ne fais pas : réécrire les messages de règles métier : le serveur les renvoie déjà traduits.
 */
import type { TranslateFunction } from '../../i18n/translate';
import { ApiError, NETWORK_ERROR_CODE } from './api-error';

const TICKET_ERROR_CODES = ['confirmation_ticket_expired', 'confirmation_ticket_invalid', 'confirmation_ticket_missing'];

export function describeApiError(error: unknown, t: TranslateFunction): string {
  if (!(error instanceof ApiError)) return t('errors.unknown');
  if (error.code === NETWORK_ERROR_CODE) return t('errors.network');
  if (TICKET_ERROR_CODES.includes(error.code)) return t('errors.ticket_expired');
  if (error.code === 'recent_authentication_required') return t('errors.recent_authentication_required');
  if (error.status === 401) return t('errors.session_expired');
  if (error.status === 429) return t('errors.rate_limited');
  if (error.status === 503) return t('errors.service_unavailable');
  if (error.message) return error.message;
  return error.status === 403 ? t('errors.forbidden') : t('errors.unknown');
}
