/**
 * Boîte de confirmation des actions sensibles.
 *
 * À quoi je sers : demander une confirmation explicite avant une action grave (guide §6).
 * Qui m'appelle : les écrans d'administration qui suppriment, bloquent ou changent un réglage critique.
 * Ce que je ne fais pas : exécuter l'action (je rends le ticket à `onConfirm`).
 * Règle source : CDC §8.5 et §9 ; niveau 1 sans ticket, niveau 2 avec ticket, niveau 3 + code de double vérification.
 */
import { useRef, useState } from 'react';
import { useI18n } from '../../i18n/i18n';
import type { TranslationKey } from '../../i18n/translate';
import { describeApiError } from '../api/describe-api-error';
import { useConfirmationTicket, type ConfirmableAction } from '../hooks/useConfirmationTicket';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { Button } from './Button';
import { CheckboxField } from './CheckboxField';
import { TextField } from './TextField';

export interface SensitiveActionDialogProps {
  level: 1 | 2 | 3;               // 1 réversible · 2 destructif · 3 critique
  action: ConfirmableAction | null; // null au niveau 1 : pas de ticket
  objectId: string;
  objectName: string;             // nom affiché de l'objet concerné (« Salle de conférence »)
  consequence: TranslationKey;    // clé i18n de la conséquence, en une phrase
  confirmLabel: TranslationKey;   // clé i18n du bouton, jamais « OK »
  requiresTypedName: boolean;     // saisie du nom pour les actions irréversibles
  onConfirm: (confirmationTicket: string | null) => Promise<void>;
  onClose: () => void;
}

const DOUBLE_VERIFICATION_CODE_LENGTH = 6;

interface AcknowledgementState { level: 1 | 2 | 3; requiresTypedName: boolean; typedName: string; objectName: string; hasUnderstood: boolean }

/** Niveau 1 : rien à saisir. Niveaux 2 et 3 : taper le nom exact, ou cocher « Je comprends ». */
export function isActionAcknowledged({ level, requiresTypedName, typedName, objectName, hasUnderstood }: AcknowledgementState): boolean {
  if (level === 1) return true;
  return requiresTypedName ? typedName.trim() === objectName : hasUnderstood;
}

export function SensitiveActionDialog(props: SensitiveActionDialogProps) {
  const { level, action, objectId, objectName, consequence, confirmLabel, requiresTypedName, onConfirm, onClose } = props;
  const { t } = useI18n();
  const obtainTicket = useConfirmationTicket();
  const dialogRef = useRef<HTMLDivElement>(null);
  const [typedName, setTypedName] = useState('');
  const [hasUnderstood, setHasUnderstood] = useState(false);
  const [code, setCode] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  useFocusTrap(dialogRef, onClose);

  const isAcknowledged = isActionAcknowledged({ level, requiresTypedName, typedName, objectName, hasUnderstood });
  const isCodeValid = level < 3 || code.length === DOUBLE_VERIFICATION_CODE_LENGTH;

  const confirm = async () => {
    setIsBusy(true);
    setFailure(null);
    try {
      const ticket = action ? await obtainTicket({ action, objectId, reauthenticationCode: level === 3 ? code : undefined }) : null;
      await onConfirm(ticket);
      onClose();
    } catch (error) {
      setFailure(describeApiError(error, t));
      setIsBusy(false);
    }
  };

  return (
    <div className="dialog-backdrop">
      <div ref={dialogRef} className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="dialog-title" aria-describedby="dialog-consequence">
        <h2 id="dialog-title">{t('dialog.title', { name: objectName })}</h2>
        <p id="dialog-consequence">{t(consequence)}</p>
        {level > 1 && requiresTypedName ? (
          <TextField label={t('dialog.type_name', { name: objectName })} value={typedName} onValueChange={setTypedName} autoComplete="off" />
        ) : null}
        {level > 1 && !requiresTypedName ? <CheckboxField label={t('dialog.understand')} checked={hasUnderstood} onCheckedChange={setHasUnderstood} /> : null}
        {level === 3 ? (
          <TextField label={t('dialog.code')} help={t('dialog.code_help')} value={code} inputMode="numeric" autoComplete="one-time-code" maxLength={DOUBLE_VERIFICATION_CODE_LENGTH} onValueChange={(value) => setCode(value.replace(/\D/g, ''))} />
        ) : null}
        {failure ? <p className="field__error" role="alert">{failure}</p> : null}
        <div className="row row--between">
          <Button data-initial-focus variant="secondary" onClick={onClose}>{t('dialog.cancel')}</Button>
          <Button variant={level === 1 ? 'primary' : 'danger'} isBusy={isBusy} disabled={!isAcknowledged || !isCodeValid} onClick={() => void confirm()}>{t(confirmLabel)}</Button>
        </div>
      </div>
    </div>
  );
}
