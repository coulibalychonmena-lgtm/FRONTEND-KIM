// Budget de poids (guide F-9) : la page d'accueil publique ≤ 150 Ko compressés (code JS), chaque écran d'administration ≤ 60 Ko.
// Lancer après `npm run build`. Échoue en nommant le fichier fautif.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

const DIST_ASSETS = 'dist/assets';
const PUBLIC_HOME_BUDGET_KB = 150;
const OTHER_CHUNK_BUDGET_KB = 60;
const kilobytes = (bytes) => bytes / 1024;

const gzipKb = (fileName) => kilobytes(gzipSync(readFileSync(join(DIST_ASSETS, fileName))).length);
const scripts = readdirSync(DIST_ASSETS).filter((name) => name.endsWith('.js'));
const html = readFileSync('dist/index.html', 'utf8');
const initialScripts = scripts.filter((name) => html.includes(`/assets/${name}`));
const homeChunks = scripts.filter((name) => name.startsWith('HomePage-'));

const publicHome = [...initialScripts, ...homeChunks];
const publicHomeKb = publicHome.reduce((total, name) => total + gzipKb(name), 0);
const failures = [];
if (publicHomeKb > PUBLIC_HOME_BUDGET_KB) failures.push(`Page d'accueil : ${publicHomeKb.toFixed(1)} Ko > ${PUBLIC_HOME_BUDGET_KB} Ko (${publicHome.join(', ')})`);
console.log(`Page d'accueil publique : ${publicHomeKb.toFixed(1)} Ko compressés (budget ${PUBLIC_HOME_BUDGET_KB} Ko)`);

for (const name of scripts.filter((chunk) => !publicHome.includes(chunk))) {
  const size = gzipKb(name);
  if (size > OTHER_CHUNK_BUDGET_KB) failures.push(`${name} : ${size.toFixed(1)} Ko > ${OTHER_CHUNK_BUDGET_KB} Ko`);
}
if (failures.length > 0) {
  console.error(failures.join('\n'));
  process.exitCode = 1;
} else console.log('Budget de poids respecté.');
