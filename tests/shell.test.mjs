/** Release checks: everything the page needs exists, is cached together, and carries one version. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { APP_VERSION } from '../src/game-logic.js';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const list = (dir) => readdirSync(join(ROOT, dir)).map((f) => `./${dir}/${f}`);

const sw = read('sw.js');
const shell = [...sw.match(/const SHELL_ASSETS = \[([\s\S]*?)\];/)[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
const modules = list('src').filter((f) => f.endsWith('.js'));

test('every script parses', () => {
  for (const file of [...modules, './sw.js']) execFileSync(process.execPath, ['--check', join(ROOT, file)], { stdio: 'pipe' });
});

test('every named import exists in the module it comes from', async () => {
  for (const file of modules) {
    for (const [, names, from] of read(file).matchAll(/import\s*\{([^}]*)\}\s*from\s*'(\.\/[^']+)'/g)) {
      const exported = await import(new URL(`../src/${from}`, import.meta.url));
      for (const name of names.split(',').map((s) => s.trim().split(/\s+as\s+/)[0]).filter(Boolean)) {
        assert.ok(name in exported, `${file} imports missing "${name}" from ${from}`);
      }
    }
  }
});

test('the offline shell caches every file the game uses, and nothing that is missing', () => {
  for (const asset of shell) assert.ok(existsSync(join(ROOT, asset)), `cached but missing: ${asset}`);
  for (const file of [...list('src'), ...list('fonts').filter((f) => f.endsWith('.woff2'))]) {
    assert.ok(shell.includes(file), `not cached: ${file}`);
  }
  const sources = ['./index.html', ...list('src')].map(read).join('\n');
  for (const [art] of sources.matchAll(/art\/[\w-]+\.png/g)) assert.ok(shell.includes(`./${art}`), `not cached: ${art}`);
});

test('the web app, service worker and Android app carry the same version', () => {
  assert.equal(sw.match(/const VERSION = '([^']+)'/)[1], APP_VERSION);
  assert.equal(read('android/AndroidManifest.xml').match(/versionName="([^"]+)"/)[1], APP_VERSION);
});

test('the page has no inline script and no remote import that would break offline start', () => {
  const html = read('index.html');
  assert.deepEqual(html.match(/<script\b[^>]*>/g), ['<script type="module" src="src/app.js">']);
  for (const file of modules) assert.doesNotMatch(read(file), /from\s*['"]https?:/);
});

test('the manifest icons exist', () => {
  const manifest = JSON.parse(read('manifest.json'));
  assert.equal(manifest.start_url, './');
  for (const icon of manifest.icons) assert.ok(existsSync(join(ROOT, icon.src)), icon.src);
});

test('the website and the APK both ship the src folder', () => {
  assert.match(read('.github/workflows/pages.yml'), /cp -r src /);
  assert.match(read('android/build-apk.sh'), /cp -r "\$ROOT_DIR\/src"/);
});

test('the AI runtime still loads when the browser refuses to cache it', async () => {
  const handlers = {};
  const cache = { match: async () => undefined, put: async () => { throw new Error('refused'); } };
  runInNewContext(sw, {
    self: { addEventListener: (type, fn) => { handlers[type] = fn; }, location: { origin: 'https://game.test' } },
    caches: { open: async () => cache },
    fetch: async () => new Response('runtime', { headers: { 'content-type': 'application/wasm' } }),
    console: { warn() {} },
    Response, URL,
  });
  let answer;
  const url = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/ort.wasm';
  handlers.fetch({ request: { method: 'GET', url }, respondWith: (r) => { answer = r; } });
  const response = await answer;
  assert.equal(await response.text(), 'runtime');
  assert.equal(response.headers.get('content-type'), 'application/wasm');
});
