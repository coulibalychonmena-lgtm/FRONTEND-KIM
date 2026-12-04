/** Liste de blocage des numéros (Administrateur et Agent). Les numéros sont masqués dans la liste. */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient, unwrap, unwrapEmpty } from '../../../../shared/api/client';
import { newIdempotencyKey } from '../../../../shared/api/idempotency';

export function useBlockedSenders() {
  return useQuery({ queryKey: ['admin', 'blocked-senders'], queryFn: ({ signal }) => unwrap(apiClient.GET('/admin/blocked-senders', { signal })) });
}

export function useBlockedActions() {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['admin', 'blocked-senders'] });
  return {
    block: ({ phoneNumber, reason, ticket }: { phoneNumber: string; reason: string; ticket: string | null }) =>
      unwrap(apiClient.POST('/admin/blocked-senders', { params: { header: { 'Idempotency-Key': newIdempotencyKey(), 'X-Confirmation-Ticket': ticket ?? '' } }, body: { phone_number: phoneNumber, reason } })).then(refresh),
    unblock: useMutation({ mutationFn: (id: string) => unwrapEmpty(apiClient.DELETE('/admin/blocked-senders/{id}', { params: { path: { id } } })), onSuccess: refresh }),
  };
}
