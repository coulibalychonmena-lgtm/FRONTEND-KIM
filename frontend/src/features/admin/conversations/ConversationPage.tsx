/**
 * Une conversation : lire, reprendre la main (Kim se tait), répondre, rendre la main.
 * Reprendre = niveau 2 avec ticket ; rendre = niveau 1 (réversible : on peut reprendre la main).
 */
import { Link, useParams } from 'react-router-dom';
import { useI18n } from '../../../i18n/i18n';
import { sessionStore } from '../../../shared/api/auth-session';
import { useStore } from '../../../shared/hooks/create-store';
import { Button } from '../../../shared/ui/Button';
import { DataState } from '../../../shared/ui/DataState';
import { PageHeader } from '../../../shared/ui/PageHeader';
import { useSensitiveAction } from '../shared/useSensitiveAction';
import { useChat, useChatActions, useChatMessages } from './api/chats-api';
import { ContactDataPanel } from './ContactDataPanel';
import { MessageThread } from './MessageThread';
import { ReplyBox } from './ReplyBox';

export function ConversationPage() {
  const { t } = useI18n();
  const { id = '' } = useParams();
  const { user } = useStore(sessionStore);
  const chat = useChat(id);
  const messages = useChatMessages(id);
  const { takeOver, release } = useChatActions(id);
  const { ask, dialog } = useSensitiveAction();

  return (
    <>
      <PageHeader title={t('chats.detail_title')} actions={<Link to="/admin/conversations">{t('chats.back')}</Link>} />
      <DataState query={chat} emptyTitle="state.empty">
        {(summary) => (
          <div className="stack">
            <h2>{summary.contact_label}</h2>
            <DataState query={messages} isEmpty={(data) => data.pages[0]?.items.length === 0} emptyTitle="chats.no_messages">
              {(data) => (
                <>
                  {messages.hasNextPage ? <Button onClick={() => void messages.fetchNextPage()}>{t('chats.older')}</Button> : null}
                  <MessageThread messages={data.pages.flatMap((page) => page.items)} />
                </>
              )}
            </DataState>
            {summary.state === 'human' ? (
              <>
                <ReplyBox chatId={id} isWindowOpen={summary.window_open} />
                <Button onClick={() => ask({
                  level: 1, action: null, objectId: id, objectName: summary.contact_label, requiresTypedName: false,
                  consequence: 'chats.release_consequence', confirmLabel: 'chats.release_confirm',
                  onConfirm: async () => { await release.mutateAsync(); },
                })}>{t('chats.release')}</Button>
              </>
            ) : (
              <Button variant="primary" onClick={() => ask({
                level: 2, action: 'chat_takeover', objectId: id, objectName: summary.contact_label, requiresTypedName: false,
                consequence: 'chats.takeover_consequence', confirmLabel: 'chats.takeover_confirm',
                onConfirm: async (ticket) => { await takeOver.mutateAsync(ticket); },
              })}>{t('chats.takeover')}</Button>
            )}
            {user?.role === 'administrator' ? <ContactDataPanel contactId={summary.contact_id} contactLabel={summary.contact_label} /> : null}
            {dialog}
          </div>
        )}
      </DataState>
    </>
  );
}
