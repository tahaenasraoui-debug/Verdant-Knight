/**
 * Pure turn-based Wildwood Expedition & Boss Encounter engine
 * for The Verdant Knight: Songs of Aethelgard.
 */
import {
  CLASSES,
  DAILY_PAID_BOUTS,
  EL_KEYS,
  TRIALS,
  addSatchelCharges,
  applyElementXP,
  clamp,
  ensureDailyState,
  evaluateTrial,
  getLocalDateKey,
  recordDailyWalkActivity,
  statOf,
  totalLevel,
  unlockedTier,
} from './game-logic.js';
import {
  BLADE_RANKS,
  addShards,
  bankDelveCarry,
  createPantheonRun,
  createRegionDelve,
  ensureRpgState,
  getActiveSynergies,
  getEffectiveEquippedCharms,
  getRegionById,
  unlockCharm,
  unlockLoreTablet,
} from './rpg-lore.js';

export const EXPEDITIONS = [
  {
    id: 't_briar',
    name: 'Briar Crossing',
    bossName: 'Briar Thornhound',
    bossTitle: 'Bramble-Back Predator',
    sprite: 'art/px-boss-briar.png',
    biome: 'briar',
    arenaBg: 'art/px-arena-briar.png',
    elements: ['leaf', 'bark'],
    recommendedPower: 42,
    hp: 90,
    atk: 11,
    rewardPoints: 2,
    seal: 'Briar-Walker',
    intents: [
      { key: 'bite', label: 'Thorn Bite', kind: 'attack', mult: 1.0 },
      { key: 'coil', label: 'Bramble Coils', kind: 'guard', guard: 8, thorns: 1 },
      { key: 'pounce', label: 'Savage Pounce', kind: 'heavy', mult: 1.4 },
    ],
    phase2: {
      bark: 'The Briar Thornhound bares silver-green fangs in the mist!',
      auraColor: '#4cab42',
      atkBoost: 3,
      intent: { key: 'frenzy', label: 'Briar Frenzy', kind: 'heavy', mult: 1.55 },
    },
  },
  {
    id: 't_granite',
    name: 'Granite Gate',
    bossName: 'Moss Granite Golem',
    bossTitle: 'Ruin Threshold Keeper',
    sprite: 'art/px-boss-golem.png',
    biome: 'granite',
    arenaBg: 'art/px-arena-granite.png',
    elements: ['stone', 'fungus'],
    recommendedPower: 54,
    hp: 130,
    atk: 14,
    rewardPoints: 2,
    seal: 'Stone-Breaker',
    intents: [
      { key: 'slam', label: 'Granite Slam', kind: 'attack', mult: 1.0 },
      { key: 'fortify', label: 'Stone Fortify', kind: 'guard', guard: 12, thorns: 1 },
      { key: 'tremor', label: 'Tremor Crush', kind: 'heavy', mult: 1.45, weaken: 1 },
    ],
    phase2: {
      bark: 'Runes flare hot along the Golem’s granite chest!',
      auraColor: '#f79229',
      atkBoost: 4,
      intent: { key: 'avalanche', label: 'Quarry Shatter', kind: 'heavy', mult: 1.6, weaken: 2 },
    },
  },
  {
    id: 't_glade',
    name: 'Moonlit Glade',
    bossName: 'Moonlit Moth Wraith',
    bossTitle: 'Dusk-Wing Illusionist',
    sprite: 'art/px-boss-moth.png',
    biome: 'glade',
    arenaBg: 'art/px-arena-glade.png',
    elements: ['bloom', 'leaf'],
    recommendedPower: 66,
    hp: 165,
    atk: 17,
    rewardPoints: 3,
    seal: 'Petal-Seer',
    intents: [
      { key: 'buffet', label: 'Wing Buffet', kind: 'attack', mult: 1.0 },
      { key: 'dust', label: 'Moon Dust', kind: 'afflict', mult: 0.7, weaken: 2 },
      { key: 'scythe', label: 'Crescent Scythe', kind: 'heavy', mult: 1.4 },
    ],
    phase2: {
      bark: 'The Moonlit Moth Wraith scatters blinding lunar dust!',
      auraColor: '#c7a4ff',
      atkBoost: 4,
      intent: { key: 'eclipse', label: 'Lunar Radiance', kind: 'afflict', mult: 1.15, weaken: 2 },
    },
  },
  {
    id: 't_hollow',
    name: 'Spore Hollow',
    bossName: 'Sporecap Wyrm',
    bossTitle: 'Mycelial Depth-Serpent',
    sprite: 'art/px-boss-spore.png',
    biome: 'hollow',
    arenaBg: 'art/px-arena-hollow.png',
    elements: ['fungus', 'bark'],
    recommendedPower: 78,
    hp: 210,
    atk: 20,
    rewardPoints: 3,
    seal: 'Hollow-Warden',
    intents: [
      { key: 'whip', label: 'Scaled Whip', kind: 'attack', mult: 1.0 },
      { key: 'miasma', label: 'Toxic Bloom', kind: 'afflict', mult: 0.65, poison: 3 },
      { key: 'coil', label: 'Mycelial Coil', kind: 'guard', guard: 15, thorns: 2 },
    ],
    phase2: {
      bark: 'Bioluminescent spores erupt around the Sporecap Wyrm!',
      auraColor: '#50e3c2',
      atkBoost: 5,
      intent: { key: 'blightstorm', label: 'Abyssal Blight', kind: 'afflict', mult: 1.1, poison: 4 },
    },
  },
  {
    id: 't_crown',
    name: 'Crown of the Old Grove',
    bossName: 'Elder Antler Guardian',
    bossTitle: 'Sovereign of the Canopy',
    sprite: 'art/px-boss-stag.png',
    biome: 'crown',
    arenaBg: 'art/px-arena-crown.png',
    elements: [...EL_KEYS],
    recommendedPower: 210,
    hp: 270,
    atk: 25,
    rewardPoints: 5,
    seal: 'Grove-Crowned',
    intents: [
      { key: 'charge', label: 'Antler Charge', kind: 'attack', mult: 1.05 },
      { key: 'ward', label: 'Grove Ward', kind: 'guard', guard: 18, thorns: 2 },
      { key: 'verdict', label: 'Elder Verdict', kind: 'heavy', mult: 1.45, poison: 2 },
    ],
    phase2: {
      bark: 'The Sovereign’s antlers ignite with dawn-gold majesty!',
      auraColor: '#ffe27a',
      atkBoost: 6,
      intent: { key: 'crownfall', label: 'Sovereign Judgment', kind: 'heavy', mult: 1.65, poison: 3 },
    },
  },
];

