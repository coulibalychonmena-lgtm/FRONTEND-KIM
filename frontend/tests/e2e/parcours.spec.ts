/**
 * Parcours de bout en bout (guide §8), contre une préproduction réelle : KIM_E2E_BASE_URL + identifiants de test
 * KIM_E2E_EMAIL / KIM_E2E_PASSWORD (jamais écrits dans le dépôt). Sans ces variables, les parcours sont ignorés.
 */
import { expect, test } from '@playwright/test';

const hasStaging = Boolean(process.env['KIM_E2E_BASE_URL']);
const email = process.env['KIM_E2E_EMAIL'] ?? '';
const password = process.env['KIM_E2E_PASSWORD'] ?? '';

test.describe('site public', () => {
  test.skip(!hasStaging, 'KIM_E2E_BASE_URL non défini');

  test('l’accueil propose d’écrire à Kim sur WhatsApp, sans chat web', async ({ page }) => {
    await page.goto('/');
    const link = page.getByRole('link', { name: /WhatsApp/i }).first();
    await expect(link).toHaveAttribute('href', /^https:\/\/wa\.me\/\d+/);
    await expect(page.getByRole('textbox')).toHaveCount(0);
  });
});

test.describe('administration', () => {
  test.skip(!hasStaging || !email, 'préproduction ou identifiants de test non fournis');

  test('connexion puis page « Aujourd’hui » avec le menu du rôle', async ({ page }) => {
    await page.goto('/admin/connexion');
    await page.getByLabel(/e-mail/i).fill(email);
    await page.getByLabel(/mot de passe/i).fill(password);
    await page.getByRole('button', { name: /se connecter/i }).click();
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole('navigation', { name: /menu/i })).toBeVisible();
  });
});
