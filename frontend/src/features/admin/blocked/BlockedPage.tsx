/** Numéros bloqués. Bloquer = niveau 2 (ticket) ; lever le blocage = niveau 1, réversible, avec « Annuler ». */
import { useState } from 'react';
import { useI18n } from '../../../i18n/i18n';
import { formatDateTime } from '../../../shared/format/locale-formatters';
import { Button } from '../../../shared/ui/Button';
import { DataState } from '../../../shared/ui/DataState';
import { PageHeader } from '../../../shared/ui/PageHeader';
import { TextField } from '../../../shared/ui/TextField';
import { useSensitiveAction } from '../shared/useSensitiveAction';
import { useBlockedActions, useBlockedSenders } from './api/blocked-api';

export function BlockedPage() {
  const { t, language } = useI18n();
  const senders = useBlockedSenders();
  const { block, unblock } = useBlockedActions();
  const { ask, dialog } = useSensitiveAction();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [reason, setReason] = useState('');
  const canBlock = phoneNumber.replace(/\D/g, '').length >= 8 && reason.trim().length > 0;

  return (
    <>
      <PageHeader title={t('blocked.title')} />
      <form className="card stack" onSubmit={(event) => {
        event.preventDefault();
        ask({
          level: 2, action: 'blocked_sender_add', objectId: phoneNumber.replace(/\D/g, ''), objectName: t('blocked.object_name'), requiresTypedName: false,
          consequence: 'blocked.consequence', confirmLabel: 'blocked.confirm',
          onConfirm: async (ticket) => { await block({ phoneNumber: phoneNumber.trim(), reason: reason.trim(), ticket }); setPhoneNumber(''); setReason(''); },
        });
      }}>
        <TextField label={t('blocked.number')} help={t('blocked.number_help')} type="tel" inputMode="tel" value={phoneNumber} onValueChange={setPhoneNumber} />
        <TextField label={t('blocked.reason')} value={reason} onValueChange={setReason} />
        <Button type="submit" variant="danger" disabled={!canBlock}>{t('blocked.add')}</Button>
      </form>
      <DataState query={senders} isEmpty={(items) => items.length === 0} emptyTitle="blocked.empty" emptyHint="blocked.empty_hint">
        {(items) => (
          <ul className="stack" style={{ listStyle: 'none', padding: 0, marginBlockStart: 'var(--space-4)' }}>
            {items.map((item) => (
              <li key={item.id} className="card row row--between">
                <span><strong>{item.masked_number}</strong><br /><span className="muted">{item.reason} · {formatDateTime(item.created_at, language)}</span></span>
                <Button isBusy={unblock.isPending} onClick={() => unblock.mutate(item.id)}>{t('blocked.remove')}</Button>
              </li>
            ))}
          </ul>
        )}
      </DataState>
      {dialog}
    </>
  );
}