function hashDailySeed(dateKey) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < dateKey.length; i++) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

export function createDailyHuntExpedition(state, dateKey = getLocalDateKey()) {
  const seed = hashDailySeed(`hunt:${dateKey}`);
  const base = EXPEDITIONS[seed % EXPEDITIONS.length];
  const heroMaxHp = computePlayerMaxHP(state);
  const tl = totalLevel(state);
  const featuredEl = EL_KEYS[(seed >>> 3) % EL_KEYS.length];

  return {
    id: 'daily_hunt',
    isDaily: true,
    name: `Daily Hunt: ${base.bossName}`,
    bossName: base.bossName,
    bossTitle: `Wildwood Roving Foe (${featuredEl.toUpperCase()} Bounties)`,
    sprite: base.sprite,
    biome: 'daily',
    arenaBg: base.arenaBg,
    featuredEl,
    elements: [featuredEl],
    recommendedPower: Math.round(tl * 10),
    hp: Math.max(75, Math.round(heroMaxHp * 0.88)),
    atk: Math.max(10, Math.round(9 + tl * 1.15)),
    rewardPoints: 1,
    rewardXp: 35,
    seal: null,
    intents: base.intents,
  };
}

export function getExpeditionDef(state, expeditionId, dateKey = getLocalDateKey()) {
  if (expeditionId === 'daily_hunt') {
    return createDailyHuntExpedition(state, dateKey);
  }
  return EXPEDITIONS.find((e) => e.id === expeditionId) || null;
}

export function computePlayerMaxHP(state, activeCharms = null) {
  const charms = Array.isArray(activeCharms) ? activeCharms : getEffectiveEquippedCharms(state, null);
  return 60 + statOf(state, 'bark') * 2 + statOf(state, 'fungus') * 2 + (charms.includes('stalwart_shell') ? 18 : 0);
}

function hasPerk(state, elKey, perkKey) {
  return unlockedTier(state.elements[elKey].level) >= 1 && state?.gearPerks?.[elKey] === perkKey;
}

function battleHasCharm(battle, state, charmId) {
  if (Array.isArray(battle?.activeCharms)) return battle.activeCharms.includes(charmId);
  return getEffectiveEquippedCharms(state, null).includes(charmId);
}

function pickNextIntent(expedition, turn, rng) {
  const intents = expedition.intents;
  // Deterministic friendly opener on turn 1, varied thereafter
  const idx = turn === 1 ? 0 : Math.floor(rng() * intents.length);
  const template = intents[idx] || intents[0];
  return { ...template, preview: formatIntentPreview(template, expedition.atk) };
}

function resolveBattleSetup(state, opts = {}) {
  const r = ensureRpgState(state);
  const bindings = Array.isArray(opts.bindings) ? [...opts.bindings] : [];
  const notchCap = bindings.includes('three_notches') ? 3 : null;
  const activeCharms = getEffectiveEquippedCharms(state, notchCap);
  const hasC = (charmId) => activeCharms.includes(charmId);
  const synergies = getActiveSynergies(state, activeCharms).map((sy) => sy.id);
  const blade = BLADE_RANKS[r?.bladeRank || 0] || BLADE_RANKS[0];
  const maxHp = computePlayerMaxHP(state, activeCharms);
  const startHp = Number.isFinite(opts.carryHp) ? clamp(Math.round(opts.carryHp), 1, maxHp) : maxHp;
  const startThorns =
    (hasPerk(state, 'bark', 'bramble') ? 3 : 0) +
    (hasC('thorns_bough') ? 3 : 0) +
    (synergies.includes('iron_bramble') ? 2 : 0);
  const startGuard =
    (hasPerk(state, 'bark', 'bramble') ? 4 : 0) +
    (hasC('stalwart_shell') ? 4 : 0) +
    (synergies.includes('iron_bramble') ? 4 : 0);
  const baseSoul =
    (Number.isFinite(opts.startSoul) ? opts.startSoul : 0) +
    (hasC('soul_catcher') ? 1 : 0) +
    (hasC('kingsoul_sprout') ? 1 : 0);
  return { bindings, activeCharms, synergies, blade, maxHp, startHp, startThorns, startGuard, baseSoul };
}

