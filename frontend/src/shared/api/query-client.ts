/**
 * Cache de requêtes (guide F-7). Les reprises sont faites par client.ts ; on ne les double pas ici.
 */
import { QueryClient } from '@tanstack/react-query';

/** Durée pendant laquelle une donnée lue reste « fraîche » : évite les rechargements inutiles. */
const FRESH_DATA_DURATION_MS = 30_000;

export function createAppQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: { queries: { retry: false, staleTime: FRESH_DATA_DURATION_MS, refetchOnWindowFocus: false } },
  });
}
