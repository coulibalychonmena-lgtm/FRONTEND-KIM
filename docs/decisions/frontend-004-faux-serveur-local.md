# Décision frontend-004 — Faux serveur local, remplacé par le vrai backend dès qu'il répond

**Contexte.** Le backend n'est pas encore livré ; le frontend doit être testé en entier avant chaque commit.

**Décision.** `scripts/mock-api.mjs` (sans dépendance) imite l'API du contrat proposé, avec des données de démonstration en mémoire.
`npm start` (`scripts/dev-with-mock.mjs`) interroge `VITE_API_BASE_URL/health/` : joignable → vrai backend, sinon faux serveur.

**Conséquences.** Aucune ligne de `src/` ne connaît le faux serveur. Passer au vrai backend = renseigner `.env` et relancer.
Le faux serveur reste un outil de développement ; les tests automatiques gardent leur propre faux `fetch` (`tests/mocks`).
Si le contrat du backend diffère du contrat proposé, `npm run api:types` régénère les types et `npm run typecheck` montre les écarts.
