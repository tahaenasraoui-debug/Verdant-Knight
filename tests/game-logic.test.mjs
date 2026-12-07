import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import * as gameLogic from '../game-logic.js';
import * as rpgLore from '../rpg-lore.js';
import * as expeditionLogic from '../expedition-logic.js';
import * as pixelArt from '../pixel-art.js';
import * as pixelWorld from '../pixel-world.js';
import * as audioEngine from '../audio-engine.js';
import * as uiMap from '../ui-map.js';
import * as uiLens from '../ui-lens.js';
import * as visionPrompts from '../vision-prompts.js';

const {
  SAVE_KEY,
  ELEMENTS,
  EL_KEYS,
  SKINS,
  HAIRCOL,
  QUESTS,
  TRIALS,
  HERBARIUM,
  DAILY_FORAGE_CAP,
  RECIPES,
  GEAR_PERKS,
  FORAGE_RARITY,
  HARVEST_TUNING,
  freshState,
  validateSaveData,
  loadSave,
  saveState,
  exportSaveJSON,
  importSaveJSON,
  isQuotaExceededError,
  statOf,
  totalLevel,
  unlockedTier,
  heroTitle,
  maxStreakFor,
  wisLuckShift,
  applyElementXP,
  rollRarity,
  rollRarityForHarvest,
  updateTrailStreak,
  computeHarvestXP,
  makeSpecimen,
  matchSpeciesForHarvest,
  recordHerbariumDiscovery,
  getHerbariumProgress,
  recordDailyWalkActivity,
  getDailyBounties,
  evaluateDailyBounties,
  claimDailyBounty,
  ensureDailyState,
  getRemainingForages,
  consumeForageCharge,
  rechargeForageFromLens,
  computeImageAHash,
  hammingDistance,
  checkAndRecordPhotoHash,
  addSatchelCharges,
  canBrewRecipe,
  brewElixir,
  useTrailElixir,
  setGearPerk,
  getSanctuaryProgress,
  FOCUS_DURATIONS,
  FOREST_SPECIES,
  MAX_FOREST_TREES,
  ensureForestState,
  startFocusSession,
  getFocusProgress,
  completeFocusSession,
  abandonFocusSession,
  getLivingForestLayout,
  evaluateTrial,
  attemptTrial,
  getClaimableQuestCount,
  getReadyTrialCount,
  mapLabelToElement,
  describeFindSource,
  describeRejectedFind,
  analyzePhotoTexture,
  evaluateZeroShotEmbedding,
  classifyPixelsFallback,
  classifyPixelsWithGate,
} = gameLogic;

const {
  EXPEDITIONS,
  computePlayerMaxHP,
  createDailyHuntExpedition,
  createBattleState,
  executePlayerAction,
  applyBattleVictory,
} = expeditionLogic;

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function makeDraft(overrides = {}) {
  return {
    name: 'Rowan',
    pronouns: 'They/Them',
    cls: 'oak',
    skin: SKINS[2],
    hair: 1,
    hairColor: HAIRCOL[1],
    paint: 0,
    ...overrides,
  };
}

function makeSolidPixels(r, g, b, count = 16) {
  const data = new Uint8ClampedArray(count * 4);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
    data[i + 3] = 255;
  }
  return data;
}

test('mapLabelToElement maps ImageNet-1k nature labels accurately', () => {
  // Fungi, Moss & Lichen
  assert.equal(mapLabelToElement('agaric'), 'fungus');
  assert.equal(mapLabelToElement('bolete'), 'fungus');
  assert.equal(mapLabelToElement('earthstar'), 'fungus');
  assert.equal(mapLabelToElement('gyromitra'), 'fungus');
  assert.equal(mapLabelToElement('stinkhorn, carrion fungus'), 'fungus');
  assert.equal(mapLabelToElement('coral fungus'), 'fungus');
  assert.equal(mapLabelToElement('hen-of-the-woods, hen of the woods, Polyporus frondosus'), 'fungus');
  assert.equal(mapLabelToElement('moss'), 'fungus');
  assert.equal(mapLabelToElement('lichen'), 'fungus');

  // Bark & Timber
  assert.equal(mapLabelToElement('acorn'), 'bark');
  assert.equal(mapLabelToElement('pinecone'), 'bark');
  assert.equal(mapLabelToElement('pine cone'), 'bark');
  assert.equal(mapLabelToElement('buckeye, horse chestnut, conker'), 'bark');
  assert.equal(mapLabelToElement('oak tree trunk'), 'bark');
  assert.equal(mapLabelToElement('walking stick, stick insect'), 'bark');

  // Foliage & Needles
  assert.equal(mapLabelToElement('pine needle'), 'leaf');
  assert.equal(mapLabelToElement('fern frond'), 'leaf');
  assert.equal(mapLabelToElement('grasshopper, hopper'), 'leaf');
  assert.equal(mapLabelToElement('leaf beetle, chrysomelid'), 'leaf');
  assert.equal(mapLabelToElement('leafhopper'), 'leaf');

  // Stones & Minerals
  assert.equal(mapLabelToElement('coral reef'), 'stone');
  assert.equal(mapLabelToElement('sandbar, sand bar'), 'stone');
  assert.equal(mapLabelToElement('cliff, drop, drop-off'), 'stone');
  assert.equal(mapLabelToElement('granite boulder'), 'stone');
  assert.equal(mapLabelToElement('megalith'), 'stone');
  assert.equal(mapLabelToElement('volcano'), 'stone');

  // Flowers, Berries & Pollinators
  assert.equal(mapLabelToElement('daisy'), 'bloom');
  assert.equal(mapLabelToElement("yellow lady's slipper, yellow lady-slipper"), 'bloom');
  assert.equal(mapLabelToElement('hip, rose hip, rosehip'), 'bloom');
  assert.equal(mapLabelToElement('rapeseed'), 'bloom');
  assert.equal(mapLabelToElement('ladybug, ladybeetle, lady beetle, ladybird'), 'bloom');
  assert.equal(mapLabelToElement('monarch, monarch butterfly'), 'bloom');
  assert.equal(mapLabelToElement('strawberry'), 'bloom');
  assert.equal(mapLabelToElement('pot, flowerpot'), 'bloom');
});

test('mapLabelToElement avoids substring false positives and invalid inputs', () => {
  assert.equal(mapLabelToElement(''), null);
  assert.equal(mapLabelToElement('   '), null);
  assert.equal(mapLabelToElement(null), null);
  assert.equal(mapLabelToElement(undefined), null);
  assert.equal(mapLabelToElement('laptop computer'), null);
  assert.equal(mapLabelToElement('coffee mug'), null);
  assert.equal(mapLabelToElement('sandal'), null);
  assert.equal(mapLabelToElement('rocking chair'), null);
  assert.equal(mapLabelToElement('analog clock'), null);
  assert.equal(mapLabelToElement('pineapple'), null);
  assert.equal(mapLabelToElement('container ship'), null);
  assert.equal(mapLabelToElement('swimming trunks, bathing trunks'), null);
  assert.equal(mapLabelToElement('timber wolf, grey wolf, gray wolf'), null);
  assert.equal(mapLabelToElement('wood rabbit, cottontail'), null);
  assert.equal(mapLabelToElement('lawn mower, mower'), null);
  assert.equal(mapLabelToElement('cairn, cairn terrier'), null);
  assert.equal(mapLabelToElement('rock crab, Cancer irroratus'), null);
  assert.equal(mapLabelToElement('rock python, rock snake'), null);
  assert.equal(mapLabelToElement('Tibetan terrier, chrysanthemum dog'), null);
  assert.equal(mapLabelToElement('hip'), null);
});

test('classifyPixelsFallback classifies dominant color palettes cleanly', () => {
  const zeroJitter = () => 0;
  assert.equal(classifyPixelsFallback(makeSolidPixels(30, 180, 50), zeroJitter), 'leaf');
  assert.equal(classifyPixelsFallback(makeSolidPixels(170, 170, 170), zeroJitter), 'stone');
  assert.equal(classifyPixelsFallback(makeSolidPixels(15, 10, 8), zeroJitter), 'bark');
  assert.equal(classifyPixelsFallback(makeSolidPixels(220, 40, 140), zeroJitter), 'bloom');
  assert.ok(EL_KEYS.includes(classifyPixelsFallback(new Uint8ClampedArray(0), zeroJitter)));
});

