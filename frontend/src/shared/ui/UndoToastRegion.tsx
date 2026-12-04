/** Affiche les messages « Fait. Annuler ». Zone annoncée aux lecteurs d'écran (role=status). */
import { useState } from 'react';
import { useI18n } from '../../i18n/i18n';
import { describeApiError } from '../api/describe-api-error';
import { useStore } from '../hooks/create-store';
import { Button } from './Button';
import { dismissUndoToast, undoToastStore } from './undo-toast-store';

export function UndoToastRegion() {
  const { t } = useI18n();
  const toasts = useStore(undoToastStore);
  const [failure, setFailure] = useState<string | null>(null);
  const undo = async (id: number, onUndo: () => Promise<void>) => {
    dismissUndoToast(id);
    try {
      await onUndo();
    } catch (error) {
      setFailure(describeApiError(error, t));
    }
  };
  return (
    <div className="toast-region" role="status" aria-live="polite">
      {failure ? <div className="toast" role="alert"><span>{failure}</span><Button variant="quiet" onClick={() => setFailure(null)}>{t('dialog.cancel')}</Button></div> : null}
      {toasts.map((toast) => (
        <div key={toast.id} className="toast">
          <span>{t('toast.done')}</span>
          <Button variant="quiet" onClick={() => void undo(toast.id, toast.onUndo)}>{t('toast.undo')}</Button>
        </div>
      ))}
    </div>
  );
}
