/**
 * État et enregistrement d'un formulaire de fiche (valeurs, publication, image, erreur serveur).
 * Qui m'appelle : ContentForm. Ce que je ne fais pas : afficher quoi que ce soit.
 */
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApiError } from '../../../shared/api/api-error';
import type { components } from '../../../shared/api/generated-api-types';
import { newIdempotencyKey } from '../../../shared/api/idempotency';
import { useContentMutations, type ContentEntry } from './api/content-api';
import { toApiFields, toFormValues, type FormValues } from './content-form-mapping';
import type { ContentResourceConfig } from './content-resources';

type PublicationStatus = components['schemas']['PublicationStatus'];

export function useContentForm(config: ContentResourceConfig, entry: ContentEntry | undefined, prefill: FormValues | undefined, onSaved: () => void) {
  const navigate = useNavigate();
  const mutations = useContentMutations(config.resource);
  const [values, setValues] = useState<FormValues>(() => ({ ...toFormValues(config, entry?.fields), ...prefill }));
  const [status, setStatus] = useState<PublicationStatus>(entry?.status ?? 'draft');
  const [image, setImage] = useState({ id: entry?.image_id ?? null, url: entry?.image_url ?? null });
  const [idempotencyKey] = useState(newIdempotencyKey);
  const [failure, setFailure] = useState<Error | null>(null);

  const body = { status, fields: toApiFields(config, values), image_id: image.id };
  const save = async (event: FormEvent) => {
    event.preventDefault();
    setFailure(null);
    try {
      if (entry) await mutations.update.mutateAsync({ id: entry.id, body });
      else navigate(`/admin/contenus/${config.resource}/${(await mutations.create.mutateAsync({ body, idempotencyKey })).id}`, { replace: true });
      onSaved();
    } catch (error) {
      setFailure(error as Error);
    }
  };
  return {
    values, status, image, failure, body, mutations, save, setStatus, setImage,
    apiError: failure instanceof ApiError ? failure : null,
    setValue: (name: string, value: string) => setValues((previous) => ({ ...previous, [name]: value })),
    isSaving: mutations.create.isPending || mutations.update.isPending,
  };
}
