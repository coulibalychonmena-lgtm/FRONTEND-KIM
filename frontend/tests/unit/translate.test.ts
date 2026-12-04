import { describe, expect, it } from 'vitest';
import en from '../../src/i18n/en.json';
import fr from '../../src/i18n/fr.json';
import ko from '../../src/i18n/ko.json';
import { translate } from '../../src/i18n/translate';

describe('traductions', () => {
  it('les trois langues ont exactement les mêmes clés (guide F-3)', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(fr).sort());
    expect(Object.keys(ko).sort()).toEqual(Object.keys(fr).sort());
  });

  it('aucune traduction n’est vide', () => {
    for (const dictionary of [fr, en, ko]) expect(Object.values(dictionary).every((text) => text.trim().length > 0)).toBe(true);
  });

  it('les variables {…} sont les mêmes dans les trois langues', () => {
    const variables = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
    for (const key of Object.keys(fr) as (keyof typeof fr)[]) {
      expect(variables(en[key])).toEqual(variables(fr[key]));
      expect(variables(ko[key])).toEqual(variables(fr[key]));
    }
  });

  it('remplace les variables', () => {
    expect(translate('fr', 'quota.used', { used: 5, limit: 10, percent: 50 })).toBe('5 sur 10 (50 %)');
  });
});
