/**
 * Règles du guide vérifiées automatiquement sur tout le code source :
 * pas de texte en dur dans l'interface (F-3), pas de couleur hors jetons (F-4), pas de HTML injecté (F-10),
 * stockage navigateur limité à deux préférences non personnelles (F-10).
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';

function listFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? listFiles(path) : [path];
  });
}

const sourceFiles = listFiles('src').filter((path) => /\.(ts|tsx|css)$/.test(path) && !path.includes('generated-api-types'));
const tsxFiles = sourceFiles.filter((path) => path.endsWith('.tsx'));
/** Contenu d'un fichier sans ses commentaires (les commentaires peuvent citer les mots interdits). */
function code(path: string): string {
  return readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

const TEXT_ATTRIBUTES = ['aria-label', 'placeholder', 'title', 'alt', 'label'];
const HAS_LETTERS = /[A-Za-zÀ-ÿ가-힣]/;
/** Noms propres identiques dans toutes les langues : pas à traduire. */
const BRAND_NAMES = /^(Kim|WhatsApp|Kim ·)$/;
/** Une clé de traduction (« home.rooms ») passée en propriété n'est pas un texte en dur. */
const TRANSLATION_KEY = /^[a-z_]+(\.[a-z_0-9-]+)+$/;
const isVisibleText = (text: string) => HAS_LETTERS.test(text) && !BRAND_NAMES.test(text.trim()) && !TRANSLATION_KEY.test(text);

function findHardcodedText(path: string): string[] {
  const source = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.ES2022, true, ts.ScriptKind.TSX);
  const found: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isJsxText(node) && isVisibleText(node.text)) found.push(`${path}: « ${node.text.trim()} »`);
    if (ts.isJsxAttribute(node) && TEXT_ATTRIBUTES.includes(node.name.getText()) && node.initializer && ts.isStringLiteral(node.initializer) && isVisibleText(node.initializer.text)) {
      found.push(`${path}: ${node.name.getText()}="${node.initializer.text}"`);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

describe('règles du code source', () => {
  it('aucun texte visible en dur dans les composants', () => {
    expect(tsxFiles.flatMap(findHardcodedText)).toEqual([]);
  });

  it('aucune couleur écrite hors des jetons de design', () => {
    const offenders = sourceFiles.filter((path) => !path.endsWith('design-tokens.css') && /#[0-9a-fA-F]{3,8}\b/.test(code(path)));
    expect(offenders).toEqual([]);
  });

  it('aucun HTML injecté ni évaluation de code', () => {
    const offenders = sourceFiles.filter((path) => /dangerouslySetInnerHTML|\beval\(|new Function\(/.test(code(path)));
    expect(offenders).toEqual([]);
  });

  it('le stockage du navigateur ne sert qu’à deux préférences (langue, économie de données)', () => {
    const allowed = ['i18n.tsx', 'useDataSaver.ts'];
    const offenders = sourceFiles.filter((path) => /localStorage|sessionStorage|indexedDB/.test(code(path)) && !allowed.some((name) => path.endsWith(name)));
    expect(offenders).toEqual([]);
  });
});
