/**
 * Pure turn-based Wildwood Expedition & Boss Encounter engine
 * for The Verdant Knight: Chronicles of the Realm.
 */
import {
  CLASSES,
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

export const EXPEDITIONS = [
  {
    id: 't_briar',
    name: 'Briar Crossing',
    bossName: 'Briar Thornhound',
    bossTitle: 'Bramble-Back Predator',
    sprite: 'art/px-boss-briar.png',
    biome: 'briar',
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
  },
  {
    id: 't_granite',
    name: 'Granite Gate',
    bossName: 'Moss Granite Golem',
    bossTitle: 'Ruin Threshold Keeper',
    sprite: 'art/px-boss-golem.png',
    biome: 'granite',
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
  },
  {
    id: 't_glade',
    name: 'Moonlit Glade',
    bossName: 'Moonlit Moth Wraith',
    bossTitle: 'Dusk-Wing Illusionist',
    sprite: 'art/px-boss-moth.png',
    biome: 'glade',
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
  },
  {
    id: 't_hollow',
    name: 'Spore Hollow',
    bossName: 'Sporecap Wyrm',
    bossTitle: 'Mycelial Depth-Serpent',
    sprite: 'art/px-boss-spore.png',
    biome: 'hollow',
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
  },
  {
    id: 't_crown',
    name: 'Crown of the Old Grove',
    bossName: 'Elder Antler Guardian',
    bossTitle: 'Sovereign of the Canopy',
    sprite: 'art/px-boss-stag.png',
    biome: 'crown',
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

export function computePlayerMaxHP(state) {
  return 60 + statOf(state, 'bark') * 2 + statOf(state, 'fungus') * 2;
}

function hasPerk(state, elKey, perkKey) {
  return unlockedTier(state.elements[elKey].level) >= 1 && state?.gearPerks?.[elKey] === perkKey;
}

function pickNextIntent(expedition, turn, rng) {
  const intents = expedition.intents;
  // Deterministic friendly opener on turn 1, varied thereafter
  const idx = turn === 1 ? 0 : Math.floor(rng() * intents.length);
  const template = intents[idx] || intents[0];
  let preview = template.label;
  if (template.kind === 'attack' || template.kind === 'heavy') {
    preview = `${template.label} (${Math.round(expedition.atk * template.mult)} dmg)`;
  } else if (template.kind === 'afflict') {
    preview = `${template.label} (${Math.round(expedition.atk * (template.mult || 0.7))} dmg + status)`;
  } else {
    preview = `${template.label} (+${template.guard} Guard)`;
  }
  return { ...template, preview };
}

export function createBattleState(state, expeditionId, dateKey = getLocalDateKey(), rng = Math.random) {
  const exp = getExpeditionDef(state, expeditionId, dateKey);
  if (!exp) return null;

  const maxHp = computePlayerMaxHP(state);
  const trialDef = TRIALS.find((t) => t.id === expeditionId);
  const powerInfo = trialDef ? evaluateTrial(state, trialDef) : null;
  const startThorns = hasPerk(state, 'bark', 'bramble') ? 3 : 0;

  return {
    expeditionId: exp.id,
    isDaily: Boolean(exp.isDaily),
    name: exp.name,
    bossName: exp.bossName,
    bossTitle: exp.bossTitle,
    sprite: exp.sprite,
    biome: exp.biome,
    featuredEl: exp.featuredEl || exp.elements[0],
    rewardPoints: exp.rewardPoints,
    rewardXp: exp.rewardXp || 0,
    seal: exp.seal,
    recommendedPower: exp.recommendedPower,
    playerPower: powerInfo ? powerInfo.power : Math.round(totalLevel(state) * 10),
    turn: 1,
    status: 'fighting',
    player: {
      hp: maxHp,
      maxHp,
      guard: startThorns ? 4 : 0,
      thorns: startThorns,
      evade: false,
      focus: false,
      poison: 0,
      weaken: 0,
    },
    boss: {
      hp: exp.hp,
      maxHp: exp.hp,
      atk: exp.atk,
      guard: 0,
      thorns: 0,
      poison: 0,
      weaken: 0,
    },
    intents: exp.intents,
    intent: pickNextIntent(exp, 1, rng),
    log: [
      `Encountered ${exp.bossName}!`,
      startThorns ? 'Brambleplate surrounds your knight with 3 Thorns.' : 'Read the boss intent and choose your stance.',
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

export function executePlayerAction(battle, state, action, rng = Math.random) {
  if (!battle || battle.status !== 'fighting') {
    return { battle, events: [] };
  }

  const events = [];
  const p = battle.player;
  const b = battle.boss;
  let swiftAction = false;

  const powerMult = (p.focus ? 1.65 : 1) * (p.weaken > 0 ? 0.78 : 1);

  if (action.type === 'elixir') {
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
    const raw = Math.round((10 + str * 0.45) * perkMult * powerMult);
    p.focus = false;
    const res = dealDamageToTarget(b, raw);
    const primaryEl = CLASSES[state.cls].el;
    addSatchelCharges(state, primaryEl, 1);
    events.push({ kind: 'player-attack', amount: raw, hpDmg: res.hpDmg, crit: powerMult > 1.3 });
    battle.log.push(`Knight strikes for ${raw} dmg (${res.hpDmg} HP) and gathers +1 ${primaryEl} charge.`);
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
      const baseDmg = 14 + Math.round(dex * 0.85);
      p.focus = false;
      if (hasPerk(state, 'leaf', 'razorvine')) {
        const hit1 = Math.round(baseDmg * 0.65 * powerMult);
        const hit2 = Math.round(baseDmg * 0.5 * powerMult);
        dealDamageToTarget(b, hit1);
        dealDamageToTarget(b, hit2);
        events.push({ kind: 'player-attack', amount: hit1 + hit2, skill: 'leaf', doubleHit: true });
        battle.log.push(`Razor Vine strikes twice for ${hit1} + ${hit2} dmg!`);
      } else {
        const dmg = Math.round(baseDmg * powerMult);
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
      const dmg = Math.round((18 + str * 0.95) * perkMult * powerMult);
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
      const dmg = Math.round((8 + end * 0.45) * powerMult);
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
  if ((action.type === 'strike' || (action.type === 'skill' && ['leaf', 'stone', 'fungus'].includes(action.el))) && b.thorns > 0 && b.hp > 0) {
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

  // Swift elixir doesn't advance boss turn
  if (swiftAction) {
    return { battle, events };
  }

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
  }

  // Boss executes telegraphed intent
  const intent = battle.intent;
  if (intent.kind === 'guard') {
    b.guard += intent.guard || 8;
    b.thorns += intent.thorns || 0;
    events.push({ kind: 'boss-guard', amount: intent.guard || 8 });
    battle.log.push(`${battle.bossName} uses ${intent.label} (+${intent.guard} Guard).`);
  } else {
    const weakMult = b.weaken > 0 ? 0.7 : 1;
    const rawBossDmg = Math.max(2, Math.round(b.atk * (intent.mult || 1) * weakMult));
    if (p.evade) {
      p.evade = false;
      events.push({ kind: 'evade', target: 'player', label: intent.label });
      battle.log.push(`Knight nimbly dodges ${intent.label}!`);
    } else {
      const hit = dealDamageToTarget(p, rawBossDmg);
      events.push({ kind: 'boss-attack', amount: rawBossDmg, hpDmg: hit.hpDmg, absorbed: hit.absorbed, label: intent.label });
      battle.log.push(`${battle.bossName} uses ${intent.label} for ${rawBossDmg} dmg (${hit.absorbed} blocked, ${hit.hpDmg} HP).`);
      if (p.thorns > 0) {
        const th = p.thorns;
        b.hp = Math.max(0, b.hp - th);
        events.push({ kind: 'thorns', target: 'boss', amount: th });
        battle.log.push(`Thorns lash ${battle.bossName} for ${th} dmg.`);
      }
    }
    if (intent.poison) {
      p.poison += intent.poison;
      battle.log.push(`Knight afflicted with ${intent.poison} Poison.`);
    }
    if (intent.weaken) {
      p.weaken += intent.weaken;
      battle.log.push(`Knight weakened (${intent.weaken} turns).`);
    }
  }

  if (b.hp <= 0) {
    battle.status = 'victory';
    events.push({ kind: 'victory' });
    battle.log.push(`${battle.bossName} falls to your thorny defense!`);
    return { battle, events };
  }

  // End-of-round player poison tick & decay
  if (p.poison > 0) {
    const tick = p.poison;
    p.hp = Math.max(0, p.hp - tick);
    p.poison = Math.max(0, p.poison - 1);
    events.push({ kind: 'poison-tick', target: 'player', amount: tick });
    battle.log.push(`Venom stings the Knight for ${tick} HP.`);
  }
  if (p.weaken > 0) p.weaken -= 1;
  if (b.weaken > 0) b.weaken -= 1;
  // Soft guard decay (retain 40% carry-over for tactical momentum)
  p.guard = Math.floor(p.guard * 0.4);
  b.guard = Math.floor(b.guard * 0.5);

  if (p.hp <= 0) {
    battle.status = 'defeat';
    events.push({ kind: 'defeat' });
    battle.log.push('Retreated safely to the Sanctuary Glade to tend your wounds.');
    return { battle, events };
  }

  battle.turn += 1;
  battle.intent = pickNextIntent({ atk: b.atk, intents: battle.intents }, battle.turn, rng);
  return { battle, events };
}

export function applyBattleVictory(battle, state, dateKey = getLocalDateKey()) {
  if (!battle || battle.status !== 'victory' || battle.rewardsClaimed) {
    return { ok: false, reason: 'not-claimable' };
  }
  battle.rewardsClaimed = true;
  const daily = ensureDailyState(state, dateKey);
  daily.battlesWon += 1;
  recordDailyWalkActivity(state, dateKey);

  if (battle.isDaily) {
    const firstToday = !daily.huntCleared;
    daily.huntCleared = true;
    const pts = firstToday ? battle.rewardPoints : 0;
    state.points += pts;
    const xpRes = applyElementXP(state, battle.featuredEl, firstToday ? battle.rewardXp : 15);
    return {
      ok: true,
      isDaily: true,
      firstToday,
      rewardPoints: pts,
      xpEl: battle.featuredEl,
      xpAmount: firstToday ? battle.rewardXp : 15,
      xpRes,
      seal: null,
    };
  }

  const firstClear = !state.trialsCompleted.includes(battle.expeditionId);
  if (firstClear) {
    state.trialsCompleted.push(battle.expeditionId);
    state.points += battle.rewardPoints;
    const xpRes = applyElementXP(state, battle.featuredEl, 40);
    return {
      ok: true,
      isDaily: false,
      firstClear: true,
      rewardPoints: battle.rewardPoints,
      seal: battle.seal,
      xpEl: battle.featuredEl,
      xpAmount: 40,
      xpRes,
    };
  }

  // Repeat victory on cleared Realm Boss grants light elemental sparring XP
  const xpRes = applyElementXP(state, battle.featuredEl, 20);
  return {
    ok: true,
    isDaily: false,
    firstClear: false,
    rewardPoints: 0,
    seal: null,
    xpEl: battle.featuredEl,
    xpAmount: 20,
    xpRes,
  };
}
