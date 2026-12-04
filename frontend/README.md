# Kim — frontend (WhatsApp seul)

Écrans de Kim, l'assistant du Centre Sportif, Culturel et des TIC Ivoiro-Coréen Alassane Ouattara (Abidjan).
**Kim répond sur WhatsApp uniquement.** Ce frontend contient :

- le **site vitrine public** (`/`, `/confidentialite`, `/mentions-legales`) : infos, horaires, salles, formations, événements, actualités et le bouton « Écrire à Kim sur WhatsApp » (lien `wa.me` construit avec le numéro saisi dans l'administration). Aucun chat web, aucun compte public ;
- l'**administration** (`/admin`) : tout ce qui pilote Kim sans toucher au code.

## Démarrer

```bash
cd frontend
cp .env.example .env        # VITE_API_BASE_URL = adresse de l'API (seule variable, aucun secret)
npm ci
npm run api:types           # génère src/shared/api/generated-api-types.ts
npm start                   # voir ci-dessous
```

## Lancer le site : le vrai backend prend la relève dès qu'il est joignable

```bash
npm start
```

`npm start` regarde `VITE_API_BASE_URL` (variable d'environnement, `.env.local` ou `.env`) et interroge `/health/` :

- **backend joignable** → le site s'y branche, le faux serveur n'est pas lancé ;
- **backend absent ou injoignable** → le faux serveur local (`scripts/mock-api.mjs`, port 3001) est lancé et le site s'y branche.

Quand l'équipe backend livre : mettre son adresse dans `.env` (`VITE_API_BASE_URL=...`), relancer `npm start`. Aucun code à modifier.
Le backend doit autoriser l'origine du site de développement (CORS avec cookies, `http://localhost:5173`).
Autres commandes : `npm run mock-api` (faux serveur seul), `npm run dev` (site seul, sans détection).

Comptes du faux serveur (mot de passe `Kim2026!`) : `admin@kim.local` (double vérification et ré-authentification : code `123456`),
`editor@kim.local`, `agent@kim.local`. Données inventées, en mémoire, remises à zéro à chaque redémarrage ; `MOCK_DELAY_MS` règle la latence simulée.
Le faux serveur suit `contract/kim-api.propose.yaml` et n'est jamais importé par l'application.

## Contrôles (tous exigés avant livraison)

| Commande | Rôle |
|---|---|
| `npm run typecheck` | `tsc --noEmit`, TypeScript strict |
| `npm run lint` | ESLint, 0 avertissement, accessibilité (jsx-a11y), fichiers ≤ 300 lignes, complexité ≤ 10 |
| `npm test` | tests unitaires et d'accessibilité (axe) |
| `npm run build` | types + `tsc` + construction |
| `npm run bundle:size` | budget : accueil public ≤ 150 Ko compressés, chaque écran admin ≤ 60 Ko |
| `npm run api:types:check` | les types générés sont à jour |
| `npm run dead-code` | knip (code mort) |
| `npm run test:e2e` | parcours réels, nécessitent `KIM_E2E_BASE_URL` (préproduction) |

## Organisation

```
src/app/        coques (publique, administration), routes chargées à la demande
src/features/   auth · public · admin/<écran>/ (api/ + composants), un dossier par écran
src/shared/     api (client unique, session en mémoire) · ui · hooks · format · accessibility
src/i18n/       fr.json · en.json · ko.json + translate.ts (aucun texte en dur ailleurs)
src/styles/     design-tokens.css (seul endroit où s'écrit une couleur)
contract/       contrat d'API proposé (voir docs/decisions/frontend-002)
tests/          unit/ · e2e/ · mocks/ (faux serveur, réservé aux tests)
```

## Règles qui tiennent le code propre (vérifiées par les tests)

Aucun texte visible en dur · aucune couleur hors jetons · aucun HTML injecté · stockage navigateur limité à la langue et au
mode économie de données · jeton d'accès **en mémoire seulement** · toute action sensible passe par `SensitiveActionDialog`
(niveau 1 sans ticket, niveau 2 avec ticket, niveau 3 avec code de double vérification).
