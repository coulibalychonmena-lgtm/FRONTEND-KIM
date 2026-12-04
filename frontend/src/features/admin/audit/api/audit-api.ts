/** Journal d'audit : qui a changé quoi, quand, avant / après (CDC §9.4). Lecture seule. */
import { useInfiniteQuery } from '@tanstack/react-query';
import { apiClient, unwrap } from '../../../../shared/api/client';

export function useAuditLog(level: number | undefined) {
  return useInfiniteQuery({
    queryKey: ['admin', 'audit-log', level],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ signal, pageParam }) => unwrap(apiClient.GET('/admin/audit-log', { params: { query: { cursor: pageParam, page_size: 50, level } }, signal })),
    getNextPageParam: (page) => page.next_cursor ?? undefined,
  });
}
