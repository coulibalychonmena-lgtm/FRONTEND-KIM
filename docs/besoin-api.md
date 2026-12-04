# Besoin d'API (issue « besoin-api » — équipe frontend → équipe backend)

Source : `frontend/contract/kim-api.propose.yaml` (≈ 90 opérations). Hypothèses que le backend doit confirmer :

1. **Tickets de confirmation** : en-tête `X-Confirmation-Ticket`, obtenu par `POST /admin/confirmations {action, object_id}`, usage unique 60 s.
   Niveau 3 : `POST /auth/reauthenticate {code}` juste avant. Niveau 1 : aucun ticket. Routes à niveaux mixtes (décision de demande,
   canal) : ticket facultatif, exigé par le serveur pour « refuser » et « arrêter ».
2. **Contenus** : six collections au même format `ContentEntry` (`fields` ouvert, validation serveur, erreur avec `details.field`),
   traduction automatique après enregistrement (`translation_status`), corbeille 30 j (`/admin/trash/{id}/restore`, l'identifiant de la corbeille = celui de la fiche).
3. **Réglages** : `GET /admin/settings` renvoie libellé, aide, type et bornes déjà traduits ; le frontend ne connaît aucun nom de quota.
4. **Menus WhatsApp** : titres en 3 langues par entrée, actions autorisées fournies par le serveur ; limites 3 boutons / 20 car., 10 lignes / 24 car.
5. **Conversations** : pagination par curseur, plus récent d'abord ; `window_open` indique la fenêtre de 24 h.
6. **Données personnelles** : numéros toujours masqués côté liste ; export par lien temporaire ; aucune donnée en clair dans le journal.
7. **Cookies** : renouvellement de session par cookie HttpOnly (`credentials: include`) → CORS avec origine précise.
8. **Images** : WebP et tailles multiples servis par le serveur ; `alt_suggestion` proposée par Kim.
9. **Sécurité** : en-têtes `Content-Security-Policy` etc. à poser sur l'hébergement du frontend (guide §9).
10. **Canal WhatsApp = API Cloud de Meta (obligatoire)** : tout l'envoi et la réception passent par l'API Cloud de Meta (WhatsApp Business Platform), sans API tierce
    ni WhatsApp Web non officiel. Numéro de Kim : `0594973319`, soit `2250594973319` au format international (`whatsapp_number`, chiffres seuls, utilisé par le lien `wa.me` du site).
    Voir `docs/decisions/frontend-005-api-meta-whatsapp.md` pour ce que le backend doit fournir.
