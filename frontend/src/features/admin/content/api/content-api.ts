/**
 * Accès aux contenus du Centre. Les six collections ont le même format dans le contrat (ContentEntry),
 * seule l'adresse change : le tableau CONTENT_PATHS est vérifié par TypeScript contre le contrat généré.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient, unwrap, unwrapEmpty } from '../../../../shared/api/client';
import type { components, paths } from '../../../../shared/api/generated-api-types';
import type { ContentResource } from '../content-resources';

type PublicationStatus = components['schemas']['PublicationStatus'];
export type ContentEntry = components['schemas']['ContentEntry'];
export type ContentWrite = components['schemas']['ContentWrite'];

const CONTENT_PATHS = {
  rooms: '/admin/rooms', activities: '/admin/activities', events: '/admin/events',
  news: '/admin/news', 'faq-entries': '/admin/faq-entries', 'legal-pages': '/admin/legal-pages',
} as const satisfies Record<ContentResource, keyof paths>;

/** Les six chemins ont des définitions identiques dans le contrat : on les appelle via le premier. */
type SharedCollectionPath = '/admin/rooms';
type SharedItemPath = '/admin/rooms/{id}';
const collectionPath = (resource: ContentResource) => CONTENT_PATHS[resource] as SharedCollectionPath;
const itemPath = (resource: ContentResource) => `${CONTENT_PATHS[resource]}/{id}` as SharedItemPath;

interface ContentFilters { status?: PublicationStatus; q?: string }

export function useContentList(resource: ContentResource, filters: ContentFilters) {
  return useQuery({
    queryKey: ['admin', 'content', resource, filters],
    queryFn: ({ signal }) => unwrap(apiClient.GET(collectionPath(resource), { params: { query: { ...filters, page_size: 50 } }, signal })),
  });
}

export function useContentEntry(resource: ContentResource, id: string | undefined) {
  return useQuery({
    queryKey: ['admin', 'content', resource, id],
    enabled: id !== undefined,
    queryFn: ({ signal }) => unwrap(apiClient.GET(itemPath(resource), { params: { path: { id: id ?? '' } }, signal })),
  });
}

export function useContentMutations(resource: ContentResource) {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['admin'] });
  return {
    create: useMutation({
      mutationFn: ({ body, idempotencyKey }: { body: ContentWrite; idempotencyKey: string }) =>
        unwrap(apiClient.POST(collectionPath(resource), { params: { header: { 'Idempotency-Key': idempotencyKey } }, body })),
      onSuccess: refresh,
    }),
    update: useMutation({
      mutationFn: ({ id, body }: { id: string; body: ContentWrite }) => unwrap(apiClient.PATCH(itemPath(resource), { params: { path: { id } }, body })),
      onSuccess: refresh,
    }),
    remove: useMutation({
      mutationFn: ({ id, ticket }: { id: string; ticket: string | null }) =>
        unwrapEmpty(apiClient.DELETE(itemPath(resource), { params: { path: { id }, header: { 'X-Confirmation-Ticket': ticket ?? '' } } })),
      onSuccess: refresh,
    }),
  };
}

export function useContentVersions(resource: ContentResource, id: string | undefined) {
  return useQuery({
    queryKey: ['admin', 'content-versions', resource, id],
    enabled: id !== undefined,
    queryFn: ({ signal }) => unwrap(apiClient.GET('/admin/content-versions/{resource}/{id}', { params: { path: { resource, id: id ?? '' } }, signal })),
  });
}

export function useRestoreVersion(resource: ContentResource, id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (version: number) => unwrap(apiClient.POST('/admin/content-versions/{resource}/{id}/{version}/restore', { params: { path: { resource, id, version } } })),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin'] }),
  });
}
