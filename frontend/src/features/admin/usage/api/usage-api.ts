/** Consommation du mois et coût estimé (CDC §6.6). */
import { useQuery } from '@tanstack/react-query';
import { apiClient, unwrap } from '../../../../shared/api/client';

export function useUsage(month: string | undefined) {
  return useQuery({ queryKey: ['admin', 'usage', month], queryFn: ({ signal }) => unwrap(apiClient.GET('/admin/usage', { params: { query: { month } }, signal })) });
}