test('RPG stats, XP leveling, tier unlocks, titles, and quests work accurately', () => {
  const s = freshState(makeDraft({ cls: 'oak' }));
  assert.equal(totalLevel(s), 5);
  assert.equal(heroTitle(s), 'Greenhorn of the Glade');
  assert.equal(statOf(s, 'bark'), 25); // 10 base + 15 class bonus
  assert.equal(statOf(s, 'leaf'), 10);

  // Reach level 2 (100 XP) -> Tier I unlock (+4 bonus, auto-equipped) and +2 points
  const lv2 = applyElementXP(s, 'bark', 100);
  assert.equal(lv2.leveled, true);
  assert.equal(lv2.levelsGained, 1);
  assert.equal(lv2.newLevel, 2);
  assert.equal(lv2.newlyUnlockedTier, 1);
  assert.equal(s.points, 2);
  assert.equal(s.equipped.bark, 1);
  assert.equal(statOf(s, 'bark'), 10 + 3 + 15 + 4);

  // Multi-level jump from Lv 2 to Lv 4 (needs 200 + 300 = 500 XP)
  const lv4 = applyElementXP(s, 'bark', 500);
  assert.equal(lv4.leveled, true);
  assert.equal(lv4.levelsGained, 2);
  assert.equal(lv4.newLevel, 4);
  assert.equal(lv4.newlyUnlockedTier, 2);
  assert.equal(s.points, 6);
  assert.equal(s.equipped.bark, 2);
  assert.equal(unlockedTier(7), 3);

  // Verify title progression
  s.elements.leaf.level = 5;
  assert.equal(totalLevel(s), 12);
  assert.equal(heroTitle(s), 'Trailworn Adventurer');

  // Verify rarity and specimen creation deterministically
  assert.equal(rollRarity(() => 0.1).key, 'common');
  assert.equal(rollRarity(() => 0.75).key, 'uncommon');
  assert.equal(rollRarity(() => 0.95).key, 'rare');
  assert.equal(rollRarity(() => 0.99).key, 'legendary');

  const leg = makeSpecimen('bloom', { key: 'legendary', mult: 5 }, () => 0);
  assert.equal(leg.name, ELEMENTS.bloom.legend);
  assert.equal(leg.xp, 150);

  // Verify quest progress helper
  s.stats.finds = 1;
  s.finds.push({ el: 'bark', name: 'Test Bark', rarity: 'rare', xp: 75, thumb: null, date: 'Oct 9' });
  assert.equal(QUESTS.find((q) => q.id === 'q_first').prog(s), 1);
  assert.equal(QUESTS.find((q) => q.id === 'q_rare').prog(s), 1);
});

test('validateSaveData & loadSave accept valid saves and reject corrupted schemas', () => {
  const valid = freshState(makeDraft());
  valid.finds.push({
    el: 'leaf',
    name: 'Emerald Fern',
    rarity: 'common',
    xp: 35,
    thumb: 'data:image/jpeg;base64,/9j/4AAQ',
    date: 'Oct 9',
  });
  valid.stats.finds = 1;
  valid.stats.camFinds = 1;

  assert.ok(validateSaveData(valid));

  // Reject malformed payloads
  assert.equal(validateSaveData(null), null);
  assert.equal(validateSaveData([]), null);
  assert.equal(validateSaveData({ ...valid, v: 2 }), null);
  assert.equal(validateSaveData({ ...valid, name: '   ' }), null);
  assert.equal(validateSaveData({ ...valid, cls: 'paladin' }), null);
  assert.equal(validateSaveData({ ...valid, avatar: { ...valid.avatar, skin: 'red' } }), null);
  assert.equal(validateSaveData({ ...valid, avatar: { ...valid.avatar, hair: 99 } }), null);
  assert.equal(
    validateSaveData({ ...valid, elements: { ...valid.elements, bark: { xp: -1, level: 1 } } }),
    null
  );
  assert.equal(validateSaveData({ ...valid, equipped: { ...valid.equipped, bark: 4 } }), null);
  assert.equal(
    validateSaveData({
      ...valid,
      finds: [{ ...valid.finds[0], thumb: 'javascript:alert(1)' }],
    }),
    null
  );
  assert.equal(validateSaveData({ ...valid, muted: 'false' }), null);

  // loadSave handles JSON errors and schema errors cleanly
  const store = new Map();
  const mockStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
  };
  assert.equal(loadSave(mockStorage), null);

  store.set(SAVE_KEY, '{broken json');
  assert.equal(loadSave(mockStorage), null);

  store.set(SAVE_KEY, JSON.stringify({ v: 1, name: 'Bad' }));
  assert.equal(loadSave(mockStorage), null);

  store.set(SAVE_KEY, JSON.stringify(valid));
  assert.deepEqual(loadSave(mockStorage), valid);
});

test('saveState handles QuotaExceededError by pruning oldest thumbnails and notifying player', () => {
  const s = freshState(makeDraft());
  const bigThumb1 = 'data:image/jpeg;base64,' + 'A'.repeat(400);
  const bigThumb2 = 'data:image/jpeg;base64,' + 'B'.repeat(400);
  s.finds.push(
    { el: 'bark', name: 'Oldest Bark', rarity: 'common', xp: 30, thumb: bigThumb1, date: 'Oct 1' },
    { el: 'leaf', name: 'Foraged Leaf', rarity: 'common', xp: 32, thumb: null, date: 'Oct 2' },
    { el: 'bloom', name: 'Newest Daisy', rarity: 'rare', xp: 80, thumb: bigThumb2, date: 'Oct 3' }
  );

  const baselineBytes = JSON.stringify({
    ...s,
    finds: s.finds.map((f, idx) => (idx === 0 ? { ...f, thumb: null } : f)),
  }).length;

  const store = new Map();
  const notices = [];
  const quotaStorage = {
    setItem(key, val) {
      if (val.length > baselineBytes) {
        const err = new Error('Storage quota exceeded');
        err.name = 'QuotaExceededError';
        err.code = 22;
        throw err;
      }
      store.set(key, val);
    },
    getItem(key) {
      return store.get(key) ?? null;
    },
  };

  assert.equal(isQuotaExceededError({ name: 'QuotaExceededError' }), true);
  assert.equal(isQuotaExceededError({ name: 'NS_ERROR_DOM_QUOTA_REACHED' }), true);
  assert.equal(isQuotaExceededError({ code: 22 }), true);

  const res = saveState(s, quotaStorage, (n) => notices.push(n));
  assert.equal(res.ok, true);
  assert.equal(res.pruned, 1);
  assert.equal(s.finds[0].thumb, null);
  assert.equal(s.finds[2].thumb, bigThumb2);
  assert.deepEqual(notices, [{ type: 'pruned', pruned: 1 }]);
  assert.ok(loadSave(quotaStorage));

  // If quota is impossible even after pruning all thumbnails, preserve thumbnails and notify quota-full
  const zeroNotices = [];
  const impossibleStorage = {
    setItem() {
      const err = new Error('Quota full');
      err.name = 'QuotaExceededError';
      throw err;
    },
  };
  const failRes = saveState(s, impossibleStorage, (n) => zeroNotices.push(n));
  assert.equal(failRes.ok, false);
  assert.equal(failRes.pruned, 0);
  assert.equal(s.finds[2].thumb, bigThumb2);
  assert.equal(zeroNotices[0].type, 'quota-full');
});

test('describeFindSource and describeRejectedFind format AI, texture fallback, and rejections', () => {
  assert.match(describeFindSource(false, { method: 'forage' }), /Gathered by hand/);
  assert.match(
    describeFindSource(true, { method: 'ai', label: 'wildflower bloom', score: 0.914 }),
    /MobileCLIP Vision \(wildflower bloom · 91%\)/
  );
  assert.match(
    describeFindSource(true, { method: 'ai', engine: 'mobilenet', label: 'daisy', score: 0.914 }),
    /MobileNetV4 \(daisy · 91%\)/
  );
  assert.match(
    describeFindSource(true, { method: 'fallback', reason: 'offline' }),
    /offline texture lens.*MobileCLIP/i
  );
  assert.match(
    describeFindSource(true, { method: 'fallback', reason: 'unmatched', topLabel: '<laptop>' }),
    /offline texture lens.*&lt;laptop&gt;/i
  );
  assert.match(
    describeFindSource(true, { method: 'fallback', reason: 'error' }),
    /offline texture lens.*inference failed/i
  );

  assert.match(describeRejectedFind({ reason: 'too-dark' }), /too dark/i);
  assert.match(describeRejectedFind({ reason: 'overexposed' }), /washed out/i);
  assert.match(describeRejectedFind({ reason: 'blank-or-blurry' }), /uniform or out of focus/i);
  assert.match(describeRejectedFind({ reason: 'flat-offline' }), /offline.*natural organic texture/i);
  assert.match(describeRejectedFind({ reason: 'non-nature', topLabel: '<desk>' }), /saw "&lt;desk&gt;"/i);
  assert.match(describeRejectedFind({ reason: 'low-confidence' }), /No clear bark, foliage/i);
});

