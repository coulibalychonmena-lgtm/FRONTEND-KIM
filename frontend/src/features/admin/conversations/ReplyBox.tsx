/**
 * Réponse de l'agent. Une clé d'idempotence par message : un renvoi après coupure ne crée pas de doublon.
 * Hors fenêtre de 24 h, le serveur envoie un modèle approuvé : on le dit à l'agent (CDC §6.7).
 */
import { useState } from 'react';
import { useI18n } from '../../../i18n/i18n';
import { describeApiError } from '../../../shared/api/describe-api-error';
import { Button } from '../../../shared/ui/Button';
import { TextField } from '../../../shared/ui/TextField';
import { newIdempotencyKey, useChatActions } from './api/chats-api';

export function ReplyBox({ chatId, isWindowOpen }: { chatId: string; isWindowOpen: boolean }) {
  const { t } = useI18n();
  const { reply } = useChatActions(chatId);
  const [text, setText] = useState('');
  const [idempotencyKey, setIdempotencyKey] = useState(newIdempotencyKey);
  const [failure, setFailure] = useState<string | null>(null);

  const send = async () => {
    setFailure(null);
    try {
      await reply.mutateAsync({ text: text.trim(), idempotencyKey });
      setText('');
      setIdempotencyKey(newIdempotencyKey());
    } catch (error) {
      setFailure(describeApiError(error, t));
    }
  };
  return (
    <div className="stack">
      {isWindowOpen ? null : <p className="banner" role="note">{t('chats.window_closed')}</p>}
      <TextField multiline label={t('chats.reply_label')} value={text} onValueChange={setText} />
      {failure ? <p className="field__error" role="alert">{failure}</p> : null}
      <Button variant="primary" isBusy={reply.isPending} disabled={text.trim().length === 0} onClick={() => void send()}>{t('chats.send')}</Button>
    </div>
  );
}