export function createBattleState(state, expeditionId, dateKey = getLocalDateKey(), rng = Math.random, opts = {}) {
  const exp = getExpeditionDef(state, expeditionId, dateKey);
  if (!exp) return null;

  const setup = resolveBattleSetup(state, opts);
  const trialDef = TRIALS.find((t) => t.id === expeditionId);
  const powerInfo = trialDef ? evaluateTrial(state, trialDef) : null;
  const ascended = setup.bindings.includes('ascended');
  const bossHp = ascended ? Math.round(exp.hp * 1.35) : exp.hp;
  const bossAtk = ascended ? Math.round(exp.atk * 1.2) : exp.atk;
  const intents = exp.intents.map((it) => ({ ...it }));

  return {
    expeditionId: exp.id,
    isDaily: Boolean(exp.isDaily),
    isSkirmish: false,
    isPantheon: Boolean(opts.isPantheon),
    pantheonStage: opts.pantheonStage || null,
    bindings: setup.bindings,
    activeCharms: setup.activeCharms,
    activeSynergies: setup.synergies,
    name: opts.isPantheon ? `Pantheon IV: ${exp.bossName}` : exp.name,
    bossName: exp.bossName,
    bossTitle: ascended ? `${exp.bossTitle} (Ascended)` : exp.bossTitle,
    sprite: exp.sprite,
    biome: exp.biome,
    arenaBg: exp.arenaBg || null,
    phase2: exp.phase2 || null,
    phase2Triggered: false,
    featuredEl: exp.featuredEl || exp.elements[0],
    rewardPoints: exp.rewardPoints,
    rewardXp: exp.rewardXp || 0,
    seal: exp.seal,
    recommendedPower: exp.recommendedPower,
    playerPower: powerInfo ? powerInfo.power : Math.round(totalLevel(state) * 10),
    bladeRank: setup.blade.rank,
    bladeName: setup.blade.name,
    turn: 1,
    status: 'fighting',
    player: {
      hp: setup.startHp,
      maxHp: setup.maxHp,
      guard: setup.startGuard,
      thorns: setup.startThorns,
      soul: clamp(setup.baseSoul, 0, 6),
      maxSoul: 6,
      evade: false,
      focus: false,
      poison: 0,
      weaken: 0,
    },
    boss: {
      hp: bossHp,
      maxHp: bossHp,
      atk: bossAtk,
      guard: 0,
      thorns: 0,
      poison: 0,
      weaken: 0,
    },
    intents,
    intent: pickNextIntent({ atk: bossAtk, intents }, 1, rng),
    log: [
      `Encountered ${exp.bossName}${ascended ? ' (Ascended)' : ''}!`,
      setup.synergies.length
        ? `Charm Synergy active: ${setup.synergies.join(', ')}!`
        : setup.startThorns
        ? `Your thorns crest (+${setup.startThorns} Thorns).`
        : 'Read the boss intent and choose your stance.',
    ],
    rewardsClaimed: false,
  };
}

export function createSkirmishBattleState(state, regionId, opts = {}, rng = Math.random) {
  const reg = getRegionById(regionId);
  if (!reg?.skirmish) return null;

  const sk = reg.skirmish;
  const setup = resolveBattleSetup(state, opts);
  const intents = sk.intents.map((it) => ({ ...it }));

  return {
    expeditionId: reg.id,
    isDaily: false,
    isSkirmish: true,
    isPantheon: false,
    bindings: setup.bindings,
    activeCharms: setup.activeCharms,
    activeSynergies: setup.synergies,
    name: `${reg.name} (Vanguard)`,
    bossName: sk.name,
    bossTitle: sk.title,
    sprite: sk.sprite,
    biome: sk.biome,
    arenaBg: sk.arenaBg || reg.arenaBg || null,
    phase2: null,
    phase2Triggered: false,
    featuredEl: sk.featuredEl || 'bark',
    rewardPoints: 0,
    rewardXp: 15,
    shardsReward: sk.shards || 20,
    seal: null,
    recommendedPower: reg.recommendedPower,
    playerPower: Math.round(totalLevel(state) * 10),
    bladeRank: setup.blade.rank,
    bladeName: setup.blade.name,
    turn: 1,
    status: 'fighting',
    player: {
      hp: setup.startHp,
      maxHp: setup.maxHp,
      guard: setup.startGuard,
      thorns: setup.startThorns,
      soul: clamp(setup.baseSoul, 0, 6),
      maxSoul: 6,
      evade: false,
      focus: false,
      poison: 0,
      weaken: 0,
    },
    boss: {
      hp: sk.hp,
      maxHp: sk.hp,
      atk: sk.atk,
      guard: 0,
      thorns: 0,
      poison: 0,
      weaken: 0,
    },
    intents,
    intent: pickNextIntent({ atk: sk.atk, intents }, 1, rng),
    log: [
      `Ambushed along the road by ${sk.name}!`,
      'Clear this vanguard to reach the Wayfarer Bench.',
    ],
    rewardsClaimed: false,
  };
}

function dealDamageToTarget(target, rawDmg) {
  const absorbed = Math.min(target.guard, rawDmg);
  target.guard -= absorbed;
  const hpDmg = Math.max(0, rawDmg - absorbed);
  target.hp = Math.max(0, target.hp - hpDmg);
  return { absorbed, hpDmg, total: rawDmg };
}

const WEAKEN_MULT = 0.7;

function intentDamage(intent, atk, weakened) {
  return Math.max(2, Math.round(atk * (intent.mult || 1) * (weakened ? WEAKEN_MULT : 1)));
}

function formatIntentPreview(template, atk, weakened = false) {
  if (template.kind === 'guard') {
    return `${template.label} (+${template.guard} Guard)`;
  }
  const effects = [`${intentDamage(template, atk, weakened)} dmg`];
  if (template.poison) effects.push(`${template.poison} Poison`);
  if (template.weaken) effects.push(`Weaken ${template.weaken}`);
  return `${template.label} (${effects.join(' + ')})`;
}

