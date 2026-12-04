// Génère src/shared/api/generated-api-types.ts depuis le contrat d'API.
// Source : backend/openapi/kim-api.json si l'équipe backend l'a livré (jalon J1), sinon contract/kim-api.propose.yaml.
import { existsSync, writeFileSync } from 'node:fs';
import openapiTS, { astToString } from 'openapi-typescript';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const BACKEND_SCHEMA = resolve('../backend/openapi/kim-api.json');
const PROPOSED_SCHEMA = resolve('contract/kim-api.propose.yaml');
const outputPath = process.argv[2] ?? 'src/shared/api/generated-api-types.ts';
const HEADER = '/* Fichier généré par `npm run api:types` — ne pas modifier à la main. */\n\n';

const schemaPath = existsSync(BACKEND_SCHEMA) ? BACKEND_SCHEMA : PROPOSED_SCHEMA;
const source = pathToFileURL(schemaPath);
const ast = await openapiTS(source);
writeFileSync(outputPath, HEADER + astToString(ast));
console.log(`Types générés depuis ${schemaPath.endsWith('.json') ? 'le contrat du backend' : 'le contrat proposé par le frontend'}.`);
