// Faux serveur d'API LOCAL, sans aucune dépendance, pour tester tout le frontend avant que le backend soit livré.
// Il suit le contrat contract/kim-api.propose.yaml. Les données sont inventées (« démo ») et gardées en mémoire :
// elles reviennent à zéro à chaque redémarrage. Ce fichier n'est jamais importé par l'application.
//
// Lancer : npm run mock-api            (port 3001, change avec MOCK_PORT=4000)
// WhatsApp : le canal réel est l'API Cloud de Meta ; ici le numéro de Kim est 0594973319 (2250594973319 au format international).
// Comptes : admin@kim.local (double vérification), editor@kim.local, agent@kim.local — mot de passe : Kim2026!
// Code de double vérification et de ré-authentification : 123456
import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';

const PORT = Number(process.env.MOCK_PORT ?? 3001);
const DELAY_MS = Number(process.env.MOCK_DELAY_MS ?? 150);
const PASSWORD = 'Kim2026!';
const CODE = '123456';
const API = '/api/v1';
const now = () => new Date().toISOString();
const inDays = (days) => new Date(Date.now() + days * 86_400_000).toISOString();
const ago = (minutes) => new Date(Date.now() - minutes * 60_000).toISOString();

// ───────────────────────── Données de départ ─────────────────────────
const staff = [
  { id: 'u-admin', email: 'admin@kim.local', display_name: 'Admin Démo', role: 'administrator', is_active: true },
  { id: 'u-editor', email: 'editor@kim.local', display_name: 'Éditrice Démo', role: 'editor', is_active: true },
  { id: 'u-agent', email: 'agent@kim.local', display_name: 'Agent Démo', role: 'agent', is_active: true },
];

const RESOURCES = ['rooms', 'activities', 'events', 'news', 'faq-entries', 'legal-pages'];
const CSV_COLUMNS = {
  rooms: ['name', 'description', 'capacity', 'equipment', 'hourly_rate_fcfa', 'state'],
  activities: ['name', 'category', 'description', 'min_age', 'places', 'schedule', 'conditions'],
  events: ['name', 'description', 'starts_at', 'ends_at', 'location'],
  news: ['title', 'body'],
  'faq-entries': ['question', 'answer'],
  'legal-pages': ['slug', 'title', 'body'],
};

function entry(resource, fields, status = 'published', index = 1) {
  return {
    id: randomUUID(), status, fields, image_id: CSV_COLUMNS[resource].includes('name') || resource === 'news' ? `seed-${index}` : null,
    is_demo: true, translation_status: 'up_to_date', updated_at: ago(index * 90), version: 1,
  };
}

const content = {
  rooms: [
    entry('rooms', { name: 'Salle de démonstration A', description: 'Salle polyvalente de démo.', capacity: 80, equipment: 'Projecteur, sonorisation', hourly_rate_fcfa: 15000, state: 'available' }, 'published', 1),
    entry('rooms', { name: 'Salle de démonstration B', description: 'Salle informatique de démo.', capacity: 30, equipment: '30 ordinateurs', hourly_rate_fcfa: 10000, state: 'available' }, 'published', 2),
    entry('rooms', { name: 'Salle de démonstration C (brouillon)', description: 'À compléter.', capacity: 12, equipment: '', hourly_rate_fcfa: 5000, state: 'maintenance' }, 'draft', 3),
  ],
  activities: [
    entry('activities', { name: 'Initiation au numérique (démo)', category: 'tic', description: 'Cours de démonstration.', min_age: 12, places: 25, schedule: 'Samedi 9 h', conditions: 'Aucune' }, 'published', 1),
    entry('activities', { name: 'Football loisir (démo)', category: 'sport', description: 'Séance de démonstration.', min_age: 8, places: 40, schedule: 'Mercredi 16 h', conditions: 'Certificat médical' }, 'published', 2),
    entry('activities', { name: 'Atelier de langue (démo)', category: 'language', description: 'Brouillon de démo.', min_age: 10, places: 20, schedule: 'Jeudi 17 h', conditions: '' }, 'draft', 3),
  ],
  events: [
    entry('events', { name: 'Journée portes ouvertes (démo)', description: 'Événement de démonstration.', starts_at: inDays(7), ends_at: inDays(7), location: 'Salle A' }, 'published', 1),
    entry('events', { name: 'Tournoi inter-quartiers (démo)', description: 'Événement de démonstration.', starts_at: inDays(21), ends_at: inDays(22), location: 'Terrain' }, 'published', 2),
  ],
  news: [
    entry('news', { title: 'Actualité de démonstration 1', body: 'Texte de démonstration pour tester l’affichage.' }, 'published', 1),
    entry('news', { title: 'Actualité de démonstration 2', body: 'Autre texte de démonstration.' }, 'draft', 2),
  ],
  'faq-entries': [
    entry('faq-entries', { question: 'Comment réserver une salle ? (démo)', answer: 'Écrivez à Kim sur WhatsApp.' }),
    entry('faq-entries', { question: 'Quels sont les tarifs ? (démo)', answer: 'Demandez à Kim.' }),
  ],
  'legal-pages': [
    entry('legal-pages', { slug: 'confidentialite', title: 'Politique de confidentialité', body: 'Texte de démonstration de la politique de confidentialité.' }),
    entry('legal-pages', { slug: 'mentions-legales', title: 'Mentions légales', body: 'Texte de démonstration des mentions légales.' }),
  ],
};
const versions = new Map(); // id -> [{ version, saved_at, saved_by, summary, fields, status }]
const trash = [];

const centerInformation = {
  name: 'Centre de démonstration', address: 'Adresse de démonstration, Abidjan', phone: '+225 05 94 97 33 19', email: 'contact@demo.local',
  whatsapp_number: '2250594973319', social_links: [{ network: 'facebook', url: 'https://example.com/demo' }],
  mission: 'Mission de démonstration.', vision: 'Vision de démonstration.', director_message: 'Message de démonstration.',
};
const openingHours = { days: [1, 2, 3, 4, 5, 6, 7].map((weekday) => ({ weekday, is_open: weekday <= 6, opens_at: weekday <= 6 ? '08:00' : null, closes_at: weekday <= 6 ? '18:00' : null })) };
const backgrounds = [1, 2, 3].map((slot) => ({ slot, image_url: null, is_default: true }));