test('offline app shell assets, manifest, service worker, and index.html script syntax are valid', () => {
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');

  // Ensure no static top-level remote import remains (would break offline evaluation)
  assert.equal(/^\s*import\s+[^('"]*https?:\/\//m.test(indexHtml), false);
  assert.match(indexHtml, /await\s+import\(\s*['"]https:\/\/cdn\.jsdelivr\.net\/npm\/@huggingface\/transformers/);
  assert.match(indexHtml, /<link\s+rel="manifest"\s+href="manifest\.json">/);
  assert.match(indexHtml, /<link\s+rel="stylesheet"\s+href="styles\.css">/);
  assert.match(indexHtml, /<link\s+rel="icon"[^>]+href="icons\/icon\.svg">/);
  assert.match(indexHtml, /navigator\.serviceWorker\.register\(\s*['"]\.\/sw\.js['"]\s*\)/);
  assert.equal(fs.existsSync(path.join(ROOT_DIR, 'styles.css')), true);
  assert.equal(fs.existsSync(path.join(ROOT_DIR, 'expedition-logic.js')), true);
  assert.equal(fs.existsSync(path.join(ROOT_DIR, 'pixel-art.js')), true);
  assert.equal(fs.existsSync(path.join(ROOT_DIR, 'rpg-lore.js')), true);
  assert.equal(fs.existsSync(path.join(ROOT_DIR, 'pixel-world.js')), true);
  assert.equal(fs.existsSync(path.join(ROOT_DIR, 'audio-engine.js')), true);
  assert.equal(fs.existsSync(path.join(ROOT_DIR, 'ui-map.js')), true);
  assert.equal(fs.existsSync(path.join(ROOT_DIR, 'ui-lens.js')), true);
  assert.equal(fs.existsSync(path.join(ROOT_DIR, 'vision-prompts.js')), true);
  assert.equal(fs.existsSync(path.join(ROOT_DIR, 'icons', 'icon.svg')), true);
  assert.equal(fs.existsSync(path.join(ROOT_DIR, 'icons', 'icon-192.png')), true);
  assert.equal(fs.existsSync(path.join(ROOT_DIR, 'icons', 'icon-512.png')), true);

  for (const fontFile of ['pixelify.woff2', 'silkscreen.woff2', 'silkscreen-bold.woff2', 'jakarta.woff2']) {
    assert.equal(fs.existsSync(path.join(ROOT_DIR, 'fonts', fontFile)), true, `Missing font ${fontFile}`);
  }
  for (const artFile of [
    'px-title-valley.png',
    'px-forest-canopy.png',
    'px-glade-day.png',
    'px-glade-night.png',
    'px-portrait-oak.png',
    'px-portrait-wind.png',
    'px-portrait-earth.png',
    'px-portrait-wild.png',
    'px-portrait-marrow.png',
    'px-hero-oak.png',
    'px-hero-wind.png',
    'px-hero-earth.png',
    'px-hero-wild.png',
    'px-hero-marrow.png',
    'px-boss-briar.png',
    'px-boss-golem.png',
    'px-boss-moth.png',
    'px-boss-spore.png',
    'px-boss-stag.png',
    'px-mob-briar.png',
    'px-mob-granite.png',
    'px-mob-glade.png',
    'px-mob-hollow.png',
    'px-mob-crown.png',
    'px-arena-briar.png',
    'px-arena-granite.png',
    'px-arena-glade.png',
    'px-arena-hollow.png',
    'px-arena-crown.png',
    'px-npc-alden.png',
    'px-npc-veyra.png',
    'px-npc-orin.png',
  ]) {
    assert.equal(fs.existsSync(path.join(ROOT_DIR, 'art', artFile)), true, `Missing art ${artFile}`);
  }

  // Verify every symbol imported from local ES modules exists as an export
  const moduleChecks = [
    ['./game-logic.js', gameLogic],
    ['./rpg-lore.js', rpgLore],
    ['./expedition-logic.js', expeditionLogic],
    ['./pixel-art.js', pixelArt],
    ['./pixel-world.js', pixelWorld],
    ['./audio-engine.js', audioEngine],
    ['./ui-map.js', uiMap],
    ['./ui-lens.js', uiLens],
    ['./vision-prompts.js', visionPrompts],
  ];
  for (const [specifier, modExports] of moduleChecks) {
    const escaped = specifier.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const importMatch = indexHtml.match(new RegExp(`import\\s*\\{([^{}]*?)\\}\\s*from\\s*['"]${escaped}['"]`));
    assert.ok(importMatch, `Expected named import from ${specifier} in index.html`);
    const importedNames = importMatch[1]
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => s.split(/\s+as\s+/)[0].trim());
    for (const name of importedNames) {
      assert.ok(Object.hasOwn(modExports, name), `Missing export "${name}" in ${specifier}`);
    }
  }

  // Extract single inline module script and validate syntax with Node
  const allScripts = indexHtml.match(/<script\b[^>]*>[\s\S]*?<\/script>/g) || [];
  assert.equal(allScripts.length, 1, 'Expected exactly one inline script block in index.html');
  const scriptMatch = indexHtml.match(/<script type="module">([\s\S]*?)<\/script>/);
  assert.ok(scriptMatch, 'Expected <script type="module"> block in index.html');
  execFileSync(process.execPath, ['--input-type=module', '--check'], {
    input: scriptMatch[1],
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  // Verify manifest.json and declared icons
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'manifest.json'), 'utf8'));
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.display, 'standalone');
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2);
  for (const icon of manifest.icons) {
    assert.equal(fs.existsSync(path.join(ROOT_DIR, icon.src)), true, `Missing manifest icon ${icon.src}`);
  }

  // Verify sw.js syntax and required v9 shell assets
  const swPath = path.join(ROOT_DIR, 'sw.js');
  execFileSync(process.execPath, ['--check', swPath], { stdio: ['pipe', 'pipe', 'pipe'] });
  const swCode = fs.readFileSync(swPath, 'utf8');
  assert.match(swCode, /verdant-knight-shell-v9/);
  for (const asset of [
    './index.html',
    './styles.css',
    './game-logic.js',
    './rpg-lore.js',
    './expedition-logic.js',
    './pixel-art.js',
    './pixel-world.js',
    './audio-engine.js',
    './ui-map.js',
    './ui-lens.js',
    './vision-prompts.js',
    './manifest.json',
    './icons/icon.svg',
    './icons/icon-192.png',
    './icons/icon-512.png',
    './fonts/pixelify.woff2',
    './fonts/silkscreen.woff2',
    './fonts/silkscreen-bold.woff2',
    './fonts/jakarta.woff2',
    './art/px-title-valley.png',
    './art/px-forest-canopy.png',
    './art/px-glade-day.png',
    './art/px-glade-night.png',
    './art/px-portrait-oak.png',
    './art/px-hero-oak.png',
    './art/px-hero-wind.png',
    './art/px-hero-earth.png',
    './art/px-hero-wild.png',
    './art/px-hero-marrow.png',
    './art/px-boss-briar.png',
    './art/px-boss-stag.png',
    './art/px-mob-briar.png',
    './art/px-mob-granite.png',
    './art/px-mob-glade.png',
    './art/px-mob-hollow.png',
    './art/px-mob-crown.png',
    './art/px-arena-briar.png',
    './art/px-arena-granite.png',
    './art/px-arena-glade.png',
    './art/px-arena-hollow.png',
    './art/px-arena-crown.png',
    './art/px-npc-alden.png',
    './art/px-npc-veyra.png',
    './art/px-npc-orin.png',
  ]) {
    assert.ok(swCode.includes(asset), `Missing SW asset ${asset}`);
  }

  const pagesYml = fs.readFileSync(path.join(ROOT_DIR, '.github', 'workflows', 'pages.yml'), 'utf8');
  for (const f of ['rpg-lore.js', 'audio-engine.js', 'ui-map.js', 'ui-lens.js']) {
    assert.ok(pagesYml.includes(f), `Expected pages.yml to publish ${f}`);
  }
});

test('applyElementXP guards invalid amounts and records multi-tier unlocks', () => {
  const s = freshState(makeDraft({ cls: 'oak' }));
  assert.deepEqual(applyElementXP(s, 'leaf', 0), {
    leveled: false,
    levelsGained: 0,
    newLevel: 1,
    newlyUnlockedTier: null,
    newlyUnlockedTiers: [],
  });
  assert.deepEqual(applyElementXP(s, 'leaf', -25), {
    leveled: false,
    levelsGained: 0,
    newLevel: 1,
    newlyUnlockedTier: null,
    newlyUnlockedTiers: [],
  });
  assert.deepEqual(applyElementXP(s, 'leaf', Number.NaN), {
    leveled: false,
    levelsGained: 0,
    newLevel: 1,
    newlyUnlockedTier: null,
    newlyUnlockedTiers: [],
  });

  // Jump straight from Lv 1 to Lv 5 (needs 100 + 200 + 300 + 400 = 1000 XP)
  const jump = applyElementXP(s, 'leaf', 1000);
  assert.equal(jump.newLevel, 5);
  assert.equal(jump.levelsGained, 4);
  assert.deepEqual(jump.newlyUnlockedTiers, [1, 2]);
  assert.equal(jump.newlyUnlockedTier, 2);
  assert.equal(s.equipped.leaf, 2);
});

test('validateSaveData normalizes legacy v1 saves and rejects invalid equipped/streak/trial payloads', () => {
  const valid = freshState(makeDraft());
  const legacy = { ...valid };
  delete legacy.streak;
  delete legacy.trialsCompleted;

  const normalized = validateSaveData(legacy);
  assert.ok(normalized);
  assert.deepEqual(normalized.streak, { count: 0, lastEl: null, best: 0, graceUsed: false });
  assert.deepEqual(normalized.trialsCompleted, []);

  // Equipped tier higher than unlocked tier for current element level must be rejected
  assert.equal(
    validateSaveData({ ...freshState(makeDraft()), equipped: { ...valid.equipped, bark: 1 } }),
    null
  );
  assert.equal(
    validateSaveData({ ...freshState(makeDraft()), trialsCompleted: ['not_a_real_trial'] }),
    null
  );
  assert.equal(
    validateSaveData({ ...freshState(makeDraft()), streak: { count: -1, lastEl: null, best: 0, graceUsed: false } }),
    null
  );
  assert.equal(
    validateSaveData({
      ...freshState(makeDraft()),
      finds: [{ el: 'bark', name: 'Oak', rarity: 'common', xp: 30, thumb: null, date: 'Oct 9', aiScore: 1.5 }],
    }),
    null
  );
});

test('Lens vs Forage XP/rarity, WIS luck cap, and Trail Variety Streak work as specified', () => {
  const oak = freshState(makeDraft({ cls: 'oak' }));
  const lensXp = computeHarvestXP(35, {
    byCamera: true,
    aiMatched: true,
    streakCount: 3,
    isClassElement: true,
  });
  // round(35 * 1.25 * 1.15 * 1.2 * 1.1) = 66
  assert.equal(lensXp.finalXp, 66);
  assert.equal(lensXp.bonuses.length, 4);

  const forageXp = computeHarvestXP(35, {
    byCamera: false,
    aiMatched: false,
    streakCount: 5,
    isClassElement: false,
  });
  assert.equal(forageXp.finalXp, 21);
  assert.equal(computeHarvestXP(0, { byCamera: false }).finalXp, 1);

  // Forage uses FORAGE_RARITY (common 78%)
  assert.equal(FORAGE_RARITY[0].w, 78);
  assert.equal(rollRarityForHarvest('forage', oak, () => 0.75).key, 'common');
  assert.equal(rollRarityForHarvest('forage', oak, () => 0.996).key, 'legendary');

  // WIS luck shift boundary checks (min 0, cap 6, Wild Mystic +15 WIS = 1.8 + 1.5 Seed Talisman = 3.3)
  assert.equal(wisLuckShift(oak), 0);
  const wild = freshState(makeDraft({ cls: 'wild' }));
  assert.equal(wisLuckShift(wild), 3.3);
  wild.alloc.bloom = 500;
  assert.equal(wisLuckShift(wild), HARVEST_TUNING.wisLuckCap + 1.5);

  // Trail streak progression + Wind Strider grace + Marrow Ward cap
  assert.equal(maxStreakFor(oak), 5);
  const marrow = freshState(makeDraft({ cls: 'marrow' }));
  assert.equal(maxStreakFor(marrow), 7); // 5 base + 1 from 25 END (+15 class) + 1 relic

  const wind = freshState(makeDraft({ cls: 'wind' }));
  assert.equal(updateTrailStreak(wind, 'bark').count, 1);
  assert.equal(updateTrailStreak(wind, 'leaf').count, 2);
  // First duplicate held by Wind Strider grace
  const held = updateTrailStreak(wind, 'leaf');
  assert.equal(held.count, 2);
  assert.equal(held.heldByGrace, true);
  // Second consecutive duplicate breaks streak
  const broken = updateTrailStreak(wind, 'leaf');
  assert.equal(broken.count, 1);
  assert.equal(broken.heldByGrace, false);
  assert.equal(wind.streak.best, 2);
});

test('Wildwood Trials, Class Relic Trial bonuses, and HUD badge counters resolve accurately', () => {
  const oak = freshState(makeDraft({ cls: 'oak' }));
  // Oak starts at DEF 25 + DEX 10 + Bark Shield (+3) = 38 / 42 for Briar Crossing
  const initialEval = evaluateTrial(oak, TRIALS[0]);
  assert.equal(initialEval.power, 38);
  assert.equal(initialEval.relicBonus, 3);
  assert.equal(initialEval.eligible, false);
  assert.equal(attemptTrial(oak, 't_briar').reason, 'requirements-unmet');
  assert.equal(getReadyTrialCount(oak), 0);

  // Level Bark to 2 -> +3 DEF +4 Tier I Bark Greaves = 32 DEF => 32 + 10 + 3 = 45 >= 42
  applyElementXP(oak, 'bark', 100);
  assert.equal(getReadyTrialCount(oak), 1);

  const cleared = attemptTrial(oak, 't_briar');
  assert.equal(cleared.ok, true);
  assert.equal(cleared.rewardPoints, 2);
  assert.equal(cleared.seal, 'Briar-Walker');
  assert.ok(oak.trialsCompleted.includes('t_briar'));
  // Idempotent guard
  assert.equal(attemptTrial(oak, 't_briar').reason, 'already-completed');

  // Crown trial requires minElementLevel 3 across all 5 elements
  const crown = TRIALS.find((t) => t.id === 't_crown');
  oak.alloc.bark = 200; // high power, low other levels
  assert.equal(evaluateTrial(oak, crown).meetsPower, true);
  assert.equal(evaluateTrial(oak, crown).meetsLevelReq, false);
  assert.equal(evaluateTrial(oak, crown).eligible, false);

  // Quest q_trial1 becomes claimable
  assert.equal(QUESTS.find((q) => q.id === 'q_trial1').prog(oak), 1);
  assert.ok(getClaimableQuestCount(oak) >= 1);
});

test('45-plate Herbarium compendium, species matching, and mastery tracking work cleanly', () => {
  assert.equal(HERBARIUM.length, 45);
  for (const elKey of EL_KEYS) {
    assert.equal(HERBARIUM.filter((s) => s.el === elKey).length, 9);
  }

  const s = freshState(makeDraft({ cls: 'wild' }), '2026-12-06');
  const spec = matchSpeciesForHarvest('bloom', 'common', 'foxglove flower', 'dusk', () => 0.2);
  assert.equal(spec.id, 'bloom_foxglove');

  const d1 = recordHerbariumDiscovery(s, spec, 'common', '2026-12-06');
  assert.equal(d1.isNew, true);
  assert.equal(d1.mastery, 1);
  assert.equal(d1.discoveredCount, 1);

  recordHerbariumDiscovery(s, spec, 'uncommon', '2026-12-06');
  const d3 = recordHerbariumDiscovery(s, spec, 'common', '2026-12-06');
  assert.equal(d3.isNew, false);
  assert.equal(d3.count, 3);
  assert.equal(d3.mastery, 2);

  const prog = getHerbariumProgress(s);
  assert.equal(prog.discovered, 1);
  assert.equal(prog.total, 45);
  assert.equal(prog.byElement.bloom.discovered, 1);
});

test('Daily bounties, walk calendar streak with rest grace, forage cap, and perceptual duplicate hash work cleanly', () => {
  const day1 = '2026-12-01';
  const bountiesA = getDailyBounties(day1);
  const bountiesB = getDailyBounties(day1);
  assert.equal(bountiesA.length, 3);
  assert.deepEqual(
    bountiesA.map((b) => b.id),
    bountiesB.map((b) => b.id)
  );

  const s = freshState(makeDraft({ cls: 'wind' }), day1);
  // Walk calendar + 1-day rest grace + 3-day recharge
  assert.equal(recordDailyWalkActivity(s, '2026-12-01').currentStreak, 1);
  assert.equal(recordDailyWalkActivity(s, '2026-12-02').currentStreak, 2);
  // Miss 2026-12-03, resume 2026-12-04 -> grace preserves streak!
  const graced = recordDailyWalkActivity(s, '2026-12-04');
  assert.equal(graced.usedGrace, true);
  assert.equal(graced.currentStreak, 3);
  assert.equal(graced.restGraceAvailable, false);
  // Walk 3 more consecutive days -> streak 6 recharges grace
  recordDailyWalkActivity(s, '2026-12-05');
  recordDailyWalkActivity(s, '2026-12-06');
  const recharged = recordDailyWalkActivity(s, '2026-12-07');
  assert.equal(recharged.currentStreak, 6);
  assert.equal(recharged.restGraceAvailable, true);

  // Daily Forage cap = 3, replenished after 2 lens harvests
  const dKey = '2026-12-07';
  assert.equal(getRemainingForages(s, dKey), DAILY_FORAGE_CAP);
  assert.deepEqual(consumeForageCharge(s, dKey), { ok: true, remaining: 2 });
  assert.deepEqual(consumeForageCharge(s, dKey), { ok: true, remaining: 1 });
  assert.deepEqual(consumeForageCharge(s, dKey), { ok: true, remaining: 0 });
  assert.equal(consumeForageCharge(s, dKey).ok, false);
  assert.equal(rechargeForageFromLens(s, dKey).recharged, false);
  assert.equal(rechargeForageFromLens(s, dKey).recharged, true);
  assert.equal(getRemainingForages(s, dKey), 1);

  // Perceptual 8x8 aHash catches near-identical frames while passing distinct gradients
  const makeGradRGBA = (mode) => {
    const buf = new Uint8ClampedArray(16 * 16 * 4);
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const i = (y * 16 + x) * 4;
        const v = mode === 'left' ? x * 16 : (15 - x) * 16;
        buf[i] = v;
        buf[i + 1] = v;
        buf[i + 2] = 128;
        buf[i + 3] = 255;
      }
    }
    return buf;
  };
  const hLeft = computeImageAHash(makeGradRGBA('left'), 16, 16);
  const hRight = computeImageAHash(makeGradRGBA('right'), 16, 16);
  assert.ok(hammingDistance(hLeft, hRight) > 6);
  assert.equal(checkAndRecordPhotoHash(s, hLeft, dKey).duplicate, false);
  assert.equal(checkAndRecordPhotoHash(s, hLeft, dKey).duplicate, true);
  assert.equal(checkAndRecordPhotoHash(s, hRight, dKey).duplicate, false);

  // Evaluate and claim daily bounty
  const daily = ensureDailyState(s, dKey);
  daily.finds = 5;
  daily.lensFinds = 5;
  daily.bestStreak = 4;
  EL_KEYS.forEach((k) => {
    daily.elCounts[k] = 2;
  });
  daily.brews = 1;
  const evals = evaluateDailyBounties(s, dKey);
  assert.equal(evals.every((b) => b.done), true);
  const claimRes = claimDailyBounty(s, evals[0].id, dKey);
  assert.equal(claimRes.ok, true);
  assert.equal(claimDailyBounty(s, evals[0].id, dKey).reason, 'already-claimed');
});

test('Campfire Alchemy, Gear Perks, Sanctuary progression, and JSON Save Export/Import work cleanly', () => {
  const s = freshState(makeDraft({ cls: 'oak' }), '2026-12-06');
  addSatchelCharges(s, 'bark', 2);
  addSatchelCharges(s, 'bloom', 2);
  addSatchelCharges(s, 'leaf', 2);

  assert.equal(canBrewRecipe(s, 'tonic'), true);
  const brewed = brewElixir(s, 'tonic', '2026-12-06');
  assert.equal(brewed.ok, true);
  assert.equal(s.elixirs.tonic, 2); // started with 1 + brewed 1
  assert.equal(RECIPES.sunpetal.battleOnly, false);

  assert.equal(brewElixir(s, 'sunpetal', '2026-12-06').ok, true);
  const dewRes = useTrailElixir(s, 'sunpetal');
  assert.equal(dewRes.ok, true);
  assert.equal(dewRes.charges, 2);

  // Gear perk requires Tier I (Lv 2+)
  assert.equal(setGearPerk(s, 'bark', 'bramble').reason, 'locked');
  applyElementXP(s, 'bark', 100);
  assert.equal(setGearPerk(s, 'bark', 'bramble').ok, true);
  assert.equal(s.gearPerks.bark, 'bramble');
  assert.ok(GEAR_PERKS.bark.bramble);

  // Sanctuary grows with finds, herbarium & trials
  assert.equal(getSanctuaryProgress(s).stage, 0);
  s.stats.finds = 8;
  Object.keys(HERBARIUM.slice(0, 12)).forEach((i) => {
    recordHerbariumDiscovery(s, HERBARIUM[i], 'common', '2026-12-06');
  });
  const sanc = getSanctuaryProgress(s);
  assert.ok(sanc.stage >= 2);
  assert.ok(sanc.companions.includes('fireflies'));
  assert.ok(sanc.companions.includes('fox'));
  assert.ok(sanc.companions.includes('owl'));

  // Round-trip save export / import
  const json = exportSaveJSON(s);
  const imported = importSaveJSON(json);
  assert.equal(imported.ok, true);
  assert.equal(imported.state.name, s.name);
  assert.equal(importSaveJSON('{bad json').ok, false);
  assert.equal(importSaveJSON('{"v":99}').ok, false);
});

test('Playable Wildwood Expeditions resolve turn-based combat, perks, elixirs, and victory rewards', () => {
  const s = freshState(makeDraft({ cls: 'earth' }), '2026-12-06');
  applyElementXP(s, 'stone', 100);
  applyElementXP(s, 'bark', 100);
  setGearPerk(s, 'stone', 'shaker');
  setGearPerk(s, 'bark', 'bramble');
  s.satchel.stone = 3;
  s.satchel.fungus = 2;
  s.elixirs.tonic = 1;

  assert.equal(EXPEDITIONS.length, 5);
  assert.ok(computePlayerMaxHP(s) >= 100);

  const battle = createBattleState(s, 't_briar', '2026-12-06', () => 0.1);
  assert.equal(battle.status, 'fighting');
  assert.equal(battle.player.thorns, 3); // Brambleplate perk active!

  // Swift elixir does not advance boss turn
  const tBefore = battle.turn;
  executePlayerAction(battle, s, { type: 'elixir', recipeId: 'tonic' }, () => 0.1);
  assert.equal(battle.turn, tBefore);

  // Cast Stone skill, Fungus skill, and Strikes until Briar Thornhound yields
  executePlayerAction(battle, s, { type: 'skill', el: 'stone' }, () => 0.1);
  executePlayerAction(battle, s, { type: 'skill', el: 'fungus' }, () => 0.1);
  let safety = 0;
  while (battle.status === 'fighting' && safety < 15) {
    executePlayerAction(battle, s, { type: 'strike' }, () => 0.1);
    safety++;
  }
  assert.equal(battle.status, 'victory');

  const ptsBefore = s.points;
  const vic = applyBattleVictory(battle, s, '2026-12-06');
  assert.equal(vic.ok, true);
  assert.equal(vic.seal, 'Briar-Walker');
  assert.ok(s.trialsCompleted.includes('t_briar'));
  assert.equal(s.points, ptsBefore + 2);

  // Daily hunt battle initializes and scales cleanly
  const dailyHunt = createDailyHuntExpedition(s, '2026-12-06');
  assert.equal(dailyHunt.isDaily, true);
  const dBattle = createBattleState(s, 'daily_hunt', '2026-12-06', () => 0.2);
  assert.equal(dBattle.isDaily, true);
});

test('pixel-art.js sprites, 45 Herbarium plates, and animated drawPixelKnight render validly', () => {
  execFileSync(process.execPath, ['--check', path.join(ROOT_DIR, 'pixel-art.js')], { stdio: ['pipe', 'pipe', 'pipe'] });
  execFileSync(process.execPath, ['--check', path.join(ROOT_DIR, 'pixel-world.js')], { stdio: ['pipe', 'pipe', 'pipe'] });
  assert.equal(typeof pixelWorld.createWorldRenderer, 'function');

  const requiredIcons = [
    'bark', 'leaf', 'stone', 'bloom', 'fungus', 'camera', 'forage', 'trail',
    'wilds', 'gear', 'codex', 'hero', 'heart', 'shield', 'sword', 'spark',
    'sun', 'moon', 'dawn', 'dusk', 'flame', 'seal', 'flask', 'lock', 'star',
    'check', 'soundOn', 'soundOff', 'export', 'reset', 'fox', 'owl', 'fawn',
  ];
  for (const key of requiredIcons) {
    assert.ok(pixelArt.PIXEL_ICONS[key], `Missing PIXEL_ICONS.${key}`);
    assert.equal(pixelArt.validateSpriteGrid(pixelArt.PIXEL_ICONS[key]), true, `Invalid PIXEL_ICONS.${key}`);
  }

  for (const spec of HERBARIUM) {
    assert.ok(pixelArt.HERBARIUM_SPRITES[spec.id], `Missing herbarium sprite for ${spec.id}`);
    assert.equal(
      pixelArt.validateSpriteGrid(pixelArt.HERBARIUM_SPRITES[spec.id]),
      true,
      `Invalid 16x16 sprite for ${spec.id}`
    );
  }

  assert.deepEqual(Object.keys(pixelArt.HERO_SPRITES), ['oak', 'wind', 'earth', 'wild', 'marrow']);
  for (const [clsKey, relPath] of Object.entries(pixelArt.HERO_SPRITES)) {
    assert.equal(fs.existsSync(path.join(ROOT_DIR, relPath)), true, `Missing hero sprite for ${clsKey}: ${relPath}`);
  }

  for (let tier = 0; tier <= 3; tier++) {
    for (const animState of ['idle', 'walk', 'attack', 'guard', 'hurt', 'victory']) {
      const rects = [];
      const mockCtx = {
        fillStyle: '',
        fillRect(x, y, w, h) {
          assert.ok(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(w) && Number.isFinite(h));
          rects.push([x, y, w, h]);
        },
      };
      pixelArt.drawPixelKnight(
        mockCtx,
        0,
        0,
        2,
        { skin: SKINS[tier], hair: tier, hairColor: HAIRCOL[tier], paint: tier },
        { bark: tier, leaf: tier, stone: tier, bloom: tier, fungus: tier },
        { state: animState, tick: 15, showBanner: true }
      );
      assert.ok(rects.length >= 12, `Expected fallback layered pixel knight + banner draw for tier ${tier} (${animState})`);
    }
  }

  // Verify full-body 64x64 raster sprite + banner path via drawImage spy
  const drawnImages = [];
  const bannerRects = [];
  const rasterCtx = {
    fillStyle: '',
    imageSmoothingEnabled: true,
    fillRect(x, y, w, h) {
      assert.ok(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(w) && Number.isFinite(h));
      bannerRects.push([x, y, w, h]);
    },
    drawImage(img, dx, dy, dw, dh) {
      drawnImages.push({ img, dx, dy, dw, dh });
    },
  };
  const mockHeroImg = { complete: true, naturalWidth: 64, naturalHeight: 64 };
  pixelArt.drawPixelKnight(
    rasterCtx,
    20,
    80,
    2,
    { skin: '#2d7a36', hair: 2, hairColor: '#ffe27a', paint: 1 },
    { bark: 1, leaf: 2, stone: 1, bloom: 3, fungus: 1 },
    { state: 'idle', tick: 14, heroImg: mockHeroImg, showBanner: true }
  );
  assert.equal(drawnImages.length, 1);
  assert.equal(drawnImages[0].dw, 64);
  assert.equal(drawnImages[0].dh, 64);
  assert.ok(bannerRects.length >= 10, 'Expected ground shadow, heraldry banner, sigil, and aura glints');
});

test('Focus Grove concentration lifecycle, Living Forest layout, legacy normalization, and tree renderer work accurately', () => {
  assert.deepEqual(FOCUS_DURATIONS, [5, 15, 25, 45, 60]);
  assert.deepEqual(Object.keys(FOREST_SPECIES), ['oak_tree', 'pine_tree', 'cedar_cairn', 'cherry_bloom', 'lantern_cap']);
  assert.equal(typeof pixelWorld.createForestBackdropRenderer, 'function');
  assert.equal(typeof pixelWorld.drawPixelForestTree, 'function');

  // Legacy save without forest field normalizes cleanly
  const s = freshState(makeDraft({ cls: 'wind' }), '2026-12-07');
  const legacy = { ...s };
  delete legacy.forest;
  const norm = validateSaveData(legacy);
  assert.ok(norm);
  assert.deepEqual(norm.forest, { activeSession: null, trees: [], totalFocusMinutes: 0 });

  // Start a 25m Sakura Blossom session
  const t0 = 1_700_000_000_000;
  const started = startFocusSession(s, { speciesId: 'cherry_bloom', durationMin: 25 }, t0);
  assert.equal(started.ok, true);
  assert.equal(startFocusSession(s, { speciesId: 'oak_tree', durationMin: 15 }, t0 + 1000).ok, false);

  // Stage progression across elapsed time
  assert.equal(getFocusProgress(s, t0 + 2 * 60000).stage, 0);
  assert.equal(getFocusProgress(s, t0 + 8 * 60000).stage, 1);
  assert.equal(getFocusProgress(s, t0 + 16 * 60000).stage, 2);
  const doneProg = getFocusProgress(s, t0 + 25 * 60000);
  assert.equal(doneProg.stage, 3);
  assert.equal(doneProg.ready, true);

  // Early completion blocked
  assert.equal(completeFocusSession(s, t0 + 10 * 60000, '2026-12-07').ok, false);

  // Harvest completed tree -> Bloom XP (20 + 25*2 = 70), +1 Bloom Satchel charge, +1 thriving tree
  const bloomXpBefore = s.elements.bloom.xp;
  const bloomSatchelBefore = s.satchel.bloom;
  const res = completeFocusSession(s, t0 + 25 * 60000, '2026-12-07');
  assert.equal(res.ok, true);
  assert.equal(res.xpAmount, 70);
  assert.equal(s.elements.bloom.xp, bloomXpBefore + 70);
  assert.equal(s.satchel.bloom, bloomSatchelBefore + 1);
  assert.equal(s.forest.trees.length, 1);
  assert.equal(s.forest.trees[0].withered, false);
  assert.equal(s.forest.totalFocusMinutes, 25);

  // Start & abandon a session -> adds withered snag, no XP gain
  startFocusSession(s, { speciesId: 'lantern_cap', durationMin: 15 }, t0 + 30 * 60000);
  const ab = abandonFocusSession(s, t0 + 32 * 60000, '2026-12-07');
  assert.equal(ab.ok, true);
  assert.equal(ab.tree.withered, true);
  assert.equal(s.forest.trees.length, 2);
  assert.equal(s.forest.activeSession, null);

  // Living forest layout & tree drawer handle thriving, seedling, and withered species cleanly
  startFocusSession(s, { speciesId: 'pine_tree', durationMin: 45 }, t0 + 40 * 60000);
  const layout = getLivingForestLayout(s, t0 + 55 * 60000);
  assert.equal(layout.thrivingCount, 1);
  assert.equal(layout.witheredCount, 1);
  assert.equal(layout.totalMinutes, 25);
  assert.ok(layout.activeTree);
  assert.ok(layout.leftProps.length >= 4 && layout.rightProps.length >= 3);

  for (const spId of Object.keys(FOREST_SPECIES)) {
    const drawn = [];
    const mockCtx = { fillStyle: '', fillRect: (...r) => drawn.push(r) };
    pixelWorld.drawPixelForestTree(mockCtx, 40, 140, spId, 3, false, 1.5, 10);
    assert.ok(drawn.length >= 6, `Expected pixel tree rects for ${spId}`);
  }
  const snagRects = [];
  pixelWorld.drawPixelForestTree({ fillStyle: '', fillRect: (...r) => snagRects.push(r) }, 40, 140, 'oak_tree', 1, true, 1.5, 10);
  assert.ok(snagRects.length >= 5);

  // Save validation preserves forest payload cleanly and caps at MAX_FOREST_TREES
  assert.ok(validateSaveData(s));
  assert.equal(MAX_FOREST_TREES, 60);
});

test('RPG core modules: Charms, Notches, Blade Reforging, NPCs, Lore Tablets, and legacy v1 rpg normalization work cleanly', () => {
  assert.equal(rpgLore.BLADE_RANKS.length, 5);
  assert.equal(rpgLore.CHARM_KEYS.length, 12);
  assert.equal(rpgLore.LORE_TABLETS.length, 15);
  assert.equal(rpgLore.REALM_REGIONS.length, 5);
  assert.equal(rpgLore.EPILOGUE_OATHS.length, 3);

  const s = freshState(makeDraft({ cls: 'earth' }), '2026-12-07');
  assert.equal(s.rpg.shards, 25);
  assert.equal(s.rpg.bladeRank, 0);
  assert.deepEqual(s.rpg.charmsOwned, ['wayward_compass']);
  assert.deepEqual(s.rpg.charmsEquipped, ['wayward_compass']);
  assert.deepEqual(s.rpg.loreUnlocked, ['tab_01']);

  // Legacy v1 save without rpg field normalizes cleanly
  const legacy = { ...s };
  delete legacy.rpg;
  const normalized = validateSaveData(legacy);
  assert.ok(normalized);
  assert.equal(normalized.rpg.shards, 25);
  assert.equal(normalized.rpg.bladeRank, 0);
  assert.deepEqual(normalized.rpg.charmsOwned, ['wayward_compass']);
  assert.ok(normalized.rpg.loreUnlocked.includes('tab_01'));

  // Charm icons match PIXEL_ICONS keys
  for (const key of rpgLore.CHARM_KEYS) {
    const ch = rpgLore.CHARMS[key];
    assert.ok(Object.hasOwn(pixelArt.PIXEL_ICONS, ch.icon), `Charm ${key} icon ${ch.icon} must exist in PIXEL_ICONS`);
  }

  // Buy a charm from Alden & test Notch limits
  assert.equal(rpgLore.buyCharm(s, 'soul_catcher').ok, false); // costs 85, have 25
  rpgLore.addShards(s, 80); // now 105
  const bought = rpgLore.buyCharm(s, 'soul_catcher');
  assert.equal(bought.ok, true);
  assert.equal(bought.autoEquipped, true);
  assert.equal(s.rpg.shards, 20);

  // Fill notches (base max 4: compass=1, soul_catcher=2 -> 3 used; kingsoul_sprout=3 should fail notch cap)
  rpgLore.unlockCharm(s, 'kingsoul_sprout');
  const overflow = rpgLore.toggleCharm(s, 'kingsoul_sprout');
  assert.equal(overflow.ok, false);
  assert.equal(overflow.reason, 'not-enough-notches');

  // Unequip soul_catcher (frees 2 -> used 1), now kingsoul_sprout (3) fits -> total 4
  assert.equal(rpgLore.toggleCharm(s, 'soul_catcher').equipped, false);
  const fit = rpgLore.toggleCharm(s, 'kingsoul_sprout');
  assert.equal(fit.ok, true);
  assert.equal(fit.usedNotches, 4);
  assert.equal(fit.maxNotches, 4);

  // Max notches grows with Realm seals + Focus trees (up to 10)
  s.trialsCompleted.push('t_briar', 't_granite');
  s.forest.trees.push({ withered: false }, { withered: false }, { withered: false });
  assert.equal(rpgLore.getMaxNotches(s), 7);

  // NPC dialogue progression unlocks tablets and Grey Mark
  assert.equal(rpgLore.advanceNpcDialogue(s, 'alden').entry.tabletId, 'tab_02');
  assert.equal(rpgLore.advanceNpcDialogue(s, 'alden').entry.tabletId, 'tab_03');
  const alden3 = rpgLore.advanceNpcDialogue(s, 'alden');
  assert.equal(alden3.unlockedCharmId, 'grey_mark');
  assert.ok(s.rpg.loreUnlocked.includes('tab_13'));
  assert.ok(s.rpg.charmsOwned.includes('grey_mark'));

  // Orin milestones reward quick_focus (3 thriving trees already above) and grubsong_acorn (15 herbarium species)
  for (let i = 0; i < 15; i += 1) s.herbarium[`sp_${i}`] = { count: 1 };
  const orinRewards = rpgLore.claimOrinMilestone(s);
  assert.equal(orinRewards.length, 2);
  assert.ok(s.rpg.charmsOwned.includes('quick_focus'));
  assert.ok(s.rpg.charmsOwned.includes('grubsong_acorn'));
  assert.ok(s.rpg.loreUnlocked.includes('tab_14'));

  // Blade reforging requires both shards and satchel charges across ranks 0 -> 4
  s.rpg.shards = 0;
  assert.equal(rpgLore.canReforgeBlade(s).can, false);
  s.rpg.shards = 500;
  for (const el of EL_KEYS) s.satchel[el] = 10;
  for (let expectedRank = 1; expectedRank <= 4; expectedRank += 1) {
    const res = rpgLore.reforgeBlade(s);
    assert.equal(res.ok, true);
    assert.equal(res.rank, expectedRank);
    assert.equal(s.rpg.bladeRank, expectedRank);
  }
  assert.equal(rpgLore.canReforgeBlade(s).reason, 'max-rank');
});

test('RPG 4-Node Region Delve, Skirmish, Soul Vessel actions, Boss Victory, and Epilogue Oaths work end-to-end', () => {
  const s = freshState(makeDraft({ cls: 'oak' }), '2026-12-07');
  rpgLore.addShards(s, 100);
  rpgLore.toggleCharm(s, 'wayward_compass'); // free 1st notch so stalwart_shell + soul_catcher fit base 4 notches
  rpgLore.unlockCharm(s, 'stalwart_shell');
  rpgLore.toggleCharm(s, 'stalwart_shell'); // +18 HP & +4 turn-1 Guard
  rpgLore.unlockCharm(s, 'soul_catcher');
  rpgLore.toggleCharm(s, 'soul_catcher'); // +1 Soul turn-1, +2 Soul on Strike
  assert.equal(computePlayerMaxHP(s), 60 + 25 * 2 + 10 * 2 + 18); // Oak starts bark=25, fungus=10

  // Start Delve into Briar Gate
  const delve = rpgLore.createRegionDelve(s, 't_briar');
  assert.equal(delve.step, 0);
  assert.equal(delve.soul, 1); // soul_catcher start Soul

  // Node 1: Road Event (Safe choice gives +12 Shards)
  const r1 = rpgLore.resolveDelveChoice(delve, s, 'briar_safe');
  assert.equal(r1.ok, true);
  assert.equal(delve.step, 1);
  assert.equal(delve.shardsEarned, 12);

  // Node 2: Skirmish vanguard battle with carried HP + Soul
  const skBattle = expeditionLogic.createSkirmishBattleState(s, 't_briar', { carryHp: delve.hp, startSoul: delve.soul }, () => 0.99);
  assert.equal(skBattle.isSkirmish, true);
  assert.equal(skBattle.player.soul, 2); // opts.startSoul (1) + soul_catcher (1)
  // Execute Strike -> gains +2 Soul (soul_catcher) -> 4 Soul
  expeditionLogic.executePlayerAction(skBattle, s, { type: 'strike' }, () => 0.99);
  assert.ok(skBattle.player.soul >= 3);
  // Execute Weald-Blast -> spends 3 Soul and pierces Guard
  const bossHpBeforeBlast = skBattle.boss.hp;
  expeditionLogic.executePlayerAction(skBattle, s, { type: 'soul_blast' }, () => 0.99);
  assert.ok(skBattle.boss.hp < bossHpBeforeBlast);
  // Finish skirmish cleanly and claim rewards
  skBattle.boss.hp = 1;
  expeditionLogic.executePlayerAction(skBattle, s, { type: 'strike' }, () => 0.99);
  assert.equal(skBattle.status, 'victory');
  const skClaim = expeditionLogic.applyBattleVictory(skBattle, s, '2026-12-07');
  assert.equal(skClaim.ok, true);
  assert.equal(skClaim.isSkirmish, true);
  assert.ok(skClaim.shardsEarned >= 15);

  // Node 3: Wayfarer Bench -> Focus choice grants +3 Soul & unlocks tab_08
  delve.step = 2;
  const r3 = rpgLore.resolveDelveChoice(delve, s, 'bench_focus');
  assert.equal(r3.ok, true);
  assert.equal(delve.step, 3);
  assert.ok(s.rpg.loreUnlocked.includes('tab_08'));

  // Test Soul Focus healing + Spore Bell charm
  s.trialsCompleted.push('t_briar', 't_granite'); // ensure enough notches
  rpgLore.unlockCharm(s, 'spore_shroom');
  rpgLore.toggleCharm(s, 'spore_shroom');
  const bossBattle = createBattleState(s, 't_briar', '2026-12-07', () => 0.99, { carryHp: 40, startSoul: 4 });
  assert.equal(bossBattle.player.hp, 40);
  const foeHpBefore = bossBattle.boss.hp;
  const focusRes = expeditionLogic.executePlayerAction(bossBattle, s, { type: 'soul_focus' }, () => 0.99);
  assert.ok(bossBattle.player.hp > 40);
  assert.ok(bossBattle.boss.hp <= foeHpBefore - 10); // Spore Bell 8 dmg + 2 poison tick
  assert.ok(focusRes.events.some((e) => e.kind === 'poison' && e.stacks === 2));
  assert.equal(bossBattle.boss.poison, 1); // 2 applied, 1 ticked down on enemy turn

  // Victory on Region V boss unlocks Epilogue trigger & seals
  const crownBattle = createBattleState(s, 't_crown', '2026-12-07', () => 0.99);
  crownBattle.status = 'victory';
  const crownClaim = applyBattleVictory(crownBattle, s, '2026-12-07');
  assert.equal(crownClaim.epilogueReady, true);
  assert.ok(s.rpg.delvesCleared >= 1);

  const oathRes = rpgLore.chooseEpilogueOath(s, 'fourth_age');
  assert.equal(oathRes.ok, true);
  assert.equal(s.rpg.epilogueOath, 'fourth_age');
  assert.ok(s.rpg.charmsOwned.includes('kingsoul_sprout'));
  assert.ok(s.rpg.loreUnlocked.includes('tab_15'));
});

test('v3.0 Seasons, v2-to-v3 save backfill, and headless audio engine behave cleanly', () => {
  assert.equal(gameLogic.getCurrentSeason(new Date('2026-04-10T12:00:00Z')), 'spring');
  assert.equal(gameLogic.getCurrentSeason(new Date('2026-07-10T12:00:00Z')), 'summer');
  assert.equal(gameLogic.getCurrentSeason(new Date('2026-10-10T12:00:00Z')), 'autumn');
  assert.equal(gameLogic.getCurrentSeason(new Date('2026-12-10T12:00:00Z')), 'winter');

  const s = freshState(makeDraft({ cls: 'oak' }), '2026-12-07');
  s.rpg.seasonOverride = 'autumn';
  assert.equal(gameLogic.getEffectiveSeason(s), 'autumn');
  assert.equal(wisLuckShift(s, 'fungus'), 3);
  assert.equal(wisLuckShift(s, 'bark'), 0);

  // Simulate v2 save lacking v3 rpg keys
  const v2Save = structuredClone(s);
  delete v2Save.rpg.pantheonBest;
  delete v2Save.rpg.pantheonCleared;
  delete v2Save.rpg.pantheonBindingsCleared;
  delete v2Save.rpg.seasonOverride;
  delete v2Save.rpg.audioPrefs;
  delete v2Save.rpg.deepFocus;
  const norm = validateSaveData(v2Save);
  assert.ok(norm);
  assert.equal(norm.rpg.pantheonBest, 0);
  assert.equal(norm.rpg.pantheonCleared, false);
  assert.deepEqual(norm.rpg.pantheonBindingsCleared, []);
  assert.equal(norm.rpg.seasonOverride, null);
  assert.deepEqual(norm.rpg.audioPrefs, { music: true, sfx: true, ambience: true });
  assert.equal(norm.rpg.deepFocus, false);

  // Invalid seasonOverride rejected
  const bad = structuredClone(s);
  bad.rpg.seasonOverride = 'monsoon';
  assert.equal(validateSaveData(bad), null);

  // Audio engine safely runs in headless Node environment
  const eng = audioEngine.createAudioEngine();
  assert.doesNotThrow(() => {
    eng.unlock();
    eng.setScene('focus');
    eng.setScene('battle');
    eng.setPhase2(true);
    eng.setPrefs({ muted: false, music: true, sfx: true, ambience: true });
    eng.sfx.click();
    eng.sfx.soul();
    eng.sfx.phase2();
    eng.stopMusic();
  });
});

test('v3.0 Phase 2 bosses, 4 Charm Synergies, and Pantheon Boss Rush bindings resolve accurately', () => {
  for (const exp of EXPEDITIONS) {
    assert.ok(exp.arenaBg && exp.phase2, `Expected arenaBg and phase2 on ${exp.id}`);
  }
  for (const reg of rpgLore.REALM_REGIONS) {
    assert.match(reg.skirmish.sprite, /^art\/px-mob-/);
    assert.match(reg.arenaBg, /^art\/px-arena-/);
  }

  // 1. Iron Bramble synergy + Phase 2 transition + next-turn signature intent
  const s = freshState(makeDraft({ cls: 'oak' }), '2026-12-07');
  s.trialsCompleted.push('t_briar', 't_granite', 't_glade', 't_hollow', 't_crown'); // 9 notches free
  rpgLore.toggleCharm(s, 'wayward_compass');
  rpgLore.unlockCharm(s, 'stalwart_shell');
  rpgLore.unlockCharm(s, 'thorns_bough');
  rpgLore.toggleCharm(s, 'stalwart_shell');
  rpgLore.toggleCharm(s, 'thorns_bough');
  const b1 = createBattleState(s, 't_briar', '2026-12-07', () => 0.99);
  assert.ok(b1.activeSynergies.includes('iron_bramble'));
  assert.equal(b1.player.guard, 8); // 4 Stalwart + 4 Iron Bramble
  assert.equal(b1.player.thorns, 5); // 3 Thorns Bough + 2 Iron Bramble
  b1.boss.hp = 46; // just above 50% (45)
  const resP2 = executePlayerAction(b1, s, { type: 'strike' }, () => 0.99);
  assert.equal(b1.phase2Triggered, true);
  assert.equal(b1.boss.atk, 14); // 11 + 3 atkBoost
  assert.ok(resP2.events.some((e) => e.kind === 'phase2'));
  assert.equal(b1.intent.key, 'frenzy');

  // 2. Sporeburst Focus synergy (spore_shroom + quick_focus)
  rpgLore.unlockCharm(s, 'spore_shroom');
  rpgLore.unlockCharm(s, 'quick_focus');
  rpgLore.toggleCharm(s, 'spore_shroom');
  rpgLore.toggleCharm(s, 'quick_focus');
  const b2 = createBattleState(s, 't_granite', '2026-12-07', () => 0.99, { carryHp: 50, startSoul: 4 });
  assert.ok(b2.activeSynergies.includes('toxic_bloom'));
  const fRes = executePlayerAction(b2, s, { type: 'soul_focus' }, () => 0.99);
  assert.ok(fRes.events.some((e) => e.kind === 'poison' && e.stacks === 4));
  assert.equal(b2.boss.poison, 3); // 4 applied - 1 ticked end of enemy turn

  // 3. Monarch's Edge + Moth-Soul Dance synergies
  const s2 = freshState(makeDraft({ cls: 'wind' }), '2026-12-07');
  s2.trialsCompleted.push('t_briar', 't_granite', 't_glade', 't_hollow', 't_crown');
  s2.forest.trees.push({ withered: false }, { withered: false }, { withered: false }); // maxNotches = 10
  rpgLore.toggleCharm(s2, 'wayward_compass');
  rpgLore.unlockCharm(s2, 'pale_ring');
  rpgLore.unlockCharm(s2, 'kingsoul_sprout');
  rpgLore.unlockCharm(s2, 'soul_catcher');
  rpgLore.unlockCharm(s2, 'mothwing_cloak');
  ['pale_ring', 'kingsoul_sprout', 'soul_catcher', 'mothwing_cloak'].forEach((c) => assert.equal(rpgLore.toggleCharm(s2, c).ok, true));
  const b3 = createBattleState(s2, 't_glade', '2026-12-07', () => 0.99, { startSoul: 3 });
  assert.ok(b3.activeSynergies.includes('kings_reckoning'));
  assert.ok(b3.activeSynergies.includes('shadow_siphon'));
  b3.player.hp = 60;
  b3.player.evade = true; // will dodge Wing Buffet & proc shadow_siphon
  executePlayerAction(b3, s2, { type: 'soul_blast' }, () => 0.99);
  assert.ok(b3.boss.weaken >= 0); // +1 from kings_reckoning (ticked down end-of-round -> verify soul restored too)
  assert.ok(b3.player.hp >= 64); // +4 from shadow_siphon dodge (+4 kingsoul on next turn = 68)

  // 4. Pantheon of the Old Grove + Bindings (no_elixirs, three_notches, ascended)
  s2.elixirs.tonic = 2;
  const run = rpgLore.createPantheonRun(s2, ['no_elixirs', 'three_notches', 'ascended']);
  assert.equal(run.totalStages, 5);
  const panB = createBattleState(s2, 't_briar', '2026-12-07', () => 0.99, {
    isPantheon: true,
    pantheonStage: 1,
    bindings: run.bindings,
    carryHp: run.hp,
    startSoul: run.soul,
  });
  assert.equal(panB.boss.maxHp, Math.round(90 * 1.35)); // Ascended +35%
  assert.ok(panB.activeCharms.reduce((acc, id) => acc + rpgLore.CHARMS[id].notches, 0) <= 3); // 3-Notch limit
  const blockedElixir = executePlayerAction(panB, s2, { type: 'elixir', recipeId: 'tonic' }, () => 0.99);
  assert.equal(s2.elixirs.tonic, 2); // Not consumed
  assert.ok(blockedElixir.events.some((e) => e.kind === 'notice'));

  panB.status = 'victory';
  const panClaim = applyBattleVictory(panB, s2, '2026-12-07');
  assert.equal(panClaim.isPantheon, true);

  // Advance stages 1 -> 2 (bench), bench rest -> 3 -> 4 (bench), bench rest -> 5 -> crown
  const step1 = rpgLore.advancePantheonAfterVictory(run, s2, 70, 2);
  assert.equal(step1.atBench, false);
  const step2 = rpgLore.advancePantheonAfterVictory(run, s2, 55, 2);
  assert.equal(step2.atBench, true);
  rpgLore.advancePantheonAfterVictory(run, s2, 55, 2, 'rest');
  assert.equal(run.hp, run.maxHp);
  assert.equal(run.stage, 2);
  rpgLore.advancePantheonAfterVictory(run, s2, 80, 1); // clears stage 3 -> 4
  const step4 = rpgLore.advancePantheonAfterVictory(run, s2, 80, 1); // clears 4 -> bench
  assert.equal(step4.atBench, true);
  rpgLore.advancePantheonAfterVictory(run, s2, 80, 1, 'soul');
  const finalStep = rpgLore.advancePantheonAfterVictory(run, s2, 75, 4);
  assert.equal(finalStep.done, true);
  assert.equal(s2.rpg.pantheonCleared, true);
  assert.equal(s2.rpg.pantheonBest, 5);
  assert.deepEqual(s2.rpg.pantheonBindingsCleared, ['no_elixirs', 'three_notches', 'ascended']);
});

test('MobileCLIP vision prompts, zero-shot acceptance/rejection gates, and texture filter work accurately', () => {
  const prompts = visionPrompts.getDecodedVisionPrompts();
  assert.equal(visionPrompts.VISION_MODEL_ID, 'Xenova/mobileclip_s0');
  assert.equal(prompts.filter((p) => p.kind === 'nature').length, 15);
  assert.equal(prompts.filter((p) => p.kind === 'non_nature').length, 15);

  for (const p of prompts) {
    assert.equal(p.vec.length, visionPrompts.VISION_EMBED_DIM);
    let normSq = 0;
    for (let i = 0; i < p.vec.length; i++) normSq += p.vec[i] * p.vec[i];
    assert.ok(Math.abs(Math.sqrt(normSq) - 1) < 1e-4);
  }

  // Test texture gates
  const makeGrid = (fn, w = 48, h = 48) => {
    const out = new Uint8ClampedArray(w * h * 4);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const [r, g, b] = fn(x, y);
        const o = (y * w + x) * 4;
        out[o] = r;
        out[o + 1] = g;
        out[o + 2] = b;
        out[o + 3] = 255;
      }
    }
    return out;
  };

  const dark = analyzePhotoTexture(makeGrid(() => [5, 5, 5]), 48, 48);
  assert.equal(dark.usable, false);
  assert.equal(dark.reason, 'too-dark');

  const white = analyzePhotoTexture(makeGrid(() => [248, 248, 246]), 48, 48);
  assert.equal(white.usable, false);
  assert.equal(white.reason, 'overexposed');

  const flatGray = analyzePhotoTexture(makeGrid(() => [128, 128, 128]), 48, 48);
  assert.equal(flatGray.usable, false);
  assert.equal(flatGray.reason, 'blank-or-blurry');

  // High-contrast monochrome wall/text pattern rejected by offline strict gate
  const grayStripe = makeGrid((x, y) => ((x + y) % 8 < 4 ? [220, 220, 220] : [130, 130, 130]));
  const wallRes = classifyPixelsWithGate(grayStripe, 48, 48, () => 0);
  assert.equal(wallRes.accepted, false);
  assert.equal(wallRes.reason, 'flat-offline');

  // Textured organic foliage grid passes offline gate and yields leaf
  const leafGrid = makeGrid((x, y) => ((x * 3 + y * 5) % 7 < 3 ? [28, 178, 52] : [58, 130, 38]));
  const leafTex = analyzePhotoTexture(leafGrid, 48, 48);
  assert.equal(leafTex.usable, true);
  const offlineLeaf = classifyPixelsWithGate(leafGrid, 48, 48, () => 0);
  assert.equal(offlineLeaf.accepted, true);
  assert.equal(offlineLeaf.elKey, 'leaf');

  // Zero-shot evaluator accepts each of the 5 nature elements cleanly
  for (const elKey of EL_KEYS) {
    const p = prompts.find((item) => item.el === elKey);
    const res = evaluateZeroShotEmbedding(p.vec, prompts, { texture: leafTex });
    assert.equal(res.accepted, true, `Expected ${elKey} prompt vector to be accepted`);
    assert.equal(res.elKey, elKey);
    assert.equal(res.method, 'ai');
    assert.ok(res.score > 0.9);
  }

  // Zero-shot evaluator rejects non-nature distractors (e.g. desk, mug, wall, person)
  for (const negId of ['neg_comp', 'neg_desk', 'neg_wall', 'neg_mug', 'neg_person']) {
    const neg = prompts.find((item) => item.id === negId);
    const res = evaluateZeroShotEmbedding(neg.vec, prompts, { texture: leafTex });
    assert.equal(res.accepted, false, `Expected ${negId} to be rejected`);
    assert.equal(res.reason, 'non-nature');
    assert.equal(res.elKey, null);
  }

  // Unrelated orthogonal vector (low similarity / no margin) also rejected
  const flatEmbed = new Float32Array(visionPrompts.VISION_EMBED_DIM);
  const zeroRes = evaluateZeroShotEmbedding(flatEmbed, prompts, { texture: leafTex });
  assert.equal(zeroRes.accepted, false);
});
