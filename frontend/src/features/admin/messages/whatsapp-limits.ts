/**
 * Limites imposées par la plateforme WhatsApp (pas par le Centre) : elles ne peuvent donc pas être réglées dans
 * l'administration. Source : documentation WhatsApp Cloud API, messages interactifs (CDC §6.3).
 * Le serveur applique les mêmes limites ; ici on aide la personne à ne pas les dépasser.
 */
const MAX_REPLY_BUTTONS = 3;
const MAX_BUTTON_TITLE_LENGTH = 20;
const MAX_LIST_ROWS = 10;
const MAX_LIST_ROW_TITLE_LENGTH = 24;

type MenuKind = 'buttons' | 'list';

export function maxEntries(kind: MenuKind): number {
  return kind === 'buttons' ? MAX_REPLY_BUTTONS : MAX_LIST_ROWS;
}

export function maxTitleLength(kind: MenuKind): number {
  return kind === 'buttons' ? MAX_BUTTON_TITLE_LENGTH : MAX_LIST_ROW_TITLE_LENGTH;
}
