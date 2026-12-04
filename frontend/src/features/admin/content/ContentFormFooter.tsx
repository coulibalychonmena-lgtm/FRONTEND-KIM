/** Pied du formulaire de fiche : message d'erreur général, confirmation « Enregistré » et boutons d'action. */
import { useI18n } from '../../../i18n/i18n';
import { describeApiError } from '../../../shared/api/describe-api-error';
import { Button } from '../../../shared/ui/Button';
import type { ContentEntry } from './api/content-api';

interface ContentFormFooterProps {
  entry?: ContentEntry;
  failure: Error | null;
  isSaved: boolean;
  isSaving: boolean;
  onHide: (entry: ContentEntry) => void;
  onDelete: (entry: ContentEntry) => void;
}

export function ContentFormFooter({ entry, failure, isSaved, isSaving, onHide, onDelete }: ContentFormFooterProps) {
  const { t } = useI18n();
  return (
    <>
      {failure ? <p className="field__error" role="alert">{describeApiError(failure, t)}</p> : null}
      {isSaved ? <p role="status" className="badge badge--success">{t('content.saved')}</p> : null}
      <div className="row">
        <Button type="submit" variant="primary" isBusy={isSaving}>{t('content.save')}</Button>
        {entry?.status === 'published' ? <Button onClick={() => onHide(entry)}>{t('content.hide')}</Button> : null}
        {entry ? <Button variant="danger" onClick={() => onDelete(entry)}>{t('content.delete')}</Button> : null}
      </div>
    </>
  );
}
