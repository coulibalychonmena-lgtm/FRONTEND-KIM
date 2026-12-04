/** « Messages et boutons » : messages types par langue et menus WhatsApp. */
import { useState } from 'react';
import { useI18n } from '../../../i18n/i18n';
import type { components } from '../../../shared/api/generated-api-types';
import { DataState } from '../../../shared/ui/DataState';
import { PageHeader } from '../../../shared/ui/PageHeader';
import { Tabs } from '../../../shared/ui/Tabs';
import { useWhatsAppMenus } from './api/messages-api';
import { MenuEditor } from './MenuEditor';
import { MessageTypesPanel } from './MessageTypesPanel';

type Language = components['schemas']['Language'];
const LANGUAGES: readonly Language[] = ['fr', 'en', 'ko'];

export function MessagesPage() {
  const { t } = useI18n();
  const [tab, setTab] = useState('messages');
  const [language, setLanguage] = useState<Language>('fr');
  const menus = useWhatsAppMenus();
  return (
    <>
      <PageHeader title={t('messages.title')} />
      <Tabs activeId={tab} onChange={setTab} tabs={[{ id: 'messages', label: t('messages.tab_messages') }, { id: 'menus', label: t('messages.tab_menus') }]}>
        {tab === 'messages' ? (
          <div className="stack">
            <Tabs activeId={language} onChange={(id) => setLanguage(id as Language)} tabs={LANGUAGES.map((code) => ({ id: code, label: t(`language.name.${code}`) }))}>
              <MessageTypesPanel language={language} />
            </Tabs>
          </div>
        ) : (
          <DataState query={menus} isEmpty={(items) => items.length === 0} emptyTitle="messages.empty">
            {(items) => <div className="stack">{items.map((menu) => <MenuEditor key={`${menu.id}-${menu.entries.length}`} menu={menu} />)}</div>}
          </DataState>
        )}
      </Tabs>
    </>
  );
}
