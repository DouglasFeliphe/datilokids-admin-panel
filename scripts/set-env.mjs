import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const envPath = resolve(root, '.env');
const outPath = resolve(root, 'src/environments/environment.ts');

function parseEnv(content) {
  const env = {};
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    env[key] = value;
  }
  return env;
}

function readArgTarget(argv) {
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith('--target=')) return arg.slice('--target='.length);
    if (arg === '--target') return argv[i + 1];
    if (!arg.startsWith('-')) return arg;
  }
  return undefined;
}

let fileEnv = {};
try {
  fileEnv = parseEnv(readFileSync(envPath, 'utf8'));
} catch (err) {
  if (err && err.code !== 'ENOENT') throw err;
  // .env é opcional quando API_URL já vem do ambiente
}

const argTarget = readArgTarget(process.argv.slice(2));
const target = (argTarget ?? process.env.API_TARGET ?? fileEnv.API_TARGET ?? 'mock')
  .trim()
  .toLowerCase();

const targetKey = `API_URL_${target.toUpperCase()}`;
const apiUrl = process.env.API_URL ?? fileEnv[targetKey] ?? fileEnv.API_URL;

if (!apiUrl) {
  const known = Object.keys(fileEnv)
    .filter((k) => k.startsWith('API_URL_'))
    .sort()
    .join(', ');
  console.error(
    `[set-env] URL da API não encontrada para target "${target}". ` +
      `Defina ${targetKey} no .env` +
      (known ? ` (encontradas: ${known})` : '') +
      `, ou passe API_URL como variável de ambiente.`,
  );
  process.exit(1);
}

const content = `export const environment = {
  production: false,
  apiUrl: '${apiUrl.replace(/'/g, "\\'")}',
};
`;

mkdirSync(dirname(outPath), { recursive: true });
writeFileSync(outPath, content, 'utf8');
console.log(`[set-env] environment.ts gerado (target=${target}, apiUrl=${apiUrl})`);
