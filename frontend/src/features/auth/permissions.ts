/**
 * Qui voit quel écran (CDC §9.1 et §9.2). ATTENTION : ceci ne fait que masquer les écrans interdits ;
 * la vraie protection est celle du serveur (guide principe 1, règle de moindre droit).
 * Qui m'appelle : AdminShell (menu), RequireScreen (garde de route).
 */
import type { Role } from '../../shared/api/auth-session';
import type { TranslationKey } from '../../i18n/translate';

export type AdminScreen =
  | 'today' | 'content' | 'information' | 'messages' | 'unanswered' | 'simulator'
  | 'requests' | 'conversations' | 'blocked' | 'settings' | 'usage' | 'audit' | 'trash';

const EVERYONE: Role[] = ['administrator', 'editor', 'agent'];
const EDITORS: Role[] = ['administrator', 'editor'];
const AGENTS: Role[] = ['administrator', 'agent'];
const ADMINISTRATOR_ONLY: Role[] = ['administrator'];

const SCREEN_ROLES: Record<AdminScreen, Role[]> = {
  today: EVERYONE,
  content: EDITORS, information: EDITORS, messages: EDITORS, unanswered: EDITORS, simulator: EDITORS, trash: EDITORS,
  requests: AGENTS, conversations: AGENTS, blocked: AGENTS,
  settings: ADMINISTRATOR_ONLY, usage: ADMINISTRATOR_ONLY, audit: ADMINISTRATOR_ONLY,
};

interface AdminNavItem { screen: AdminScreen; path: string; label: TranslationKey }

export const ADMIN_NAV: readonly AdminNavItem[] = [
  { screen: 'today', path: '/admin', label: 'nav.today' },
  { screen: 'requests', path: '/admin/demandes', label: 'nav.requests' },
  { screen: 'conversations', path: '/admin/conversations', label: 'nav.conversations' },
  { screen: 'content', path: '/admin/contenus', label: 'nav.content' },
  { screen: 'information', path: '/admin/informations', label: 'nav.information' },
  { screen: 'messages', path: '/admin/messages', label: 'nav.messages' },
  { screen: 'unanswered', path: '/admin/questions', label: 'nav.unanswered' },
  { screen: 'simulator', path: '/admin/simulateur', label: 'nav.simulator' },
  { screen: 'blocked', path: '/admin/blocages', label: 'nav.blocked' },
  { screen: 'settings', path: '/admin/reglages', label: 'nav.settings' },
  { screen: 'usage', path: '/admin/consommation', label: 'nav.usage' },
  { screen: 'audit', path: '/admin/journal', label: 'nav.audit' },
  { screen: 'trash', path: '/admin/corbeille', label: 'nav.trash' },
];

export function canAccess(role: Role | undefined, screen: AdminScreen): boolean {
  return role !== undefined && SCREEN_ROLES[screen].includes(role);
}
