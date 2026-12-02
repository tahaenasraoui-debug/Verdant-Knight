/**
 * Pure RPG mechanics, progression formulas, persistence validation, and specimen
 * classification helpers for The Verdant Knight: Chronicles of the Realm.
 */

export const SAVE_KEY = 'verdantKnightSave_v1';

export const ELEMENTS = {
  bark: {
    key: 'bark',
    name: 'Bark & Timber',
    stat: 'DEF',
    icon: 'bark',
    color: '#7b4214',
    gear: ['Bark Greaves', 'Ironwood Cuirass', 'Ancient Sylvan Plate'],
    gicon: ['greaves', 'timber', 'shield'],
    pre: ['Gnarled', 'Ironbark', 'Mossback', 'Split-Oak', 'Emberwood', 'Whorled', 'Storm-Splintered', 'Elder'],
    suf: ['Oak Heart', 'Pine Splinter', 'Cedar Bark', 'Root Twist', 'Timber Knot', 'Birch Curl', 'Hollow Log', 'Acorn Cap'],
    legend: 'Heart of the Old Grove',
  },
  leaf: {
    key: 'leaf',
    name: 'Foliage & Needles',
    stat: 'DEX',
    icon: 'leaf',
    color: '#1d6634',
    gear: ['Leaf Wraps', 'Briar Hood', 'Wind-Runner Mantle'],
    gicon: ['leaf', 'leaf', 'mantle'],
    pre: ['Whisper', 'Silver', 'Dancing', 'Serrated', 'Duskwoven', 'Fleet', 'Emerald', 'Sighing'],
    suf: ['Fern', 'Pine Needle', 'Ivy Coil', 'Maple Blade', 'Nettle Tuft', 'Clover Sprig', 'Reed Flute', 'Willow Wand'],
    legend: 'The Last Leaf of Autumn Eternal',
  },
  stone: {
    key: 'stone',
    name: 'Stones & Minerals',
    stat: 'STR',
    icon: 'stone',
    color: '#3b4d5c',
    gear: ['Flint Dagger', 'Basalt Mace', 'Granite Greatsword'],
    gicon: ['sword', 'hammer', 'sword'],
    pre: ['Veined', 'Thunder', 'River-Worn', 'Obsidian', 'Graven', 'Ironvein', 'Slumbering', 'Starfall'],
    suf: ['Flint Shard', 'Granite Chunk', 'Quartz Chip', 'Basalt Core', 'Pebble Rune', 'Slate Plate', 'Geode Heart', 'Menhir Chip'],
    legend: 'The Mountain’s First Tooth',
  },
  bloom: {
    key: 'bloom',
    name: 'Flowers & Berries',
    stat: 'WIS',
    icon: 'bloom',
    color: '#962354',
    gear: ['Dandelion Charm', 'Amber Amulet', 'Bloom-Rune Circlet'],
    gicon: ['bloom', 'sparkle', 'crown'],
    pre: ['Sunfire', 'Moonpetal', 'Wild', 'Crimson', 'Gilded', 'Dewkiss', 'Humming', 'Twilight'],
    suf: ['Dandelion', 'Berry Cluster', 'Foxglove', 'Thistle Bloom', 'Clover Crown', 'Rosehip', 'Bluebell', 'Poppy Tear'],
    legend: 'Bloom of the First Morning',
  },
  fungus: {
    key: 'fungus',
    name: 'Fungi, Moss & Lichen',
    stat: 'END',
    icon: 'fungus',
    color: '#3d611e',
    gear: ['Lichen Sash', 'Mycelium Shield', 'Spore-Mother Aegis'],
    gicon: ['seed', 'shield', 'crown'],
    pre: ['Pale', 'Lantern', 'Velvet', 'Ancient', 'Speckled', 'Whispercap', 'Deepwood', 'Patient'],
    suf: ['Morel', 'Shelf Fungus', 'Lichen Rosette', 'Moss Ball', 'Puffball', 'Chanterelle', 'Turkey Tail', 'Ink Cap'],
    legend: 'The Spore-Mother’s Own Heart',
  },
};

export const EL_KEYS = Object.keys(ELEMENTS);
export const TIER_REQ = [2, 4, 7];
export const TIER_BONUS = [4, 8, 12];

