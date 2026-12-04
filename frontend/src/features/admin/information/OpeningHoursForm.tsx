/** Horaires d'ouverture, jour par jour. Les heures s'écrivent HH:MM ; le serveur signale toute incohérence. */
import { useState } from 'react';
import { useI18n } from '../../../i18n/i18n';
import { describeApiError } from '../../../shared/api/describe-api-error';
import { formatWeekday } from '../../../shared/format/locale-formatters';
import { Button } from '../../../shared/ui/Button';
import { CheckboxField } from '../../../shared/ui/CheckboxField';
import { DataState } from '../../../shared/ui/DataState';
import { TextField } from '../../../shared/ui/TextField';
import { useOpeningHours, useSaveOpeningHours, type OpeningHours } from './api/information-api';

function Form({ initial }: { initial: OpeningHours }) {
  const { t, language } = useI18n();
  const save = useSaveOpeningHours();
  const [days, setDays] = useState(initial.days);
  const change = (weekday: number, patch: Partial<OpeningHours['days'][number]>) => setDays(days.map((day) => (day.weekday === weekday ? { ...day, ...patch } : day)));
  return (
    <form className="stack" onSubmit={(event) => { event.preventDefault(); save.mutate({ days }); }}>
      {days.map((day) => (
        <fieldset key={day.weekday} className="card stack">
          <legend>{formatWeekday(day.weekday, language)}</legend>
          <CheckboxField label={t('hours.open')} checked={day.is_open} onCheckedChange={(is_open) => change(day.weekday, { is_open })} />
          {day.is_open ? (
            <div className="row">
              <TextField label={t('hours.opens_at')} type="time" value={day.opens_at ?? ''} onValueChange={(opens_at) => change(day.weekday, { opens_at })} />
              <TextField label={t('hours.closes_at')} type="time" value={day.closes_at ?? ''} onValueChange={(closes_at) => change(day.weekday, { closes_at })} />
            </div>
          ) : null}
        </fieldset>
      ))}
      {save.error ? <p className="field__error" role="alert">{describeApiError(save.error, t)}</p> : null}
      {save.isSuccess ? <p role="status" className="badge badge--success">{t('content.saved')}</p> : null}
      <Button type="submit" variant="primary" isBusy={save.isPending}>{t('content.save')}</Button>
    </form>
  );
}

export function OpeningHoursForm() {
  const hours = useOpeningHours();
  return <DataState query={hours} emptyTitle="state.empty">{(data) => <Form initial={data} />}</DataState>;
}
