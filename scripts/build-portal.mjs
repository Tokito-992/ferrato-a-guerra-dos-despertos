/**
 * Empacota o build para portais de jogos (itch.io, CrazyGames, GameDistribution…).
 *
 * Gera `build/ferrato-portal/` com apenas os arquivos de runtime e um ZIP com
 * `index.html` na raiz — formato que os portais esperam.
 *
 * Uso: node scripts/build-portal.mjs   (ou `npm run build:portal`)
 */

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'build', 'ferrato-portal');
const ZIP_PATH = path.join(ROOT, 'build', 'ferrato-portal.zip');

/** Arquivos e pastas de runtime. Nada de fontes .ts, mapas ou docs. */
const ENTRIES = [
  'index.html',
  'manifest.webmanifest',
  'styles/main.css',
  'styles/fonts',
  'dist',
  'icons',
];

const REQUIRED = ['index.html', 'styles/main.css', 'dist/main.js'];

function fail(message) {
  console.error(`build-portal: ${message}`);
  process.exit(1);
}

function assertBuildExists() {
  for (const file of REQUIRED) {
    if (!fs.existsSync(path.join(ROOT, file))) {
      fail(`arquivo ausente: ${file}. Rode \`npm run build\` antes.`);
    }
  }
}

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

function collectFiles() {
  const files = [];
  for (const entry of ENTRIES) {
    const full = path.join(ROOT, entry);
    if (!fs.existsSync(full)) fail(`entrada não encontrada: ${entry}`);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      for (const file of walk(full)) {
        if (file.endsWith('.map')) continue; // source maps ficam fora da distribuição
        files.push(file);
      }
    } else {
      files.push(full);
    }
  }
  return files.sort();
}

function dosDateTime(date) {
  const time =
    (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2);
  const day =
    ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
  return { time, day };
}

/** ZIP mínimo (deflate) sem dependências externas. */
function writeZip(entries, target) {
  const { time, day } = dosDateTime(new Date());
  const locals = [];
  const centrals = [];
  let offset = 0;

  for (const entry of entries) {
    const name = entry.name.replaceAll('\\', '/');
    const nameBytes = Buffer.from(name, 'utf8');
    const raw = entry.data;
    const deflated = zlib.deflateRawSync(raw, { level: 9 });
    const stored = deflated.length >= raw.length;
    const body = stored ? raw : deflated;
    const method = stored ? 0 : 8;
    const crc = zlib.crc32(raw);

    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x0800, 6); // nomes em UTF-8
    local.writeUInt16LE(method, 8);
    local.writeUInt16LE(time, 10);
    local.writeUInt16LE(day, 12);
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(body.length, 18);
    local.writeUInt32LE(raw.length, 22);
    local.writeUInt16LE(nameBytes.length, 26);
    local.writeUInt16LE(0, 28);
    locals.push(local, nameBytes, body);

    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50, 0);
    central.writeUInt16LE(20, 4);
    central.writeUInt16LE(20, 6);
    central.writeUInt16LE(0x0800, 8);
    central.writeUInt16LE(method, 10);
    central.writeUInt16LE(time, 12);
    central.writeUInt16LE(day, 14);
    central.writeUInt32LE(crc, 16);
    central.writeUInt32LE(body.length, 20);
    central.writeUInt32LE(raw.length, 24);
    central.writeUInt16LE(nameBytes.length, 28);
    central.writeUInt16LE(0, 30);
    central.writeUInt16LE(0, 32);
    central.writeUInt16LE(0, 34);
    central.writeUInt16LE(0, 36);
    central.writeUInt32LE(0, 38);
    central.writeUInt32LE(offset, 42);
    centrals.push(central, nameBytes);

    offset += local.length + nameBytes.length + body.length;
  }

  const centralBuffer = Buffer.concat(centrals);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(0, 4);
  end.writeUInt16LE(0, 6);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(centralBuffer.length, 12);
  end.writeUInt32LE(offset, 16);
  end.writeUInt16LE(0, 20);

  fs.writeFileSync(target, Buffer.concat([...locals, centralBuffer, end]));
}

assertBuildExists();

fs.rmSync(OUT_DIR, { recursive: true, force: true });
fs.mkdirSync(OUT_DIR, { recursive: true });

const files = collectFiles();
const entries = [];
const hash = createHash('sha256');

for (const file of files) {
  const relative = path.relative(ROOT, file);
  const target = path.join(OUT_DIR, relative);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(file, target);

  // O pacote distribuído nasce em modo portal: sem conta/nuvem nem co-op online,
  // mesmo se o portal abrir o jogo fora de um iframe. `?portal=0` ainda libera.
  if (relative === 'index.html') {
    const html = fs.readFileSync(target, 'utf8');
    const patched = html.replace(
      /<body([^>]*)>/i,
      '<body$1>\n  <script>window.FERRATO_PORTAL = true;</script>',
    );
    if (patched === html) fail('não foi possível injetar o modo portal no index.html');
    fs.writeFileSync(target, patched);
  }

  const data = fs.readFileSync(target);
  hash.update(relative.replaceAll('\\', '/'));
  hash.update('\0');
  hash.update(data);
  entries.push({ name: relative, data });
}

fs.mkdirSync(path.dirname(ZIP_PATH), { recursive: true });
writeZip(entries, ZIP_PATH);

const totalBytes = entries.reduce((sum, entry) => sum + entry.data.length, 0);
const zipBytes = fs.statSync(ZIP_PATH).size;
const version = hash.digest('hex').slice(0, 12);

console.log(`build-portal: ${entries.length} arquivos, ${(totalBytes / 1024).toFixed(0)} KB`);
console.log(`build-portal: pasta  ${path.relative(ROOT, OUT_DIR)}`);
console.log(`build-portal: zip    ${path.relative(ROOT, ZIP_PATH)} (${(zipBytes / 1024).toFixed(0)} KB)`);
console.log(`build-portal: hash   ${version}`);
