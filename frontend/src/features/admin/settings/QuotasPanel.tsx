/** Quotas, seuils d'alerte et comportement à saturation : la liste et les bornes viennent du serveur (CDC §6.6). */
import { useState } from 'react';
import { useI18n } from '../../../i18n/i18n';
import { describeApiError } from '../../../shared/api/describe-api-error';
import { Button } from '../../../shared/ui/Button';
import { CheckboxField } from '../../../shared/ui/CheckboxField';
import { DataState } from '../../../shared/ui/DataState';
import { SelectField } from '../../../shared/ui/SelectField';
import { TextField } from '../../../shared/ui/TextField';
import { useSaveSetting, useSettings, type Setting, type SettingValue } from './api/settings-api';

function SettingRow({ setting }: { setting: Setting }) {
  const { t } = useI18n();
  const save = useSaveSetting();
  const [value, setValue] = useState<SettingValue>(setting.value);
  const common = { label: setting.label, help: setting.help };
  return (
    <li className="card stack">
      {setting.kind === 'boolean' ? <CheckboxField {...common} checked={value === true} onCheckedChange={setValue} /> : null}
      {setting.kind === 'choice' ? <SelectField {...common} value={String(value)} options={setting.choices ?? []} onValueChange={setValue} /> : null}
      {setting.kind === 'integer' ? <TextField {...common} type="number" inputMode="numeric" min={setting.min ?? undefined} max={setting.max ?? undefined} value={String(value)} onValueChange={(text) => setValue(text === '' ? 0 : Number(text))} /> : null}
      {setting.unit ? <span className="muted">{setting.unit}</span> : null}
      {save.error ? <p className="field__error" role="alert">{describeApiError(save.error, t)}</p> : null}
      {save.isSuccess ? <p role="status" className="badge badge--success">{t('content.saved')}</p> : null}
      <Button variant="primary" isBusy={save.isPending} disabled={value === setting.value} onClick={() => save.mutate({ key: setting.key, value })}>{t('content.save')}</Button>
    </li>
  );
}

export function QuotasPanel() {
  const settings = useSettings();
  return (
    <DataState query={settings} isEmpty={(items) => items.length === 0} emptyTitle="state.empty">
      {(items) => {
        const groups = [...new Set(items.map((item) => item.group))];
        return (
          <div className="stack">
            {groups.map((group) => (
              <section key={group} className="stack" aria-label={group}>
                <h2>{group}</h2>
                <ul className="stack" style={{ listStyle: 'none', padding: 0 }}>{items.filter((item) => item.group === group).map((item) => <SettingRow key={`${item.key}-${String(item.value)}`} setting={item} />)}</ul>
              </section>
            ))}
          </div>
        );
      }}
    </DataState>
  );
}