const MESSAGE_KEYS = [['welcome', 'Accueil'], ['fallback', 'Question sans réponse'], ['handover', 'Passage à un agent'], ['closed_hours', 'Hors horaires'], ['stop_confirmation', 'Confirmation de STOP']];
const FACTORY_TEXT = { fr: 'Texte d’usine en français.', en: 'Factory text in English.', ko: '영어 공장 텍스트.' };
const messageTypes = MESSAGE_KEYS.flatMap(([key, label]) => ['fr', 'en', 'ko'].map((language) => ({ key, label, language, text: `${label} — ${FACTORY_TEXT[language]}`, is_factory_default: true })));
const ACTIONS = [{ value: 'show_rooms', label: 'Voir les salles' }, { value: 'show_activities', label: 'Voir les formations' }, { value: 'show_events', label: 'Voir les événements' }, { value: 'opening_hours', label: 'Horaires' }, { value: 'talk_to_human', label: 'Parler à quelqu’un' }];
const title = (fr, en, ko) => ({ fr, en, ko });
const menus = [
  { id: 'main-list', name: 'Menu principal', kind: 'list', available_actions: ACTIONS, entries: [{ id: 'm1', action: 'show_rooms', titles: title('Salles', 'Rooms', '강당') }, { id: 'm2', action: 'show_activities', titles: title('Formations', 'Courses', '교육') }, { id: 'm3', action: 'opening_hours', titles: title('Horaires', 'Opening hours', '운영 시간') }] },
  { id: 'quick-buttons', name: 'Boutons rapides', kind: 'buttons', available_actions: ACTIONS, entries: [{ id: 'b1', action: 'talk_to_human', titles: title('Un agent', 'An agent', '상담원') }, { id: 'b2', action: 'show_events', titles: title('Événements', 'Events', '행사') }] },
];

const settings = [
  { key: 'whatsapp_monthly_limit', group: 'Quotas', label: 'Messages WhatsApp par mois', help: 'Au-delà, Kim se met en veille.', kind: 'integer', value: 1000, min: 100, max: 100000, unit: 'messages', choices: null },
  { key: 'ai_daily_limit', group: 'Quotas', label: 'Réponses IA par jour', help: 'Limite quotidienne.', kind: 'integer', value: 300, min: 10, max: 10000, unit: 'réponses', choices: null },
  { key: 'human_handover', group: 'Comportement', label: 'Autoriser le passage à un agent', help: 'Active le bouton « Un agent ».', kind: 'boolean', value: true, min: null, max: null, unit: null, choices: null },
  { key: 'default_language', group: 'Comportement', label: 'Langue par défaut', help: 'Si la langue de l’usager est inconnue.', kind: 'choice', value: 'fr', min: null, max: null, unit: null, choices: [{ value: 'fr', label: 'Français' }, { value: 'en', label: 'English' }, { value: 'ko', label: '한국어' }] },
  { key: 'retention_days', group: 'Données', label: 'Conservation des conversations', help: 'Durée avant purge.', kind: 'integer', value: 90, min: 30, max: 365, unit: 'jours', choices: null },
];
const channels = [{ channel: 'whatsapp', enabled: true, maintenance_mode: false }];
const aiModels = {
  primary_model_id: 'model-free', fallback_model_id: null, service_level: 'N0',
  available_models: [{ id: 'model-free', label: 'Modèle gratuit (démo)', is_free: true }, { id: 'model-pro', label: 'Modèle avancé (démo)', is_free: false }],
};
const secrets = [
  { name: 'meta_access_token', label: 'Jeton d’accès permanent Meta (API Cloud WhatsApp)', state: 'configured', last_rotated_at: ago(60 * 24 * 20) },
  { name: 'meta_app_secret', label: 'Secret de l’application Meta (signature des webhooks)', state: 'valid', last_rotated_at: ago(60 * 24 * 20) },
  { name: 'meta_verify_token', label: 'Jeton de vérification du webhook Meta', state: 'configured', last_rotated_at: ago(60 * 24 * 40) },
  { name: 'meta_phone_number_id', label: 'Identifiant du numéro WhatsApp (Meta)', state: 'configured', last_rotated_at: null },
  { name: 'ai_key', label: 'Clé du service d’IA', state: 'valid', last_rotated_at: ago(60 * 24 * 5) },
];
const blocked = [{ id: 'bl1', masked_number: '+225 07 ** ** 12 34', reason: 'Messages abusifs (démo)', created_at: ago(3000) }];

