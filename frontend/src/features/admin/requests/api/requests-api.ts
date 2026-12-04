/** Lecture et décision des demandes (salle, inscription, partenariat). La décision vient d'une personne, jamais de Kim. */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient, unwrap } from '../../../../shared/api/client';
import type { components } from '../../../../shared/api/generated-api-types';
import { newIdempotencyKey } from '../../../../shared/api/idempotency';

export type RequestKind = components['schemas']['RequestKind'];
export type RequestStatus = components['schemas']['RequestStatus'];
interface RequestFilters { kind?: RequestKind; status?: RequestStatus }

export function useRequestList(filters: RequestFilters) {
  return useQuery({
    queryKey: ['admin', 'requests', filters],
    queryFn: ({ signal }) => unwrap(apiClient.GET('/admin/requests', { params: { query: { ...filters, page_size: 50 } }, signal })),
  });
}

export function useRequestDetail(id: string) {
  return useQuery({ queryKey: ['admin', 'requests', id], queryFn: ({ signal }) => unwrap(apiClient.GET('/admin/requests/{id}', { params: { path: { id } }, signal })) });
}

interface DecisionInput { decision: 'validate' | 'refuse'; reason: string | null; message: string; ticket: string | null }

export function useRequestDecision(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ ticket, ...body }: DecisionInput) =>
      unwrap(apiClient.POST('/admin/requests/{id}/decision', {
        params: { path: { id }, header: { 'Idempotency-Key': newIdempotencyKey(), 'X-Confirmation-Ticket': ticket ?? undefined } },
        body,
      })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin'] }),
  });
}
