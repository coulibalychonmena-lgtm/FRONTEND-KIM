// Régénère les types dans un fichier temporaire ignoré par Git et le compare au fichier commité (guide §7.11).
import { execFileSync } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';

const COMMITTED = 'src/shared/api/generated-api-types.ts';
const TEMPORARY = '.generated-api-types.tmp.ts';

try {
  execFileSync('node', ['scripts/generate-api-types.mjs', TEMPORARY], { stdio: 'inherit' });
  const isUpToDate = readFileSync(COMMITTED, 'utf8') === readFileSync(TEMPORARY, 'utf8');
  if (!isUpToDate) {
    console.error('Les types générés sont périmés : lancez « npm --prefix frontend run api:types » puis commitez.');
    process.exitCode = 1;
  } else console.log('Types d’API à jour.');
} finally {
  rmSync(TEMPORARY, { force: true });
}
