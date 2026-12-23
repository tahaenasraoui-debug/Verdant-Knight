/**
 * Plays the real game in Chrome. Every test gets its own server, so its own
 * origin, save and service worker. Skipped locally when Chrome is missing;
 * CI must have it.
 */
import { after, before, describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ROOT, findChrome, launch, serve } from './harness.mjs';

const skip = !findChrome() && !process.env.CI ? 'Chrome not found (set CHROME_PATH)' : false;
let browser;
let copyDir;
before(async () => { if (!skip) browser = await launch(); });
after(async () => {
  await browser?.close();
  if (copyDir) await rm(copyDir, { recursive: true, force: true });
});

const SAVE = 'verdantKnightSave_v1';
const save = (page) => page.evaluate(`JSON.parse(localStorage.getItem('${SAVE}'))`);
const focusId = (page) => page.evaluate('document.activeElement?.id || document.activeElement?.tagName');

function play(name, fn, { root = ROOT, ...opts } = {}) {
  test(name, { skip, timeout: 90_000 }, async () => {
    const site = await serve(typeof root === 'function' ? await root() : root);
    const page = await browser.newPage(opts);
    try {
      await page.goto(site.url);
      await fn(page, site);
      assert.deepEqual(page.errors, [], 'no JavaScript errors');
    } finally {
      await page.close();
      await site.close();
    }
  });
}

async function newKnight(page) {
  await page.click('#btnNew');
  await page.click('#inpName');
  await page.type('Rowan');
  await page.click('#btnBegin');
  await page.click('#btnWelcomeGo');
  await page.waitFor(`document.querySelector('#modalWrap').classList.contains('hidden') || !document.querySelector('#modalBox').offsetParent`);
}

const photo = (page) => page.evaluate(`(async () => {
  const c = document.createElement('canvas'); c.width = c.height = 400;
  const x = c.getContext('2d');
  for (let i = 0; i < 900; i++) {
    x.fillStyle = 'hsl(' + (90 + (i * 7) % 50) + ' 60% ' + (15 + (i * 13) % 50) + '%)';
    x.beginPath(); x.ellipse((i * 97) % 400, (i * 61) % 400, 22, 7, i, 0, 7); x.fill();
  }
  const blob = await new Promise((r) => c.toBlob(r));
  const dt = new DataTransfer(); dt.items.add(new File([blob], 'find.png', { type: 'image/png' }));
  const f = document.querySelector('#fileInput'); f.files = dt.files; f.dispatchEvent(new Event('change'));
})()`);

async function startHunt(page) {
  await page.click('#tabBtn-wilds');
  await page.evaluate(`[...document.querySelectorAll('#expList button')].find((b) => /Hunt Boss/i.test(b.textContent)).id = 'testHunt'`);
  await page.click('#testHunt');
  await page.waitFor(`document.querySelector('#btnFleeBattle')`);
}
const strike = (page) => page.evaluate(`[...document.querySelectorAll('#wildsBattleView button')].find((b) => /^\\s*Strike/i.test(b.textContent)).click()`);