export const CLASSES = {
  oak: {
    key: 'oak',
    name: 'Oak Sentinel',
    el: 'bark',
    item: 'Bark Shield',
    portrait: 'art/class-oak.webp',
    color: '#7b4214',
    desc: 'Rooted and unbowed. The forest’s wall. +15 DEF, starts with the Bark Shield.',
    passiveTitle: 'Bark Shield Vigil',
    passiveDesc: '+10% Bark XP and +3 Trial Power on DEF checks.',
  },
  wind: {
    key: 'wind',
    name: 'Wind Strider',
    el: 'leaf',
    item: 'Leaf Cloak',
    portrait: 'art/class-wind.webp',
    color: '#1d6634',
    desc: 'Quick as a falling leaf, gone before it lands. +15 DEX, starts with the Leaf Cloak.',
    passiveTitle: 'Leaf Cloak Grace',
    passiveDesc: '+10% Foliage XP and holds Trail Streak once on a repeat element.',
  },
  earth: {
    key: 'earth',
    name: 'Earth Breaker',
    el: 'stone',
    item: 'Stone Gauntlet',
    portrait: 'art/class-earth.webp',
    color: '#3b4d5c',
    desc: 'Speaks softly, carries a mountain. +15 STR, starts with the Stone Gauntlet.',
    passiveTitle: 'Stone Gauntlet Might',
    passiveDesc: '+10% Stone XP and +3 Trial Power on STR checks.',
  },
  wild: {
    key: 'wild',
    name: 'Wild Mystic',
    el: 'bloom',
    item: 'Seed Talisman',
    portrait: 'art/class-wild.webp',
    color: '#962354',
    desc: 'Reads omens in petals and berries. +15 WIS, starts with the Seed Talisman.',
    passiveTitle: 'Seed Talisman Omen',
    passiveDesc: '+10% Bloom XP and +1.5% Rare/Legendary lens luck.',
  },
  marrow: {
    key: 'marrow',
    name: 'Marrow Ward',
    el: 'fungus',
    item: 'Spore Belt',
    portrait: 'art/class-marrow.webp',
    color: '#3d611e',
    desc: 'Endures what would fell an oak. +15 END, starts with the Spore Belt.',
    passiveTitle: 'Spore Belt Reserves',
    passiveDesc: '+10% Fungus XP and +1 Max Trail Variety Streak cap.',
  },
};

export const SKINS = ['#f6d7b8', '#eab98c', '#c98d5f', '#9c6b43', '#6f4a2f', '#4a3121'];
export const HAIRS = ['Braids', 'Wild Shag', 'Ponytail', 'Shorn'];
export const HAIRCOL = ['#241f1c', '#5a3a1e', '#8c5a2b', '#b8860b', '#a63d2a', '#c9c9c9'];
export const PAINTS = ['None', 'Mud Smear', 'Leaf Runic', 'Ash'];

export const RARITY = [
  { key: 'common', name: 'Common', w: 70, mult: 1 },
  { key: 'uncommon', name: 'Uncommon', w: 20, mult: 1.5 },
  { key: 'rare', name: 'Rare', w: 8, mult: 2.5 },
  { key: 'legendary', name: 'Legendary', w: 2, mult: 5 },
];
export const FORAGE_RARITY = [
  { key: 'common', name: 'Common', w: 78, mult: 1 },
  { key: 'uncommon', name: 'Uncommon', w: 17, mult: 1.5 },
  { key: 'rare', name: 'Rare', w: 4.5, mult: 2.5 },
  { key: 'legendary', name: 'Legendary', w: 0.5, mult: 5 },
];
const RARITY_KEYS = new Set(RARITY.map((r) => r.key));
const FIND_METHODS = new Set(['ai', 'fallback', 'forage']);

export const HARVEST_TUNING = {
  lensBonusMult: 1.25,
  aiMatchBonusMult: 1.15,
  forageMult: 0.6,
  streakStepBonus: 0.1,
  baseMaxStreak: 5,
  maxEndStreakBonus: 2,
  wisLuckPerPoint: 0.12,
  wisLuckCap: 6,
  classElementXpBonus: 0.1,
};

export const XP_NEXT = (lv) => lv * 100;

export const TRIALS = [
  {
    id: 't_briar',
    name: 'Briar Crossing',
    desc: 'Thread razor-thorned thickets with keen agility and sturdy bark.',
    elements: ['leaf', 'bark'],
    threshold: 42,
    reward: { points: 2 },
    seal: 'Briar-Walker',
  },
  {
    id: 't_granite',
    name: 'Granite Gate',
    desc: 'Heave fallen boundary stones and endure the thin mountain air.',
    elements: ['stone', 'fungus'],
    threshold: 54,
    reward: { points: 2 },
    seal: 'Stone-Breaker',
  },
  {
    id: 't_glade',
    name: 'Moonlit Glade',
    desc: 'Read dusk-petal omens through mist and tangled canopy.',
    elements: ['bloom', 'leaf'],
    threshold: 66,
    reward: { points: 3 },
    seal: 'Petal-Seer',
  },
  {
    id: 't_hollow',
    name: 'Spore Hollow',
    desc: 'Outlast ancient subterranean blooms beneath split-oak roots.',
    elements: ['fungus', 'bark'],
    threshold: 78,
    reward: { points: 3 },
    seal: 'Hollow-Warden',
  },
  {
    id: 't_crown',
    name: 'Crown of the Old Grove',
    desc: 'Unite all five elements to stand before the Elder Sanctuary.',
    elements: [...EL_KEYS],
    threshold: 210,
    minElementLevel: 3,
    reward: { points: 5 },
    seal: 'Grove-Crowned',
  },
];
const TRIAL_IDS = new Set(TRIALS.map((t) => t.id));

