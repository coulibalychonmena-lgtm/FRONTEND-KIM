/** Questions sans réponse : on peut en faire une fiche (question fréquente) ou les écarter. */
import { Link } from 'react-router-dom';
import { useI18n } from '../../../i18n/i18n';
import { formatDateTime } from '../../../shared/format/locale-formatters';
import { Button } from '../../../shared/ui/Button';
import { DataState } from '../../../shared/ui/DataState';
import { PageHeader } from '../../../shared/ui/PageHeader';
import { useDismissQuestion, useUnansweredQuestions } from './api/unanswered-api';

export function UnansweredPage() {
  const { t, language } = useI18n();
  const questions = useUnansweredQuestions();
  const dismiss = useDismissQuestion();
  return (
    <>
      <PageHeader title={t('unanswered.title')} />
      <p className="muted">{t('unanswered.help')}</p>
      <DataState query={questions} isEmpty={(page) => page.items.length === 0} emptyTitle="unanswered.empty" emptyHint="unanswered.empty_hint">
        {(page) => (
          <ul className="stack" style={{ listStyle: 'none', padding: 0 }}>
            {page.items.map((item) => (
              <li key={item.id} className="card stack">
                <strong>{item.text}</strong>
                <span className="muted">{t('unanswered.times', { count: item.occurrences })} · {formatDateTime(item.last_asked_at, language)}</span>
                <div className="row">
                  <Link className="button button--primary" to={`/admin/contenus/faq-entries/nouveau?question=${encodeURIComponent(item.text)}`}>{t('unanswered.create')}</Link>
                  <Button isBusy={dismiss.isPending} onClick={() => dismiss.mutate(item.id)}>{t('unanswered.dismiss')}</Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </DataState>
    </>
  );
}