const requests = [
  { id: 'r1', kind: 'room', status: 'pending_human_validation', summary: 'Réservation de la salle A (démo)', contact_label: 'Usager ••• 1234', created_at: ago(40), tracking_number: 'KIM-0001', answers: [{ label: 'Date souhaitée', value: 'Samedi prochain' }, { label: 'Nombre de personnes', value: '40' }], contact_email: null, refusal_reason: null },
  { id: 'r2', kind: 'activity', status: 'pending_human_validation', summary: 'Inscription au football loisir (démo)', contact_label: 'Usager ••• 5678', created_at: ago(300), tracking_number: 'KIM-0002', answers: [{ label: 'Âge', value: '14' }], contact_email: 'parent@demo.local', refusal_reason: null },
  { id: 'r3', kind: 'partnership', status: 'validated', summary: 'Partenariat association (démo)', contact_label: 'Association Démo', created_at: ago(5000), tracking_number: 'KIM-0003', answers: [{ label: 'Objet', value: 'Ateliers communs' }], contact_email: null, refusal_reason: null },
];
const chats = [
  { id: 'c1', contact_id: 'ct1', contact_label: 'Usager ••• 1234', last_message_preview: 'Je veux parler à quelqu’un', last_message_at: ago(5), state: 'kim', flagged_reason: 'Demande d’un humain', window_open: true },
  { id: 'c2', contact_id: 'ct2', contact_label: 'Usager ••• 5678', last_message_preview: 'Merci beaucoup !', last_message_at: ago(120), state: 'human', flagged_reason: 'Réclamation', window_open: true },
  { id: 'c3', contact_id: 'ct3', contact_label: 'Usager ••• 9012', last_message_preview: 'Bonjour ?', last_message_at: ago(60 * 30), state: 'kim', flagged_reason: 'Question sans réponse', window_open: false },
];
const messages = new Map(chats.map((chat) => [chat.id, [
  { id: randomUUID(), author: 'user', kind: 'text', text: chat.last_message_preview, sent_at: chat.last_message_at, delivery: null },
  { id: randomUUID(), author: 'kim', kind: 'text', text: 'Bonjour, je suis Kim. Comment puis-je vous aider ?', sent_at: ago(600), delivery: 'read' },
  { id: randomUUID(), author: 'user', kind: 'text', text: 'Bonjour', sent_at: ago(610), delivery: null },
]]));
const unanswered = [
  { id: 'q1', text: 'Avez-vous un terrain de basket ?', occurrences: 7, last_asked_at: ago(30), language: 'fr' },
  { id: 'q2', text: 'Do you offer swimming lessons?', occurrences: 4, last_asked_at: ago(400), language: 'en' },
  { id: 'q3', text: 'Y a-t-il un parking ?', occurrences: 2, last_asked_at: ago(2000), language: 'fr' },
];
const audit = [
  { id: randomUUID(), actor_name: 'Admin Démo', action_label: 'Modification des horaires', object_label: 'Horaires', level: 1, created_at: ago(900), changes: [{ field_label: 'Samedi — fermeture', before: '17:00', after: '18:00' }] },
  { id: randomUUID(), actor_name: 'Éditrice Démo', action_label: 'Suppression d’une salle', object_label: 'Salle de démonstration Z', level: 2, created_at: ago(4000), changes: [] },
];
const sessions = new Map(); // access_token -> user
const refreshes = new Map(); // refresh cookie -> user
const challenges = new Map(); // challenge_id -> user
const tickets = new Map(); // ticket -> expiry
const pendingImports = new Map(); // import_id -> { resource, rows }
const simulatorSessions = new Set();

// ───────────────────────── Utilitaires ─────────────────────────
class HttpError extends Error {
  constructor(status, code, message, details) { super(message); this.status = status; this.code = code; this.details = details; }
}
const fail = (status, code, message, details) => { throw new HttpError(status, code, message, details); };
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const clone = (value) => JSON.parse(JSON.stringify(value));

function record(actor, actionLabel, objectLabel, level = 1, changes = []) {
  audit.unshift({ id: randomUUID(), actor_name: actor?.display_name ?? 'Système', action_label: actionLabel, object_label: objectLabel, level, created_at: now(), changes });
}

function page(all, query) {
  const size = Math.min(Number(query.get('page_size') ?? 20), 100);
  const start = Number(query.get('cursor') ?? 0);
  const items = all.slice(start, start + size);
  return { items, next_cursor: start + size < all.length ? String(start + size) : null };
}