/** What the foe will really do this turn, including any Weaken already on it. */
export function getIntentPreview(battle) {
  return formatIntentPreview(battle.intent, battle.boss.atk, battle.boss.weaken > 0);
}

function maybeTriggerPhase2(battle, events) {
  const b = battle?.boss;
  if (!battle || !b || battle.isSkirmish || battle.isDaily || !battle.phase2 || battle.phase2Triggered) {
    return false;
  }
  if (b.hp <= 0 || b.hp > Math.floor(b.maxHp * 0.5)) return false;
  battle.phase2Triggered = true;
  b.atk += battle.phase2.atkBoost || 3;
  if (battle.phase2.intent) {
    battle.intents.push({ ...battle.phase2.intent });
    battle._queuedPhase2Intent = { ...battle.phase2.intent };
  }
  events.push({ kind: 'phase2', text: battle.phase2.bark, auraColor: battle.phase2.auraColor });
  battle.log.push(`PHASE II: ${battle.phase2.bark}`);
  return true;
}

export function executePlayerAction(battle, state, action, rng = Math.random) {
  if (!battle || battle.status !== 'fighting') {
    return { battle, events: [] };
  }

  const events = [];
  const p = battle.player;
  const b = battle.boss;
  let swiftAction = false;

  const hasC = (charmId) => battleHasCharm(battle, state, charmId);
  const synergies = Array.isArray(battle.activeSynergies) ? battle.activeSynergies : [];
  const powerMult = (p.focus ? 1.65 : 1) * (p.weaken > 0 ? 0.78 : 1);
  const bladeBonus = BLADE_RANKS[state?.rpg?.bladeRank || 0]?.atkBonus || 0;
  const bossMult = !battle.isSkirmish && !battle.isDaily && hasC('pale_ring') ? 1.25 : 1;
  const maxSoul = p.maxSoul || 6;
  const gainSoul = (amt) => {
    p.soul = clamp((p.soul || 0) + amt, 0, maxSoul);
  };

  if (action.type === 'elixir') {
    if (Array.isArray(battle.bindings) && battle.bindings.includes('no_elixirs')) {
      events.push({ kind: 'notice', text: 'Binding of Fasts seals all Alchemy Elixirs!' });
      return { battle, events };
    }
    const rid = action.recipeId;
    if (!state?.elixirs || (state.elixirs[rid] || 0) <= 0) {
      events.push({ kind: 'notice', text: 'No charges left for that elixir.' });
      return { battle, events };
    }
    state.elixirs[rid] -= 1;
    swiftAction = true;

    if (rid === 'tonic') {
      const healed = Math.min(p.maxHp - p.hp, 28);
      p.hp += healed;
      p.guard += 5;
      events.push({ kind: 'heal', target: 'player', amount: healed, text: `Heartwood Tonic: +${healed} HP, +5 Guard!` });
      battle.log.push(`Drank Heartwood Tonic (+${healed} HP, +5 Guard).`);
    } else if (rid === 'venom') {
      b.poison += 3;
      b.weaken += 1;
      const res = dealDamageToTarget(b, 6);
      events.push({ kind: 'poison', target: 'boss', amount: res.hpDmg, text: `Briarvenom Draught: 6 dmg + 3 Poison!` });
      battle.log.push(`Hurled Briarvenom Draught (6 dmg, 3 Poison, 1 Weaken).`);
    } else if (rid === 'ironstone') {
      p.guard += 12;
      p.thorns += 3;
      events.push({ kind: 'guard', target: 'player', amount: 12, text: `Ironstone Brew: +12 Guard, +3 Thorns!` });
      battle.log.push(`Drank Ironstone Brew (+12 Guard, +3 Thorns).`);
    }
  } else if (action.type === 'strike') {
    const str = statOf(state, 'stone');
    const perkMult = hasPerk(state, 'stone', 'quarry') ? 1.15 : 1;
    const raw = Math.round((10 + bladeBonus + str * 0.45) * perkMult * bossMult * powerMult);
    p.focus = false;
    const res = dealDamageToTarget(b, raw);
    const primaryEl = CLASSES[state.cls].el;
    addSatchelCharges(state, primaryEl, 1);
    gainSoul(hasC('soul_catcher') ? 2 : 1);
    events.push({ kind: 'player-attack', amount: raw, hpDmg: res.hpDmg, crit: powerMult > 1.3 });
    battle.log.push(`Knight strikes with ${battle.bladeName || 'Blade'} for ${raw} dmg (${res.hpDmg} HP).`);
  } else if (action.type === 'soul_focus') {
    const cost = hasC('quick_focus') ? 2 : 3;
    if ((p.soul || 0) < cost) {
      events.push({ kind: 'notice', text: `Need ${cost} Soul to Focus.` });
      return { battle, events };
    }
    p.soul -= cost;
    const healBase = hasC('quick_focus') ? 42 : 28;
    const healed = Math.min(p.maxHp - p.hp, healBase);
    p.hp += healed;
    p.poison = 0;
    p.weaken = 0;
    events.push({ kind: 'heal', target: 'player', amount: healed });
    if (synergies.includes('toxic_bloom')) {
      dealDamageToTarget(b, 14);
      b.poison += 4;
      events.push({ kind: 'poison', target: 'boss', amount: 14, stacks: 4 });
      battle.log.push(`Sporeburst Focus heals ${healed} HP & erupts 14 dmg (+4 Poison)!`);
    } else if (hasC('spore_shroom')) {
      dealDamageToTarget(b, 8);
      b.poison += 2;
      events.push({ kind: 'poison', target: 'boss', amount: 8, stacks: 2 });
      battle.log.push(`Focus Soul restores ${healed} HP & Spore Bell blasts 8 dmg (+2 Poison)!`);
    } else {
      battle.log.push(`Focus Soul knits torn marrow (+${healed} HP, ailments cleansed).`);
    }
  } else if (action.type === 'soul_blast') {
    if ((p.soul || 0) < 3) {
      events.push({ kind: 'notice', text: 'Need 3 Soul for Weald-Blast.' });
      return { battle, events };
    }
    p.soul -= 3;
    const kingsSyn = synergies.includes('kings_reckoning');
    const raw = Math.round((24 + statOf(state, 'bloom') * 1.1 + bladeBonus * 1.5) * bossMult * powerMult * (kingsSyn ? 1.3 : 1));
    p.focus = false;
    b.hp = Math.max(0, b.hp - raw);
    if (kingsSyn) b.weaken += 1;
    events.push({ kind: 'player-attack', amount: raw, hpDmg: raw, crit: true, skill: 'bloom' });
    battle.log.push(
      kingsSyn
        ? `Monarch’s Edge Weald-Blast pierces Guard for ${raw} Soul dmg (+1 Weaken)!`
        : `Weald-Blast pierces all Guard for ${raw} pure Soul dmg!`
    );
  } else if (action.type === 'guard') {
    const def = statOf(state, 'bark');
    const guardGain = 10 + Math.round(def * 0.55);
    p.guard += guardGain;
    const evadeChance = hasPerk(state, 'leaf', 'galestep') ? 0.5 : 0.25;
    if (rng() < evadeChance) p.evade = true;
    events.push({ kind: 'guard', target: 'player', amount: guardGain, evade: p.evade });
    battle.log.push(`Knight braces (+${guardGain} Guard${p.evade ? ', Evading' : ''}).`);
  } else if (action.type === 'skill') {
    const el = action.el;
    if (!state?.satchel || (state.satchel[el] || 0) <= 0) {
      events.push({ kind: 'notice', text: 'Need a Satchel Charge from the Trail first!' });
      return { battle, events };
    }
    state.satchel[el] -= 1;

    if (el === 'bark') {
      const def = statOf(state, 'bark');
      const bonus = hasPerk(state, 'bark', 'bastion');
      const guardGain = 16 + Math.round(def * 0.6) + (bonus ? 6 : 0);
      const thornGain = bonus ? 3 : 1;
      p.guard += guardGain;
      p.thorns += thornGain;
      events.push({ kind: 'guard', target: 'player', amount: guardGain, skill: 'bark' });
      battle.log.push(`Oak Bastion grants +${guardGain} Guard and +${thornGain} Thorns.`);
    } else if (el === 'leaf') {
      const dex = statOf(state, 'leaf');
      const cloakMult = hasC('mothwing_cloak') ? 1.15 : 1;
      const baseDmg = 14 + bladeBonus + Math.round(dex * 0.85);
      p.focus = false;
      if (hasPerk(state, 'leaf', 'razorvine')) {
        const hit1 = Math.round(baseDmg * 0.65 * cloakMult * bossMult * powerMult);
        const hit2 = Math.round(baseDmg * 0.5 * cloakMult * bossMult * powerMult);
        dealDamageToTarget(b, hit1);
        dealDamageToTarget(b, hit2);
        events.push({ kind: 'player-attack', amount: hit1 + hit2, skill: 'leaf', doubleHit: true });
        battle.log.push(`Razor Vine strikes twice for ${hit1} + ${hit2} dmg!`);
      } else {
        const dmg = Math.round(baseDmg * cloakMult * bossMult * powerMult);
        dealDamageToTarget(b, dmg);
        if (hasPerk(state, 'leaf', 'galestep') || rng() < 0.35) p.evade = true;
        events.push({ kind: 'player-attack', amount: dmg, skill: 'leaf', evade: p.evade });
        battle.log.push(`Gale Slash hits for ${dmg} dmg${p.evade ? ' and raises Evade' : ''}!`);
      }
    } else if (el === 'stone') {
      const str = statOf(state, 'stone');
      const perkMult = hasPerk(state, 'stone', 'quarry') ? 1.15 : 1;
      if (hasPerk(state, 'stone', 'shaker')) {
        b.guard = 0;
        b.weaken += 2;
      } else {
        b.weaken += 1;
      }
      if (!battle.isSkirmish && !battle.isDaily && hasC('pale_ring')) b.weaken += 1;
      const dmg = Math.round((18 + bladeBonus + str * 0.95) * perkMult * bossMult * powerMult);
      p.focus = false;
      dealDamageToTarget(b, dmg);
      events.push({ kind: 'player-attack', amount: dmg, skill: 'stone', crit: true });
      battle.log.push(`Granite Crush smashes for ${dmg} dmg and weakens the foe!`);
    } else if (el === 'bloom') {
      const wis = statOf(state, 'bloom');
      const sunmend = hasPerk(state, 'bloom', 'sunmend');
      const rawHeal = Math.round((16 + wis * 0.85) * (sunmend ? 1.3 : 1));
      const healed = Math.min(p.maxHp - p.hp, rawHeal);
      p.hp += healed;
      p.weaken = 0;
      if (sunmend) p.poison = 0;
      if (hasPerk(state, 'bloom', 'omen')) p.focus = true;
      events.push({ kind: 'heal', target: 'player', amount: healed, skill: 'bloom' });
      battle.log.push(`Sunpetal Mend restores ${healed} HP${p.focus ? ' & focuses next hit' : ''}.`);
    } else if (el === 'fungus') {
      const end = statOf(state, 'fungus');
      const dmg = Math.round((8 + Math.floor(bladeBonus * 0.6) + end * 0.45) * bossMult * powerMult);
      p.focus = false;
      const poisonStacks = 4 + (hasPerk(state, 'fungus', 'blight') ? 2 : 0);
      b.poison += poisonStacks;
      dealDamageToTarget(b, dmg);
      if (hasPerk(state, 'fungus', 'mycelium')) {
        const regen = 4 + Math.floor(end * 0.15);
        const h = Math.min(p.maxHp - p.hp, regen);
        p.hp += h;
        events.push({ kind: 'heal', target: 'player', amount: h, skill: 'fungus' });
      }
      events.push({ kind: 'poison', target: 'boss', amount: dmg, stacks: poisonStacks });
      battle.log.push(`Spore Cloud deals ${dmg} dmg and inflicts ${poisonStacks} Poison.`);
    }
  }

  // Boss thorn retaliation check only if player attacked boss guard-thorns
  if ((action.type === 'strike' || action.type === 'soul_blast' || (action.type === 'skill' && ['leaf', 'stone', 'fungus'].includes(action.el))) && b.thorns > 0 && b.hp > 0) {
    const tDmg = Math.min(b.thorns, 4);
    dealDamageToTarget(p, tDmg);
    events.push({ kind: 'thorns', target: 'player', amount: tDmg });
  }

  // Victory check after player action
  if (b.hp <= 0) {
    battle.status = 'victory';
    events.push({ kind: 'victory' });
    battle.log.push(`${battle.bossName} yields! Victory is yours!`);
    return { battle, events };
  }

  maybeTriggerPhase2(battle, events);

  // Swift elixir doesn't advance boss turn
  if (swiftAction) {
    return { battle, events };
  }

  // Weaken on the Knight counts the Knight's own turns, so it ticks after acting.
  if (p.weaken > 0) p.weaken -= 1;
  // Guard the foe raised last turn has now absorbed this turn's blow; half carries over.
  b.guard = Math.floor(b.guard * 0.5);

  // Enemy Turn Resolution
  if (b.poison > 0) {
    const pTick = b.poison;
    b.hp = Math.max(0, b.hp - pTick);
    b.poison = Math.max(0, b.poison - 1);
    events.push({ kind: 'poison-tick', target: 'boss', amount: pTick });
    battle.log.push(`Poison saps ${pTick} HP from ${battle.bossName}.`);
    if (b.hp <= 0) {
      battle.status = 'victory';
      events.push({ kind: 'victory' });
      battle.log.push(`${battle.bossName} collapses from wildwood spores!`);
      return { battle, events };
    }
    maybeTriggerPhase2(battle, events);
  }

  // Boss executes telegraphed intent
  const intent = battle.intent;
  if (intent.kind === 'guard') {
    b.guard += intent.guard || 8;
    b.thorns += intent.thorns || 0;
    events.push({ kind: 'boss-guard', amount: intent.guard || 8 });
    battle.log.push(`${battle.bossName} uses ${intent.label} (+${intent.guard} Guard).`);
  } else {
    const rawBossDmg = intentDamage(intent, b.atk, b.weaken > 0);
    if (!p.evade && hasC('mothwing_cloak') && rng() < 0.2) {
      p.evade = true;
    }
    if (p.evade) {
      p.evade = false;
      events.push({ kind: 'evade', target: 'player', label: intent.label });
      battle.log.push(`Knight nimbly dodges ${intent.label}!`);
      if (synergies.includes('shadow_siphon')) {
        gainSoul(1);
        const synHeal = Math.min(p.maxHp - p.hp, 4);
        p.hp += synHeal;
        if (synHeal > 0) events.push({ kind: 'heal', target: 'player', amount: synHeal });
        battle.log.push('Moth-Soul Dance siphons +1 Soul & +4 HP on dodge!');
      }
    } else {
      const hit = dealDamageToTarget(p, rawBossDmg);
      events.push({ kind: 'boss-attack', amount: rawBossDmg, hpDmg: hit.hpDmg, absorbed: hit.absorbed, label: intent.label });
      battle.log.push(`${battle.bossName} uses ${intent.label} for ${rawBossDmg} dmg (${hit.absorbed} blocked, ${hit.hpDmg} HP).`);
      if (hit.hpDmg > 0 && hasC('grubsong_acorn')) {
        gainSoul(1);
      }
      if (p.thorns > 0) {
        const th = p.thorns;
        b.hp = Math.max(0, b.hp - th);
        events.push({ kind: 'thorns', target: 'boss', amount: th });
        battle.log.push(`Thorns lash ${battle.bossName} for ${th} dmg.`);
      }
      if (intent.poison) {
        p.poison += intent.poison;
        battle.log.push(`Knight afflicted with ${intent.poison} Poison.`);
      }
      if (intent.weaken) {
        p.weaken += intent.weaken;
        battle.log.push(`Knight weakened for ${intent.weaken} turn${intent.weaken === 1 ? '' : 's'}.`);
      }
    }
  }

  if (b.hp <= 0) {
    battle.status = 'victory';
    events.push({ kind: 'victory' });
    battle.log.push(`${battle.bossName} falls to your thorny defense!`);
    return { battle, events };
  }
  maybeTriggerPhase2(battle, events);

  // End-of-round player poison tick & decay
  if (p.poison > 0) {
    const tick = p.poison;
    p.hp = Math.max(0, p.hp - tick);
    p.poison = Math.max(0, p.poison - 1);
    events.push({ kind: 'poison-tick', target: 'player', amount: tick });
    battle.log.push(`Venom stings the Knight for ${tick} HP.`);
  }
  if (b.weaken > 0) b.weaken -= 1;
  // Soft guard decay (retain 40% carry-over for tactical momentum)
  p.guard = Math.floor(p.guard * 0.4);

  if (p.hp <= 0) {
    battle.status = 'defeat';
    events.push({ kind: 'defeat' });
    battle.log.push('Retreated safely to the Sanctuary Glade to tend your wounds.');
    return { battle, events };
  }

  battle.turn += 1;
  if (hasC('dreamshield_petal') && battle.turn % 3 === 0) {
    p.guard += 10;
    events.push({ kind: 'guard', target: 'player', amount: 10 });
    battle.log.push('Dreamshield Petal weaves +10 Guard around you.');
  }
  if (hasC('kingsoul_sprout')) {
    gainSoul(1);
    p.hp = Math.min(p.maxHp, p.hp + 4);
  }
  if (battle._queuedPhase2Intent) {
    const qi = battle._queuedPhase2Intent;
    battle._queuedPhase2Intent = null;
    battle.intent = { ...qi, preview: formatIntentPreview(qi, b.atk) };
  } else {
    battle.intent = pickNextIntent({ atk: b.atk, intents: battle.intents }, battle.turn, rng);
  }
  return { battle, events };
}

