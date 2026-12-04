/** Simulateur : pose une question à Kim comme sur WhatsApp, avec ou sans les brouillons non publiés. */
import { useMutation } from '@tanstack/react-query';
import { apiClient, unwrap } from '../../../../shared/api/client';
import type { components } from '../../../../shared/api/generated-api-types';

type SimulatorRequest = components['schemas']['SimulatorRequest'];

export function useSimulator() {
  return useMutation({ mutationFn: (body: SimulatorRequest) => unwrap(apiClient.POST('/admin/simulator', { body })) });
}
