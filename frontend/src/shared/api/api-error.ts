/**
 * Erreur d'API normalisée (format commun du contrat, guide §16.2).
 *
 * À quoi je sers : transporter code stable, message humain traduit par le serveur et numéro de suivi.
 * Qui m'appelle : client.ts (unwrap), les hooks de données, describe-api-error.ts.
 * Ce que je ne fais pas : choisir le texte affiché à l'usager (voir describe-api-error.ts).
 */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: Record<string, unknown>;
  readonly traceId: string | null;

  constructor(init: { status: number; code: string; message: string; details?: Record<string, unknown>; traceId?: string | null }) {
    super(init.message);
    this.name = 'ApiError';
    this.status = init.status;
    this.code = init.code;
    this.details = init.details ?? {};
    this.traceId = init.traceId ?? null;
  }

  /** Nom du champ fautif quand le serveur le précise (affichage à côté du champ). */
  get fieldName(): string | null {
    const field = this.details['field'];
    return typeof field === 'string' ? field : null;
  }
}

export const NETWORK_ERROR_CODE = 'network_error';

export function buildNetworkError(): ApiError {
  return new ApiError({ status: 0, code: NETWORK_ERROR_CODE, message: '' });
}

interface ErrorBody { error?: { code?: string; message?: string; details?: Record<string, unknown>; trace_id?: string } }

export function buildApiError(status: number, body: unknown): ApiError {
  const parsed = (body ?? {}) as ErrorBody;
  return new ApiError({
    status,
    code: parsed.error?.code ?? `http_${status}`,
    message: parsed.error?.message ?? '',
    details: parsed.error?.details,
    traceId: parsed.error?.trace_id,
  });
}
