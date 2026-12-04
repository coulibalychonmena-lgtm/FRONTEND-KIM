/** Import / export CSV des contenus (modèle téléchargeable, aperçu et confirmation avant import, CDC §5.2). */
import { apiClient, unwrap, unwrapEmpty } from '../../../../shared/api/client';
import type { ContentResource } from '../content-resources';

export function downloadCsvTemplate(resource: ContentResource): Promise<string> {
  return unwrap(apiClient.GET('/admin/csv-templates/{resource}', { params: { path: { resource } }, parseAs: 'text' }));
}

export function downloadCsvExport(resource: ContentResource): Promise<string> {
  return unwrap(apiClient.GET('/admin/csv-exports/{resource}', { params: { path: { resource } }, parseAs: 'text' }));
}

export function previewCsvImport(resource: ContentResource, file: File) {
  return unwrap(apiClient.POST('/admin/csv-imports/preview', {
    body: { resource, file: '' },
    bodySerializer: () => {
      const form = new FormData();
      form.append('resource', resource);
      form.append('file', file);
      return form;
    },
  }));
}

export function confirmCsvImport(importId: string, ticket: string | null): Promise<void> {
  return unwrapEmpty(apiClient.POST('/admin/csv-imports/{id}/confirm', { params: { path: { id: importId }, header: { 'X-Confirmation-Ticket': ticket ?? '' } } }));
}
