import { describe, expect, it } from 'vitest';
import { toApiFields, toFormValues } from '../../src/features/admin/content/content-form-mapping';
import { CONTENT_RESOURCES, findContentResource } from '../../src/features/admin/content/content-resources';

const rooms = findContentResource('rooms');
const events = findContentResource('events');

describe('formulaires de contenu', () => {
  it('décrit les six collections', () => {
    expect(CONTENT_RESOURCES.map((item) => item.resource)).toEqual(['rooms', 'activities', 'events', 'news', 'faq-entries', 'legal-pages']);
  });

  it('transforme les nombres et laisse les champs vides à null', () => {
    if (!rooms) throw new Error('rooms manquant');
    const fields = toApiFields(rooms, { name: ' Salle A ', description: '', capacity: '40', equipment: '', hourly_rate_fcfa: '', state: 'available' });
    expect(fields).toMatchObject({ name: 'Salle A', description: null, capacity: 40, hourly_rate_fcfa: null, state: 'available' });
  });

  it('écrit les dates en heure d’Abidjan (UTC) et les relit pour le champ datetime-local', () => {
    if (!events) throw new Error('events manquant');
    const sent = toApiFields(events, { name: 'Gala', description: '', starts_at: '2027-03-05T14:30', ends_at: '', location: '' });
    expect(sent['starts_at']).toBe('2027-03-05T14:30:00Z');
    expect(toFormValues(events, { starts_at: '2027-03-05T14:30:00Z' })['starts_at']).toBe('2027-03-05T14:30');
  });

  it('prend la première option d’une liste quand la valeur est absente', () => {
    if (!rooms) throw new Error('rooms manquant');
    expect(toFormValues(rooms, {})['state']).toBe('available');
  });
});
