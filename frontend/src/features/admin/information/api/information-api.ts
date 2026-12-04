/** Informations du Centre, horaires et fonds d'accueil (écriture réservée aux rôles Éditeur et Administrateur). */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient, unwrap, unwrapEmpty } from '../../../../shared/api/client';
import type { components } from '../../../../shared/api/generated-api-types';

export type CenterInformation = components['schemas']['CenterInformation'];
export type OpeningHours = components['schemas']['OpeningHours'];

export function useCenterInformation() {
  return useQuery({ queryKey: ['admin', 'center-information'], queryFn: ({ signal }) => unwrap(apiClient.GET('/admin/center-information', { signal })) });
}

export function useOpeningHours() {
  return useQuery({ queryKey: ['admin', 'opening-hours'], queryFn: ({ signal }) => unwrap(apiClient.GET('/admin/opening-hours', { signal })) });
}

export function useSaveCenterInformation() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: (body: CenterInformation) => unwrap(apiClient.PUT('/admin/center-information', { body })), onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin'] }) });
}

export function useSaveOpeningHours() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: (body: OpeningHours) => unwrap(apiClient.PUT('/admin/opening-hours', { body })), onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin'] }) });
}

export function useBackground(slot: number) {
  return useQuery({ queryKey: ['admin', 'background', slot], queryFn: ({ signal }) => unwrap(apiClient.GET('/admin/site-backgrounds/{slot}', { params: { path: { slot } }, signal })) });
}

export function useBackgroundActions(slot: number) {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: ['admin', 'background', slot] });
  return {
    replace: useMutation({ mutationFn: (imageId: string) => unwrap(apiClient.PUT('/admin/site-backgrounds/{slot}', { params: { path: { slot } }, body: { image_id: imageId } })), onSuccess: refresh }),
    reset: useMutation({ mutationFn: () => unwrapEmpty(apiClient.DELETE('/admin/site-backgrounds/{slot}', { params: { path: { slot } } })), onSuccess: refresh }),
  };
}
