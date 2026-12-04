/**
 * Import et export CSV : modèle téléchargeable, aperçu avec lignes en erreur, confirmation avant import (niveau 2).
 * Ce que je ne fais pas : lire le contenu du fichier (le serveur l'analyse et renvoie l'aperçu).
 */
import { useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { useI18n } from '../../../i18n/i18n';
import { describeApiError } from '../../../shared/api/describe-api-error';
import type { components } from '../../../shared/api/generated-api-types';
import { Button } from '../../../shared/ui/Button';
import { useSensitiveAction } from '../shared/useSensitiveAction';
import { confirmCsvImport, downloadCsvExport, downloadCsvTemplate, previewCsvImport } from './api/csv-api';
import type { ContentResource } from './content-resources';
import { saveTextFile } from './save-text-file';

type CsvPreview = components['schemas']['CsvPreview'];

export function CsvTools({ resource }: { resource: ContentResource }) {
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const fileInput = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<CsvPreview | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const { ask, dialog } = useSensitiveAction();

  const guarded = async (job: () => Promise<void>) => {
    setFailure(null);
    try {
      await job();
    } catch (error) {
      setFailure(describeApiError(error, t));
    }
  };
  const askImport = (current: CsvPreview) => ask({
    level: 2, action: 'csv_import_confirm', objectId: current.import_id, objectName: t('csv.object_name'), requiresTypedName: false,
    consequence: 'csv.consequence', confirmLabel: 'csv.confirm',
    onConfirm: async (ticket) => {
      await confirmCsvImport(current.import_id, ticket);
      setPreview(null);
      await queryClient.invalidateQueries({ queryKey: ['admin'] });
    },
  });

  return (
    <section className="card stack" aria-labelledby="csv-title">
      <h2 id="csv-title">{t('csv.title')}</h2>
      <div className="row">
        <Button onClick={() => void guarded(async () => saveTextFile(`${resource}-modele.csv`, await downloadCsvTemplate(resource)))}>{t('csv.template')}</Button>
        <Button onClick={() => void guarded(async () => saveTextFile(`${resource}.csv`, await downloadCsvExport(resource)))}>{t('csv.export')}</Button>
        <Button onClick={() => fileInput.current?.click()}>{t('csv.import')}</Button>
        <input ref={fileInput} type="file" accept=".csv,text/csv" className="visually-hidden" aria-label={t('csv.import')} onChange={(event) => { const file = event.target.files?.[0]; if (file) void guarded(async () => setPreview(await previewCsvImport(resource, file))); event.target.value = ''; }} />
      </div>
      {failure ? <p className="field__error" role="alert">{failure}</p> : null}
      {preview ? (
        <div className="stack" role="region" aria-label={t('csv.preview')}>
          <p>{t('csv.preview_counts', { valid: preview.valid_rows, invalid: preview.invalid_rows })}</p>
          <ul>{preview.errors.map((error) => <li key={`${error.line}-${error.message}`}>{t('csv.error_line', { line: error.line, message: error.message })}</li>)}</ul>
          <div className="row">
            <Button variant="primary" disabled={preview.valid_rows === 0} onClick={() => askImport(preview)}>{t('csv.confirm')}</Button>
            <Button onClick={() => setPreview(null)}>{t('dialog.cancel')}</Button>
          </div>
        </div>
      ) : null}
      {dialog}
    </section>
  );
}
