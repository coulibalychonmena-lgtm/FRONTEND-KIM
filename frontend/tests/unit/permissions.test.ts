import { describe, expect, it } from 'vitest';
import { ADMIN_NAV, canAccess } from '../../src/features/auth/permissions';

describe('droits par rôle (CDC §9.1)', () => {
  it('un Éditeur ne voit ni les réglages ni les conversations', () => {
    expect(canAccess('editor', 'settings')).toBe(false);
    expect(canAccess('editor', 'conversations')).toBe(false);
    expect(canAccess('editor', 'content')).toBe(true);
  });

  it('un Agent traite les demandes et les blocages mais ne modifie pas les contenus', () => {
    expect(canAccess('agent', 'requests')).toBe(true);
    expect(canAccess('agent', 'blocked')).toBe(true);
    expect(canAccess('agent', 'content')).toBe(false);
  });

  it('l’Administrateur voit tous les écrans', () => {
    expect(ADMIN_NAV.every((item) => canAccess('administrator', item.screen))).toBe(true);
  });

  it('sans rôle, aucun écran', () => {
    expect(canAccess(undefined, 'today')).toBe(false);
  });
});
