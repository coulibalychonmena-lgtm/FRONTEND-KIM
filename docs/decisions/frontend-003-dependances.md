# frontend-003 — Dépendances

| Paquet | Pourquoi | Alternative écartée |
|---|---|---|
| react, react-dom | interface | — |
| react-router-dom 6 | routes chargées à la demande | écrire un routeur |
| @tanstack/react-query | cache, états chargement/erreur, relecture 15 s | cache maison |
| openapi-fetch (2 Ko) | client typé par le contrat | wrapper `fetch` non typé |
| i18n maison (`translate.ts`, 40 lignes) | 3 langues, clés typées | i18next (poids) |
| service worker écrit à la main | coquille hors connexion, 40 lignes | vite-plugin-pwa |
Dev : typescript 5.9 (6 et 7 incompatibles avec typescript-eslint), eslint 9 (jsx-a11y ≤ 9), vitest, testing-library, vitest-axe, playwright, knip, openapi-typescript.
Versions figées (`--save-exact`).
