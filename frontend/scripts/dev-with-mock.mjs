// Lanceur du site en développement : « le vrai backend prend la relève dès qu'il est joignable ».
//  1. Si VITE_API_BASE_URL (variable d'environnement, .env.local ou .env) répond à /health/, le site s'y branche
//     et le faux serveur n'est PAS lancé.
//  2. Sinon, le faux serveur local (scripts/mock-api.mjs) est lancé et le site s'y branche.
// Pour passer au vrai backend : mettre son adresse dans .env puis relancer `npm start`. Aucun code à modifier.
import { spawn } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const port = process.env.MOCK_PORT ?? '3001';
const mockUrl = `http://localhost:${port}/api/v1`;

function readEnvValue(name) {
  if (process.env[name]) return process.env[name];
  for (const file of ['.env.local', '.env']) {
    if (!existsSync(file)) continue;
    const line = readFileSync(file, 'utf8').split(/\r?\n/).find((entry) => entry.startsWith(`${name}=`));
    if (line) return line.slice(name.length + 1).trim().replace(/^["']|["']$/g, '');
  }
  return '';
}

async function isBackendAlive(baseUrl) {
  try {
    const response = await fetch(`${baseUrl.replace(/\/$/, '')}/health/`, { signal: AbortSignal.timeout(3000) });
    return response.ok;
  } catch {
    return false;
  }
}

const configured = readEnvValue('VITE_API_BASE_URL');
const useRealBackend = configured !== '' && configured !== mockUrl && (await isBackendAlive(configured));

let apiUrl = configured;
if (useRealBackend) {
  console.log(`\n✔ Vrai backend joignable : ${configured}\n  Le faux serveur n'est pas lancé.\n`);
} else {
  if (configured !== '' && configured !== mockUrl) console.log(`\n⚠ Backend injoignable (${configured}) : le faux serveur local est utilisé à la place.`);
  await import('./mock-api.mjs');
  apiUrl = mockUrl;
}

const site = spawn('npx vite --open', { shell: true, stdio: 'inherit', env: { ...process.env, VITE_API_BASE_URL: apiUrl } });
site.on('exit', (code) => process.exit(code ?? 0));