function titleOf(item) { return String(item.fields.name ?? item.fields.title ?? item.fields.question ?? ''); }
function view(item, base) {
  const { id, status, fields, image_id: imageId, is_demo: isDemo, translation_status: translation, updated_at: updatedAt, version } = item;
  return { id, status, title: titleOf(item), fields, image_id: imageId, image_url: imageId ? `${base}/mock-images/${imageId}.svg` : null, is_demo: isDemo, translation_status: translation, updated_at: updatedAt, version };
}
function snapshot(item, user, summary) {
  const list = versions.get(item.id) ?? [];
  list.unshift({ version: item.version, saved_at: now(), saved_by: user?.display_name ?? 'Système', summary, fields: clone(item.fields), status: item.status });
  versions.set(item.id, list);
}
function settleTranslation(item) {
  item.translation_status = 'pending';
  setTimeout(() => { item.translation_status = 'up_to_date'; }, 5000);
}
function findContent(resource, id) {
  if (!RESOURCES.includes(resource)) fail(404, 'not_found', 'Ressource inconnue.');
  const item = content[resource].find((candidate) => candidate.id === id);
  return item ?? fail(404, 'not_found', 'Fiche introuvable.');
}
function requireTicket(req) {
  const ticket = req.headers['x-confirmation-ticket'];
  if (!ticket) fail(409, 'confirmation_ticket_missing', 'Confirmation requise.');
  const expiry = tickets.get(String(ticket));
  if (!expiry) fail(409, 'confirmation_ticket_invalid', 'Confirmation invalide.');
  tickets.delete(String(ticket));
  if (expiry < Date.now()) fail(409, 'confirmation_ticket_expired', 'Confirmation expirée.');
}
function requireFields(body, names) {
  for (const name of names) if (body?.[name] === undefined || body[name] === '') fail(422, 'validation_error', 'Champ obligatoire manquant.', { field: name });
}
function csvEscape(value) { const text = String(value ?? ''); return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text; }
function parseCsv(text) {
  return text.replace(/^\uFEFF/, '').split(/\r?\n/).filter((line) => line.trim() !== '').map((line) => {
    const cells = []; let cell = ''; let quoted = false;
    for (let index = 0; index < line.length; index += 1) {
      const char = line[index];
      if (quoted) { if (char === '"' && line[index + 1] === '"') { cell += '"'; index += 1; } else if (char === '"') quoted = false; else cell += char; }
      else if (char === '"') quoted = true; else if (char === ',' || char === ';') { cells.push(cell); cell = ''; } else cell += char;
    }
    cells.push(cell);
    return cells;
  });
}
function placeholderSvg(label) {
  const hue = [...label].reduce((sum, char) => sum + char.charCodeAt(0), 0) % 360;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360"><rect width="640" height="360" fill="hsl(${hue} 55% 70%)"/><text x="320" y="190" font-family="sans-serif" font-size="28" text-anchor="middle" fill="#222">Image demo</text></svg>`;
}
function sessionFor(user) {
  const accessToken = `mock-${randomUUID()}`;
  sessions.set(accessToken, user);
  return { access_token: accessToken, expires_in_seconds: 900, user: { id: user.id, email: user.email, display_name: user.display_name, role: user.role } };
}
function refreshCookie(user) {
  const value = randomUUID();
  refreshes.set(value, user);
  return `kim_refresh=${value}; HttpOnly; Path=/; SameSite=Lax; Max-Age=86400`;
}
function simulate(body, base) {
  const sessionId = body.session_id ?? randomUUID();
  simulatorSessions.add(sessionId);
  const text = (body.text ?? body.button_id ?? '').toLowerCase();
  const pool = (list) => list.filter((item) => body.include_drafts || item.status === 'published');
  let messagesOut = [{ kind: 'text', body: 'Je n’ai pas la réponse à cette question. Un agent pourra vous aider.' }]; let sources = [];
  if (/salle|room|show_rooms/.test(text)) {
    messagesOut = [{ kind: 'list', body: 'Voici nos salles :', list_button_label: 'Voir', rows: pool(content.rooms).map((room) => ({ id: room.id, title: titleOf(room), description: `${room.fields.capacity} places` })) }]; sources = ['rooms'];
  } else if (/horaire|hours|opening/.test(text)) {
    messagesOut = [{ kind: 'text', body: 'Nous sommes ouverts du lundi au samedi, de 8 h à 18 h.' }]; sources = ['opening-hours'];
  } else if (/bonjour|hello|menu|^$/.test(text)) {
    messagesOut = [{ kind: 'buttons', body: 'Bonjour, je suis Kim. Que cherchez-vous ?', buttons: [{ id: 'show_rooms', title: 'Salles' }, { id: 'opening_hours', title: 'Horaires' }] }];
  } else if (/formation|cours|activit/.test(text)) {
    messagesOut = [{ kind: 'image', body: 'Nos formations', image_url: `${base}/mock-images/seed-1.svg` }]; sources = ['activities'];
  }
  return { session_id: sessionId, messages: messagesOut, service_level: aiModels.service_level, sources };
}
function readBody(req) {
  return new Promise((resolve) => { const chunks = []; req.on('data', (chunk) => chunks.push(chunk)); req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8'))); });
}

// ───────────────────────── Routes ─────────────────────────
const routes = [];
const route = (method, pattern, handler, options = {}) => routes.push({ method, regex: new RegExp(`^${pattern.replace(/:(\w+)/g, '(?<$1>[^/]+)')}$`), handler, ...options });
const pub = (method, pattern, handler) => route(method, pattern, handler, { open: true });
const out = (status, json) => ({ status, json });

// Public
pub('GET', '/health/', () => out(200, { status: 'ok' }));
pub('GET', '/center-information', () => out(200, centerInformation));
pub('GET', '/opening-hours', () => out(200, openingHours));
pub('GET', '/site-backgrounds', ({ base }) => out(200, backgrounds.map((slot) => ({ ...slot, image_url: slot.image_url && `${base}${slot.image_url}` }))));
for (const resource of ['rooms', 'activities', 'events', 'news']) {
  pub('GET', `/${resource}`, ({ base, query }) => {
    const items = content[resource].filter((item) => item.status === 'published').map((item) => ({
      id: item.id, title: titleOf(item), summary: String(item.fields.description ?? item.fields.body ?? '').slice(0, 160) || null,
      image_url: item.image_id ? `${base}/mock-images/${item.image_id}.svg` : null, starts_at: item.fields.starts_at ?? null,
    }));
    return out(200, page(items, query));
  });
}
pub('GET', '/legal-pages/:slug', ({ params }) => {
  const found = content['legal-pages'].find((item) => item.status === 'published' && item.fields.slug === params.slug);
  return found ? out(200, { slug: params.slug, title: found.fields.title, body: found.fields.body }) : fail(404, 'not_found', 'Page introuvable.');
});

// Authentification
pub('POST', '/auth/login', ({ body, res }) => {
  const user = staff.find((candidate) => candidate.email === String(body.email).toLowerCase().trim());
  if (!user || !user.is_active || body.password !== PASSWORD) fail(401, 'invalid_credentials', 'E-mail ou mot de passe incorrect.');
  if (user.role === 'administrator') {
    const challengeId = randomUUID(); challenges.set(challengeId, user);
    return out(200, { status: 'two_factor_required', session: null, challenge_id: challengeId });
  }
  res.setHeader('Set-Cookie', refreshCookie(user));
  return out(200, { status: 'authenticated', session: sessionFor(user), challenge_id: null });
});
pub('POST', '/auth/two-factor', ({ body, res }) => {
  const user = challenges.get(body.challenge_id);
  if (!user || body.code !== CODE) fail(401, 'invalid_code', `Code incorrect (en démo : ${CODE}).`);
  challenges.delete(body.challenge_id);
  res.setHeader('Set-Cookie', refreshCookie(user));
  return out(200, sessionFor(user));
});
pub('POST', '/auth/refresh', ({ req }) => {
  const cookie = /kim_refresh=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
  const user = cookie && refreshes.get(cookie);
  return user ? out(200, sessionFor(user)) : fail(401, 'no_session', 'Session expirée.');
});
pub('POST', '/auth/logout', ({ req, res }) => {
  const cookie = /kim_refresh=([^;]+)/.exec(req.headers.cookie ?? '')?.[1];
  if (cookie) refreshes.delete(cookie);
  res.setHeader('Set-Cookie', 'kim_refresh=; HttpOnly; Path=/; Max-Age=0');
  return out(204);
});
route('POST', '/auth/reauthenticate', ({ body }) => (body.code === CODE ? out(204) : fail(401, 'invalid_code', `Code incorrect (en démo : ${CODE}).`)));
route('POST', '/admin/confirmations', ({ body }) => {
  requireFields(body, ['action', 'object_id']);
  const ticket = `tk-${randomUUID()}`; tickets.set(ticket, Date.now() + 60_000);
  return out(200, { ticket, expires_in_seconds: 60 });
});

// Tableau de bord
route('GET', '/admin/stats', () => out(200, {
  pending_requests: requests.filter((item) => item.status === 'pending_human_validation').length,
  flagged_chats: chats.filter((chat) => chat.flagged_reason).length, unanswered_questions: unanswered.length, service_level: aiModels.service_level,
  whatsapp_month: { used: 412, limit: settings[0].value }, ai_today: { used: 87, limit: settings[1].value },
}));

// Contenus
for (const resource of RESOURCES) {
  route('GET', `/admin/${resource}`, ({ query, base }) => {
    const status = query.get('status'); const search = (query.get('q') ?? '').toLowerCase();
    const list = content[resource].filter((item) => (!status || item.status === status) && (!search || titleOf(item).toLowerCase().includes(search)));
    const result = page(list, query);
    return out(200, { ...result, items: result.items.map((item) => view(item, base)) });
  });
  route('POST', `/admin/${resource}`, ({ body, user, base }) => {
    requireFields(body, ['status', 'fields']);
    const first = CSV_COLUMNS[resource][0];
    if (!body.fields[first]) fail(422, 'validation_error', 'Ce champ est obligatoire.', { field: first });
    const item = { id: randomUUID(), status: body.status, fields: body.fields, image_id: body.image_id ?? null, is_demo: false, translation_status: 'pending', updated_at: now(), version: 1 };
    content[resource].unshift(item); snapshot(item, user, 'Création'); settleTranslation(item);
    record(user, 'Création d’une fiche', titleOf(item)); return out(201, view(item, base));
  });
  route('GET', `/admin/${resource}/:id`, ({ params, base }) => out(200, view(findContent(resource, params.id), base)));
  route('PATCH', `/admin/${resource}/:id`, ({ params, body, user, base }) => {
    const item = findContent(resource, params.id);
    const changes = Object.keys(body.fields ?? {}).filter((key) => String(item.fields[key] ?? '') !== String(body.fields[key] ?? '')).map((key) => ({ field_label: key, before: String(item.fields[key] ?? ''), after: String(body.fields[key] ?? '') }));
    item.fields = body.fields ?? item.fields; item.status = body.status ?? item.status; item.image_id = body.image_id === undefined ? item.image_id : body.image_id;
    item.version += 1; item.updated_at = now(); snapshot(item, user, 'Modification'); settleTranslation(item);
    record(user, 'Modification d’une fiche', titleOf(item), 1, changes); return out(200, view(item, base));
  });
  route('DELETE', `/admin/${resource}/:id`, ({ params, req, user }) => {
    requireTicket(req);
    const item = findContent(resource, params.id);
    content[resource] = content[resource].filter((candidate) => candidate.id !== item.id);
    trash.unshift({ id: item.id, resource, name: titleOf(item), deleted_at: now(), purge_at: inDays(30), item });
    record(user, 'Suppression d’une fiche', titleOf(item), 2); return out(204);
  });
}
route('GET', '/admin/content-versions/:resource/:id', ({ params }) => {
  findContent(params.resource, params.id);
  return out(200, (versions.get(params.id) ?? []).map(({ version, saved_at: savedAt, saved_by: savedBy, summary }) => ({ version, saved_at: savedAt, saved_by: savedBy, summary })));
});
route('POST', '/admin/content-versions/:resource/:id/:version/restore', ({ params, user, base }) => {
  const item = findContent(params.resource, params.id);
  const target = (versions.get(params.id) ?? []).find((candidate) => candidate.version === Number(params.version)) ?? fail(404, 'not_found', 'Version introuvable.');
  item.fields = clone(target.fields); item.status = target.status; item.version += 1; item.updated_at = now();
  snapshot(item, user, `Restauration de la version ${target.version}`); settleTranslation(item);
  record(user, 'Restauration d’une version', titleOf(item), 2); return out(200, view(item, base));
});
route('GET', '/admin/trash', () => out(200, trash.map(({ id, resource, name, deleted_at: deletedAt, purge_at: purgeAt }) => ({ id, resource, name, deleted_at: deletedAt, purge_at: purgeAt }))));
route('POST', '/admin/trash/:id/restore', ({ params, user }) => {
  const index = trash.findIndex((candidate) => candidate.id === params.id);
  if (index < 0) fail(404, 'not_found', 'Élément introuvable.');
  const [{ resource, item }] = trash.splice(index, 1); content[resource].unshift(item);
  record(user, 'Restauration depuis la corbeille', titleOf(item)); return out(204);
});

// CSV, images, fonds d'accueil
route('GET', '/admin/csv-templates/:resource', ({ params }) => { if (!CSV_COLUMNS[params.resource]) fail(404, 'not_found', 'Ressource inconnue.'); return out(200, `${CSV_COLUMNS[params.resource].join(',')}\n`); });
route('GET', '/admin/csv-exports/:resource', ({ params }) => {
  const columns = CSV_COLUMNS[params.resource] ?? fail(404, 'not_found', 'Ressource inconnue.');
  return out(200, [columns.join(','), ...content[params.resource].map((item) => columns.map((column) => csvEscape(item.fields[column])).join(','))].join('\n'));
});
route('POST', '/admin/csv-imports/preview', ({ raw }) => {
  const resource = /name="resource"\r?\n\r?\n([^\r\n]+)/.exec(raw)?.[1] ?? 'news';
  const fileText = /filename="[^"]*"\r?\nContent-Type:[^\r\n]*\r?\n\r?\n([\s\S]*?)\r?\n--/.exec(raw)?.[1] ?? '';
  const [header = [], ...rows] = parseCsv(fileText);
  const columns = CSV_COLUMNS[resource] ?? fail(404, 'not_found', 'Ressource inconnue.');
  const errors = []; const valid = [];
  rows.forEach((cells, index) => {
    if (!cells[0]) errors.push({ line: index + 2, message: `La colonne « ${header[0] ?? columns[0]} » est vide.` });
    else valid.push(Object.fromEntries(header.map((name, position) => [name, cells[position] ?? ''])));
  });
  const importId = randomUUID(); pendingImports.set(importId, { resource, rows: valid });
  return out(200, { import_id: importId, valid_rows: valid.length, invalid_rows: errors.length, errors });
});
route('POST', '/admin/csv-imports/:id/confirm', ({ params, req, user }) => {
  requireTicket(req);
  const pending = pendingImports.get(params.id) ?? fail(404, 'not_found', 'Import introuvable.');
  for (const fields of pending.rows) { const item = { id: randomUUID(), status: 'draft', fields, image_id: null, is_demo: false, translation_status: 'pending', updated_at: now(), version: 1 }; content[pending.resource].unshift(item); settleTranslation(item); }
  pendingImports.delete(params.id); record(user, 'Import CSV', `${pending.resource} (${pending.rows.length} lignes)`, 2); return out(204);
});
route('POST', '/admin/images', ({ base }) => { const id = randomUUID(); return out(201, { id, url: `${base}/mock-images/${id}.svg`, alt_suggestion: 'Image de démonstration proposée par Kim' }); });
route('GET', '/admin/site-backgrounds/:slot', ({ params, base }) => {
  const slot = backgrounds.find((candidate) => candidate.slot === Number(params.slot)) ?? fail(404, 'not_found', 'Emplacement inconnu.');
  return out(200, { ...slot, image_url: slot.image_url && `${base}${slot.image_url}` });
});
route('PUT', '/admin/site-backgrounds/:slot', ({ params, body, user, base }) => {
  const slot = backgrounds.find((candidate) => candidate.slot === Number(params.slot)) ?? fail(404, 'not_found', 'Emplacement inconnu.');
  requireFields(body, ['image_id']); slot.image_url = `/mock-images/${body.image_id}.svg`; slot.is_default = false;
  record(user, 'Changement d’un fond d’accueil', `Fond ${slot.slot}`); return out(200, { ...slot, image_url: `${base}${slot.image_url}` });
});
route('DELETE', '/admin/site-backgrounds/:slot', ({ params, user }) => {
  const slot = backgrounds.find((candidate) => candidate.slot === Number(params.slot)) ?? fail(404, 'not_found', 'Emplacement inconnu.');
  slot.image_url = null; slot.is_default = true; record(user, 'Fond d’accueil rétabli', `Fond ${slot.slot}`); return out(204);
});

// Informations, horaires, messages, menus
route('GET', '/admin/center-information', () => out(200, centerInformation));
route('PUT', '/admin/center-information', ({ body, user }) => {
  requireFields(body, ['name', 'whatsapp_number']);
  if (!/^\d{8,15}$/.test(body.whatsapp_number)) fail(422, 'validation_error', 'Numéro WhatsApp : chiffres seuls, format international, sans le +.', { field: 'whatsapp_number' });
  Object.assign(centerInformation, body); record(user, 'Modification des informations du Centre', centerInformation.name); return out(200, centerInformation);
});
route('GET', '/admin/opening-hours', () => out(200, openingHours));
route('PUT', '/admin/opening-hours', ({ body, user }) => {
  for (const day of body.days ?? []) if (day.is_open && (!day.opens_at || !day.closes_at || day.opens_at >= day.closes_at)) fail(422, 'validation_error', 'L’heure d’ouverture doit précéder l’heure de fermeture.', { field: `day-${day.weekday}` });
  openingHours.days = body.days; record(user, 'Modification des horaires', 'Horaires'); return out(200, openingHours);
});
route('GET', '/admin/messages-types', () => out(200, messageTypes));
route('PUT', '/admin/messages-types/:key/:language', ({ params, body, user }) => {
  const message = messageTypes.find((item) => item.key === params.key && item.language === params.language) ?? fail(404, 'not_found', 'Message introuvable.');
  requireFields(body, ['text']); message.text = body.text; message.is_factory_default = false; record(user, 'Modification d’un message type', `${message.label} (${message.language})`); return out(200, message);
});
route('POST', '/admin/messages-types/:key/:language/factory-reset', ({ params, req, user }) => {
  requireTicket(req);
  const message = messageTypes.find((item) => item.key === params.key && item.language === params.language) ?? fail(404, 'not_found', 'Message introuvable.');
  message.text = `${message.label} — ${FACTORY_TEXT[message.language]}`; message.is_factory_default = true; record(user, 'Valeur d’usine rétablie', message.label, 2); return out(200, message);
});
route('GET', '/admin/whatsapp-menus', () => out(200, menus));
route('PUT', '/admin/whatsapp-menus/:id', ({ params, body, user }) => {
  const menu = menus.find((item) => item.id === params.id) ?? fail(404, 'not_found', 'Menu introuvable.');
  const max = menu.kind === 'buttons' ? 3 : 10;
  if (body.entries.length > max) fail(422, 'validation_error', `Ce menu accepte au plus ${max} entrées.`);
  menu.entries = body.entries; record(user, 'Modification d’un menu WhatsApp', menu.name); return out(200, menu);
});

// Réglages, canaux, modèles d'IA, secrets, blocages, équipe
route('GET', '/admin/settings', () => out(200, settings));
route('PATCH', '/admin/settings/:key', ({ params, body, user }) => {
  const setting = settings.find((item) => item.key === params.key) ?? fail(404, 'not_found', 'Réglage introuvable.');
  if (setting.kind === 'integer' && (!Number.isInteger(body.value) || body.value < setting.min || body.value > setting.max)) fail(422, 'validation_error', `Valeur attendue entre ${setting.min} et ${setting.max}.`);
  record(user, 'Modification d’un réglage', setting.label, 1, [{ field_label: setting.label, before: String(setting.value), after: String(body.value) }]); setting.value = body.value; return out(200, setting);
});
route('GET', '/admin/channels', () => out(200, channels));
route('PATCH', '/admin/channels/:channel', ({ params, body, user }) => {
  const channel = channels.find((item) => item.channel === params.channel) ?? fail(404, 'not_found', 'Canal inconnu.');
  Object.assign(channel, { enabled: body.enabled, maintenance_mode: body.maintenance_mode }); record(user, 'Changement d’état du canal', 'WhatsApp', 2); return out(200, channel);
});
route('GET', '/admin/ai-models', () => out(200, aiModels));
route('PUT', '/admin/ai-models', ({ body, req, user }) => {
  requireTicket(req);
  if (!aiModels.available_models.some((model) => model.id === body.primary_model_id)) fail(422, 'validation_error', 'Modèle inconnu.');
  aiModels.primary_model_id = body.primary_model_id; aiModels.fallback_model_id = body.fallback_model_id ?? null;
  aiModels.service_level = aiModels.primary_model_id === 'model-free' ? 'N0' : 'N1'; record(user, 'Changement du modèle d’IA', aiModels.primary_model_id, 2); return out(200, aiModels);
});
route('POST', '/admin/ai-models/test', ({ body }) => out(200, { ok: body.model_id !== 'model-pro', latency_ms: 240, message: body.model_id === 'model-pro' ? 'Le modèle avancé ne répond pas (démo).' : 'Le modèle répond normalement.' }));
route('GET', '/admin/secrets-status', () => out(200, secrets));
route('GET', '/admin/whatsapp/status', () => out(200, { webhook_verified: true, recent_delivery_failures: 2, last_message_received_at: ago(5) }));
route('GET', '/admin/blocked-senders', () => out(200, blocked));
route('POST', '/admin/blocked-senders', ({ body, req, user }) => {
  requireTicket(req); requireFields(body, ['phone_number', 'reason']);
  const digits = String(body.phone_number).replace(/\D/g, '');
  if (digits.length < 8) fail(422, 'validation_error', 'Numéro invalide.', { field: 'phone_number' });
  const item = { id: randomUUID(), masked_number: `+${digits.slice(0, 3)} •• •• •• ${digits.slice(-2)}`, reason: body.reason, created_at: now() };
  blocked.unshift(item); record(user, 'Blocage d’un numéro', item.masked_number, 2); return out(201, item);
});
route('DELETE', '/admin/blocked-senders/:id', ({ params, user }) => {
  const index = blocked.findIndex((item) => item.id === params.id); if (index < 0) fail(404, 'not_found', 'Numéro introuvable.');
  record(user, 'Blocage levé', blocked[index].masked_number); blocked.splice(index, 1); return out(204);
});
route('GET', '/admin/staff', ({ user }) => { if (user.role !== 'administrator') fail(403, 'forbidden', 'Réservé aux administrateurs.'); return out(200, staff); });
route('POST', '/admin/staff', ({ body, req, user }) => {
  if (user.role !== 'administrator') fail(403, 'forbidden', 'Réservé aux administrateurs.');
  requireTicket(req); requireFields(body, ['email', 'display_name', 'role']);
  if (staff.some((item) => item.email === body.email)) fail(409, 'already_exists', 'Ce compte existe déjà.', { field: 'email' });
  const account = { id: randomUUID(), email: body.email, display_name: body.display_name, role: body.role, is_active: true };
  staff.push(account); record(user, 'Invitation d’une personne', account.email, 2); return out(201, account);
});
route('PATCH', '/admin/staff/:id', ({ params, body, req, user }) => {
  if (user.role !== 'administrator') fail(403, 'forbidden', 'Réservé aux administrateurs.');
  requireTicket(req);
  const account = staff.find((item) => item.id === params.id) ?? fail(404, 'not_found', 'Compte introuvable.');
  if (account.id === user.id && body.is_active === false) fail(409, 'conflict', 'Vous ne pouvez pas désactiver votre propre compte.');
  Object.assign(account, body); record(user, 'Modification d’un compte', account.email, 2); return out(200, account);
});

// Demandes
route('GET', '/admin/requests', ({ query }) => {
  const list = requests.filter((item) => (!query.get('kind') || item.kind === query.get('kind')) && (!query.get('status') || item.status === query.get('status')));
  const result = page(list, query);
  return out(200, { ...result, items: result.items.map(({ id, kind, status, summary, contact_label: contactLabel, created_at: createdAt }) => ({ id, kind, status, summary, contact_label: contactLabel, created_at: createdAt })) });
});
const requestDetail = (item) => ({ summary: { id: item.id, kind: item.kind, status: item.status, summary: item.summary, contact_label: item.contact_label, created_at: item.created_at }, answers: item.answers, tracking_number: item.tracking_number, consent_at: item.created_at, contact_email: item.contact_email, refusal_reason: item.refusal_reason });
route('GET', '/admin/requests/:id', ({ params }) => out(200, requestDetail(requests.find((item) => item.id === params.id) ?? fail(404, 'not_found', 'Demande introuvable.'))));
route('POST', '/admin/requests/:id/decision', ({ params, body, user }) => {
  const item = requests.find((candidate) => candidate.id === params.id) ?? fail(404, 'not_found', 'Demande introuvable.');
  if (item.status !== 'pending_human_validation') fail(409, 'conflict', 'Cette demande a déjà reçu une décision.');
  requireFields(body, ['decision', 'message']);
  if (body.decision === 'refuse' && !body.reason) fail(422, 'validation_error', 'Indiquez la raison du refus.', { field: 'reason' });
  item.status = body.decision === 'validate' ? 'validated' : 'refused'; item.refusal_reason = body.reason ?? null;
  record(user, body.decision === 'validate' ? 'Demande validée' : 'Demande refusée', item.tracking_number, body.decision === 'refuse' ? 2 : 1); return out(200, requestDetail(item));
});

// Conversations
route('GET', '/admin/chats/flagged', ({ query }) => out(200, page(chats.filter((chat) => chat.flagged_reason || chat.state === 'human'), query)));
route('GET', '/admin/chats/:id', ({ params }) => out(200, chats.find((chat) => chat.id === params.id) ?? fail(404, 'not_found', 'Conversation introuvable.')));
route('GET', '/admin/chats/:id/messages', ({ params, query }) => out(200, page(messages.get(params.id) ?? fail(404, 'not_found', 'Conversation introuvable.'), query)));
route('POST', '/admin/chats/:id/messages', ({ params, body, user }) => {
  const chat = chats.find((item) => item.id === params.id) ?? fail(404, 'not_found', 'Conversation introuvable.');
  if (chat.state !== 'human') fail(409, 'conflict', 'Reprenez la main avant de répondre.');
  if (!chat.window_open) fail(422, 'whatsapp_window_closed', 'La fenêtre de 24 h est fermée : seul un message modèle peut être envoyé.');
  requireFields(body, ['text']);
  const message = { id: randomUUID(), author: 'agent', kind: 'text', text: body.text, sent_at: now(), delivery: 'sent' };
  messages.get(chat.id).unshift(message); chat.last_message_preview = body.text; chat.last_message_at = message.sent_at;
  setTimeout(() => { message.delivery = 'delivered'; }, 2000); record(user, 'Réponse envoyée', chat.contact_label, 0); return out(201, message);
});
route('POST', '/admin/chats/:id/takeover', ({ params, req, user }) => {
  requireTicket(req); const chat = chats.find((item) => item.id === params.id) ?? fail(404, 'not_found', 'Conversation introuvable.');
  chat.state = 'human'; record(user, 'Reprise de la main', chat.contact_label, 2); return out(200, chat);
});
route('POST', '/admin/chats/:id/release', ({ params, user }) => {
  const chat = chats.find((item) => item.id === params.id) ?? fail(404, 'not_found', 'Conversation introuvable.');
  chat.state = 'kim'; chat.flagged_reason = null; record(user, 'Main rendue à Kim', chat.contact_label); return out(200, chat);
});
route('POST', '/admin/contacts/:id/export', ({ params, req, base, user }) => {
  requireTicket(req); record(user, 'Export des données d’un usager', params.id, 3);
  return out(200, { download_url: `${base}/mock-exports/${params.id}.json`, expires_at: inDays(1) });
});
route('DELETE', '/admin/contacts/:id', ({ params, req, user }) => {
  requireTicket(req);
  for (let index = chats.length - 1; index >= 0; index -= 1) if (chats[index].contact_id === params.id) chats.splice(index, 1);
  record(user, 'Suppression des données d’un usager', params.id, 3); return out(204);
});
route('POST', '/admin/purge', ({ body, req, user }) => {
  requireTicket(req);
  const count = body.kind === 'requests' ? requests.splice(0, requests.length).length : 0;
  record(user, 'Purge des données', body.kind, 3); return out(200, { deleted_count: count });
});
route('DELETE', '/admin/demo-content', ({ req, user }) => {
  requireTicket(req); let count = 0;
  for (const resource of RESOURCES) { const before = content[resource].length; content[resource] = content[resource].filter((item) => !item.is_demo); count += before - content[resource].length; }
  record(user, 'Suppression du contenu de démonstration', `${count} fiches`, 3); return out(200, { deleted_count: count });
});

// Questions sans réponse, simulateur, consommation, journal
route('GET', '/admin/unanswered-questions', ({ query }) => out(200, page([...unanswered].sort((a, b) => b.occurrences - a.occurrences), query)));
route('POST', '/admin/unanswered-questions/:id/dismiss', ({ params }) => { const index = unanswered.findIndex((item) => item.id === params.id); if (index < 0) fail(404, 'not_found', 'Question introuvable.'); unanswered.splice(index, 1); return out(204); });
route('POST', '/admin/simulator', ({ body, base }) => out(200, simulate(body, base)));
route('GET', '/admin/usage', ({ query }) => out(200, {
  month: query.get('month') ?? new Date().toISOString().slice(0, 7), whatsapp_messages: { used: 412, limit: settings[0].value }, ai_requests: 1830, estimated_cost_fcfa: 12500,
  alerts: [{ id: 'a1', level: 'warning', message: 'Le quota de messages WhatsApp dépasse 40 % (démo).', raised_at: ago(200) }, { id: 'a2', level: 'info', message: 'Rapport mensuel prêt (démo).', raised_at: ago(2000) }],
}));
route('GET', '/admin/audit-log', ({ query }) => {
  const level = query.get('level');
  return out(200, page(level === null ? audit : audit.filter((item) => item.level === Number(level)), query));
});

// ───────────────────────── Serveur ─────────────────────────
function cors(req, res) {
  const origin = req.headers.origin;
  if (origin) { res.setHeader('Access-Control-Allow-Origin', origin); res.setHeader('Vary', 'Origin'); }
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept-Language, Idempotency-Key, X-Confirmation-Ticket');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
}
function send(res, status, json) {
  if (status === 204 || json === undefined) { res.writeHead(status); res.end(); return; }
  const isText = typeof json === 'string';
  res.writeHead(status, { 'Content-Type': isText ? 'text/csv; charset=utf-8' : 'application/json; charset=utf-8' });
  res.end(isText ? json : JSON.stringify(json));
}

const server = createServer(async (req, res) => {
  cors(req, res);
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }
  const url = new URL(req.url ?? '/', `http://${req.headers.host}`);
  const base = `http://${req.headers.host}`;
  const logLine = `${req.method} ${url.pathname}${url.search}`;
  try {
    const image = /^\/mock-images\/(.+)\.svg$/.exec(url.pathname);
    if (image) { res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'max-age=3600' }); res.end(placeholderSvg(image[1])); return; }
    if (url.pathname.startsWith('/mock-exports/')) { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ note: 'Export de démonstration', contact: url.pathname.split('/').pop() })); return; }
    if (!url.pathname.startsWith(API)) fail(404, 'not_found', 'Ce serveur ne répond que sous /api/v1.');
    const path = url.pathname.slice(API.length) || '/';
    const raw = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method ?? '') ? await readBody(req) : '';
    const isJson = (req.headers['content-type'] ?? '').includes('application/json');
    let body = {};
    if (raw && isJson) { try { body = JSON.parse(raw); } catch { fail(400, 'bad_request', 'Corps JSON invalide.'); } }
    await sleep(DELAY_MS);
    const matched = routes.find((candidate) => candidate.method === req.method && candidate.regex.test(path));
    if (!matched) fail(404, 'not_found', 'Route inconnue dans le faux serveur.');
    let user = null;
    if (!matched.open) {
      user = sessions.get(/^Bearer (.+)$/.exec(req.headers.authorization ?? '')?.[1] ?? '') ?? null;
      if (!user) fail(401, 'unauthenticated', 'Session expirée.');
    }
    const params = matched.regex.exec(path)?.groups ?? {};
    const result = matched.handler({ req, res, params, query: url.searchParams, body, raw, user, base });
    console.log(`${logLine} → ${result.status}`);
    send(res, result.status, result.json);
  } catch (failure) {
    const status = failure instanceof HttpError ? failure.status : 500;
    if (!(failure instanceof HttpError)) console.error(failure);
    console.log(`${logLine} → ${status} ${failure instanceof HttpError ? failure.code : ''}`);
    send(res, status, { error: { code: failure instanceof HttpError ? failure.code : 'internal_error', message: failure instanceof HttpError ? failure.message : 'Erreur interne du faux serveur.', details: failure.details, trace_id: randomUUID() } });
  }
});

server.listen(PORT, () => {
  console.log(`Faux serveur Kim prêt : http://localhost:${PORT}${API}`);
  console.log('Comptes (mot de passe Kim2026!) : admin@kim.local (code 123456) · editor@kim.local · agent@kim.local');
});
