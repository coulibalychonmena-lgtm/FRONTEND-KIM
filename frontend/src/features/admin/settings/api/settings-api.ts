/** Réglages (Administrateur) : quotas, canal WhatsApp, modèles d'IA, clés, personnel, données. */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient, unwrap } from '../../../../shared/api/client';
import type { components } from '../../../../shared/api/generated-api-types';
import { newIdempotencyKey } from '../../../../shared/api/idempotency';

export type Setting = components['schemas']['Setting'];
export type SettingValue = components['schemas']['SettingValue'];
export type Role = components['schemas']['Role'];
export type StaffAccount = components['schemas']['StaffAccount'];
export type ChannelWrite = components['schemas']['ChannelWrite'];

const query = <T,>(key: string[], load: (signal: AbortSignal) => Promise<T>) => ({ queryKey: ['admin', ...key], queryFn: ({ signal }: { signal: AbortSignal }) => load(signal) });

export const useSettings = () => useQuery(query(['settings'], (signal) => unwrap(apiClient.GET('/admin/settings', { signal }))));
export const useChannels = () => useQuery(query(['channels'], (signal) => unwrap(apiClient.GET('/admin/channels', { signal }))));
export const useWhatsAppStatus = () => useQuery(query(['whatsapp-status'], (signal) => unwrap(apiClient.GET('/admin/whatsapp/status', { signal }))));
export const useAiModels = () => useQuery(query(['ai-models'], (signal) => unwrap(apiClient.GET('/admin/ai-models', { signal }))));
export const useSecretsStatus = () => useQuery(query(['secrets-status'], (signal) => unwrap(apiClient.GET('/admin/secrets-status', { signal }))));
export const useStaff = () => useQuery(query(['staff'], (signal) => unwrap(apiClient.GET('/admin/staff', { signal }))));

function useRefresh() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: ['admin'] });
}

export function useSaveSetting() {
  const refresh = useRefresh();
  return useMutation({ mutationFn: ({ key, value }: { key: string; value: SettingValue }) => unwrap(apiClient.PATCH('/admin/settings/{key}', { params: { path: { key } }, body: { value } })), onSuccess: refresh });
}

export function useChannelMutation() {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: ({ body, ticket }: { body: ChannelWrite; ticket: string | null }) =>
      unwrap(apiClient.PATCH('/admin/channels/{channel}', { params: { path: { channel: 'whatsapp' }, header: { 'X-Confirmation-Ticket': ticket ?? undefined } }, body })),
    onSuccess: refresh,
  });
}

export function useAiModelMutations() {
  const refresh = useRefresh();
  return {
    save: useMutation({
      mutationFn: ({ primary, fallback, ticket }: { primary: string; fallback: string | null; ticket: string | null }) =>
        unwrap(apiClient.PUT('/admin/ai-models', { params: { header: { 'X-Confirmation-Ticket': ticket ?? '' } }, body: { primary_model_id: primary, fallback_model_id: fallback } })),
      onSuccess: refresh,
    }),
    test: useMutation({ mutationFn: (modelId: string) => unwrap(apiClient.POST('/admin/ai-models/test', { body: { model_id: modelId } })) }),
  };
}

export function useStaffMutations() {
  const refresh = useRefresh();
  return {
    invite: ({ email, displayName, role, ticket }: { email: string; displayName: string; role: Role; ticket: string | null }) =>
      unwrap(apiClient.POST('/admin/staff', { params: { header: { 'Idempotency-Key': newIdempotencyKey(), 'X-Confirmation-Ticket': ticket ?? '' } }, body: { email, display_name: displayName, role } })).then(refresh),
    update: ({ id, patch, ticket }: { id: string; patch: { role?: Role; is_active?: boolean }; ticket: string | null }) =>
      unwrap(apiClient.PATCH('/admin/staff/{id}', { params: { path: { id }, header: { 'X-Confirmation-Ticket': ticket ?? '' } }, body: patch })).then(refresh),
  };
}

export function useDataMutations() {
  const refresh = useRefresh();
  return {
    purge: (kind: 'conversations' | 'requests', ticket: string | null) =>
      unwrap(apiClient.POST('/admin/purge', { params: { header: { 'X-Confirmation-Ticket': ticket ?? '' } }, body: { kind } })).then(async (result) => { await refresh(); return result; }),
    deleteDemo: (ticket: string | null) =>
      unwrap(apiClient.DELETE('/admin/demo-content', { params: { header: { 'X-Confirmation-Ticket': ticket ?? '' } } })).then(async (result) => { await refresh(); return result; }),
  };
}
