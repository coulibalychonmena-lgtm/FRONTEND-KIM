/** Corbeille (suppression douce, 30 jours, guide §6.4). Restaurer = un clic, sans ticket. */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient, unwrap, unwrapEmpty } from '../../../../shared/api/client';

export function useTrash() {
  return useQuery({ queryKey: ['admin', 'trash'], queryFn: ({ signal }) => unwrap(apiClient.GET('/admin/trash', { signal })) });
}

export function restoreFromTrash(id: string): Promise<void> {
  return unwrapEmpty(apiClient.POST('/admin/trash/{id}/restore', { params: { path: { id } } }));
}

export function useRestoreFromTrash() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: restoreFromTrash, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin'] }) });
}
