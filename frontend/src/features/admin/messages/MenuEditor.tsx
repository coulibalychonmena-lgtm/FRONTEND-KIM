/**
 * Éditeur d'un menu à boutons WhatsApp. Limites de la plateforme affichées (compteurs), aperçu en direct.
 * Ce que je ne fais pas : décider de ce que fait chaque bouton (les actions viennent du serveur).
 */
import { useState } from 'react';
import { useI18n } from '../../../i18n/i18n';
import { describeApiError } from '../../../shared/api/describe-api-error';
import { Button } from '../../../shared/ui/Button';
import { SelectField } from '../../../shared/ui/SelectField';
import { TextField } from '../../../shared/ui/TextField';
import { WhatsAppBubble } from '../simulator/WhatsAppBubble';
import { useSaveMenu, type MenuEntry, type WhatsAppMenu } from './api/messages-api';
import { maxEntries, maxTitleLength } from './whatsapp-limits';

const LANGUAGES = ['fr', 'en', 'ko'] as const;

export function MenuEditor({ menu }: { menu: WhatsAppMenu }) {
  const { t, language } = useI18n();
  const save = useSaveMenu(menu.id);
  const [entries, setEntries] = useState<MenuEntry[]>(menu.entries);
  const limit = maxTitleLength(menu.kind);
  const isOverLimit = entries.some((entry) => LANGUAGES.some((code) => entry.titles[code].length > limit));
  const patch = (id: string, change: Partial<MenuEntry>) => setEntries(entries.map((entry) => (entry.id === id ? { ...entry, ...change } : entry)));
  const preview = {
    kind: menu.kind, body: menu.name, list_button_label: t('menus.list_button'),
    buttons: entries.map((entry) => ({ id: entry.id, title: entry.titles[language] })),
    rows: entries.map((entry) => ({ id: entry.id, title: entry.titles[language] })),
  } as const;

  return (
    <section className="card stack" aria-labelledby={`menu-${menu.id}`}>
      <h3 id={`menu-${menu.id}`}>{menu.name}</h3>
      {entries.map((entry, index) => (
        <fieldset key={entry.id} className="stack">
          <legend>{t('menus.entry', { number: index + 1 })}</legend>
          {LANGUAGES.map((code) => (
            <TextField key={code} label={t('menus.title_in', { language: t(`language.name.${code}`) })} value={entry.titles[code]} help={t('menus.counter', { count: entry.titles[code].length, max: limit })} error={entry.titles[code].length > limit ? t('menus.too_long', { max: limit }) : null} onValueChange={(value) => patch(entry.id, { titles: { ...entry.titles, [code]: value } })} />
          ))}
          <SelectField label={t('menus.action')} value={entry.action} options={menu.available_actions} onValueChange={(action) => patch(entry.id, { action })} />
          <Button onClick={() => setEntries(entries.filter((item) => item.id !== entry.id))}>{t('menus.remove')}</Button>
        </fieldset>
      ))}
      <Button disabled={entries.length >= maxEntries(menu.kind)} onClick={() => setEntries([...entries, { id: crypto.randomUUID(), action: menu.available_actions[0]?.value ?? '', titles: { fr: '', en: '', ko: '' } }])}>{t('menus.add')}</Button>
      <p className="muted">{t('menus.limit', { max: maxEntries(menu.kind) })}</p>
      <div className="chat-thread" aria-label={t('menus.preview')}><WhatsAppBubble message={preview} /></div>
      {save.error ? <p className="field__error" role="alert">{describeApiError(save.error, t)}</p> : null}
      {save.isSuccess ? <p role="status" className="badge badge--success">{t('content.saved')}</p> : null}
      <Button variant="primary" isBusy={save.isPending} disabled={isOverLimit || entries.length === 0} onClick={() => save.mutate(entries)}>{t('content.save')}</Button>
    </section>
  );
}
