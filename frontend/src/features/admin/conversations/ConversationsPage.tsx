/** Conversations WhatsApp à reprendre (signalées). Les numéros sont masqués par le serveur (donnée personnelle). */
import { Link } from 'react-router-dom';
import { useI18n } from '../../../i18n/i18n';
import { formatDateTime } from '../../../shared/format/locale-formatters';
import { DataState } from '../../../shared/ui/DataState';
import { PageHeader } from '../../../shared/ui/PageHeader';
import { StatusBadge } from '../../../shared/ui/StatusBadge';
import { useFlaggedChats } from './api/chats-api';

export function ConversationsPage() {
  const { t, language } = useI18n();
  const chats = useFlaggedChats();
  return (
    <>
      <PageHeader title={t('chats.title')} />
      <DataState query={chats} isEmpty={(page) => page.items.length === 0} emptyTitle="chats.empty" emptyHint="chats.empty_hint">
        {(page) => (
          <ul className="stack" style={{ listStyle: 'none', padding: 0 }}>
            {page.items.map((chat) => (
              <li key={chat.id}>
                <Link className="card card--link stack" to={`/admin/conversations/${chat.id}`}>
                  <div className="row row--between"><strong>{chat.contact_label}</strong><StatusBadge label={t(`chats.state.${chat.state}`)} tone={chat.state === 'human' ? 'success' : 'warning'} /></div>
                  <span>{chat.last_message_preview}</span>
                  <span className="muted">{formatDateTime(chat.last_message_at, language)}{chat.flagged_reason ? ` · ${chat.flagged_reason}` : ''}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </DataState>
    </>
  );
}
