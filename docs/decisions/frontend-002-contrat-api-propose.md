# frontend-002 — Contrat d'API proposé

`backend/openapi/kim-api.json` n'existait pas à la livraison (jalon J1 non atteint). Pour ne jamais écrire de types à la main,
le frontend propose `frontend/contract/kim-api.propose.yaml` (issue « besoin-api », guide §16.5) et génère ses types depuis lui.
`npm run api:types` utilise **le contrat du backend dès qu'il existe**, sinon la proposition.
**Action backend** : accepter, amender ou remplacer cette proposition ; relancer `api:types`, corriger les erreurs `tsc` qui en résultent.
Détail des routes et hypothèses : `docs/besoin-api.md`.
