import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { axe } from 'vitest-axe';
import { describe, expect, it } from 'vitest';
import { LoginPage } from '../../src/features/auth/components/LoginPage';
import { HomePage } from '../../src/features/public/components/HomePage';
import { QuotaMeter } from '../../src/features/admin/shared/QuotaMeter';
import { translate } from '../../src/i18n/translate';
import { sessionStore } from '../../src/shared/api/auth-session';
import { formatFcfa, formatPercent } from '../../src/shared/format/locale-formatters';
import { installFakeApi } from '../mocks/fake-api';
import { renderWithProviders } from '../mocks/render-with-providers';

const t = (key: Parameters<typeof translate>[1]) => translate('fr', key);
const page = (items: unknown[]) => ({ json: { items, next_cursor: null } });

describe('page d’accueil (WhatsApp seul)', () => {
  it('propose le bouton WhatsApp construit depuis le numéro du Centre, sans chat web, et reste accessible', async () => {
    installFakeApi({
      'GET /center-information': () => ({ json: { name: 'Centre Test', address: '1 rue', phone: '+225 01', email: 'c@t.ci', whatsapp_number: '2250102030405', social_links: [], mission: 'Une mission', vision: 'v', director_message: 'd' } }),
      'GET /opening-hours': () => ({ json: { days: [{ weekday: 1, is_open: true, opens_at: '08:00', closes_at: '17:00' }, { weekday: 7, is_open: false }] } }),
      'GET /site-backgrounds': () => ({ json: [] }),
      'GET /rooms': () => page([{ id: '1', title: 'Salle Alpha', summary: 'Grande salle' }]),
      'GET /activities': () => page([]),
      'GET /events': () => page([]),
      'GET /news': () => page([]),
    });
    const { container } = renderWithProviders(<HomePage />);
    const cta = await screen.findByRole('link', { name: t('home.whatsapp_cta') });
    expect(cta.getAttribute('href')).toBe(`https://wa.me/2250102030405?text=${encodeURIComponent(t('home.whatsapp_prefill'))}`);
    expect(await screen.findByText('Salle Alpha')).toBeInTheDocument();
    expect(screen.getAllByText(t('home.catalogue_empty')).length).toBeGreaterThan(0);
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('connexion du personnel', () => {
  it('passe par la seconde étape quand le serveur l’exige, puis ouvre la session', async () => {
    const user = { id: 'u1', email: 'a@b.ci', display_name: 'Awa', role: 'editor' };
    const { calls } = installFakeApi({
      'POST /auth/login': () => ({ json: { status: 'two_factor_required', challenge_id: 'c1' } }),
      'POST /auth/two-factor': () => ({ json: { access_token: 'tok', expires_in_seconds: 600, user } }),
    });
    const typing = userEvent.setup();
    renderWithProviders(<LoginPage />, '/admin/connexion');
    await typing.type(screen.getByLabelText(t('login.email')), 'a@b.ci');
    await typing.type(screen.getByLabelText(t('login.password')), 'secret');
    await typing.click(screen.getByRole('button', { name: t('login.submit') }));
    await typing.type(await screen.findByLabelText(t('login.code')), '123456');
    await typing.click(screen.getByRole('button', { name: t('login.verify') }));
    await waitFor(() => expect(sessionStore.getState().status).toBe('authenticated'));
    expect(calls[1]?.body).toEqual({ challenge_id: 'c1', code: '123456' });
    expect(sessionStore.getState().accessToken).toBe('tok');
  });

  it('affiche une phrase humaine quand l’identifiant est refusé', async () => {
    installFakeApi({ 'POST /auth/login': () => ({ status: 429, json: { error: { code: 'rate_limited', message: '' } } }) });
    const typing = userEvent.setup();
    renderWithProviders(<LoginPage />, '/admin/connexion');
    await typing.type(screen.getByLabelText(t('login.email')), 'a@b.ci');
    await typing.type(screen.getByLabelText(t('login.password')), 'x');
    await typing.click(screen.getByRole('button', { name: t('login.submit') }));
    expect(await screen.findByRole('alert')).toHaveTextContent(t('errors.rate_limited'));
  });
});

describe('jauges et formats', () => {
  it.each([[50, 'progress__bar'], [75, 'progress__bar progress__bar--warning'], [95, 'progress__bar progress__bar--critical']])('jauge à %i %% : classe « %s » (seuils 70 % et 90 %)', (used, expectedClass) => {
    const { container } = renderWithProviders(<QuotaMeter label="Messages" used={used} limit={100} />);
    expect(container.querySelector('.progress__bar')?.className).toBe(expectedClass);
    expect(within(container).getByRole('progressbar')).toHaveAttribute('aria-valuenow', String(used));
  });

  it('formate pourcentages et FCFA sans décimale', () => {
    expect(formatPercent(1, 3)).toBe(33);
    expect(formatPercent(5, 0)).toBe(0);
    expect(formatFcfa(15000, 'fr').replace(/\s/g, ' ')).toMatch(/15\s?000/);
  });
});
