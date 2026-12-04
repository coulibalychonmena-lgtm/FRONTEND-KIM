/**
 * Configuration de Vite (construction) et de Vitest (tests).
 *
 * À quoi je sers : produire des fichiers légers et lancer les tests unitaires.
 * Qui m'appelle : `npm run dev`, `npm run build`, `npm run test`.
 * Ce que je ne fais pas : décider du budget de poids (voir scripts/check-bundle-size.mjs).
 */
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  build: { target: 'es2020', sourcemap: false, chunkSizeWarningLimit: 200 },
  test: {
    environment: 'jsdom',
    globals: true,
    env: { VITE_API_BASE_URL: 'http://localhost/api/v1' },
    setupFiles: ['tests/unit/setup-tests.ts'],
    include: ['tests/unit/**/*.test.{ts,tsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/shared/api/generated-api-types.ts', 'src/main.tsx', 'src/vite-env.d.ts'],
    },
  },
});
