/** Horaires jour par jour, tels que saisis dans l'administration. */
import { useI18n } from '../../../i18n/i18n';
import { formatWeekday } from '../../../shared/format/locale-formatters';
import { DataState } from '../../../shared/ui/DataState';
import { usePublicOpeningHours } from '../api/public-api';

export function OpeningHoursSection() {
  const { t, language } = useI18n();
  const hours = usePublicOpeningHours();
  return (
    <section aria-labelledby="hours-title" className="card">
      <h2 id="hours-title">{t('home.hours')}</h2>
      <DataState query={hours} isEmpty={(data) => data.days.length === 0} emptyTitle="state.empty">
        {(data) => (
          <dl className="stack" style={{ margin: 0 }}>
            {data.days.map((day) => (
              <div key={day.weekday} className="row row--between">
                <dt>{formatWeekday(day.weekday, language)}</dt>
                <dd style={{ margin: 0 }}>{day.is_open ? `${day.opens_at ?? ''} – ${day.closes_at ?? ''}` : t('home.closed')}</dd>
              </div>
            ))}
          </dl>
        )}
      </DataState>
    </section>
  );
}
