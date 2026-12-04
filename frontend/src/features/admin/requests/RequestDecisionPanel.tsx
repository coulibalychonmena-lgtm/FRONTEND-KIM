/**
 * Valider ou refuser une demande, avec le message envoyé à l'usager sur WhatsApp.
 * Refuser = niveau 2 (motif obligatoire, ticket) ; valider = niveau 1 (confirmation simple, sans ticket).
 * Ce que je ne fais pas : vérifier le créneau ou la capacité (règles du serveur).
 */
import { useState } from 'react';
import { useI18n } from '../../../i18n/i18n';
import { Button } from '../../../shared/ui/Button';
import { TextField } from '../../../shared/ui/TextField';
import { useSensitiveAction } from '../shared/useSensitiveAction';
import { useRequestDecision } from './api/requests-api';

export function RequestDecisionPanel({ requestId, trackingNumber }: { requestId: string; trackingNumber: string }) {
  const { t } = useI18n();
  const [message, setMessage] = useState('');
  const [reason, setReason] = useState('');
  const decision = useRequestDecision(requestId);
  const { ask, dialog } = useSensitiveAction();
  const hasMessage = message.trim().length > 0;

  const validate = () => ask({
    level: 1, action: null, objectId: requestId, objectName: trackingNumber, requiresTypedName: false,
    consequence: 'requests.validate_consequence', confirmLabel: 'requests.validate_confirm',
    onConfirm: async (ticket) => { await decision.mutateAsync({ decision: 'validate', reason: null, message: message.trim(), ticket }); },
  });
  const refuse = () => ask({
    level: 2, action: 'request_refuse', objectId: requestId, objectName: trackingNumber, requiresTypedName: false,
    consequence: 'requests.refuse_consequence', confirmLabel: 'requests.refuse_confirm',
    onConfirm: async (ticket) => { await decision.mutateAsync({ decision: 'refuse', reason: reason.trim(), message: message.trim(), ticket }); },
  });

  return (
    <section className="card stack" aria-labelledby="decision-title">
      <h2 id="decision-title">{t('requests.decision_title')}</h2>
      <TextField multiline label={t('requests.message_label')} help={t('requests.message_help')} value={message} onValueChange={setMessage} />
      <TextField label={t('requests.reason_label')} help={t('requests.reason_help')} value={reason} onValueChange={setReason} />
      <div className="row">
        <Button variant="primary" disabled={!hasMessage} onClick={validate}>{t('requests.validate')}</Button>
        <Button variant="danger" disabled={!hasMessage || reason.trim().length === 0} onClick={refuse}>{t('requests.refuse')}</Button>
      </div>
      {dialog}
    </section>
  );
}