describe('the game in a browser', { concurrency: 4 }, () => {
  play('a new player can name a photo find, and nothing is downloaded without consent', async (page) => {
    await newKnight(page);
    await photo(page);
    await page.click('#nameChoices [data-el=leaf]');
    await page.click('#btnFindOk');
    const s = await save(page);
    assert.equal(s.finds.length, 1);
    assert.equal(s.finds[0].el, 'leaf');
    assert.equal(Object.keys(s.herbarium).length, 1);
    assert.deepEqual(page.requests.filter((u) => /jsdelivr|huggingface/.test(u)), []);
  });

  for (const [device, width, height] of [['phone', 360, 740], ['desktop', 1280, 800]]) {
    play(`no tab scrolls sideways on a ${device}`, async (page) => {
      await newKnight(page);
      for (const tab of ['trail', 'wilds', 'gear', 'codex', 'hero']) {
        await page.click(`#tabBtn-${tab}`);
        assert.ok(await page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth'), tab);
      }
      await startHunt(page);
      assert.ok(await page.evaluate('document.documentElement.scrollWidth <= document.documentElement.clientWidth'), 'battle');
      const cut = await page.evaluate(`[...document.querySelectorAll('.skill-name')].filter((e) => e.scrollWidth > e.parentElement.clientWidth).map((e) => e.textContent)`);
      assert.deepEqual(cut, [], 'skill names fit');
    }, { width, height });
  }

  play('keyboard focus stays in a dialog, returns to its opener, and arrows move between tabs', async (page) => {
    await newKnight(page);
    await page.evaluate(`document.querySelector('#btnSettings').focus()`);
    await page.key('Enter');
    await page.waitFor(`document.querySelector('#modalBox').contains(document.activeElement)`);
    // Past the last button focus goes to the browser's own bar, as with a native dialog.
    for (let i = 0; i < 25; i++) {
      await page.key('Tab');
      assert.ok(await page.evaluate(`!document.querySelector('main').contains(document.activeElement)`), `Tab ${i} reached the game behind`);
    }
    await page.key('Escape');
    await page.waitFor(`document.activeElement.id === 'btnSettings'`);
    await page.evaluate(`document.querySelector('#tabBtn-trail').focus()`);
    await page.key('ArrowRight');
    assert.equal(await focusId(page), 'tabBtn-wilds');
    assert.equal(await page.isVisible('#tab-wilds'), true);
  });

  play('a fight resumes after the page reloads', async (page, site) => {
    await newKnight(page);
    await startHunt(page);
    await strike(page);
    await page.waitFor(`JSON.parse(localStorage.getItem('${SAVE}')).run?.battle?.turn === 2`);
    const before = (await save(page)).run.battle;
    await page.goto(site.url);
    await page.click('#btnContinue');
    await page.waitFor(`document.querySelector('#btnFleeBattle')`);
    const text = await page.text('#wildsBattleView');
    assert.ok(text.includes(`${before.boss.hp}/`), 'foe HP is kept');
    assert.ok(text.includes(`${before.player.hp}/`), 'player HP is kept');
  });

  play('a damaged save is repaired, explained and kept', async (page, site) => {
    await newKnight(page);
    await page.evaluate(`(() => { const s = JSON.parse(localStorage.getItem('${SAVE}')); s.rpg.shards = 321; s.rpg.seasonOverride = 'monsoon'; window.bad = JSON.stringify(s); })()`);
    // Leaving the page may save, so the bad copy is written from the next document.
    const bad = await page.evaluate('window.bad');
    await page.goto(`${site.url}manifest.json`);
    await page.evaluate(`localStorage.setItem('${SAVE}', ${JSON.stringify(bad)})`);
    await page.goto(site.url);
    assert.equal(await page.isVisible('#titleSaveNote'), true);
    assert.equal(await page.evaluate(`localStorage.getItem('verdantKnightSave_backup')`), bad);
    await page.click('#btnContinue');
    assert.match(await page.text('#headClock'), /321/);
  });

  play('importing over an existing knight asks first', async (page) => {
    await newKnight(page);
    await page.click('#tabBtn-hero');
    await page.evaluate(`(() => {
      const s = JSON.parse(localStorage.getItem('${SAVE}')); s.name = 'Bramble';
      const dt = new DataTransfer(); dt.items.add(new File([JSON.stringify(s)], 's.json', { type: 'application/json' }));
      const f = document.querySelector('#heroImportFile'); f.files = dt.files; f.dispatchEvent(new Event('change'));
    })()`);
    await page.click('#btnConfirmCancel');
    assert.equal((await save(page)).name, 'Rowan');
  });

  play('the Android app is handed the whole save to write', async (page, site) => {
    await newKnight(page);
    await page.cmd('Page.addScriptToEvaluateOnNewDocument', { source: 'window.VerdantAndroid = { saveJsonFile: (t) => { window.written = t; } };' });
    await page.goto(site.url);
    await page.click('#btnContinue');
    await page.click('#tabBtn-hero');
    await page.click('#btnExportSave');
    assert.equal(JSON.parse(await page.evaluate('window.written')).name, 'Rowan');
  });

  play('Give Up works while the focus timer is ticking', async (page) => {
    await newKnight(page);
    await page.click('#btnFocusStart');
    await page.waitFor(`document.querySelector('#btnFocusAbandon')`);
    await page.evaluate(`window.giveUp = document.querySelector('#btnFocusAbandon')`);
    const t = await page.text('#focusCountdown');
    await page.waitFor(`document.querySelector('#focusCountdown').innerText !== ${JSON.stringify(t)}`);
    assert.equal(await page.evaluate(`window.giveUp.isConnected`), true, 'the button is not rebuilt every second');
    await page.click('#btnFocusAbandon');
    if (await page.isVisible('#btnConfirmOk')) await page.click('#btnConfirmOk');
    await page.waitFor(`document.querySelector('#btnFocusStart')`);
  });

  play('the game starts with no server at all once visited', async (page, site) => {
    await newKnight(page);
    await page.evaluate('navigator.serviceWorker.ready.then(() => true)');
    await page.goto(site.url);
    await page.waitFor('navigator.serviceWorker.controller');
    await site.close();
    await page.goto(`${site.url}?offline`);
    await page.click('#btnContinue');
    assert.equal(await page.text('#headName'), 'Rowan');
    const broken = await page.evaluate(`[...document.images].filter((i) => i.complete && !i.naturalWidth && i.src).map((i) => i.src)`);
    assert.deepEqual(broken, []);
  });

  play('an update waits for the player, then swaps whole versions and keeps the AI model', async (page, site) => {
    const setVersion = async (v) => {
      for (const [file, re] of [['sw.js', /(const VERSION = ')[^']+/], ['src/game-logic.js', /(APP_VERSION = ')[^']+/]]) {
        const path = join(copyDir, file);
        await writeFile(path, (await readFile(path, 'utf8')).replace(re, `$1${v}`));
      }
    };
    const version = `import('./src/game-logic.js').then((m) => m.APP_VERSION)`;
    await newKnight(page);
    await page.evaluate('navigator.serviceWorker.ready.then(() => true)');
    await page.evaluate(`caches.open('transformers-cache').then((c) => c.put('/model', new Response('weights')))`);
    await page.goto(site.url);
    const old = await page.evaluate(version);

    await setVersion('9.9.9');
    await page.goto(site.url);
    await page.waitFor(`[...document.querySelectorAll('.toast button')].some((b) => b.textContent === 'Update')`);
    assert.equal(await page.evaluate(version), old, 'still the old version until accepted');
    await page.evaluate('window.beforeUpdate = true');
    await page.evaluate(`[...document.querySelectorAll('.toast button')].find((b) => b.textContent === 'Update').click()`);
    await page.waitFor(`caches.keys().then((k) => k.includes('verdant-knight-shell-9.9.9') && !k.includes('verdant-knight-shell-${old}'))`);
    await page.waitFor(`!window.beforeUpdate && document.readyState === 'complete' && document.querySelector('#btnContinue') && !document.querySelector('#btnContinue').disabled`);
    assert.equal(await page.evaluate(version), '9.9.9');
    assert.equal(await page.evaluate(`caches.open('transformers-cache').then((c) => c.match('/model')).then((r) => r.text())`), 'weights');
  }, {
    root: async () => {
      copyDir = await mkdtemp(join(tmpdir(), 'vk-site-'));
      for (const p of ['index.html', 'sw.js', 'manifest.json', 'src', 'art', 'fonts', 'icons']) await cp(join(ROOT, p), join(copyDir, p), { recursive: true });
      return copyDir;
    },
  });
});
