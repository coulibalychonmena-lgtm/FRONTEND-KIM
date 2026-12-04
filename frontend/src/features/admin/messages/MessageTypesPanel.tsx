/** Messages types (accueil, hors horaires, au revoir…) dans chaque langue. Rétablir la valeur d'usine = niveau 2. */
import { useState } from 'react';
import { useI18n } from '../../../i18n/i18n';
import { describeApiError } from '../../../shared/api/describe-api-error';
import type { components } from '../../../shared/api/generated-api-types';
import { Button } from '../../../shared/ui/Button';
import { DataState } from '../../../shared/ui/DataState';
import { StatusBadge } from '../../../shared/ui/StatusBadge';
import { TextField } from '../../../shared/ui/TextField';
import { useSensitiveAction } from '../shared/useSensitiveAction';
import { useMessageTypeActions, useMessageTypes, type MessageType } from './api/messages-api';

type Language = components['schemas']['Language'];

function MessageTypeRow({ message }: { message: MessageType }) {
  const { t } = useI18n();
  const { save, factoryReset } = useMessageTypeActions();
  const { ask, dialog } = useSensitiveAction();
  const [text, setText] = useState(message.text);
  return (
    <li className="card stack">
      <div className="row row--between"><strong>{message.label}</strong>{message.is_factory_default ? <StatusBadge label={t('messages.factory')} /> : null}</div>
      <TextField multiline label={t('messages.text')} help={t('messages.text_help')} value={text} onValueChange={setText} />
      {save.error ? <p className="field__error" role="alert">{describeApiError(save.error, t)}</p> : null}
      <div className="row">
        <Button variant="primary" isBusy={save.isPending} disabled={text === message.text} onClick={() => save.mutate({ key: message.key, language: message.language, text })}>{t('content.save')}</Button>
        <Button disabled={message.is_factory_default} onClick={() => ask({
          level: 2, action: 'factory_default_restore', objectId: `${message.key}:${message.language}`, objectName: message.label, requiresTypedName: false,
          consequence: 'messages.reset_consequence', confirmLabel: 'messages.reset_confirm',
          onConfirm: async (ticket) => { await factoryReset({ key: message.key, language: message.language, ticket }); },
        })}>{t('messages.reset')}</Button>
      </div>
      {dialog}
    </li>
  );
}

export function MessageTypesPanel({ language }: { language: Language }) {
  const messages = useMessageTypes();
  return (
    <DataState query={messages} isEmpty={(items) => items.filter((item) => item.language === language).length === 0} emptyTitle="messages.empty">
      {(items) => (
        <ul className="stack" style={{ listStyle: 'none', padding: 0 }}>
          {items.filter((item) => item.language === language).map((item) => <MessageTypeRow key={`${item.key}-${item.language}-${item.text}`} message={item} />)}
        </ul>
      )}
    </DataState>
  );
}