export const QUESTS = [
  {
    id: 'q_first',
    name: 'First Steps on the Trail',
    desc: 'Log your first specimen.',
    target: 1,
    prog: (s) => Math.min(s.stats.finds, 1),
    reward: { points: 2 },
    rtext: '+2 stat points',
  },
  {
    id: 'q_five',
    name: 'Handful of the Wild',
    desc: 'Log 5 specimens.',
    target: 5,
    prog: (s) => Math.min(s.stats.finds, 5),
    reward: { points: 2 },
    rtext: '+2 stat points',
  },
  {
    id: 'q_ten',
    name: 'Seasoned Forager',
    desc: 'Log 10 specimens.',
    target: 10,
    prog: (s) => Math.min(s.stats.finds, 10),
    reward: { points: 3 },
    rtext: '+3 stat points',
  },
  {
    id: 'q_all5',
    name: 'Five-Fold Attunement',
    desc: 'Log at least one specimen of each element.',
    target: 5,
    prog: (s) => EL_KEYS.filter((k) => s.finds.some((f) => f.el === k)).length,
    reward: { points: 3 },
    rtext: '+3 stat points',
  },
  {
    id: 'q_rare',
    name: 'Omen in the Undergrowth',
    desc: 'Find a Rare (or better) specimen.',
    target: 1,
    prog: (s) => Math.min(s.finds.filter((f) => f.rarity === 'rare' || f.rarity === 'legendary').length, 1),
    reward: { points: 2 },
    rtext: '+2 stat points',
  },
  {
    id: 'q_shutter',
    name: 'Eye of the Naturalist',
    desc: 'Log 5 specimens with the camera.',
    target: 5,
    prog: (s) => Math.min(s.stats.camFinds, 5),
    reward: { points: 2 },
    rtext: '+2 stat points',
  },
  {
    id: 'q_shutter10',
    name: 'Master Lens',
    desc: 'Log 10 specimens with the camera.',
    target: 10,
    prog: (s) => Math.min(s.stats.camFinds, 10),
    reward: { points: 3 },
    rtext: '+3 stat points',
  },
  {
    id: 'q_streak3',
    name: 'Trailblazer Variety',
    desc: 'Reach a 3x elemental variety streak via camera harvests.',
    target: 3,
    prog: (s) => Math.min((s.streak && s.streak.best) || 0, 3),
    reward: { points: 2 },
    rtext: '+2 stat points',
  },
  {
    id: 'q_trial1',
    name: 'Tested by the Wild',
    desc: 'Complete any Wildwood Trial.',
    target: 1,
    prog: (s) => Math.min((s.trialsCompleted && s.trialsCompleted.length) || 0, 1),
    reward: { points: 3 },
    rtext: '+3 stat points',
  },
  {
    id: 'q_apex',
    name: 'Apex Attunement',
    desc: 'Reach element level 7 (Tier III gear) in any element.',
    target: 7,
    prog: (s) => Math.max(...EL_KEYS.map((k) => s.elements[k].level)),
    reward: { points: 3 },
    rtext: '+3 stat points',
  },
];

