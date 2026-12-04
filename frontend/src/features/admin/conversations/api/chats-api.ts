/** Conversations WhatsApp : lecture, reprise en main, réponse, restitution, droits de l'usager. */
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient, unwrap, unwrapEmpty } from '../../../../shared/api/client';
import { newIdempotencyKey } from '../../../../shared/api/idempotency';

const MESSAGES_REFRESH_MS = 15_000;
const PAGE_SIZE = 30;

export function useFlaggedChats() {
  return useQuery({
    queryKey: ['admin', 'chats', 'flagged'],
    queryFn: ({ signal }) => unwrap(apiClient.GET('/admin/chats/flagged', { params: { query: { page_size: 50 } }, signal })),
    refetchInterval: MESSAGES_REFRESH_MS,
  });
}

export function useChat(id: string) {
  return useQuery({ queryKey: ['admin', 'chats', id], queryFn: ({ signal }) => unwrap(apiClient.GET('/admin/chats/{id}', { params: { path: { id } }, signal })), refetchInterval: MESSAGES_REFRESH_MS });
}

export function useChatMessages(id: string) {
  return useInfiniteQuery({
    queryKey: ['admin', 'chats', id, 'messages'],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ signal, pageParam }) => unwrap(apiClient.GET('/admin/chats/{id}/messages', { params: { path: { id }, query: { cursor: pageParam, page_size: PAGE_SIZE } }, signal })),
    getNextPageParam: (page) => page.next_cursor ?? undefined,
    refetchInterval: MESSAGES_REFRESH_MS,
  });
}

export function useChatActions(id: string) {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['admin', 'chats'] });
  return {
    takeOver: useMutation({ mutationFn: (ticket: string | null) => unwrap(apiClient.POST('/admin/chats/{id}/takeover', { params: { path: { id }, header: { 'X-Confirmation-Ticket': ticket ?? '' } } })), onSuccess: refresh }),
    release: useMutation({ mutationFn: () => unwrap(apiClient.POST('/admin/chats/{id}/release', { params: { path: { id } } })), onSuccess: refresh }),
    reply: useMutation({
      mutationFn: ({ text, idempotencyKey }: { text: string; idempotencyKey: string }) =>
        unwrap(apiClient.POST('/admin/chats/{id}/messages', { params: { path: { id }, header: { 'Idempotency-Key': idempotencyKey } }, body: { text } })),
      onSuccess: refresh,
    }),
  };
}

export function useContactDataActions(contactId: string) {
  return {
    exportData: (ticket: string | null) => unwrap(apiClient.POST('/admin/contacts/{id}/export', { params: { path: { id: contactId }, header: { 'X-Confirmation-Ticket': ticket ?? '' } } })),
    deleteData: (ticket: string | null) => unwrapEmpty(apiClient.DELETE('/admin/contacts/{id}', { params: { path: { id: contactId }, header: { 'X-Confirmation-Ticket': ticket ?? '' } } })),
  };
}

export { newIdempotencyKey };
