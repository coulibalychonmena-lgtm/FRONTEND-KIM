/** Envoi d'une image du Centre. Le serveur renvoie une description proposée par Kim (texte alternatif). */
import { apiClient, unwrap } from '../../../../shared/api/client';

export function uploadImage(file: File, idempotencyKey: string) {
  return unwrap(apiClient.POST('/admin/images', {
    params: { header: { 'Idempotency-Key': idempotencyKey } },
    body: { file: '' },
    bodySerializer: () => {
      const form = new FormData();
      form.append('file', file);
      return form;
    },
  }));
}