/** Repeat fights pay a limited number of times per day; the trail pays the rest. */
function takePaidBout(daily) {
  const used = daily.paidBouts || 0;
  if (used >= DAILY_PAID_BOUTS) return false;
  daily.paidBouts = used + 1;
  return true;
}

export function getPaidBoutsLeft(state, dateKey = getLocalDateKey()) {
  const used = state?.daily?.date === dateKey ? state.daily.paidBouts || 0 : 0;
  return Math.max(0, DAILY_PAID_BOUTS - used);
}

export function applyBattleVictory(battle, state, dateKey = getLocalDateKey(), delve = null) {
  if (!battle || battle.status !== 'victory' || battle.rewardsClaimed) {
    return { ok: false, reason: 'not-claimable' };
  }
  battle.rewardsClaimed = true;
  ensureRpgState(state);

  if (battle.isPantheon) {
    const daily = ensureDailyState(state, dateKey);
    daily.battlesWon += 1;
    recordDailyWalkActivity(state, dateKey);
    const paid = takePaidBout(daily);
    const shardsEarned = paid ? addShards(state, 32) : 0;
    const xpAmount = paid ? 28 : 0;
    const xpRes = applyElementXP(state, battle.featuredEl || 'bark', xpAmount);
    return {
      ok: true,
      isPantheon: true,
      practice: !paid,
      pantheonStage: battle.pantheonStage || 1,
      shardsEarned,
      xpEl: battle.featuredEl || 'bark',
      xpAmount,
      xpRes,
    };
  }

  if (battle.isSkirmish) {
    const paid = takePaidBout(ensureDailyState(state, dateKey));
    const xpAmount = paid ? battle.rewardXp || 15 : 0;
    const shardsEarned = (paid ? addShards(state, battle.shardsReward || 20) : 0) + bankDelveCarry(delve, state, paid);
    const xpRes = applyElementXP(state, battle.featuredEl || 'bark', xpAmount);
    return {
      ok: true,
      isSkirmish: true,
      practice: !paid,
      shardsEarned,
      xpEl: battle.featuredEl || 'bark',
      xpAmount,
      xpRes,
    };
  }

  const daily = ensureDailyState(state, dateKey);
  daily.battlesWon += 1;
  recordDailyWalkActivity(state, dateKey);

  if (battle.isDaily) {
    const firstToday = !daily.huntCleared;
    daily.huntCleared = true;
    const pts = firstToday ? battle.rewardPoints : 0;
    state.points += pts;
    const paid = firstToday || takePaidBout(daily);
    const xpAmount = firstToday ? battle.rewardXp : paid ? 15 : 0;
    const shardsEarned = paid ? addShards(state, firstToday ? 28 : 14) : 0;
    const xpRes = applyElementXP(state, battle.featuredEl, xpAmount);
    return {
      ok: true,
      isDaily: true,
      firstToday,
      practice: !paid,
      rewardPoints: pts,
      shardsEarned,
      xpEl: battle.featuredEl,
      xpAmount,
      xpRes,
      seal: null,
    };
  }

  const reg = getRegionById(battle.expeditionId);
  const firstClear = !state.trialsCompleted.includes(battle.expeditionId);
  const unlockedCharm = reg?.bossReward?.charmId && unlockCharm(state, reg.bossReward.charmId) ? reg.bossReward.charmId : null;
  const unlockedTablet = reg?.bossReward?.tabletId && unlockLoreTablet(state, reg.bossReward.tabletId) ? reg.bossReward.tabletId : null;
  const paid = firstClear || takePaidBout(daily);
  const shardsEarned = paid ? addShards(state, firstClear ? reg?.bossReward?.shards || 45 : 18) : 0;

  if (firstClear) {
    state.trialsCompleted.push(battle.expeditionId);
    state.points += battle.rewardPoints;
    state.rpg.delvesCleared += 1;
    const xpRes = applyElementXP(state, battle.featuredEl, 40);
    return {
      ok: true,
      isDaily: false,
      firstClear: true,
      rewardPoints: battle.rewardPoints,
      seal: battle.seal,
      shardsEarned,
      unlockedCharm,
      unlockedTablet,
      epilogueReady: battle.expeditionId === 't_crown' && !state.rpg?.epilogueOath,
      xpEl: battle.featuredEl,
      xpAmount: 40,
      xpRes,
    };
  }

  // Repeat victory on cleared Realm Boss grants light elemental sparring XP
  const xpAmount = paid ? 20 : 0;
  const xpRes = applyElementXP(state, battle.featuredEl, xpAmount);
  return {
    ok: true,
    isDaily: false,
    firstClear: false,
    practice: !paid,
    rewardPoints: 0,
    seal: null,
    shardsEarned,
    unlockedCharm,
    unlockedTablet,
    epilogueReady: battle.expeditionId === 't_crown' && !state.rpg?.epilogueOath,
    xpEl: battle.featuredEl,
    xpAmount,
    xpRes,
  };
}

