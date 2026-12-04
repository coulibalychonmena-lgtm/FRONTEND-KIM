/**
 * Table des écrans. Chaque écran est chargé à la demande (guide F-9) : le public ne télécharge jamais
 * le code de l'administration, et chaque page d'administration ne charge que son propre morceau.
 */
import type { ComponentType } from 'react';
import { Navigate, createBrowserRouter, type RouteObject } from 'react-router-dom';
import { RequireScreen } from '../features/auth/components/RequireScreen';
import type { AdminScreen } from '../features/auth/permissions';
import { PublicShell } from './PublicShell';

const guarded = (screen: AdminScreen, load: () => Promise<{ Component: ComponentType }>): RouteObject['lazy'] => async () => {
  const { Component } = await load();
  return { Component: () => <RequireScreen screen={screen}><Component /></RequireScreen> };
};

const adminChildren: RouteObject[] = [
  { index: true, lazy: guarded('today', async () => ({ Component: (await import('../features/admin/today/TodayPage')).TodayPage })) },
  { path: 'demandes', lazy: guarded('requests', async () => ({ Component: (await import('../features/admin/requests/RequestsPage')).RequestsPage })) },
  { path: 'demandes/:id', lazy: guarded('requests', async () => ({ Component: (await import('../features/admin/requests/RequestDetailPage')).RequestDetailPage })) },
  { path: 'conversations', lazy: guarded('conversations', async () => ({ Component: (await import('../features/admin/conversations/ConversationsPage')).ConversationsPage })) },
  { path: 'conversations/:id', lazy: guarded('conversations', async () => ({ Component: (await import('../features/admin/conversations/ConversationPage')).ConversationPage })) },
  { path: 'contenus', element: <Navigate to="/admin/contenus/rooms" replace /> },
  { path: 'contenus/:resource', lazy: guarded('content', async () => ({ Component: (await import('../features/admin/content/ContentListPage')).ContentListPage })) },
  { path: 'contenus/:resource/:id', lazy: guarded('content', async () => ({ Component: (await import('../features/admin/content/ContentEditorPage')).ContentEditorPage })) },
  { path: 'informations', lazy: guarded('information', async () => ({ Component: (await import('../features/admin/information/InformationPage')).InformationPage })) },
  { path: 'messages', lazy: guarded('messages', async () => ({ Component: (await import('../features/admin/messages/MessagesPage')).MessagesPage })) },
  { path: 'questions', lazy: guarded('unanswered', async () => ({ Component: (await import('../features/admin/unanswered/UnansweredPage')).UnansweredPage })) },
  { path: 'simulateur', lazy: guarded('simulator', async () => ({ Component: (await import('../features/admin/simulator/SimulatorPage')).SimulatorPage })) },
  { path: 'blocages', lazy: guarded('blocked', async () => ({ Component: (await import('../features/admin/blocked/BlockedPage')).BlockedPage })) },
  { path: 'reglages', lazy: guarded('settings', async () => ({ Component: (await import('../features/admin/settings/SettingsPage')).SettingsPage })) },
  { path: 'consommation', lazy: guarded('usage', async () => ({ Component: (await import('../features/admin/usage/UsagePage')).UsagePage })) },
  { path: 'journal', lazy: guarded('audit', async () => ({ Component: (await import('../features/admin/audit/AuditPage')).AuditPage })) },
  { path: 'corbeille', lazy: guarded('trash', async () => ({ Component: (await import('../features/admin/trash/TrashPage')).TrashPage })) },
];

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <PublicShell />,
    children: [
      { index: true, lazy: async () => ({ Component: (await import('../features/public/components/HomePage')).HomePage }) },
      { path: 'confidentialite', lazy: async () => { const { LegalPage } = await import('../features/public/components/LegalPage'); return { Component: () => <LegalPage slug="privacy" /> }; } },
      { path: 'mentions-legales', lazy: async () => { const { LegalPage } = await import('../features/public/components/LegalPage'); return { Component: () => <LegalPage slug="legal-notice" /> }; } },
    ],
  },
  { path: '/admin/connexion', lazy: async () => ({ Component: (await import('../features/auth/components/LoginPage')).LoginPage }) },
  { path: '/admin', lazy: async () => ({ Component: (await import('./AdminShell')).AdminShell }), children: adminChildren },
  { path: '*', element: <Navigate to="/" replace /> },
];

export const createAppRouter = () => createBrowserRouter(routes);
