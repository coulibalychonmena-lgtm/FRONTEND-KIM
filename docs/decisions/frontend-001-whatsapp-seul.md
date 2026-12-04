# frontend-001 — WhatsApp seul

**Décision** : le frontend ne contient ni chat web, ni compte usager, ni historique côté public. Kim n'existe que sur WhatsApp.
**Conséquences** : la page publique est une vitrine avec un bouton `wa.me` ; les droits de l'usager (STOP, MES DONNÉES,
SUPPRIMER MES DONNÉES) se font par message WhatsApp, rappelés sur l'accueil ; l'administration lit et répond aux conversations
WhatsApp (fenêtre de 24 h signalée à l'agent). Le canal `ChannelState.channel` n'a qu'une valeur : `whatsapp`.
**Interprétation** : « le chat public » du guide est lu comme « le chat WhatsApp public ». À corriger si un chat web est voulu plus tard.