/* ---------------- Resumable Runs ---------------- */
const PLAYER_FIELDS = ['guard', 'thorns', 'soul', 'poison', 'weaken'];
const BOSS_FIELDS = ['guard', 'thorns', 'poison', 'weaken'];
const RUN_STATUSES = new Set(['fighting', 'victory', 'defeat']);

const count = (v, max = 9999) => (Number.isFinite(v) ? clamp(Math.floor(v), 0, max) : 0);

/** Compact, JSON-safe copy of the delve, Pantheon run and battle in progress. */
export function snapshotRun({ battle = null, delve = null, pantheon = null } = {}, dateKey = getLocalDateKey()) {
  const live = battle && !battle.rewardsClaimed ? battle : null;
  if (!live && !delve && !pantheon) return null;
  return {
    dateKey,
    delve: delve ? { ...delve } : null,
    pantheon: pantheon ? { ...pantheon } : null,
    battle: live && {
      expeditionId: live.expeditionId,
      isSkirmish: live.isSkirmish,
      isPantheon: live.isPantheon,
      pantheonStage: live.pantheonStage,
      bindings: live.bindings,
      turn: live.turn,
      status: live.status,
      phase2: live.phase2Triggered,
      intentKey: live.intent.key,
      player: { ...live.player },
      boss: { ...live.boss },
      log: live.log.slice(-4),
    },
  };
}

