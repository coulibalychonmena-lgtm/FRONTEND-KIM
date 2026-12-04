/**
 * Simulateur : l'équipe teste Kim avant de publier (CDC §8.5). Aucun message réel n'est envoyé.
 * Ce que je ne fais pas : calculer la réponse (le serveur la produit, y compris les brouillons si demandé).
 */
import { useState } from 'react';
import { useI18n } from '../../../i18n/i18n';
import { describeApiError } from '../../../shared/api/describe-api-error';
import type { components } from '../../../shared/api/generated-api-types';
import { Button } from '../../../shared/ui/Button';
import { CheckboxField } from '../../../shared/ui/CheckboxField';
import { PageHeader } from '../../../shared/ui/PageHeader';
import { SelectField } from '../../../shared/ui/SelectField';
import { TextField } from '../../../shared/ui/TextField';
import { useSimulator } from './api/simulator-api';
import { WhatsAppBubble } from './WhatsAppBubble';

type Language = components['schemas']['Language'];
type Outbound = components['schemas']['WhatsAppOutbound'];
interface Turn { from: 'tester' | 'kim'; text?: string; message?: Outbound }

export function SimulatorPage() {
  const { t } = useI18n();
  const simulator = useSimulator();
  const [language, setLanguage] = useState<Language>('fr');
  const [includeDrafts, setIncludeDrafts] = useState(true);
  const [text, setText] = useState('');
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [serviceLevel, setServiceLevel] = useState<string | null>(null);

  const send = async (input: { text: string | null; buttonId: string | null; shown: string }) => {
    setTurns((previous) => [...previous, { from: 'tester', text: input.shown }]);
    const result = await simulator.mutateAsync({ session_id: sessionId, language, text: input.text, button_id: input.buttonId, include_drafts: includeDrafts });
    setSessionId(result.session_id);
    setServiceLevel(result.service_level);
    setTurns((previous) => [...previous, ...result.messages.map((message): Turn => ({ from: 'kim', message }))]);
  };
  const submit = () => { const shown = text.trim(); setText(''); void send({ text: shown, buttonId: null, shown }).catch(() => undefined); };

  return (
    <>
      <PageHeader title={t('simulator.title')} actions={<Button onClick={() => { setTurns([]); setSessionId(null); }}>{t('simulator.restart')}</Button>} />
      <p className="muted">{t('simulator.help')}</p>
      <div className="row">
        <SelectField label={t('simulator.language')} value={language} onValueChange={(value) => setLanguage(value as Language)} options={(['fr', 'en', 'ko'] as const).map((code) => ({ value: code, label: t(`language.name.${code}`) }))} />
        <CheckboxField label={t('simulator.drafts')} help={t('simulator.drafts_help')} checked={includeDrafts} onCheckedChange={setIncludeDrafts} />
      </div>
      <div className="chat-thread" role="log" aria-label={t('simulator.thread')} style={{ marginBlock: 'var(--space-4)' }}>
        {turns.map((turn, index) => turn.message
          ? <WhatsAppBubble key={index} message={turn.message} onChoose={(id) => void send({ text: null, buttonId: id, shown: id }).catch(() => undefined)} />
          : <div key={index} className="bubble bubble--out">{turn.text}</div>)}
      </div>
      {serviceLevel ? <p className="muted">{t('simulator.service_level', { level: serviceLevel })}</p> : null}
      {simulator.error ? <p className="field__error" role="alert">{describeApiError(simulator.error, t)}</p> : null}
      <form className="stack" onSubmit={(event) => { event.preventDefault(); submit(); }}>
        <TextField label={t('simulator.message')} value={text} onValueChange={setText} />
        <Button type="submit" variant="primary" isBusy={simulator.isPending} disabled={text.trim().length === 0}>{t('simulator.send')}</Button>
      </form>
    </>
  );
}
