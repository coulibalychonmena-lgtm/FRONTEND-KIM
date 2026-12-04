import { describe, expect, it } from 'vitest';
import { buildWhatsAppLink } from '../../src/features/public/whatsapp-link';
import { maxEntries, maxTitleLength } from '../../src/features/admin/messages/whatsapp-limits';

describe('lien WhatsApp', () => {
  it('ne garde que les chiffres du numéro et encode le texte', () => {
    expect(buildWhatsAppLink('+225 01 02 03 04 05', 'Bonjour Kim')).toBe('https://wa.me/2250102030405?text=Bonjour%20Kim');
  });

  it('ne fabrique pas de lien avec un numéro incomplet', () => {
    expect(buildWhatsAppLink('12', 'x')).toBeNull();
  });
});

describe('limites WhatsApp', () => {
  it('3 boutons de 20 caractères ou 10 lignes de 24 caractères', () => {
    expect([maxEntries('buttons'), maxTitleLength('buttons')]).toEqual([3, 20]);
    expect([maxEntries('list'), maxTitleLength('list')]).toEqual([10, 24]);
  });
});