/**
 * Rebuilds a saved run. Names, sprites and stats come from game data and only
 * clamped numbers come from the save, so an edited file cannot inject content.
 */
export function restoreRun(state, dateKey = getLocalDateKey()) {
  const empty = { battle: null, delve: null, pantheon: null };
  const run = state?.run;
  if (!run || typeof run !== 'object') return empty;

  let delve = run.delve ? createRegionDelve(state, run.delve.regionId) : null;
  if (delve) {
    delve.step = count(run.delve.step, 3);
    delve.hp = Math.max(1, count(run.delve.hp, delve.maxHp));
    delve.soul = count(run.delve.soul, 6);
    delve.shardsEarned = count(run.delve.shardsEarned);
    const carry = run.delve.carry;
    if (carry && typeof carry === 'object') {
      delve.carry = { shards: count(carry.shards, 100), satchelEl: EL_KEYS.includes(carry.satchelEl) ? carry.satchelEl : null };
    }
  }

  let pantheon = run.pantheon ? createPantheonRun(state, run.pantheon.bindings) : null;
  if (pantheon) {
    pantheon.stage = count(run.pantheon.stage, pantheon.totalStages - 1);
    pantheon.hp = Math.max(1, count(run.pantheon.hp, pantheon.maxHp));
    pantheon.soul = count(run.pantheon.soul, 6);
    pantheon.atBench = Boolean(run.pantheon.atBench);
    pantheon.shardsEarned = count(run.pantheon.shardsEarned);
  }

  const snap = run.battle;
  // A daily hunt belongs to its own day.
  const expired = snap?.expeditionId === 'daily_hunt' && run.dateKey !== dateKey;
  let battle = null;
  if (snap && !expired && RUN_STATUSES.has(snap.status) && snap.player && snap.boss) {
    const isPantheon = Boolean(snap.isPantheon && pantheon);
    battle = snap.isSkirmish
      ? createSkirmishBattleState(state, snap.expeditionId)
      : createBattleState(state, snap.expeditionId, dateKey, Math.random, {
          isPantheon,
          pantheonStage: isPantheon ? pantheon.stage + 1 : null,
          bindings: isPantheon ? pantheon.bindings : [],
        });
  }
  if (battle) {
    if (snap.phase2 && battle.phase2) {
      battle.phase2Triggered = true;
      battle.boss.atk += battle.phase2.atkBoost || 3;
      if (battle.phase2.intent) battle.intents.push({ ...battle.phase2.intent });
    }
    battle.status = snap.status;
    battle.turn = Math.max(1, count(snap.turn));
    battle.player.hp = count(snap.player.hp, battle.player.maxHp);
    battle.boss.hp = count(snap.boss.hp, battle.boss.maxHp);
    if (battle.status === 'fighting' && (!battle.player.hp || !battle.boss.hp)) return { battle: null, delve, pantheon };
    for (const f of PLAYER_FIELDS) battle.player[f] = count(snap.player[f], f === 'soul' ? 6 : 999);
    for (const f of BOSS_FIELDS) battle.boss[f] = count(snap.boss[f], 999);
    battle.player.evade = Boolean(snap.player.evade);
    battle.player.focus = Boolean(snap.player.focus);
    const intent = battle.intents.find((it) => it.key === snap.intentKey) || battle.intents[0];
    battle.intent = { ...intent, preview: formatIntentPreview(intent, battle.boss.atk) };
    if (Array.isArray(snap.log)) battle.log = snap.log.slice(-4).map((l) => String(l).slice(0, 200));
  }
  return { battle, delve, pantheon };
}
