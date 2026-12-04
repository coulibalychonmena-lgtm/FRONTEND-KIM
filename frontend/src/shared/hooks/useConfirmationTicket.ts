/**
 * Obtient un ticket de confirmation (guide §6.2) : usage unique, 60 s, lié à l'action et à l'objet.
 * Niveau 3 : on ré-authentifie d'abord avec le code de double vérification (< 5 min exigées par le serveur).
 * Qui m'appelle : SensitiveActionDialog. Ce que je ne fais pas : exécuter l'action sensible.
 */
import { useCallback } from 'react';
import { apiClient, unwrap, unwrapEmpty } from '../api/client';
import type { components } from '../api/generated-api-types';

export type ConfirmableAction = components['schemas']['ConfirmableAction'];

interface TicketRequest { action: ConfirmableAction; objectId: string; reauthenticationCode?: string }

export function useConfirmationTicket(): (request: TicketRequest) => Promise<string> {
  return useCallback(async ({ action, objectId, reauthenticationCode }) => {
    if (reauthenticationCode) await unwrapEmpty(apiClient.POST('/auth/reauthenticate', { body: { code: reauthenticationCode } }));
    const ticket = await unwrap(apiClient.POST('/admin/confirmations', { body: { action, object_id: objectId } }));
    return ticket.ticket;
  }, []);
}
