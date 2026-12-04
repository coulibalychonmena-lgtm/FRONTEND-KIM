/** Fil de messages WhatsApp (plus ancien en haut). Annonce l'arrivée de nouveaux messages (role=log). */
import { useI18n } from '../../../i18n/i18n';
import type { components } from '../../../shared/api/generated-api-types';
import { formatDateTime } from '../../../shared/format/locale-formatters';

type ChatMessage = components['schemas']['ChatMessage'];

export function MessageThread({ messages }: { messages: ChatMessage[] }) {
  const { t, language } = useI18n();
  const chronological = [...messages].reverse();
  return (
    <div className="chat-thread" role="log" aria-label={t('chats.thread')}>
      {chronological.map((message) => (
        <div key={message.id} className={`bubble${message.author === 'user' ? '' : ' bubble--out'}`}>
          <span className="bubble__meta">{t(`chats.author.${message.author}`)} · {formatDateTime(message.sent_at, language)}{message.delivery === 'failed' ? ` · ${t('chats.delivery_failed')}` : ''}</span>
          {message.kind === 'text' ? message.text : `${t(`chats.kind.${message.kind}`)}${message.text ? ` — ${message.text}` : ''}`}
        </div>
      ))}
    </div>
  );
}
