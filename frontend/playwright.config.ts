/**
 * Parcours de bout en bout (guide §8). Ils tournent contre la préproduction (jalons backend J1 à J6).
 * Adresse à fournir : KIM_E2E_BASE_URL (adresse de l'écran) — jamais de secret ici.
 */
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  use: { baseURL: process.env.KIM_E2E_BASE_URL ?? 'http://localhost:4173', locale: 'fr-FR' },
  projects: [{ name: 'mobile', use: { ...devices['Pixel 5'] } }],
  webServer: process.env.KIM_E2E_BASE_URL ? undefined : { command: 'npm run preview -- --port 4173', port: 4173, reuseExistingServer: true },
});
