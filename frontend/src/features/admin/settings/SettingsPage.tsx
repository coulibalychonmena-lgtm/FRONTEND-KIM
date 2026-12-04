/** Réglages (Administrateur) : six onglets. Le serveur applique les droits ; l'écran masque simplement ce qui est interdit. */
import { useState } from 'react';
import { useI18n } from '../../../i18n/i18n';
import { PageHeader } from '../../../shared/ui/PageHeader';
import { Tabs } from '../../../shared/ui/Tabs';
import { AiModelsPanel } from './AiModelsPanel';
import { ChannelPanel } from './ChannelPanel';
import { DataPanel } from './DataPanel';
import { QuotasPanel } from './QuotasPanel';
import { SecretsPanel } from './SecretsPanel';
import { StaffPanel } from './StaffPanel';

export function SettingsPage() {
  const { t } = useI18n();
  const [tab, setTab] = useState('quotas');
  return (
    <>
      <PageHeader title={t('settings.title')} />
      <Tabs activeId={tab} onChange={setTab} tabs={[
        { id: 'quotas', label: t('settings.tab_quotas') }, { id: 'channel', label: t('settings.tab_channel') }, { id: 'ai', label: t('settings.tab_ai') },
        { id: 'secrets', label: t('settings.tab_secrets') }, { id: 'staff', label: t('settings.tab_staff') }, { id: 'data', label: t('settings.tab_data') },
      ]}>
        {tab === 'quotas' ? <QuotasPanel /> : null}
        {tab === 'channel' ? <ChannelPanel /> : null}
        {tab === 'ai' ? <AiModelsPanel /> : null}
        {tab === 'secrets' ? <SecretsPanel /> : null}
        {tab === 'staff' ? <StaffPanel /> : null}
        {tab === 'data' ? <DataPanel /> : null}
      </Tabs>
    </>
  );
}
