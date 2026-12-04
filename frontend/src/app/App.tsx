/** Racine : langue, cache de requêtes, filet de sécurité, routeur. Aucun état métier ici. */
import { QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { RouterProvider } from 'react-router-dom';
import { I18nProvider, useI18n } from '../i18n/i18n';
import { createAppQueryClient } from '../shared/api/query-client';
import { ErrorBoundary } from '../shared/ui/ErrorBoundary';
import { createAppRouter } from './routes';

function Guarded() {
  const { t } = useI18n();
  const [router] = useState(createAppRouter);
  return <ErrorBoundary title={t('errors.unknown')} retryLabel={t('state.retry')}><RouterProvider router={router} /></ErrorBoundary>;
}

export function App() {
  const [queryClient] = useState(createAppQueryClient);
  return (
    <I18nProvider>
      <QueryClientProvider client={queryClient}><Guarded /></QueryClientProvider>
    </I18nProvider>
  );
}
