/**
 * Les quatre états d'un écran de données (guide F-5) : chargement, vide, erreur, succès.
 *
 * À quoi je sers : ne jamais montrer d'écran blanc ni de message technique.
 * Qui m'appelle : tous les écrans qui lisent l'API.
 * Ce que je ne fais pas : lire les données (le cache de requêtes s'en charge).
 */
import type { ReactNode } from 'react';
import { useI18n } from '../../i18n/i18n';
import type { TranslationKey } from '../../i18n/translate';
import { describeApiError } from '../api/describe-api-error';
import { Button } from './Button';
import { Skeleton } from './Skeleton';

interface DataStateProps<Data> {
  query: { data: Data | undefined; isPending: boolean; error: unknown; refetch: () => unknown };
  isEmpty?: (data: Data) => boolean;
  emptyTitle: TranslationKey;
  emptyHint?: TranslationKey;
  emptyAction?: ReactNode;
  children: (data: Data) => ReactNode;
}

export function DataState<Data>({ query, isEmpty, emptyTitle, emptyHint, emptyAction, children }: DataStateProps<Data>) {
  const { t } = useI18n();
  if (query.isPending) {
    return (
      <div role="status" aria-busy="true">
        <span className="visually-hidden">{t('state.loading')}</span>
        <Skeleton />
      </div>
    );
  }
  if (query.error || query.data === undefined) {
    return (
      <div className="state-box" role="alert">
        <p>{describeApiError(query.error, t)}</p>
        <Button variant="primary" onClick={() => void query.refetch()}>{t('state.retry')}</Button>
      </div>
    );
  }
  if (isEmpty?.(query.data)) {
    return (
      <div className="state-box">
        <h2>{t(emptyTitle)}</h2>
        {emptyHint ? <p className="muted">{t(emptyHint)}</p> : null}
        {emptyAction}
      </div>
    );
  }
  return <>{children(query.data)}</>;
}
