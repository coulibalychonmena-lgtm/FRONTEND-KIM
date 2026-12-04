/** Lectures publiques du catalogue (mises en cache ; le navigateur gère l'ETag, CDC §8.3). */
import { useQuery } from '@tanstack/react-query';
import { apiClient, unwrap } from '../../../shared/api/client';

export type CatalogueKind = 'rooms' | 'activities' | 'events' | 'news';

export function usePublicCenterInformation() {
  return useQuery({ queryKey: ['public', 'center-information'], queryFn: ({ signal }) => unwrap(apiClient.GET('/center-information', { signal })) });
}

export function usePublicOpeningHours() {
  return useQuery({ queryKey: ['public', 'opening-hours'], queryFn: ({ signal }) => unwrap(apiClient.GET('/opening-hours', { signal })) });
}

export function usePublicBackgrounds() {
  return useQuery({ queryKey: ['public', 'site-backgrounds'], queryFn: ({ signal }) => unwrap(apiClient.GET('/site-backgrounds', { signal })) });
}

export function usePublicCatalogue(kind: CatalogueKind) {
  return useQuery({
    queryKey: ['public', kind],
    queryFn: ({ signal }) => {
      if (kind === 'rooms') return unwrap(apiClient.GET('/rooms', { signal }));
      if (kind === 'activities') return unwrap(apiClient.GET('/activities', { signal }));
      if (kind === 'events') return unwrap(apiClient.GET('/events', { signal }));
      return unwrap(apiClient.GET('/news', { signal }));
    },
  });
}

export function usePublicLegalPage(slug: string) {
  return useQuery({ queryKey: ['public', 'legal', slug], queryFn: ({ signal }) => unwrap(apiClient.GET('/legal-pages/{slug}', { params: { path: { slug } }, signal })) });
}
