# Décision frontend-005 — WhatsApp par l'API Cloud de Meta, numéro 0594973319

**Décision.** Kim parle sur WhatsApp **uniquement par l'API Cloud de Meta** (WhatsApp Business Platform). Numéro de Kim : `0594973319`
(`2250594973319` au format international). Ce numéro est une donnée du Centre saisie dans l'administration (`whatsapp_number`) ;
il n'est écrit dans aucun fichier de `src/` (règle : aucune valeur du Centre dans le code). Le faux serveur local l'utilise comme valeur de démonstration.

**À faire côté backend (le frontend ne parle jamais à Meta).**
- Webhook public `GET` (vérification `hub.challenge` avec le jeton de vérification) et `POST` (réception), avec contrôle de la signature `X-Hub-Signature-256` (secret de l'application).
- Envoi par l'API Graph (`POST /{phone-number-id}/messages`) : texte, boutons (≤ 3, 20 car.), listes (≤ 10 lignes, 24 car.), images.
- Fenêtre de 24 h : hors fenêtre, seuls les **modèles de message approuvés** par Meta peuvent être envoyés ; `ChatSummary.window_open` doit refléter cette règle.
- Statuts de remise (`sent`, `delivered`, `read`, `failed`) reçus par webhook → `ChatMessage.delivery`.
- Secrets en variables d'environnement serveur uniquement (jeton d'accès permanent, secret d'application, jeton de vérification, identifiant du numéro) ;
  `GET /admin/secrets-status` n'en renvoie que l'état, jamais la valeur. `GET /admin/whatsapp/status` : webhook vérifié, échecs de remise récents, dernier message reçu.
- Commandes des usagers : STOP, MES DONNÉES, SUPPRIMER MES DONNÉES (rappelées sur l'accueil du site).

**Point d'attention.** Un numéro déjà utilisé dans l'application WhatsApp (personnelle ou Business) doit d'abord être retiré de celle-ci avant d'être enregistré
sur l'API Cloud ; à vérifier avec le compte Meta Business du Centre.