/* ---------------- General Utilities ---------------- */
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function isPlainObject(v) {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

function defaultStreak() {
  return { count: 0, lastEl: null, best: 0, graceUsed: false };
}

/* ---------------- State & Persistence ---------------- */
export function freshState(draft) {
  const els = {};
  const alloc = {};
  const eq = {};
  EL_KEYS.forEach((k) => {
    els[k] = { xp: 0, level: 1 };
    alloc[k] = 0;
    eq[k] = 0;
  });
  return {
    v: 1,
    name: String(draft.name || '').trim(),
    pronouns: draft.pronouns,
    cls: draft.cls,
    avatar: {
      skin: draft.skin,
      hair: draft.hair,
      hairColor: draft.hairColor,
      paint: draft.paint,
    },
    elements: els,
    alloc,
    points: 0,
    equipped: eq,
    finds: [],
    questsClaimed: [],
    trialsCompleted: [],
    streak: defaultStreak(),
    muted: false,
    seenUnlocks: [],
    stats: { finds: 0, camFinds: 0, forages: 0 },
  };
}

export function isQuotaExceededError(err) {
  if (!err) return false;
  return (
    err.name === 'QuotaExceededError' ||
    err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    err.code === 22 ||
    err.code === 1014
  );
}

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

/**
 * Validates parsed save data against the v1 chronicle schema.
 * Normalizes legacy v1 saves missing optional streak/trialsCompleted fields.
 * Returns the validated state object or null if malformed/corrupted.
 */
export function validateSaveData(data) {
  if (!isPlainObject(data)) return null;
  if (data.v !== 1) return null;
  if (typeof data.name !== 'string' || !data.name.trim() || data.name.length > 64) return null;
  if (typeof data.pronouns !== 'string' || !data.pronouns.trim()) return null;
  if (typeof data.cls !== 'string' || !Object.hasOwn(CLASSES, data.cls)) return null;

  if (!isPlainObject(data.avatar)) return null;
  const { skin, hair, hairColor, paint } = data.avatar;
  if (typeof skin !== 'string' || !HEX_COLOR_RE.test(skin)) return null;
  if (!Number.isInteger(hair) || hair < 0 || hair >= HAIRS.length) return null;
  if (typeof hairColor !== 'string' || !HEX_COLOR_RE.test(hairColor)) return null;
  if (!Number.isInteger(paint) || paint < 0 || paint >= PAINTS.length) return null;

  if (!isPlainObject(data.elements) || !isPlainObject(data.alloc) || !isPlainObject(data.equipped)) {
    return null;
  }
  for (const k of EL_KEYS) {
    const el = data.elements[k];
    if (!isPlainObject(el)) return null;
    if (!Number.isFinite(el.xp) || el.xp < 0) return null;
    if (!Number.isInteger(el.level) || el.level < 1) return null;

    if (!Number.isInteger(data.alloc[k]) || data.alloc[k] < 0) return null;
    const eqTier = data.equipped[k];
    if (!Number.isInteger(eqTier) || eqTier < 0 || eqTier > 3) return null;
    if (eqTier > unlockedTier(el.level)) return null;
  }

  if (!Number.isInteger(data.points) || data.points < 0) return null;
  if (typeof data.muted !== 'boolean') return null;

  if (!Array.isArray(data.finds)) return null;
  for (const f of data.finds) {
    if (!isPlainObject(f)) return null;
    if (typeof f.el !== 'string' || !EL_KEYS.includes(f.el)) return null;
    if (typeof f.name !== 'string' || !f.name.trim()) return null;
    if (typeof f.rarity !== 'string' || !RARITY_KEYS.has(f.rarity)) return null;
    if (!Number.isFinite(f.xp) || f.xp < 0) return null;
    if (f.thumb !== null && (typeof f.thumb !== 'string' || !f.thumb.startsWith('data:image/'))) {
      return null;
    }
    if (typeof f.date !== 'string') return null;
    if (f.method !== undefined && (typeof f.method !== 'string' || !FIND_METHODS.has(f.method))) {
      return null;
    }
    if (f.aiLabel !== undefined && f.aiLabel !== null && typeof f.aiLabel !== 'string') {
      return null;
    }
    if (f.aiScore !== undefined && f.aiScore !== null && (!Number.isFinite(f.aiScore) || f.aiScore < 0 || f.aiScore > 1)) {
      return null;
    }
  }

  if (!Array.isArray(data.questsClaimed) || !data.questsClaimed.every((q) => typeof q === 'string')) {
    return null;
  }
  if (!Array.isArray(data.seenUnlocks) || !data.seenUnlocks.every((u) => typeof u === 'string')) {
    return null;
  }

  if (data.trialsCompleted === undefined) {
    data.trialsCompleted = [];
  } else if (!Array.isArray(data.trialsCompleted) || !data.trialsCompleted.every((t) => typeof t === 'string' && TRIAL_IDS.has(t))) {
    return null;
  }

  if (data.streak === undefined) {
    data.streak = defaultStreak();
  } else {
    if (!isPlainObject(data.streak)) return null;
    const { count, lastEl, best, graceUsed } = data.streak;
    if (!Number.isInteger(count) || count < 0) return null;
    if (lastEl !== null && (typeof lastEl !== 'string' || !EL_KEYS.includes(lastEl))) return null;
    if (!Number.isInteger(best) || best < 0) return null;
    if (typeof graceUsed !== 'boolean') return null;
  }

  if (!isPlainObject(data.stats)) return null;
  const { finds, camFinds, forages } = data.stats;
  if (!Number.isInteger(finds) || finds < 0) return null;
  if (!Number.isInteger(camFinds) || camFinds < 0) return null;
  if (!Number.isInteger(forages) || forages < 0) return null;

  return data;
}

export function loadSave(storage) {
  if (!storage) return null;
  try {
    const raw = storage.getItem(SAVE_KEY);
    if (!raw) return null;
    return validateSaveData(JSON.parse(raw));
  } catch (e) {
    return null;
  }
}

/**
 * Serializes state to storage. On QuotaExceededError, prunes oldest specimen
 * thumbnails one at a time until persistence succeeds or none remain.
 */
export function saveState(state, storage, onNotice) {
  if (!state || !storage) return { ok: false, pruned: 0 };

  try {
    storage.setItem(SAVE_KEY, JSON.stringify(state));
    return { ok: true, pruned: 0 };
  } catch (err) {
    if (!isQuotaExceededError(err)) {
      onNotice?.({ type: 'error', error: err });
      return { ok: false, pruned: 0, error: err };
    }

    const originalThumbs = [];
    let pruned = 0;
    let lastErr = err;

    for (let i = 0; i < state.finds.length; i++) {
      const find = state.finds[i];
      if (!find || !find.thumb) continue;
      originalThumbs.push([i, find.thumb]);
      find.thumb = null;
      pruned++;

      try {
        storage.setItem(SAVE_KEY, JSON.stringify(state));
        onNotice?.({ type: 'pruned', pruned });
        return { ok: true, pruned };
      } catch (retryErr) {
        lastErr = retryErr;
        if (!isQuotaExceededError(retryErr)) {
          for (const [idx, thumb] of originalThumbs) {
            state.finds[idx].thumb = thumb;
          }
          onNotice?.({ type: 'error', error: retryErr });
          return { ok: false, pruned: 0, error: retryErr };
        }
      }
    }

    for (const [idx, thumb] of originalThumbs) {
      state.finds[idx].thumb = thumb;
    }
    onNotice?.({ type: 'quota-full', pruned: 0, error: lastErr });
    return { ok: false, pruned: 0, error: lastErr };
  }
}

/* ---------------- RPG Progression, Streaks & Trials ---------------- */
export function statOf(state, elKey) {
  let v = 10 + (state.elements[elKey].level - 1) * 3 + state.alloc[elKey];
  if (CLASSES[state.cls].el === elKey) v += 15;
  v += TIER_BONUS[state.equipped[elKey] - 1] || 0;
  return v;
}

export function totalLevel(state) {
  return EL_KEYS.reduce((acc, k) => acc + state.elements[k].level, 0);
}

export function unlockedTier(lv) {
  return lv >= TIER_REQ[2] ? 3 : lv >= TIER_REQ[1] ? 2 : lv >= TIER_REQ[0] ? 1 : 0;
}

export function heroTitle(state) {
  const tl = totalLevel(state);
  if (tl >= 40) return 'Verdant Knight-Lord of the Realm';
  if (tl >= 30) return 'Elder Warden of the Wilds';
  if (tl >= 22) return 'Ranger of the Deep Green';
  if (tl >= 15) return 'Sworn Blade of the Grove';
  if (tl >= 10) return 'Trailworn Adventurer';
  return 'Greenhorn of the Glade';
}

export function maxStreakFor(state) {
  const endStat = state?.elements?.fungus ? statOf(state, 'fungus') : 10;
  const endBonus = Math.min(
    HARVEST_TUNING.maxEndStreakBonus,
    Math.floor(Math.max(0, endStat - 10) / 15)
  );
  const relicBonus = state?.cls === 'marrow' ? 1 : 0;
  return HARVEST_TUNING.baseMaxStreak + endBonus + relicBonus;
}

export function wisLuckShift(state) {
  const wisStat = state?.elements?.bloom ? statOf(state, 'bloom') : 10;
  const statShift = Math.min(
    HARVEST_TUNING.wisLuckCap,
    Math.max(0, (wisStat - 10) * HARVEST_TUNING.wisLuckPerPoint)
  );
  const relicBonus = state?.cls === 'wild' ? 1.5 : 0;
  return Math.round((statShift + relicBonus) * 100) / 100;
}

export function applyElementXP(state, elKey, amt) {
  const st = state.elements[elKey];
  if (!Number.isFinite(amt) || amt <= 0) {
    return {
      leveled: false,
      levelsGained: 0,
      newLevel: st.level,
      newlyUnlockedTier: null,
      newlyUnlockedTiers: [],
    };
  }

  st.xp += amt;
  let levelsGained = 0;
  while (st.xp >= XP_NEXT(st.level)) {
    st.xp -= XP_NEXT(st.level);
    st.level++;
    levelsGained++;
    state.points += 2;
  }

  const newlyUnlockedTiers = [];
  if (levelsGained > 0) {
    const maxT = unlockedTier(st.level);
    for (let t = 1; t <= maxT; t++) {
      const key = `${elKey}:${t}`;
      if (!state.seenUnlocks.includes(key)) {
        state.seenUnlocks.push(key);
        newlyUnlockedTiers.push(t);
      }
    }
    if (maxT > 0 && state.equipped[elKey] < maxT) {
      state.equipped[elKey] = maxT;
    }
  }

  return {
    leveled: levelsGained > 0,
    levelsGained,
    newLevel: st.level,
    newlyUnlockedTier: newlyUnlockedTiers.length ? newlyUnlockedTiers[newlyUnlockedTiers.length - 1] : null,
    newlyUnlockedTiers,
  };
}

export function rollRarity(rng = Math.random) {
  const roll = rng() * 100;
  let acc = 0;
  for (const r of RARITY) {
    acc += r.w;
    if (roll < acc) return r;
  }
  return RARITY[0];
}

function rollFromTable(table, rng = Math.random) {
  const totalWeight = table.reduce((acc, r) => acc + r.w, 0);
  const roll = rng() * totalWeight;
  let acc = 0;
  for (const r of table) {
    acc += r.w;
    if (roll < acc) return r;
  }
  return table[0];
}

export function rollRarityForHarvest(mode, state, rng = Math.random) {
  if (mode === 'forage') {
    return rollFromTable(FORAGE_RARITY, rng);
  }
  const shift = wisLuckShift(state);
  if (shift <= 0) {
    return rollFromTable(RARITY, rng);
  }
  const commonW = Math.max(45, RARITY[0].w - shift);
  const delta = RARITY[0].w - commonW;
  const shifted = [
    { ...RARITY[0], w: commonW },
    { ...RARITY[1], w: RARITY[1].w + delta * 0.5 },
    { ...RARITY[2], w: RARITY[2].w + delta * 0.35 },
    { ...RARITY[3], w: RARITY[3].w + delta * 0.15 },
  ];
  return rollFromTable(shifted, rng);
}

export function updateTrailStreak(state, elKey) {
  if (!isPlainObject(state.streak)) {
    state.streak = defaultStreak();
  }
  const cap = maxStreakFor(state);
  const prev = state.streak;
  let extended = false;
  let heldByGrace = false;

  if (!prev.lastEl || prev.count <= 0) {
    prev.count = 1;
    prev.lastEl = elKey;
    prev.graceUsed = false;
  } else if (prev.lastEl !== elKey) {
    prev.count = Math.min(cap, prev.count + 1);
    prev.lastEl = elKey;
    prev.graceUsed = false;
    extended = true;
  } else if (state.cls === 'wind' && !prev.graceUsed) {
    prev.graceUsed = true;
    heldByGrace = true;
  } else {
    prev.count = 1;
    prev.graceUsed = false;
  }

  prev.best = Math.max(prev.best || 0, prev.count);
  const multiplier = 1 + Math.max(0, prev.count - 1) * HARVEST_TUNING.streakStepBonus;
  return {
    count: prev.count,
    best: prev.best,
    cap,
    extended,
    heldByGrace,
    multiplier,
  };
}

export function computeHarvestXP(
  baseXp,
  { byCamera = true, aiMatched = false, streakCount = 1, isClassElement = false } = {}
) {
  const safeBase = Number.isFinite(baseXp) && baseXp > 0 ? baseXp : 0;
  let multiplier = 1;
  const bonuses = [];

  if (byCamera) {
    multiplier *= HARVEST_TUNING.lensBonusMult;
    bonuses.push({ id: 'lens', label: 'Field Lens +25%' });
    if (aiMatched) {
      multiplier *= HARVEST_TUNING.aiMatchBonusMult;
      bonuses.push({ id: 'ai', label: 'AI Match +15%' });
    }
    const clampedStreak = Math.max(1, Math.floor(streakCount || 1));
    if (clampedStreak > 1) {
      const sMult = 1 + (clampedStreak - 1) * HARVEST_TUNING.streakStepBonus;
      multiplier *= sMult;
      bonuses.push({ id: 'streak', label: `Streak ${clampedStreak}x (+${Math.round((sMult - 1) * 100)}%)` });
    }
  } else {
    multiplier *= HARVEST_TUNING.forageMult;
    bonuses.push({ id: 'forage', label: 'Offline Forage 60%' });
  }

  if (isClassElement) {
    multiplier *= 1 + HARVEST_TUNING.classElementXpBonus;
    bonuses.push({ id: 'relic', label: 'Relic +10%' });
  }

  const finalXp = Math.max(1, Math.round(safeBase * multiplier));
  return { baseXp: safeBase, finalXp, multiplier, bonuses };
}

export function makeSpecimen(elKey, rarity, rng = Math.random) {
  const e = ELEMENTS[elKey];
  const pickItem = (arr) => arr[Math.floor(rng() * arr.length)];
  const name = rarity.key === 'legendary' ? e.legend : `${pickItem(e.pre)} ${pickItem(e.suf)}`;
  const bonus = Math.floor(rng() * 16);
  const xp = Math.round((30 + bonus) * rarity.mult);
  return { name, xp };
}

export function evaluateTrial(state, trial) {
  const baseSum = trial.elements.reduce((acc, k) => acc + statOf(state, k), 0);
  let relicBonus = 0;
  if (state.cls === 'oak' && trial.elements.includes('bark')) relicBonus += 3;
  if (state.cls === 'earth' && trial.elements.includes('stone')) relicBonus += 3;

  const power = baseSum + relicBonus;
  const minLv = trial.minElementLevel || 1;
  const meetsLevelReq = trial.elements.every((k) => state.elements[k].level >= minLv);
  const meetsPower = power >= trial.threshold;
  const completed = Array.isArray(state.trialsCompleted) && state.trialsCompleted.includes(trial.id);
  const eligible = !completed && meetsPower && meetsLevelReq;

  return {
    id: trial.id,
    power,
    relicBonus,
    required: trial.threshold,
    minElementLevel: trial.minElementLevel || null,
    meetsPower,
    meetsLevelReq,
    completed,
    eligible,
  };
}

export function attemptTrial(state, trialId) {
  const trial = TRIALS.find((t) => t.id === trialId);
  if (!trial) return { ok: false, reason: 'unknown' };

  const evaluation = evaluateTrial(state, trial);
  if (evaluation.completed) {
    return { ok: false, reason: 'already-completed', evaluation };
  }
  if (!evaluation.eligible) {
    return { ok: false, reason: 'requirements-unmet', evaluation };
  }

  if (!Array.isArray(state.trialsCompleted)) {
    state.trialsCompleted = [];
  }
  state.trialsCompleted.push(trial.id);
  const rewardPoints = trial.reward?.points || 0;
  state.points += rewardPoints;

  return {
    ok: true,
    trial,
    rewardPoints,
    seal: trial.seal,
    evaluation: evaluateTrial(state, trial),
  };
}

export function getClaimableQuestCount(state) {
  if (!state) return 0;
  return QUESTS.filter((q) => q.prog(state) >= q.target && !state.questsClaimed.includes(q.id)).length;
}

export function getReadyTrialCount(state) {
  if (!state) return 0;
  return TRIALS.filter((t) => evaluateTrial(state, t).eligible).length;
}

/* ---------------- Vision Label Mapping & Color Fallback ---------------- */
// Ordered from most specific compound nature classes to broad categories so
// e.g. "hen-of-the-woods", "coral fungus", and "pine needle" are not shadowed
// by "wood", "coral reef", or "pine".
const LABEL_RULES = [
  [
    'fungus',
    /\b(?:agarics?|boletes?|earthstars?|gyromitras?|stinkhorns?|carrion fungus|coral fungus|hen[- ]of[- ]the[- ]woods|polyporus|grifola|mushrooms?|fung(?:us|i)|toadstools?|lichens?|moss(?:es)?|spores?|morels?|chanterelles?|puffballs?|truffles?|mycelium|bracket fungus)\b/i,
  ],
  [
    'leaf',
    /\b(?:pine\s?needles?|leaf(?:lets?|hoppers?|s)?|leaf beetles?|leaves|foliage|plants?|ferns?|fronds?|grass(?:es|hoppers?)?|lawns?|meadows?|herbs?|clovers?|iv(?:y|ies)|vines?|needles?|shrubs?|bushes|bush|hedges?|bamboos?|reeds?|cattails?|kelp|seaweeds?|sprouts?|seedlings?|saplings?|conifers?|evergreens?|cabbages?|broccoli|artichokes?|cardoons?|cucumbers?|zucchinis?|crickets?|mantis(?:es)?|dragonfl(?:y|ies)|damselfl(?:y|ies)|lacewings?|caterpillars?)\b/i,
  ],
  [
    'bark',
    /\b(?:acorns?|pine\s?cones?|buckeyes?|horse chestnuts?|conkers?|chestnuts?|walnuts?|hazelnuts?|ironwood|driftwood|firewood|redwood|woods?|woodlands?|trees?|trunks?|barks?|timbers?|logs?|branch(?:es)?|twigs?|stumps?|oaks?|pines?|cedars?|birch(?:es)?|willows?|maples?|beech(?:es)?|boughs?|roots?|walking\s?sticks?)\b/i,
  ],
  [
    'stone',
    /\b(?:stones?|rocks?|pebbles?|gravel|minerals?|boulders?|cliffs?|sand(?:bar|stone|s)?|slate|granite|flint|basalt|quartz|crystals?|geodes?|obsidian|marble|limestone|cobble(?:stone)?s?|megaliths?|cairns?|alps?|volcan(?:o|oes|ic)|promontor(?:y|ies)|headlands?|seashores?|lakesides?|lakeshores?|geysers?|coral reefs?|valleys?|fossils?)\b/i,
  ],
  [
    'bloom',
    /\b(?:dais(?:y|ies)|lady(?:'?s)?[- ]slippers?|ladyslippers?|rapeseed|rose\s?hips?|hip|sunflowers?|dandelions?|popp(?:y|ies)|tulips?|orchids?|roses?|lil(?:y|ies)|lotus(?:es)?|lavender|iris(?:es)?|marigolds?|hibiscus|thistles?|bluebells?|foxgloves?|violets?|peon(?:y|ies)|daffodils?|magnolias?|chrysanthemums?|flowers?|wildflowers?|flowerpots?|petals?|blooms?|blossoms?|bouquets?|(?:straw|black|blue|rasp|cran|elder|mul)?berr(?:y|ies)|pomegranates?|figs?|ladybugs?|ladybeetles?|lady beetles?|ladybirds?|monarchs?|butterfl(?:y|ies)|admirals?|ringlets?|lycaenids?|bees?|honeybees?|bumblebees?)\b/i,
  ],
];

export function mapLabelToElement(label) {
  if (typeof label !== 'string' || !label.trim()) return null;
  for (const [elKey, pattern] of LABEL_RULES) {
    if (pattern.test(label)) return elKey;
  }
  return null;
}

export function describeFindSource(byCamera, classification) {
  if (!byCamera) {
    return 'Gathered by hand along the trail.';
  }
  if (classification && classification.method === 'ai') {
    const label = esc(classification.label);
    const pct = Number.isFinite(classification.score)
      ? ` · ${Math.round(classification.score * 100)}%`
      : '';
    return `Analyzed on-device by MobileNetV4 (${label}${pct}).`;
  }
  if (classification && classification.reason === 'unmatched') {
    const top = classification.topLabel ? ` (top guess: "${esc(classification.topLabel)}")` : '';
    return `Classified via color-heuristic fallback: MobileNetV4 found no matching nature label${top}.`;
  }
  if (classification && classification.reason === 'error') {
    return 'Classified via color-heuristic fallback: MobileNetV4 inference failed.';
  }
  return 'Classified via color-heuristic fallback (MobileNetV4 offline or unavailable).';
}

export function classifyPixelsFallback(data, rng = Math.random) {
  const score = { bark: 0, leaf: 0, stone: 0, bloom: 0, fungus: 0 };
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i] / 255;
    const g = data[i + 1] / 255;
    const b = data[i + 2] / 255;
    const mx = Math.max(r, g, b);
    const mn = Math.min(r, g, b);
    const d = mx - mn;
    const v = mx;
    const s = mx === 0 ? 0 : d / mx;
    let h = 0;
    if (d > 0) {
      if (mx === r) h = ((g - b) / d) % 6;
      else if (mx === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
      if (h < 0) h += 360;
    }

    if (v < 0.12) {
      score.bark += 0.5;
      continue;
    }
    if (s < 0.14) {
      score.stone += v > 0.75 ? 1 : 0.7;
      continue;
    }
    if (h >= 60 && h <= 170) {
      if (s > 0.5 && v > 0.4) score.leaf += 1;
      else score.fungus += 0.85;
    } else if (h > 170 && h <= 260) {
      score.bloom += 0.7;
    } else if (h > 260 && h <= 340) {
      score.bloom += 1;
    } else if (h > 340 || h <= 12) {
      score.bloom += 1;
    } else if (h > 12 && h <= 32) {
      if (v > 0.55 && s > 0.55) score.fungus += 0.7;
      else score.bark += 1;
    } else if (h > 32 && h <= 45) {
      score.bark += v > 0.6 ? 0.6 : 1;
    } else {
      score.bloom += 0.8;
    }
  }

  let best = EL_KEYS[0];
  let bestV = -1;
  for (const k of EL_KEYS) {
    const jitter = rng() * 0.999;
    const candidate = score[k] + jitter * 0.01;
    if (candidate > bestV) {
      bestV = candidate;
      best = k;
    }
  }
  return best;
}
