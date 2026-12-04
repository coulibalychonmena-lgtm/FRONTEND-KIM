/** Messages types (par langue) et menus à boutons WhatsApp. */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient, unwrap } from '../../../../shared/api/client';
import type { components } from '../../../../shared/api/generated-api-types';

export type MessageType = components['schemas']['MessageType'];
export type WhatsAppMenu = components['schemas']['WhatsAppMenu'];
export type MenuEntry = components['schemas']['MenuEntry'];
type Language = components['schemas']['Language'];

export function useMessageTypes() {
  return useQuery({ queryKey: ['admin', 'messages-types'], queryFn: ({ signal }) => unwrap(apiClient.GET('/admin/messages-types', { signal })) });
}

export function useMessageTypeActions() {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['admin', 'messages-types'] });
  return {
    save: useMutation({ mutationFn: ({ key, language, text }: { key: string; language: Language; text: string }) => unwrap(apiClient.PUT('/admin/messages-types/{key}/{language}', { params: { path: { key, language } }, body: { text } })), onSuccess: refresh }),
    factoryReset: ({ key, language, ticket }: { key: string; language: Language; ticket: string | null }) =>
      unwrap(apiClient.POST('/admin/messages-types/{key}/{language}/factory-reset', { params: { path: { key, language }, header: { 'X-Confirmation-Ticket': ticket ?? '' } } })).then(refresh),
  };
}

export function useWhatsAppMenus() {
  return useQuery({ queryKey: ['admin', 'whatsapp-menus'], queryFn: ({ signal }) => unwrap(apiClient.GET('/admin/whatsapp-menus', { signal })) });
}

export function useSaveMenu(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (entries: MenuEntry[]) => unwrap(apiClient.PUT('/admin/whatsapp-menus/{id}', { params: { path: { id } }, body: { entries } })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin', 'whatsapp-menus'] }),
  });
}
