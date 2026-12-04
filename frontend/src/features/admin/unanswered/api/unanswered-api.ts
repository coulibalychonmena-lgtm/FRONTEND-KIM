/** Questions que Kim n'a pas su traiter, classées par fréquence (CDC §9.2). */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient, unwrap, unwrapEmpty } from '../../../../shared/api/client';

export function useUnansweredQuestions() {
  return useQuery({ queryKey: ['admin', 'unanswered'], queryFn: ({ signal }) => unwrap(apiClient.GET('/admin/unanswered-questions', { params: { query: { page_size: 50 } }, signal })) });
}

export function useDismissQuestion() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: (id: string) => unwrapEmpty(apiClient.POST('/admin/unanswered-questions/{id}/dismiss', { params: { path: { id } } })), onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin'] }) });
}
