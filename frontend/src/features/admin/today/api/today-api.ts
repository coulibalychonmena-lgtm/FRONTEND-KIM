/** Chiffres de la page « Aujourd'hui », relus toutes les 15 s tant que l'onglet est visible (CDC §8.3). */
import { useQuery } from '@tanstack/react-query';
import { apiClient, unwrap } from '../../../../shared/api/client';

const REFRESH_INTERVAL_MS = 15_000;

export function useTodaySummary() {
  return useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: ({ signal }) => unwrap(apiClient.GET('/admin/stats', { signal })),
    refetchInterval: REFRESH_INTERVAL_MS,
    refetchIntervalInBackground: false,
  });
}
