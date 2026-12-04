/** « Informations du Centre » : coordonnées, horaires, fonds d'accueil. */
import { useState } from 'react';
import { useI18n } from '../../../i18n/i18n';
import { PageHeader } from '../../../shared/ui/PageHeader';
import { Tabs } from '../../../shared/ui/Tabs';
import { BackgroundSlot } from './BackgroundSlot';
import { CenterInformationForm } from './CenterInformationForm';
import { OpeningHoursForm } from './OpeningHoursForm';

const BACKGROUND_SLOTS = [1, 2, 3] as const;

export function InformationPage() {
  const { t } = useI18n();
  const [tab, setTab] = useState('center');
  return (
    <>
      <PageHeader title={t('info.title')} />
      <Tabs activeId={tab} onChange={setTab} tabs={[{ id: 'center', label: t('info.tab_center') }, { id: 'hours', label: t('info.tab_hours') }, { id: 'backgrounds', label: t('info.tab_backgrounds') }]}>
        {tab === 'center' ? <CenterInformationForm /> : null}
        {tab === 'hours' ? <OpeningHoursForm /> : null}
        {tab === 'backgrounds' ? <div className="grid">{BACKGROUND_SLOTS.map((slot) => <BackgroundSlot key={slot} slot={slot} />)}</div> : null}
      </Tabs>
    </>
  );
}
