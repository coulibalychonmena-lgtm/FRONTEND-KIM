/** Coordonnées et textes de présentation du Centre. Modifiés ici, ils changent sur le site ET dans les réponses de Kim. */
import { useState } from 'react';
import { useI18n } from '../../../i18n/i18n';
import { describeApiError } from '../../../shared/api/describe-api-error';
import { Button } from '../../../shared/ui/Button';
import { DataState } from '../../../shared/ui/DataState';
import { TextField } from '../../../shared/ui/TextField';
import { useCenterInformation, useSaveCenterInformation, type CenterInformation } from './api/information-api';

type TextKey = 'name' | 'address' | 'phone' | 'email' | 'whatsapp_number' | 'mission' | 'vision' | 'director_message';
const TEXT_FIELDS: readonly { key: TextKey; multiline: boolean }[] = [
  { key: 'name', multiline: false }, { key: 'address', multiline: false }, { key: 'phone', multiline: false }, { key: 'email', multiline: false },
  { key: 'whatsapp_number', multiline: false }, { key: 'mission', multiline: true }, { key: 'vision', multiline: true }, { key: 'director_message', multiline: true },
];

function Form({ initial }: { initial: CenterInformation }) {
  const { t } = useI18n();
  const save = useSaveCenterInformation();
  const [draft, setDraft] = useState<CenterInformation>(initial);
  return (
    <form className="stack" onSubmit={(event) => { event.preventDefault(); save.mutate(draft); }}>
      {TEXT_FIELDS.map(({ key, multiline }) => (
        <TextField key={key} multiline={multiline} label={t(`info.field.${key}`)} help={t(`info.help.${key}`)} value={draft[key]} onValueChange={(value) => setDraft({ ...draft, [key]: value })} />
      ))}
      {draft.social_links.map((link, index) => (
        <TextField key={link.network} label={t('info.social', { network: link.network })} value={link.url} onValueChange={(url) => setDraft({ ...draft, social_links: draft.social_links.map((item, position) => (position === index ? { ...item, url } : item)) })} />
      ))}
      {save.error ? <p className="field__error" role="alert">{describeApiError(save.error, t)}</p> : null}
      {save.isSuccess ? <p role="status" className="badge badge--success">{t('content.saved')}</p> : null}
      <Button type="submit" variant="primary" isBusy={save.isPending}>{t('content.save')}</Button>
    </form>
  );
}

export function CenterInformationForm() {
  const information = useCenterInformation();
  return <DataState query={information} emptyTitle="state.empty">{(data) => <Form initial={data} />}</DataState>;
}
