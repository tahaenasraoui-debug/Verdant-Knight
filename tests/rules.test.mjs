/** Regression tests for the v3.2 fixes. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BACKUP_KEY, DAILY_PAID_BOUTS, HAIRCOL, HERBARIUM, LABEL_SPECIES, SAVE_KEY, SKINS,
  exportSaveJSON, freshState, importSaveJSON, loadSaveDetailed, matchSpeciesForHarvest, validateSaveData,
} from '../src/game-logic.js';
import {
  applyBattleVictory, createBattleState, createSkirmishBattleState, executePlayerAction,
  getIntentPreview, getPaidBoutsLeft, restoreRun, snapshotRun,
} from '../src/expedition-logic.js';
import { createRegionDelve, resolveDelveChoice } from '../src/rpg-lore.js';
import { VISION_PROMPTS } from '../src/vision-prompts.js';

const DAY = '2026-12-07';
const knight = () => freshState({ name: 'Rowan', pronouns: 'They/Them', cls: 'oak', skin: SKINS[2], hair: 1, hairColor: HAIRCOL[1], paint: 0 }, DAY);
const storage = (init = {}) => {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
};
const force = (battle, intent) => { battle.intent = { ...intent }; };

test('all 45 plates can be found with the lens alone', () => {
  const found = new Set();
  for (const p of VISION_PROMPTS.filter((v) => v.el)) {
    for (const rarity of ['common', 'uncommon', 'rare', 'legendary']) {
      for (const time of ['dawn', 'day', 'dusk', 'night']) {
        for (let r = 0; r < 1; r += 0.02) found.add(matchSpeciesForHarvest(p.el, rarity, p.label, time, () => r, {}).id);
      }
    }
  }
  assert.deepEqual(HERBARIUM.map((s) => s.id).filter((id) => !found.has(id)), []);
});

test('every vision label has species, and each belongs to its element', () => {
  for (const p of VISION_PROMPTS.filter((v) => v.el)) {
    assert.ok(LABEL_SPECIES[p.label]?.length, p.label);
    for (const id of LABEL_SPECIES[p.label]) assert.equal(HERBARIUM.find((s) => s.id === id)?.el, p.el, id);
  }
});

test('a common roll never gives a rare plate, and undiscovered plates are favoured', () => {
  for (let r = 0; r < 1; r += 0.05) {
    assert.equal(matchSpeciesForHarvest('bark', 'common', 'tree trunk or roots', 'day', () => r).tier, 'common');
  }
  const first = matchSpeciesForHarvest('leaf', 'common', 'green foliage', 'day', () => 0);
  let repeats = 0;
  for (let i = 0; i < 100; i++) {
    if (matchSpeciesForHarvest('leaf', 'common', 'green foliage', 'day', () => i / 100, { [first.id]: { count: 1 } }).id === first.id) repeats++;
  }
  assert.ok(repeats < 45, `known plate drawn ${repeats}% of the time`);
});

test('one bad field repairs that field and keeps the rest of the save', () => {
  const s = knight();
  s.points = 7;
  s.rpg.shards = 320;
  s.rpg.seasonOverride = 'monsoon';
  const raw = JSON.stringify(s);
  const store = storage({ [SAVE_KEY]: raw });
  const res = loadSaveDetailed(store);
  assert.equal(res.status, 'repaired');
  assert.deepEqual(res.repaired, ['rpg']);
  assert.equal(res.state.points, 7);
  assert.equal(res.state.rpg.shards, 320);
  assert.ok(validateSaveData(res.state));
  assert.equal(store.getItem(BACKUP_KEY), raw, 'the original is kept');
});

test('an unreadable save is reported and backed up, never treated as no save', () => {
  const store = storage({ [SAVE_KEY]: '{"name":"Row' });
  assert.equal(loadSaveDetailed(store).status, 'unreadable');
  assert.equal(store.getItem(BACKUP_KEY), '{"name":"Row');
  assert.equal(loadSaveDetailed(storage()).status, 'none');
});

test('export and import round-trip, and junk is refused', () => {
  const s = knight();
  s.points = 4;
  const res = importSaveJSON(exportSaveJSON(s));
  assert.equal(res.ok, true);
  assert.equal(res.state.points, 4);
  assert.equal(importSaveJSON('[]').ok, false);
  assert.equal(importSaveJSON('{"a":1}').ok, false);
});

test('Weaken on the player lasts through the action it is meant to weaken', () => {
  const s = knight();
  const strike = (weaken) => {
    const b = createBattleState(s, 't_briar', DAY, () => 0.5);
    b.player.weaken = weaken;
    force(b, { key: 'g', label: 'Brace', kind: 'guard', guard: 0 });
    const before = b.boss.hp;
    executePlayerAction(b, s, { type: 'strike' }, () => 0.5);
    return { dealt: before - b.boss.hp, left: b.player.weaken };
  };
  assert.ok(strike(1).dealt < strike(0).dealt);
  assert.equal(strike(1).left, 0);

  const b = createBattleState(s, 't_briar', DAY, () => 0.5);
  force(b, { key: 'w', label: 'Hex', kind: 'attack', mult: 0.1, weaken: 1 });
  executePlayerAction(b, s, { type: 'guard' }, () => 0.5);
  assert.equal(b.player.weaken, 1, 'still active when the player next acts');
});

test('a dodge avoids Poison and Weaken as well as damage', () => {
  const s = knight();
  const b = createBattleState(s, 't_briar', DAY, () => 0.99);
  b.player.evade = true;
  force(b, { key: 'x', label: 'Spores', kind: 'attack', mult: 1, poison: 3, weaken: 2 });
  const hp = b.player.hp;
  executePlayerAction(b, s, { type: 'strike' }, () => 0.99);
  assert.deepEqual([b.player.hp, b.player.poison, b.player.weaken], [hp, 0, 0]);
});

test('the telegraph is the damage that lands, and Guard stays for the next hit', () => {
  const s = knight();
  for (const weaken of [0, 2]) {
    const b = createBattleState(s, 't_granite', DAY, () => 0.99);
    b.player.guard = 0;
    b.boss.weaken = weaken;
    force(b, { key: 'h', label: 'Slam', kind: 'attack', mult: 1 });
    const promised = Number(getIntentPreview(b).match(/(\d+) dmg/)[1]);
    const hp = b.player.hp;
    executePlayerAction(b, s, { type: 'strike' }, () => 0.99);
    assert.equal(hp - b.player.hp, promised, `weaken ${weaken}`);
  }
  const b = createBattleState(s, 't_granite', DAY, () => 0.99);
  b.boss.guard = 0;
  force(b, { key: 'g', label: 'Brace', kind: 'guard', guard: 12 });
  executePlayerAction(b, s, { type: 'strike' }, () => 0.99);
  assert.equal(b.boss.guard, 12);
});

test('road spoils are paid once, by beating the Vanguard', () => {
  const s = knight();
  const start = s.rpg.shards;
  const delve = createRegionDelve(s, 't_briar');
  resolveDelveChoice(delve, s, 'briar_safe');
  assert.equal(s.rpg.shards, start, 'abandoning here earns nothing');
  assert.equal(delve.carry.shards, 12);
  const sk = createSkirmishBattleState(s, 't_briar', {}, () => 0.99);
  sk.status = 'victory';
  applyBattleVictory(sk, s, DAY, delve);
  assert.ok(s.rpg.shards >= start + 12 + 15);
  assert.equal(delve.carry, null);
  assert.equal(applyBattleVictory(sk, s, DAY, delve).ok, false);
});

test('rematches pay a set number of times a day, then become practice', () => {
  const s = knight();
  const win = (day) => {
    const b = createBattleState(s, 't_briar', day, () => 0.99);
    b.status = 'victory';
    return applyBattleVictory(b, s, day);
  };
  assert.equal(win(DAY).firstClear, true);
  for (let i = 0; i < DAILY_PAID_BOUTS; i++) assert.equal(win(DAY).practice, false);
  assert.equal(getPaidBoutsLeft(s, DAY), 0);
  const shards = s.rpg.shards;
  assert.equal(win(DAY).practice, true);
  assert.equal(s.rpg.shards, shards);
  assert.equal(win('2026-12-08').practice, false);
});

test('a fight survives save and reload exactly', () => {
  const s = knight();
  const delve = createRegionDelve(s, 't_briar');
  resolveDelveChoice(delve, s, 'briar_safe');
  const b = createSkirmishBattleState(s, 't_briar', { carryHp: delve.hp }, () => 0.99);
  executePlayerAction(b, s, { type: 'strike' }, () => 0.99);
  s.run = snapshotRun({ battle: b, delve }, DAY);
  const loaded = validateSaveData(JSON.parse(JSON.stringify(s)));
  const back = restoreRun(loaded, DAY);
  assert.deepEqual([back.battle.turn, back.battle.player.hp, back.battle.boss.hp, back.battle.player.soul], [b.turn, b.player.hp, b.boss.hp, b.player.soul]);
  assert.equal(back.battle.intent.key, b.intent.key);
  assert.equal(back.battle.bossName, b.bossName);
  assert.equal(back.delve.step, 1);
  assert.equal(back.delve.carry.shards, 12);
});

test('an edited run cannot inject text or impossible numbers, and old hunts expire', () => {
  const s = knight();
  const b = createBattleState(s, 'daily_hunt', DAY, () => 0.5);
  s.run = snapshotRun({ battle: b }, DAY);
  Object.assign(s.run.battle, { bossName: '<img onerror=x>' });
  s.run.battle.player.hp = 1e9;
  const back = restoreRun(s, DAY).battle;
  assert.equal(back.bossName, b.bossName);
  assert.equal(back.player.hp, back.player.maxHp);
  assert.equal(restoreRun(s, '2026-12-08').battle, null);
  s.run = { battle: { expeditionId: 'nope', status: 'fighting', player: {}, boss: {} } };
  assert.doesNotThrow(() => restoreRun(s, DAY));
});
