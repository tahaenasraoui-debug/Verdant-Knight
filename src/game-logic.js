/**
 * Pure RPG mechanics, daily retention loop, 45-plate Herbarium, Campfire Alchemy,
 * branching gear perks, persistence validation, and specimen classification helpers
 * for The Verdant Knight: Songs of Aethelgard.
 */

export const APP_VERSION = '3.2.0';
export const SAVE_KEY = 'verdantKnightSave_v1';
export const BACKUP_KEY = 'verdantKnightSave_backup';

/** Repeat victories that pay shards and XP per day. First clears always pay. */
export const DAILY_PAID_BOUTS = 6;

export const ELEMENTS = {
  bark: {
    key: 'bark',
    name: 'Bark & Timber',
    stat: 'DEF',
    icon: 'bark',
    color: '#8c4b1e',
    gear: ['Bark Greaves', 'Ironwood Cuirass', 'Ancient Sylvan Plate'],
    gicon: ['bark', 'shield', 'seal'],
    pre: ['Gnarled', 'Ironbark', 'Mossback', 'Split-Oak', 'Emberwood', 'Whorled', 'Storm-Splintered', 'Elder'],
    suf: ['Oak Heart', 'Pine Splinter', 'Cedar Bark', 'Root Twist', 'Timber Knot', 'Birch Curl', 'Hollow Log', 'Acorn Cap'],
    legend: 'Heart of the Old Grove',
  },
  leaf: {
    key: 'leaf',
    name: 'Foliage & Needles',
    stat: 'DEX',
    icon: 'leaf',
    color: '#2c8c42',
    gear: ['Leaf Wraps', 'Briar Hood', 'Wind-Runner Mantle'],
    gicon: ['leaf', 'trail', 'spark'],
    pre: ['Whisper', 'Silver', 'Dancing', 'Serrated', 'Duskwoven', 'Fleet', 'Emerald', 'Sighing'],
    suf: ['Fern', 'Pine Needle', 'Ivy Coil', 'Maple Blade', 'Nettle Tuft', 'Clover Sprig', 'Reed Flute', 'Willow Wand'],
    legend: 'The Last Leaf of Autumn Eternal',
  },
  stone: {
    key: 'stone',
    name: 'Stones & Minerals',
    stat: 'STR',
    icon: 'stone',
    color: '#4c6d82',
    gear: ['Flint Dagger', 'Basalt Mace', 'Granite Greatsword'],
    gicon: ['sword', 'stone', 'sword'],
    pre: ['Veined', 'Thunder', 'River-Worn', 'Obsidian', 'Graven', 'Ironvein', 'Slumbering', 'Starfall'],
    suf: ['Flint Shard', 'Granite Chunk', 'Quartz Chip', 'Basalt Core', 'Pebble Rune', 'Slate Plate', 'Geode Heart', 'Menhir Chip'],
    legend: 'The Mountain’s First Tooth',
  },
  bloom: {
    key: 'bloom',
    name: 'Flowers & Berries',
    stat: 'WIS',
    icon: 'bloom',
    color: '#c43b68',
    gear: ['Dandelion Charm', 'Amber Amulet', 'Bloom-Rune Circlet'],
    gicon: ['bloom', 'spark', 'star'],
    pre: ['Sunfire', 'Moonpetal', 'Wild', 'Crimson', 'Gilded', 'Dewkiss', 'Humming', 'Twilight'],
    suf: ['Dandelion', 'Berry Cluster', 'Foxglove', 'Thistle Bloom', 'Clover Crown', 'Rosehip', 'Bluebell', 'Poppy Tear'],
    legend: 'Bloom of the First Morning',
  },
  fungus: {
    key: 'fungus',
    name: 'Fungi, Moss & Lichen',
    stat: 'END',
    icon: 'fungus',
    color: '#5a8f29',
    gear: ['Lichen Sash', 'Mycelium Shield', 'Spore-Mother Aegis'],
    gicon: ['fungus', 'shield', 'seal'],
    pre: ['Pale', 'Lantern', 'Velvet', 'Ancient', 'Speckled', 'Whispercap', 'Deepwood', 'Patient'],
    suf: ['Morel', 'Shelf Fungus', 'Lichen Rosette', 'Moss Ball', 'Puffball', 'Chanterelle', 'Turkey Tail', 'Ink Cap'],
    legend: 'The Spore-Mother’s Own Heart',
  },
};

export const EL_KEYS = Object.keys(ELEMENTS);
export const TIER_REQ = [2, 4, 7];
export const TIER_BONUS = [4, 8, 12];
export const DAILY_FORAGE_CAP = 3;
export const SATCHEL_MAX = 5;
export const MAX_FOREST_TREES = 60;
export const FOCUS_DURATIONS = [5, 15, 25, 45, 60];

export const SEASONS = {
  spring: {
    id: 'spring',
    name: 'Spring Awakening',
    shortName: 'Spring',
    featuredEl: 'bloom',
    luckBonus: 3,
    tint: 'rgba(247, 178, 198, 0.10)',
    particleType: 'petals',
    particleColors: ['#f7b2c6', '#fff3d1', '#96db5a'],
    badge: 'Bloom +3% Rare',
  },
  summer: {
    id: 'summer',
    name: 'High Summer Canopy',
    shortName: 'Summer',
    featuredEl: 'leaf',
    luckBonus: 3,
    tint: 'rgba(255, 226, 122, 0.08)',
    particleType: 'fireflies',
    particleColors: ['#ffe27a', '#96db5a', '#fff9ea'],
    badge: 'Foliage +3% Rare',
  },
  autumn: {
    id: 'autumn',
    name: 'Autumn Emberfall',
    shortName: 'Autumn',
    featuredEl: 'fungus',
    luckBonus: 3,
    tint: 'rgba(224, 108, 42, 0.14)',
    particleType: 'leaves',
    particleColors: ['#cf4a1f', '#f79229', '#ffe27a'],
    badge: 'Fungi +3% Rare',
  },
  winter: {
    id: 'winter',
    name: 'Winter Quiet Frost',
    shortName: 'Winter',
    featuredEl: 'stone',
    luckBonus: 3,
    tint: 'rgba(130, 178, 224, 0.16)',
    particleType: 'snow',
    particleColors: ['#eef6fc', '#b7d4e6', '#d2e6f0'],
    badge: 'Stone +3% Rare',
  },
};

export const SEASON_KEYS = Object.keys(SEASONS);

export function getCurrentSeason(date = new Date()) {
  const m = date instanceof Date ? date.getMonth() : new Date().getMonth();
  if (m >= 2 && m <= 4) return 'spring';
  if (m >= 5 && m <= 7) return 'summer';
  if (m >= 8 && m <= 10) return 'autumn';
  return 'winter';
}

export function getEffectiveSeason(state, date = new Date()) {
  const override = state?.rpg?.seasonOverride;
  if (typeof override === 'string' && Object.hasOwn(SEASONS, override)) {
    return override;
  }
  return getCurrentSeason(date);
}

export const FOREST_SPECIES = {
  oak_tree: {
    id: 'oak_tree',
    el: 'bark',
    name: 'Elder Oak',
    icon: 'bark',
    leafColor: '#2d7a36',
    accentColor: '#9e6234',
    trunkColor: '#5e3518',
    desc: 'Broad emerald canopy. Grants Bark (DEF) XP + 1 Bark Satchel charge.',
  },
  pine_tree: {
    id: 'pine_tree',
    el: 'leaf',
    name: 'Whisper Pine',
    icon: 'leaf',
    leafColor: '#1f6336',
    accentColor: '#4cab42',
    trunkColor: '#4d2b16',
    desc: 'Tall conifer spire. Grants Foliage (DEX) XP + 1 Leaf Satchel charge.',
  },
  cedar_cairn: {
    id: 'cedar_cairn',
    el: 'stone',
    name: 'Rune Cedar',
    icon: 'stone',
    leafColor: '#2a5f56',
    accentColor: '#7da0b5',
    trunkColor: '#698599',
    desc: 'Mossy cairn cedar. Grants Stone (STR) XP + 1 Stone Satchel charge.',
  },
  cherry_bloom: {
    id: 'cherry_bloom',
    el: 'bloom',
    name: 'Sakura Blossom',
    icon: 'bloom',
    leafColor: '#d95780',
    accentColor: '#f7b2c6',
    trunkColor: '#5c3424',
    desc: 'Pink petal grove tree. Grants Bloom (WIS) XP + 1 Bloom Satchel charge.',
  },
  lantern_cap: {
    id: 'lantern_cap',
    el: 'fungus',
    name: 'Lantern Morel',
    icon: 'fungus',
    leafColor: '#5a9c2e',
    accentColor: '#ffe27a',
    trunkColor: '#8c6945',
    desc: 'Luminous giant toadstool. Grants Fungus (END) XP + 1 Fungus Satchel charge.',
  },
};

export const CLASSES = {
  oak: {
    key: 'oak',
    name: 'Oak Sentinel',
    el: 'bark',
    item: 'Bark Shield',
    portrait: 'art/px-portrait-oak.png',
    color: '#8c4b1e',
    desc: 'Rooted and unbowed. The forest’s wall. +15 DEF, starts with the Bark Shield.',
    passiveTitle: 'Bark Shield Vigil',
    passiveDesc: '+10% Bark XP and +3 Trial Power on DEF checks.',
  },
  wind: {
    key: 'wind',
    name: 'Wind Strider',
    el: 'leaf',
    item: 'Leaf Cloak',
    portrait: 'art/px-portrait-wind.png',
    color: '#2c8c42',
    desc: 'Quick as a falling leaf, gone before it lands. +15 DEX, starts with the Leaf Cloak.',
    passiveTitle: 'Leaf Cloak Grace',
    passiveDesc: '+10% Foliage XP and holds Trail Streak once on a repeat element.',
  },
  earth: {
    key: 'earth',
    name: 'Earth Breaker',
    el: 'stone',
    item: 'Stone Gauntlet',
    portrait: 'art/px-portrait-earth.png',
    color: '#4c6d82',
    desc: 'Speaks softly, carries a mountain. +15 STR, starts with the Stone Gauntlet.',
    passiveTitle: 'Stone Gauntlet Might',
    passiveDesc: '+10% Stone XP and +3 Trial Power on STR checks.',
  },
  wild: {
    key: 'wild',
    name: 'Wild Mystic',
    el: 'bloom',
    item: 'Seed Talisman',
    portrait: 'art/px-portrait-wild.png',
    color: '#c43b68',
    desc: 'Reads omens in petals and berries. +15 WIS, starts with the Seed Talisman.',
    passiveTitle: 'Seed Talisman Omen',
    passiveDesc: '+10% Bloom XP and +1.5% Rare/Legendary lens luck.',
  },
  marrow: {
    key: 'marrow',
    name: 'Marrow Ward',
    el: 'fungus',
    item: 'Spore Belt',
    portrait: 'art/px-portrait-marrow.png',
    color: '#5a8f29',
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
const RARITY_ORDER = { common: 0, uncommon: 1, rare: 2, legendary: 3 };
const FIND_METHODS = new Set(['ai', 'named', 'fallback', 'forage']);

export const HARVEST_TUNING = {
  lensBonusMult: 1.25,
  aiMatchBonusMult: 1.15,
  forageMult: 0.6,
  duplicateStudyMult: 0.35,
  streakStepBonus: 0.1,
  baseMaxStreak: 5,
  maxEndStreakBonus: 2,
  wisLuckPerPoint: 0.12,
  wisLuckCap: 6,
  classElementXpBonus: 0.1,
};

export const XP_NEXT = (lv) => lv * 100;

/**
 * 45-Plate Structured Herbarium Compendium (9 plates per element:
 * 4 common, 3 uncommon, 1 rare, 1 legendary).
 */
export const HERBARIUM = [
  // Bark & Timber (DEF)
  { id: 'bark_acorn', el: 'bark', name: 'Gilded Acorn Cap', tier: 'common', icon: 'bark', timeHint: 'day', matchRegex: /\bacorns?\b/i, note: 'Dropped cleanly by ancient oaks before autumn squalls.' },
  { id: 'bark_pinecone', el: 'bark', name: 'Pitch Pine Cone', tier: 'common', icon: 'bark', timeHint: 'day', matchRegex: /\bpine\s?cones?\b/i, note: 'Resin-sealed scales guard mountain conifer seeds through frost.' },
  { id: 'bark_birch', el: 'bark', name: 'Silver Birch Curl', tier: 'common', icon: 'bark', timeHint: 'dawn', matchRegex: /\bbirch(?:es)?\b/i, note: 'Papery bark scrolls prized by trail scouts for dry tinder.' },
  { id: 'bark_willow', el: 'bark', name: 'Stream Willow Bough', tier: 'common', icon: 'bark', timeHint: 'dusk', matchRegex: /\bwillows?|twigs?|branch(?:es)?\b/i, note: 'Supple streamside timber that bends cleanly in floodwater.' },
  { id: 'bark_chestnut', el: 'bark', name: 'Glossy Horse Chestnut', tier: 'uncommon', icon: 'bark', timeHint: 'day', matchRegex: /\bbuckeyes?|chestnuts?|conkers?\b/i, note: 'Polished mahogany seed carried as a lucky pocket charm.' },
  { id: 'bark_driftwood', el: 'bark', name: 'River-Scoured Driftwood', tier: 'uncommon', icon: 'bark', timeHint: 'dusk', matchRegex: /\bdriftwood|logs?|stumps?\b/i, note: 'Bleached heartwood smoothed by years of rapids and shingle.' },
  { id: 'bark_cedar', el: 'bark', name: 'Red Cedar Shingle', tier: 'uncommon', icon: 'bark', timeHint: 'dawn', matchRegex: /\bcedars?|redwood|ironwood\b/i, note: 'Aromatic reddish timber naturally resistant to forest rot.' },
  { id: 'bark_redwood', el: 'bark', name: 'Sentinel Sequoia Bark', tier: 'rare', icon: 'bark', timeHint: 'day', matchRegex: /\bredwood|oaks?|trees?|trunks?\b/i, note: 'Thick fire-forged plates from giants old enough to remember kings.' },
  { id: 'bark_oldgrove', el: 'bark', name: 'Heart of the Old Grove', tier: 'legendary', icon: 'bark', timeHint: 'night', matchRegex: /\bwoodlands?\b/i, note: 'Amber-veined relic timber warming softly in the hand like embers.' },

  // Foliage & Needles (DEX)
  { id: 'leaf_clover', el: 'leaf', name: 'Meadow Clover Sprig', tier: 'common', icon: 'leaf', timeHint: 'day', matchRegex: /\bclovers?|grass(?:es)?|meadows?\b/i, note: 'Tri-lobed trailside greens that turn their faces toward midday sun.' },
  { id: 'leaf_fern', el: 'leaf', name: 'Fiddlehead Fern Frond', tier: 'common', icon: 'leaf', timeHint: 'dawn', matchRegex: /\bferns?|fronds?\b/i, note: 'Coiled emerald spirals unfurling in cool canyon shade.' },
  { id: 'leaf_pine', el: 'leaf', name: 'Frost-Tip Pine Needle', tier: 'common', icon: 'leaf', timeHint: 'day', matchRegex: /\bpine\s?needles?|needles?|conifers?\b/i, note: 'Bundled evergreen spires that sing softly when wind crosses the ridge.' },
  { id: 'leaf_ivy', el: 'leaf', name: 'Wall-Climber Ivy Coil', tier: 'common', icon: 'leaf', timeHint: 'dusk', matchRegex: /\biv(?:y|ies)|vines?\b/i, note: 'Glossy dark climbers anchoring old ruins back into the living woods.' },
  { id: 'leaf_maple', el: 'leaf', name: 'Scarlet Maple Blade', tier: 'uncommon', icon: 'leaf', timeHint: 'dusk', matchRegex: /\bmaples?|leaves|leaflets?\b/i, note: 'Star-cut leaf blade spinning swiftly down sunlit paths.' },
  { id: 'leaf_reed', el: 'leaf', name: 'Pondside Reed Plume', tier: 'uncommon', icon: 'leaf', timeHint: 'dawn', matchRegex: /\breeds?|cattails?|bamboos?\b/i, note: 'Hollow marsh reeds harvested for ranger signal whistles.' },
  { id: 'leaf_mantis', el: 'leaf', name: 'Green Mantis Stalker', tier: 'uncommon', icon: 'leaf', timeHint: 'day', matchRegex: /\bmantis(?:es)?|grasshoppers?|lacewings?\b/i, note: 'Still as a bent stem until prey wanders within arm’s reach.' },
  { id: 'leaf_silverfrond', el: 'leaf', name: 'Silver-Frost Bracken', tier: 'rare', icon: 'leaf', timeHint: 'night', matchRegex: /\bshrubs?|foliage|herbs?\b/i, note: 'Pale dew-dusted fronds that shimmer like moonlit blades.' },
  { id: 'leaf_autumn', el: 'leaf', name: 'Last Leaf of Autumn Eternal', tier: 'legendary', icon: 'leaf', timeHint: 'dusk', matchRegex: /\bsaplings?\b/i, note: 'Weightless golden-green leaf that refuses to ever wither or tear.' },

  // Stones & Minerals (STR)
  { id: 'stone_flint', el: 'stone', name: 'Knapped Flint Shard', tier: 'common', icon: 'stone', timeHint: 'day', matchRegex: /\bflint\b/i, note: 'Glass-sharp chert edge that throws bright sparks against iron.' },
  { id: 'stone_pebble', el: 'stone', name: 'Creek-Tumbled Pebble', tier: 'common', icon: 'stone', timeHint: 'day', matchRegex: /\bpebbles?|rocks?|stones?\b/i, note: 'Smooth speckled river stone worn round by endless currents.' },
  { id: 'stone_granite', el: 'stone', name: 'Speckled Granite Block', tier: 'common', icon: 'stone', timeHint: 'dawn', matchRegex: /\bgranite|boulders?|cobble(?:stone)?s?\b/i, note: 'Dense feldspar stone anchored in mountain talus slopes.' },
  { id: 'stone_slate', el: 'stone', name: 'Blue Ridge Slate Plate', tier: 'common', icon: 'stone', timeHint: 'dusk', matchRegex: /\bslate|limestone|sandbar\b/i, note: 'Layered cool slate cleaved cleanly along ancient cliff seams.' },
  { id: 'stone_quartz', el: 'stone', name: 'Milk Quartz Cluster', tier: 'uncommon', icon: 'stone', timeHint: 'dawn', matchRegex: /\bquartz|crystals?|marble\b/i, note: 'Hexagonal stone prisms catching pale dawn sun along quartz veins.' },
  { id: 'stone_basalt', el: 'stone', name: 'Volcanic Basalt Core', tier: 'uncommon', icon: 'stone', timeHint: 'night', matchRegex: /\bbasalt|obsidian|volcan\b/i, note: 'Heavy iron-rich stone cooled fast beneath cold upland stars.' },
  { id: 'stone_geode', el: 'stone', name: 'Cleft Amethyst Geode', tier: 'uncommon', icon: 'stone', timeHint: 'night', matchRegex: /\bgeodes?|minerals?|fossils?\b/i, note: 'Plain gray rind hiding glittering mineral teeth inside.' },
  { id: 'stone_starfall', el: 'stone', name: 'Starfall Iron Meteor', tier: 'rare', icon: 'stone', timeHint: 'night', matchRegex: /\bcliffs?|megaliths?|cairns?\b/i, note: 'Thumb-pitted sky metal magnetic enough to pull a trail compass.' },
  { id: 'stone_firsttooth', el: 'stone', name: 'The Mountain’s First Tooth', tier: 'legendary', icon: 'stone', timeHint: 'dawn', matchRegex: /\balps?\b/i, note: 'Cold granite fang ringing with a deep bell tone when struck.' },

  // Flowers & Berries (WIS)
  { id: 'bloom_daisy', el: 'bloom', name: 'White Trail Daisy', tier: 'common', icon: 'bloom', timeHint: 'day', matchRegex: /\bdais(?:y|ies)\b/i, note: 'Bright golden disc petals opening wide only in open sun.' },
  { id: 'bloom_dandelion', el: 'bloom', name: 'Sunfire Dandelion', tier: 'common', icon: 'bloom', timeHint: 'day', matchRegex: /\bdandelions?|rapeseed\b/i, note: 'Stout golden rosettes brewed into bitter spring tonics.' },
  { id: 'bloom_berry', el: 'bloom', name: 'Hedgerow Wildberry', tier: 'common', icon: 'bloom', timeHint: 'dusk', matchRegex: /\b(?:straw|black|blue|rasp|cran|elder|mul)?berr(?:y|ies)|figs?\b/i, note: 'Plump dark woodland berries relished by foxes and scouts alike.' },
  { id: 'bloom_rosehip', el: 'bloom', name: 'Briar Rosehip Pod', tier: 'common', icon: 'bloom', timeHint: 'dawn', matchRegex: /\brose\s?hips?|hip|roses?\b/i, note: 'Ruby winter fruit lingering bright on thorny briar canes.' },
  { id: 'bloom_foxglove', el: 'bloom', name: 'Bell-Tower Foxglove', tier: 'uncommon', icon: 'bloom', timeHint: 'dusk', matchRegex: /\bfoxgloves?|bluebells?|violets?\b/i, note: 'Speckled woodland bells humming with visiting bumblebees.' },
  { id: 'bloom_bluebell', el: 'bloom', name: 'Canopy Bluebell', tier: 'uncommon', icon: 'bloom', timeHint: 'dawn', matchRegex: /\blavender|iris(?:es)?|lil(?:y|ies)\b/i, note: 'Nodding violet-blue clusters blanketing old beech floors in spring.' },
  { id: 'bloom_monarch', el: 'bloom', name: 'Sun-Wing Monarch', tier: 'uncommon', icon: 'bloom', timeHint: 'day', matchRegex: /\bmonarchs?|butterfl(?:y|ies)|bees?|ladybug\b/i, note: 'Amber-stained wings resting lightly atop nectar clover.' },
  { id: 'bloom_ladyslipper', el: 'bloom', name: 'Golden Lady’s Slipper', tier: 'rare', icon: 'bloom', timeHint: 'dawn', matchRegex: /\blady(?:'?s)?[- ]slippers?|orchids?\b/i, note: 'Elusive woodland orchid requiring undisturbed fungal soil to bloom.' },
  { id: 'bloom_firstmorning', el: 'bloom', name: 'Bloom of the First Morning', tier: 'legendary', icon: 'bloom', timeHint: 'dawn', matchRegex: /\blotus(?:es)?\b/i, note: 'Dew-crowned blossom whose petals never drop in wind or rain.' },

  // Fungi, Moss & Lichen (END)
  { id: 'fungus_morel', el: 'fungus', name: 'Honeycomb Black Morel', tier: 'common', icon: 'fungus', timeHint: 'dawn', matchRegex: /\bmorels?\b/i, note: 'Hollow honeycombed cap emerging beneath warming elm roots.' },
  { id: 'fungus_shelf', el: 'fungus', name: 'Dryad’s Shelf Conk', tier: 'common', icon: 'fungus', timeHint: 'day', matchRegex: /\bbracket fungus|hen[- ]of[- ]the[- ]woods|polyporus\b/i, note: 'Tiered woody fans recycling fallen logs into fertile loam.' },
  { id: 'fungus_moss', el: 'fungus', name: 'Cushion Pillow Moss', tier: 'common', icon: 'fungus', timeHint: 'day', matchRegex: /\bmoss(?:es)?\b/i, note: 'Velvet emerald tufts holding morning rain like green sponges.' },
  { id: 'fungus_lichen', el: 'fungus', name: 'Old Man’s Beard Lichen', tier: 'common', icon: 'fungus', timeHint: 'dawn', matchRegex: /\blichens?\b/i, note: 'Pale silver strands thriving only where mountain air runs pure.' },
  { id: 'fungus_chanterelle', el: 'fungus', name: 'Apricot Chanterelle', tier: 'uncommon', icon: 'fungus', timeHint: 'dusk', matchRegex: /\bchanterelles?|boletes?\b/i, note: 'Fluted golden trumpets scenting damp oak floors with apricot.' },
  { id: 'fungus_puffball', el: 'fungus', name: 'Pearled Puffball Sphere', tier: 'uncommon', icon: 'fungus', timeHint: 'day', matchRegex: /\bpuffballs?|earthstars?\b/i, note: 'Stout cream globe that puffs cloudy bronze spores in rain drops.' },
  { id: 'fungus_agaric', el: 'fungus', name: 'Ruby Woods Agaric', tier: 'uncommon', icon: 'fungus', timeHint: 'night', matchRegex: /\bagarics?|toadstools?|mushrooms?\b/i, note: 'White-spotted scarlet cap warning forest grazers to keep clear.' },
  { id: 'fungus_lantern', el: 'fungus', name: 'Glowcap Jack-o’-Lantern', tier: 'rare', icon: 'fungus', timeHint: 'night', matchRegex: /\bcoral fungus|gyromitras?|stinkhorns?\b/i, note: 'Eerie chartreuse gills pulsing faintly once twilight blankets the logs.' },
  { id: 'fungus_sporemother', el: 'fungus', name: 'The Spore-Mother’s Heart', tier: 'legendary', icon: 'fungus', timeHint: 'night', matchRegex: /\bmycelium|truffles?\b/i, note: 'Ancient luminous mycelial knot binding every root across the grove.' },
];

export const HERBARIUM_BY_ID = Object.fromEntries(HERBARIUM.map((s) => [s.id, s]));

export const RECIPES = {
  tonic: {
    id: 'tonic',
    name: 'Heartwood Tonic',
    cost: { bark: 1, bloom: 1 },
    icon: 'heart',
    color: '#c43b68',
    desc: 'Restores 28 HP and grants +5 Guard in battle (Swift action).',
    battleOnly: true,
  },
  venom: {
    id: 'venom',
    name: 'Briarvenom Draught',
    cost: { leaf: 1, fungus: 1 },
    icon: 'flask',
    color: '#5a8f29',
    desc: 'Inflicts 3 Poison & 1 Weaken on the boss (Swift action).',
    battleOnly: true,
  },
  ironstone: {
    id: 'ironstone',
    name: 'Ironstone Brew',
    cost: { stone: 1, bark: 1 },
    icon: 'shield',
    color: '#4c6d82',
    desc: 'Grants +12 Guard and +3 Thorns for 2 turns (Swift action).',
    battleOnly: true,
  },
  sunpetal: {
    id: 'sunpetal',
    name: 'Sunpetal Dew',
    cost: { bloom: 1, leaf: 1 },
    icon: 'spark',
    color: '#d99a1e',
    desc: 'Trail Charm: +20% Rare/Legendary Lens luck on your next 2 captures.',
    battleOnly: false,
  },
};
export const RECIPE_KEYS = Object.keys(RECIPES);

export const GEAR_PERKS = {
  bark: {
    bastion: { key: 'bastion', name: 'Bastion Vigil', desc: '+6 extra Guard and +2 Thorns when using Oak Bastion.' },
    bramble: { key: 'bramble', name: 'Brambleplate', desc: 'Start every expedition with 3 Thorns already active.' },
  },
  leaf: {
    galestep: { key: 'galestep', name: 'Gale Step', desc: '+25% Evade chance on Gale Slash and Brace.' },
    razorvine: { key: 'razorvine', name: 'Razor Vine', desc: 'Gale Slash strikes cleanly twice for 65% + 50% power.' },
  },
  stone: {
    shaker: { key: 'shaker', name: 'Earthshaker', desc: 'Granite Crush shatters Boss Guard and applies Weaken.' },
    quarry: { key: 'quarry', name: 'Quarry Might', desc: '+15% damage on all Strikes and Granite Crush hits.' },
  },
  bloom: {
    sunmend: { key: 'sunmend', name: 'Sunmend Bloom', desc: 'Sunpetal Mend heals +30% more HP and cleanses Poison.' },
    omen: { key: 'omen', name: 'Omen Spark', desc: 'Sunpetal Mend empowers your next hit for 1.65x Focus.' },
  },
  fungus: {
    blight: { key: 'blight', name: 'Spore Blight', desc: 'Spore Cloud inflicts +2 extra stacks of Poison.' },
    mycelium: { key: 'mycelium', name: 'Mycelium Mend', desc: 'Spore Cloud also regenerates +4 HP immediately.' },
  },
};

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
    desc: 'Complete any Wildwood Trial or Expedition.',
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

export const DAILY_BOUNTIES_POOL = [
  { id: 'b_finds2', name: 'Morning Sketch', desc: 'Log 2 specimens today.', target: 2, prog: (s, dk) => Math.min(ensureDailyView(s, dk).finds, 2) },
  { id: 'b_lens1', name: 'Fresh Field Plate', desc: 'Capture 1 specimen with Field Lens today.', target: 1, prog: (s, dk) => Math.min(ensureDailyView(s, dk).lensFinds, 1) },
  { id: 'b_lens3', name: 'Scout’s Survey', desc: 'Capture 3 Field Lens specimens today.', target: 3, prog: (s, dk) => Math.min(ensureDailyView(s, dk).lensFinds, 3) },
  { id: 'b_streak2', name: 'Dual Attunement', desc: 'Hit a 2x Trail Variety Streak today.', target: 2, prog: (s, dk) => Math.min(ensureDailyView(s, dk).bestStreak, 2) },
  { id: 'b_streak3', name: 'Grand Trail Chain', desc: 'Hit a 3x Trail Variety Streak today.', target: 3, prog: (s, dk) => Math.min(ensureDailyView(s, dk).bestStreak, 3) },
  { id: 'b_bark', name: 'Timber Check', desc: 'Harvest a Bark & Timber specimen today.', target: 1, prog: (s, dk) => Math.min(ensureDailyView(s, dk).elCounts.bark, 1) },
  { id: 'b_leaf', name: 'Canopy Study', desc: 'Harvest a Foliage & Needles specimen today.', target: 1, prog: (s, dk) => Math.min(ensureDailyView(s, dk).elCounts.leaf, 1) },
  { id: 'b_stone', name: 'Ridge Stone', desc: 'Harvest a Stones & Minerals specimen today.', target: 1, prog: (s, dk) => Math.min(ensureDailyView(s, dk).elCounts.stone, 1) },
  { id: 'b_bloom', name: 'Nectar Patrol', desc: 'Harvest a Flowers & Berries specimen today.', target: 1, prog: (s, dk) => Math.min(ensureDailyView(s, dk).elCounts.bloom, 1) },
  { id: 'b_fungus', name: 'Forest Floor', desc: 'Harvest a Fungi, Moss & Lichen specimen today.', target: 1, prog: (s, dk) => Math.min(ensureDailyView(s, dk).elCounts.fungus, 1) },
  { id: 'b_mix3', name: 'Wild Medley', desc: 'Log 3 distinct elements today.', target: 3, prog: (s, dk) => Math.min(EL_KEYS.filter((k) => ensureDailyView(s, dk).elCounts[k] > 0).length, 3) },
  { id: 'b_camp', name: 'Campfire Craft', desc: 'Brew an elixir or win an Expedition today.', target: 1, prog: (s, dk) => Math.min(ensureDailyView(s, dk).brews + ensureDailyView(s, dk).battlesWon, 1) },
];

/* ---------------- General Utilities ---------------- */
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function isPlainObject(v) {
  return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
}

export function getLocalDateKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getTimeOfDay(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const h = d.getHours();
  if (h >= 5 && h <= 7) return 'dawn';
  if (h >= 8 && h <= 16) return 'day';
  if (h >= 17 && h <= 19) return 'dusk';
  return 'night';
}

function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h;
}

function makeSeededRng(seedNum) {
  let a = (seedNum >>> 0) || 1;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function defaultStreak() {
  return { count: 0, lastEl: null, best: 0, graceUsed: false };
}

function defaultSatchel() {
  return { bark: 1, leaf: 1, stone: 1, bloom: 1, fungus: 1 };
}

function defaultElixirs() {
  return { tonic: 1, venom: 0, ironstone: 0, sunpetal: 0 };
}

function defaultPerks() {
  return { bark: 'bastion', leaf: 'galestep', stone: 'shaker', bloom: 'sunmend', fungus: 'blight' };
}

function defaultCalendar() {
  return { currentStreak: 0, bestStreak: 0, lastActiveDate: null, activeDays: [], restGraceAvailable: true };
}

function defaultElCounts() {
  return { bark: 0, leaf: 0, stone: 0, bloom: 0, fungus: 0 };
}

export function defaultDaily(dateKey = getLocalDateKey()) {
  return {
    date: dateKey,
    finds: 0,
    lensFinds: 0,
    forageCharges: DAILY_FORAGE_CAP,
    lensForageSteps: 0,
    photoHashes: [],
    claimedBounties: [],
    huntCleared: false,
    elCounts: defaultElCounts(),
    bestStreak: 0,
    brews: 0,
    battlesWon: 0,
    paidBouts: 0,
  };
}

export function defaultForest() {
  return {
    activeSession: null,
    trees: [],
    totalFocusMinutes: 0,
  };
}

export function defaultRpgState() {
  return {
    shards: 25,
    bladeRank: 0,
    charmsOwned: ['wayward_compass'],
    charmsEquipped: ['wayward_compass'],
    loreUnlocked: ['tab_01'],
    npcProgress: { alden: 0, veyra: 0, orin: 0 },
    epilogueOath: null,
    delvesCleared: 0,
    pantheonBest: 0,
    pantheonCleared: false,
    pantheonBindingsCleared: [],
    seasonOverride: null,
    audioPrefs: { music: true, sfx: true, ambience: true },
    deepFocus: false,
  };
}

function ensureDailyView(state, dateKey) {
  if (!state?.daily || state.daily.date !== dateKey) {
    return defaultDaily(dateKey);
  }
  return state.daily;
}

export function ensureDailyState(state, dateKey = getLocalDateKey()) {
  if (!state) return defaultDaily(dateKey);
  if (!isPlainObject(state.daily) || state.daily.date !== dateKey) {
    state.daily = defaultDaily(dateKey);
  }
  if (!isPlainObject(state.daily.elCounts)) state.daily.elCounts = defaultElCounts();
  if (!Array.isArray(state.daily.photoHashes)) state.daily.photoHashes = [];
  if (!Array.isArray(state.daily.claimedBounties)) state.daily.claimedBounties = [];
  return state.daily;
}

/* ---------------- State & Persistence ---------------- */
export function freshState(draft, dateKey = getLocalDateKey()) {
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
    herbarium: {},
    satchel: defaultSatchel(),
    elixirs: defaultElixirs(),
    gearPerks: defaultPerks(),
    trailBuffs: { sunpetalCharges: 0 },
    calendar: defaultCalendar(),
    daily: defaultDaily(dateKey),
    forest: defaultForest(),
    rpg: defaultRpgState(),
    questsClaimed: [],
    trialsCompleted: [],
    streak: defaultStreak(),
    muted: false,
    seenUnlocks: [],
    run: null,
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
const HEX64_RE = /^[0-9a-f]{16}$/;
const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Validates parsed save data against the v1 chronicle schema.
 * Normalizes legacy v1 saves missing optional streak/trials/herbarium/daily fields.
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
    if (f.speciesId !== undefined && f.speciesId !== null && (typeof f.speciesId !== 'string' || !Object.hasOwn(HERBARIUM_BY_ID, f.speciesId))) {
      return null;
    }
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

  // Optional upgrades: normalize gracefully for legacy v1 saves
  if (data.herbarium === undefined) {
    data.herbarium = {};
  } else {
    if (!isPlainObject(data.herbarium)) return null;
    for (const [sid, entry] of Object.entries(data.herbarium)) {
      if (!Object.hasOwn(HERBARIUM_BY_ID, sid) || !isPlainObject(entry)) return null;
      if (!Number.isInteger(entry.count) || entry.count < 1) return null;
      if (typeof entry.firstDate !== 'string' || typeof entry.lastDate !== 'string') return null;
      if (!RARITY_KEYS.has(entry.bestRarity)) return null;
    }
  }

  if (data.satchel === undefined) {
    data.satchel = defaultSatchel();
  } else {
    if (!isPlainObject(data.satchel)) return null;
    for (const k of EL_KEYS) {
      if (!Number.isInteger(data.satchel[k]) || data.satchel[k] < 0 || data.satchel[k] > SATCHEL_MAX) {
        return null;
      }
    }
  }

  if (data.elixirs === undefined) {
    data.elixirs = defaultElixirs();
  } else {
    if (!isPlainObject(data.elixirs)) return null;
    for (const rk of RECIPE_KEYS) {
      if (!Number.isInteger(data.elixirs[rk]) || data.elixirs[rk] < 0) return null;
    }
  }

  if (data.gearPerks === undefined) {
    data.gearPerks = defaultPerks();
  } else {
    if (!isPlainObject(data.gearPerks)) return null;
    for (const k of EL_KEYS) {
      if (typeof data.gearPerks[k] !== 'string' || !Object.hasOwn(GEAR_PERKS[k], data.gearPerks[k])) {
        return null;
      }
    }
  }

  if (data.trailBuffs === undefined) {
    data.trailBuffs = { sunpetalCharges: 0 };
  } else if (!isPlainObject(data.trailBuffs) || !Number.isInteger(data.trailBuffs.sunpetalCharges) || data.trailBuffs.sunpetalCharges < 0) {
    return null;
  }

  if (data.calendar === undefined) {
    data.calendar = defaultCalendar();
  } else {
    if (!isPlainObject(data.calendar)) return null;
    const { currentStreak, bestStreak, lastActiveDate, activeDays, restGraceAvailable } = data.calendar;
    if (!Number.isInteger(currentStreak) || currentStreak < 0) return null;
    if (!Number.isInteger(bestStreak) || bestStreak < 0) return null;
    if (lastActiveDate !== null && (typeof lastActiveDate !== 'string' || !DATE_KEY_RE.test(lastActiveDate))) return null;
    if (!Array.isArray(activeDays) || !activeDays.every((d) => typeof d === 'string' && DATE_KEY_RE.test(d))) return null;
    if (typeof restGraceAvailable !== 'boolean') return null;
  }

  if (data.daily === undefined) {
    data.daily = defaultDaily();
  } else {
    if (!isPlainObject(data.daily)) return null;
    const d = data.daily;
    if (typeof d.date !== 'string' || !DATE_KEY_RE.test(d.date)) return null;
    if (!Number.isInteger(d.finds) || d.finds < 0) return null;
    if (!Number.isInteger(d.lensFinds) || d.lensFinds < 0) return null;
    if (!Number.isInteger(d.forageCharges) || d.forageCharges < 0 || d.forageCharges > DAILY_FORAGE_CAP) return null;
    if (!Number.isInteger(d.lensForageSteps) || d.lensForageSteps < 0) return null;
    if (!Array.isArray(d.photoHashes) || !d.photoHashes.every((h) => typeof h === 'string' && HEX64_RE.test(h))) return null;
    if (!Array.isArray(d.claimedBounties) || !d.claimedBounties.every((id) => typeof id === 'string')) return null;
    if (typeof d.huntCleared !== 'boolean') return null;
    if (!isPlainObject(d.elCounts)) return null;
    for (const k of EL_KEYS) {
      if (!Number.isInteger(d.elCounts[k]) || d.elCounts[k] < 0) return null;
    }
    if (!Number.isInteger(d.bestStreak) || d.bestStreak < 0) return null;
    if (!Number.isInteger(d.brews) || d.brews < 0) return null;
    if (!Number.isInteger(d.battlesWon) || d.battlesWon < 0) return null;
    if (d.paidBouts === undefined) d.paidBouts = 0;
    else if (!Number.isInteger(d.paidBouts) || d.paidBouts < 0) return null;
  }

  if (data.forest === undefined) {
    data.forest = defaultForest();
  } else {
    if (!isPlainObject(data.forest)) return null;
    const f = data.forest;
    if (f.activeSession !== null) {
      if (!isPlainObject(f.activeSession)) return null;
      const a = f.activeSession;
      if (typeof a.speciesId !== 'string' || !Object.hasOwn(FOREST_SPECIES, a.speciesId)) return null;
      if (!Number.isFinite(a.startedAt) || a.startedAt < 0) return null;
      if (!Number.isInteger(a.durationMin) || a.durationMin < 1 || a.durationMin > 180) return null;
      if (!Number.isFinite(a.durationMs) || a.durationMs < 60000) return null;
    }
    if (!Array.isArray(f.trees) || f.trees.length > MAX_FOREST_TREES) return null;
    for (const tr of f.trees) {
      if (!isPlainObject(tr)) return null;
      if (typeof tr.id !== 'string' || !tr.id) return null;
      if (typeof tr.speciesId !== 'string' || !Object.hasOwn(FOREST_SPECIES, tr.speciesId)) return null;
      if (!Number.isInteger(tr.durationMin) || tr.durationMin < 1 || tr.durationMin > 180) return null;
      if (typeof tr.date !== 'string' || !DATE_KEY_RE.test(tr.date)) return null;
      if (typeof tr.withered !== 'boolean') return null;
      if (tr.side !== 'left' && tr.side !== 'right') return null;
      if (!Number.isInteger(tr.slot) || tr.slot < 0) return null;
    }
    if (!Number.isInteger(f.totalFocusMinutes) || f.totalFocusMinutes < 0) return null;
  }

  if (data.rpg === undefined) {
    data.rpg = defaultRpgState();
  } else {
    if (!isPlainObject(data.rpg)) return null;
    const r = data.rpg;
    if (!Number.isInteger(r.shards) || r.shards < 0) return null;
    if (!Number.isInteger(r.bladeRank) || r.bladeRank < 0 || r.bladeRank > 4) return null;
    if (!Array.isArray(r.charmsOwned) || !r.charmsOwned.every((id) => typeof id === 'string' && id)) return null;
    if (!Array.isArray(r.charmsEquipped) || !r.charmsEquipped.every((id) => typeof id === 'string' && id)) return null;
    if (!Array.isArray(r.loreUnlocked) || !r.loreUnlocked.every((id) => typeof id === 'string' && id)) return null;
    if (!isPlainObject(r.npcProgress)) return null;
    for (const k of ['alden', 'veyra', 'orin']) {
      const v = r.npcProgress[k];
      if (v !== undefined && (!Number.isInteger(v) || v < 0)) return null;
    }
    if (r.epilogueOath !== null && (typeof r.epilogueOath !== 'string' || !r.epilogueOath)) return null;
    if (!Number.isInteger(r.delvesCleared) || r.delvesCleared < 0) return null;

    // Backfill v3.0 RPG extensions cleanly so v2 saves upgrade seamlessly
    if (r.pantheonBest === undefined) r.pantheonBest = 0;
    else if (!Number.isInteger(r.pantheonBest) || r.pantheonBest < 0 || r.pantheonBest > 5) return null;
    if (r.pantheonCleared === undefined) r.pantheonCleared = false;
    else if (typeof r.pantheonCleared !== 'boolean') return null;
    if (r.pantheonBindingsCleared === undefined) r.pantheonBindingsCleared = [];
    else if (!Array.isArray(r.pantheonBindingsCleared) || !r.pantheonBindingsCleared.every((b) => typeof b === 'string')) return null;
    if (r.seasonOverride === undefined) r.seasonOverride = null;
    else if (r.seasonOverride !== null && !Object.hasOwn(SEASONS, r.seasonOverride)) return null;
    if (r.audioPrefs === undefined) {
      r.audioPrefs = { music: true, sfx: true, ambience: true };
    } else {
      if (!isPlainObject(r.audioPrefs)) return null;
      if (typeof r.audioPrefs.music !== 'boolean' || typeof r.audioPrefs.sfx !== 'boolean' || typeof r.audioPrefs.ambience !== 'boolean') {
        return null;
      }
    }
    if (r.deepFocus === undefined) r.deepFocus = false;
    else if (typeof r.deepFocus !== 'boolean') return null;
  }

  // In-progress delve or battle. Contents are checked when the run is restored.
  if (!isPlainObject(data.run)) data.run = null;

  if (!isPlainObject(data.stats)) return null;
  const { finds, camFinds, forages } = data.stats;
  if (!Number.isInteger(finds) || finds < 0) return null;
  if (!Number.isInteger(camFinds) || camFinds < 0) return null;
  if (!Number.isInteger(forages) || forages < 0) return null;

  return data;
}

/**
 * Salvages a save that fails strict validation. Identity (name and class) must be
 * intact; every other section is kept if valid, repaired entry by entry if partly
 * valid, and reset to its default otherwise.
 */
export function repairSaveData(data) {
  if (!isPlainObject(data)) return null;
  const strict = validateSaveData(structuredClone(data));
  if (strict) return { state: strict, repaired: [] };

  if (typeof data.name !== 'string' || !data.name.trim() || !Object.hasOwn(CLASSES, data.cls)) return null;
  const base = freshState({
    name: data.name.trim().slice(0, 64),
    pronouns: 'They/Them',
    cls: data.cls,
    skin: '#2d7a36',
    hair: 1,
    hairColor: '#ffe27a',
    paint: 1,
  });
  const accepts = (candidate) => validateSaveData(structuredClone(candidate)) !== null;
  const repaired = [];

  // `elements` comes first because equipped tiers are checked against element levels.
  const sections = ['elements', ...Object.keys(base).filter((k) => !['v', 'name', 'cls', 'elements'].includes(k))];
  for (const key of sections) {
    const value = data[key];
    if (value === undefined) continue;
    if (accepts({ ...base, [key]: value })) {
      base[key] = value;
      continue;
    }
    repaired.push(key);
    if (Array.isArray(value)) {
      base[key] = value.filter((entry) => accepts({ ...base, [key]: [entry] }));
      if (!accepts(base)) base[key] = [];
    } else if (isPlainObject(value)) {
      for (const [sub, subValue] of Object.entries(value)) {
        if (accepts({ ...base, [key]: { ...base[key], [sub]: subValue } })) {
          base[key] = { ...base[key], [sub]: subValue };
        } else if (Array.isArray(subValue) && Array.isArray(base[key][sub])) {
          const kept = subValue.filter((entry) => accepts({ ...base, [key]: { ...base[key], [sub]: [entry] } }));
          if (accepts({ ...base, [key]: { ...base[key], [sub]: kept } })) base[key] = { ...base[key], [sub]: kept };
        }
      }
    }
  }
  const state = validateSaveData(base);
  return state ? { state, repaired } : null;
}

/**
 * Loads the save and reports what happened, so the UI never treats a damaged
 * save as "no save". A damaged original is copied to BACKUP_KEY before use.
 * Status: 'none' | 'ok' | 'repaired' | 'unreadable'.
 */
export function loadSaveDetailed(storage) {
  let raw = null;
  try {
    raw = storage?.getItem(SAVE_KEY) ?? null;
  } catch {
    return { state: null, status: 'none', repaired: [] };
  }
  if (!raw) return { state: null, status: 'none', repaired: [] };

  let result = null;
  try {
    result = repairSaveData(JSON.parse(raw));
  } catch {
    // Not JSON: fall through to 'unreadable'.
  }
  if (result && !result.repaired.length) return { state: result.state, status: 'ok', repaired: [] };
  try {
    storage.setItem(BACKUP_KEY, raw);
  } catch {
    // No room for a copy. The original stays under SAVE_KEY until the player overwrites it.
  }
  if (result) return { state: result.state, status: 'repaired', repaired: result.repaired };
  return { state: null, status: 'unreadable', repaired: [] };
}

export function loadSave(storage) {
  return loadSaveDetailed(storage).state;
}

export function exportSaveJSON(state) {
  return JSON.stringify(state, null, 2);
}

export function importSaveJSON(jsonString) {
  if (typeof jsonString !== 'string' || !jsonString.trim()) {
    return { ok: false, error: 'Save file is empty.' };
  }
  try {
    const parsed = JSON.parse(jsonString);
    const result = repairSaveData(parsed);
    if (!result) {
      return { ok: false, error: 'This file is not a Verdant Knight save.' };
    }
    return { ok: true, state: result.state, repaired: result.repaired };
  } catch (err) {
    return { ok: false, error: 'Invalid JSON save format.' };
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

export function wisLuckShift(state, elKey = null) {
  const wisStat = state?.elements?.bloom ? statOf(state, 'bloom') : 10;
  const statShift = Math.min(
    HARVEST_TUNING.wisLuckCap,
    Math.max(0, (wisStat - 10) * HARVEST_TUNING.wisLuckPerPoint)
  );
  const relicBonus = state?.cls === 'wild' ? 1.5 : 0;
  const dewBonus = (state?.trailBuffs?.sunpetalCharges || 0) > 0 ? 4.0 : 0;
  const season = SEASONS[getEffectiveSeason(state)];
  const seasonBonus = season && elKey && season.featuredEl === elKey ? season.luckBonus : 0;
  return Math.round((statShift + relicBonus + dewBonus + seasonBonus) * 100) / 100;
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

export function rollRarityForHarvest(mode, state, rng = Math.random, elKey = null) {
  if (mode === 'forage') {
    return rollFromTable(FORAGE_RARITY, rng);
  }
  const shift = wisLuckShift(state, elKey);
  if (shift <= 0) {
    return rollFromTable(RARITY, rng);
  }
  const commonW = Math.max(42, RARITY[0].w - shift);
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
  { byCamera = true, aiMatched = false, streakCount = 1, isClassElement = false, duplicate = false } = {}
) {
  const safeBase = Number.isFinite(baseXp) && baseXp > 0 ? baseXp : 0;
  let multiplier = 1;
  const bonuses = [];

  if (duplicate) {
    multiplier *= HARVEST_TUNING.duplicateStudyMult;
    bonuses.push({ id: 'duplicate', label: 'Duplicate Study 35%' });
  } else if (byCamera) {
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

/* ---------------- 45-Plate Herbarium Compendium ---------------- */
/**
 * Common and uncommon species each vision label can plausibly be. Together with
 * rare and legendary rolls this keeps all 45 plates reachable from photographs.
 */
export const LABEL_SPECIES = {
  'tree bark': ['bark_birch', 'bark_cedar'],
  'acorns, pinecones, or twigs': ['bark_acorn', 'bark_pinecone', 'bark_willow', 'bark_chestnut'],
  'tree trunk or roots': ['bark_birch', 'bark_willow', 'bark_driftwood', 'bark_cedar'],
  'green foliage': ['leaf_clover', 'leaf_ivy', 'leaf_reed', 'leaf_mantis'],
  'ferns or pine needles': ['leaf_fern', 'leaf_pine'],
  'woodland leaves': ['leaf_ivy', 'leaf_clover', 'leaf_maple', 'leaf_mantis'],
  'rocks or pebbles': ['stone_pebble', 'stone_flint', 'stone_quartz', 'stone_geode'],
  'granite boulder': ['stone_granite', 'stone_basalt'],
  'natural stone': ['stone_slate', 'stone_flint', 'stone_basalt', 'stone_quartz', 'stone_geode'],
  'wildflower bloom': ['bloom_daisy', 'bloom_dandelion', 'bloom_foxglove', 'bloom_bluebell', 'bloom_monarch'],
  'garden flower': ['bloom_daisy', 'bloom_rosehip', 'bloom_foxglove', 'bloom_monarch'],
  'wild berries or buds': ['bloom_berry', 'bloom_rosehip'],
  'wild mushroom': ['fungus_morel', 'fungus_agaric', 'fungus_chanterelle', 'fungus_puffball'],
  'moss or lichen': ['fungus_moss', 'fungus_lichen'],
  'forest fungus': ['fungus_shelf', 'fungus_morel', 'fungus_puffball', 'fungus_chanterelle'],
};

/** Undiscovered plates are drawn this many times more often than known ones. */
const UNDISCOVERED_WEIGHT = 3;

export function matchSpeciesForHarvest(
  elKey,
  rarityKey = 'common',
  aiLabel = null,
  timeOfDay = 'day',
  rng = Math.random,
  discovered = {}
) {
  const pool = HERBARIUM.filter((s) => s.el === elKey);
  if (rarityKey === 'legendary') {
    const leg = pool.find((s) => s.tier === 'legendary');
    if (leg) return leg;
  }
  if (rarityKey === 'rare') {
    const rarePlate = pool.find((s) => s.tier === 'rare');
    if (rarePlate) return rarePlate;
  }

  // The label narrows which species it can be; the roll picks the tier within them.
  let labelled = [];
  if (typeof aiLabel === 'string' && aiLabel.trim()) {
    const ids = LABEL_SPECIES[aiLabel];
    labelled = pool.filter((s) => ['common', 'uncommon'].includes(s.tier) && (ids ? ids.includes(s.id) : s.matchRegex.test(aiLabel)));
  }
  const source = labelled.length ? labelled : pool;
  const tierPool = source.filter((s) => s.tier === rarityKey);
  const commonPool = source.filter((s) => s.tier === 'common');
  const candidates = tierPool.length ? tierPool : commonPool.length ? commonPool : source;
  const weighted = [];
  for (const spec of candidates) {
    let copies = spec.timeHint === timeOfDay ? 2 : 1;
    if (!discovered?.[spec.id]) copies *= UNDISCOVERED_WEIGHT;
    for (let i = 0; i < copies; i++) weighted.push(spec);
  }
  return weighted[Math.floor(rng() * weighted.length)] || pool[0];
}

export function recordHerbariumDiscovery(state, species, rarityKey = 'common', dateStr = getLocalDateKey()) {
  if (!isPlainObject(state.herbarium)) state.herbarium = {};
  const existing = state.herbarium[species.id];
  const isNew = !existing;
  if (existing) {
    existing.count += 1;
    existing.lastDate = dateStr;
    if ((RARITY_ORDER[rarityKey] || 0) > (RARITY_ORDER[existing.bestRarity] || 0)) {
      existing.bestRarity = rarityKey;
    }
  } else {
    state.herbarium[species.id] = {
      count: 1,
      firstDate: dateStr,
      lastDate: dateStr,
      bestRarity: RARITY_KEYS.has(rarityKey) ? rarityKey : 'common',
    };
  }
  const entry = state.herbarium[species.id];
  const mastery = entry.count >= 6 ? 3 : entry.count >= 3 ? 2 : 1;
  return {
    isNew,
    species,
    count: entry.count,
    mastery,
    discoveredCount: Object.keys(state.herbarium).length,
    totalCount: HERBARIUM.length,
  };
}

export function getHerbariumProgress(state) {
  const discoveredIds = isPlainObject(state?.herbarium) ? state.herbarium : {};
  const byElement = {};
  for (const k of EL_KEYS) {
    const total = HERBARIUM.filter((s) => s.el === k).length;
    const discovered = HERBARIUM.filter((s) => s.el === k && Object.hasOwn(discoveredIds, s.id)).length;
    byElement[k] = { discovered, total };
  }
  return {
    discovered: Object.keys(discoveredIds).length,
    total: HERBARIUM.length,
    byElement,
  };
}

/* ---------------- Daily Loop, Calendar Streak & Anti-Cheese ---------------- */
function daysBetweenDateKeys(prevKey, nextKey) {
  const [py, pm, pd] = prevKey.split('-').map(Number);
  const [ny, nm, nd] = nextKey.split('-').map(Number);
  const a = Date.UTC(py, pm - 1, pd);
  const b = Date.UTC(ny, nm - 1, nd);
  return Math.round((b - a) / 86400000);
}

export function recordDailyWalkActivity(state, dateKey = getLocalDateKey()) {
  if (!isPlainObject(state.calendar)) state.calendar = defaultCalendar();
  const cal = state.calendar;
  let usedGrace = false;

  if (!cal.lastActiveDate) {
    cal.currentStreak = 1;
    cal.lastActiveDate = dateKey;
  } else {
    const diff = daysBetweenDateKeys(cal.lastActiveDate, dateKey);
    if (diff === 0) {
      // Same day already counted
    } else if (diff === 1) {
      cal.currentStreak += 1;
      cal.lastActiveDate = dateKey;
      if (cal.currentStreak % 3 === 0) cal.restGraceAvailable = true;
    } else if (diff === 2 && cal.restGraceAvailable) {
      cal.restGraceAvailable = false;
      cal.currentStreak += 1;
      cal.lastActiveDate = dateKey;
      usedGrace = true;
    } else if (diff > 0) {
      cal.currentStreak = 1;
      cal.lastActiveDate = dateKey;
    }
  }

  cal.bestStreak = Math.max(cal.bestStreak || 0, cal.currentStreak);
  if (!cal.activeDays.includes(dateKey)) {
    cal.activeDays.push(dateKey);
    cal.activeDays.sort();
    if (cal.activeDays.length > 30) {
      cal.activeDays = cal.activeDays.slice(-30);
    }
  }
  return {
    currentStreak: cal.currentStreak,
    bestStreak: cal.bestStreak,
    restGraceAvailable: cal.restGraceAvailable,
    usedGrace,
  };
}

export function getDailyBounties(dateKey = getLocalDateKey()) {
  const rng = makeSeededRng(hashString(`bounties:${dateKey}`));
  const pool = [...DAILY_BOUNTIES_POOL];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, 3);
}

export function evaluateDailyBounties(state, dateKey = getLocalDateKey()) {
  const daily = ensureDailyView(state, dateKey);
  return getDailyBounties(dateKey).map((b) => {
    const progress = Math.min(b.target, b.prog(state, dateKey));
    const claimed = daily.claimedBounties.includes(b.id);
    return {
      ...b,
      progress,
      done: progress >= b.target,
      claimed,
    };
  });
}

export function claimDailyBounty(state, bountyId, dateKey = getLocalDateKey()) {
  const daily = ensureDailyState(state, dateKey);
  const bounties = evaluateDailyBounties(state, dateKey);
  const bounty = bounties.find((b) => b.id === bountyId);
  if (!bounty) return { ok: false, reason: 'unknown' };
  if (bounty.claimed) return { ok: false, reason: 'already-claimed' };
  if (!bounty.done) return { ok: false, reason: 'incomplete' };

  daily.claimedBounties.push(bounty.id);
  state.points += 1;
  const satchelEl = CLASSES[state.cls].el;
  addSatchelCharges(state, satchelEl, 1);

  const lowestEl = EL_KEYS.reduce((minK, k) =>
    state.elements[k].level < state.elements[minK].level ? k : minK, EL_KEYS[0]
  );
  const xpRes = applyElementXP(state, lowestEl, 25);

  return {
    ok: true,
    bounty,
    rewardPoints: 1,
    satchelEl,
    xpEl: lowestEl,
    xpRes,
  };
}

export function getRemainingForages(state, dateKey = getLocalDateKey()) {
  return ensureDailyView(state, dateKey).forageCharges;
}

export function consumeForageCharge(state, dateKey = getLocalDateKey()) {
  const d = ensureDailyState(state, dateKey);
  if (d.forageCharges <= 0) return { ok: false, remaining: 0 };
  d.forageCharges -= 1;
  return { ok: true, remaining: d.forageCharges };
}

export function rechargeForageFromLens(state, dateKey = getLocalDateKey()) {
  const d = ensureDailyState(state, dateKey);
  d.lensForageSteps += 1;
  let recharged = false;
  if (d.lensForageSteps >= 2) {
    d.lensForageSteps = 0;
    if (d.forageCharges < DAILY_FORAGE_CAP) {
      d.forageCharges += 1;
      recharged = true;
    }
  }
  return { recharged, remaining: d.forageCharges };
}

export function computeImageAHash(rgbaData, width, height) {
  if (!rgbaData || !Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return '0000000000000000';
  }
  const lum = new Float64Array(64);
  const counts = new Uint32Array(64);

  for (let y = 0; y < height; y++) {
    const gy = Math.min(7, Math.floor((y * 8) / height));
    for (let x = 0; x < width; x++) {
      const gx = Math.min(7, Math.floor((x * 8) / width));
      const idx = (y * width + x) * 4;
      const g = 0.299 * rgbaData[idx] + 0.587 * rgbaData[idx + 1] + 0.114 * rgbaData[idx + 2];
      const cell = gy * 8 + gx;
      lum[cell] += g;
      counts[cell] += 1;
    }
  }

  let sum = 0;
  for (let i = 0; i < 64; i++) {
    lum[i] = counts[i] ? lum[i] / counts[i] : 0;
    sum += lum[i];
  }
  const avg = sum / 64;

  let hex = '';
  for (let nibble = 0; nibble < 16; nibble++) {
    let val = 0;
    for (let bit = 0; bit < 4; bit++) {
      if (lum[nibble * 4 + bit] >= avg) {
        val |= 1 << (3 - bit);
      }
    }
    hex += val.toString(16);
  }
  return hex;
}

export function hammingDistance(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return 64;
  let dist = 0;
  for (let i = 0; i < a.length; i++) {
    let x = parseInt(a[i], 16) ^ parseInt(b[i], 16);
    while (x) {
      dist += x & 1;
      x >>= 1;
    }
  }
  return dist;
}

export function checkAndRecordPhotoHash(state, hash, dateKey = getLocalDateKey()) {
  const d = ensureDailyState(state, dateKey);
  if (!HEX64_RE.test(hash)) {
    return { duplicate: false, distance: 64 };
  }
  let minDistance = 64;
  for (const prev of d.photoHashes) {
    const dist = hammingDistance(hash, prev);
    if (dist < minDistance) minDistance = dist;
  }
  const duplicate = minDistance <= 6;
  if (!duplicate) {
    d.photoHashes.push(hash);
    if (d.photoHashes.length > 64) d.photoHashes.shift();
  }
  return { duplicate, distance: minDistance };
}

/* ---------------- Satchel, Campfire Alchemy & Gear Perks ---------------- */
export function addSatchelCharges(state, elKey, amount = 1) {
  if (!isPlainObject(state.satchel)) state.satchel = defaultSatchel();
  const prev = state.satchel[elKey] || 0;
  const next = clamp(prev + amount, 0, SATCHEL_MAX);
  state.satchel[elKey] = next;
  return { elKey, prev, next, gained: next - prev };
}

export function canBrewRecipe(state, recipeId) {
  const recipe = RECIPES[recipeId];
  if (!recipe || !isPlainObject(state?.satchel)) return false;
  return Object.entries(recipe.cost).every(([k, req]) => (state.satchel[k] || 0) >= req);
}

export function brewElixir(state, recipeId, dateKey = getLocalDateKey()) {
  const recipe = RECIPES[recipeId];
  if (!recipe) return { ok: false, reason: 'unknown' };
  if (!canBrewRecipe(state, recipeId)) return { ok: false, reason: 'insufficient-ingredients' };

  if (!isPlainObject(state.elixirs)) state.elixirs = defaultElixirs();
  for (const [k, req] of Object.entries(recipe.cost)) {
    state.satchel[k] -= req;
  }
  state.elixirs[recipeId] = (state.elixirs[recipeId] || 0) + 1;
  const daily = ensureDailyState(state, dateKey);
  daily.brews += 1;

  return { ok: true, recipe, count: state.elixirs[recipeId] };
}

export function useTrailElixir(state, recipeId) {
  if (recipeId !== 'sunpetal') return { ok: false, reason: 'battle-only' };
  if (!state?.elixirs || (state.elixirs.sunpetal || 0) <= 0) {
    return { ok: false, reason: 'none-owned' };
  }
  if (!isPlainObject(state.trailBuffs)) state.trailBuffs = { sunpetalCharges: 0 };
  state.elixirs.sunpetal -= 1;
  state.trailBuffs.sunpetalCharges += 2;
  return { ok: true, charges: state.trailBuffs.sunpetalCharges };
}

export function setGearPerk(state, elKey, perkKey) {
  if (!EL_KEYS.includes(elKey) || !Object.hasOwn(GEAR_PERKS[elKey], perkKey)) {
    return { ok: false, reason: 'invalid' };
  }
  if (unlockedTier(state.elements[elKey].level) < 1) {
    return { ok: false, reason: 'locked' };
  }
  if (!isPlainObject(state.gearPerks)) state.gearPerks = defaultPerks();
  state.gearPerks[elKey] = perkKey;
  return { ok: true, elKey, perkKey, perk: GEAR_PERKS[elKey][perkKey] };
}

/* ---------------- Sanctuary Glade & Companions ---------------- */
const SANCTUARY_STAGE_NAMES = [
  'Mossy Campfire',
  'Sapling Crossing',
  'Lantern Shrine',
  'Elder Flowering Glade',
];

export function getSanctuaryProgress(state) {
  const finds = state?.stats?.finds || 0;
  const herbCount = isPlainObject(state?.herbarium) ? Object.keys(state.herbarium).length : 0;
  const trials = Array.isArray(state?.trialsCompleted) ? state.trialsCompleted : [];

  let stage = 0;
  if (finds >= 3 || herbCount >= 3 || trials.length >= 1) stage = 1;
  if (finds >= 8 || herbCount >= 10 || trials.length >= 2) stage = 2;
  if (herbCount >= 20 || trials.length >= 4) stage = 3;

  const companions = [];
  if (finds >= 2 || herbCount >= 2) companions.push('fireflies');
  if (herbCount >= 6 || trials.includes('t_briar')) companions.push('fox');
  if (herbCount >= 12 || trials.includes('t_glade')) companions.push('owl');
  if (herbCount >= 20 || trials.includes('t_crown')) companions.push('fawn');

  return {
    stage,
    stageName: SANCTUARY_STAGE_NAMES[stage],
    companions,
  };
}

/* ---------------- Focus Grove: Concentration Timer & Living Forest ---------------- */
export function ensureForestState(state) {
  if (!state) return defaultForest();
  if (!isPlainObject(state.forest)) {
    state.forest = defaultForest();
  }
  if (!Array.isArray(state.forest.trees)) state.forest.trees = [];
  if (!Number.isInteger(state.forest.totalFocusMinutes) || state.forest.totalFocusMinutes < 0) {
    state.forest.totalFocusMinutes = 0;
  }
  if (!isPlainObject(state.forest.activeSession)) state.forest.activeSession = null;
  return state.forest;
}

export function startFocusSession(state, { speciesId = 'oak_tree', durationMin = 25 } = {}, nowMs = Date.now()) {
  if (!state) return { ok: false, reason: 'invalid-state' };
  const f = ensureForestState(state);
  if (f.activeSession) return { ok: false, reason: 'session-active' };
  const sp = FOREST_SPECIES[speciesId];
  if (!sp) return { ok: false, reason: 'unknown-species' };
  const mins = Number.isInteger(durationMin) && durationMin >= 1 && durationMin <= 180 ? durationMin : 25;
  const session = {
    speciesId,
    startedAt: Number.isFinite(nowMs) ? nowMs : Date.now(),
    durationMin: mins,
    durationMs: mins * 60000,
  };
  f.activeSession = session;
  return { ok: true, session, species: sp };
}

export function getFocusProgress(state, nowMs = Date.now()) {
  const f = state?.forest;
  const s = f?.activeSession;
  if (!s) {
    return {
      active: false,
      speciesId: null,
      durationMin: 0,
      elapsedMs: 0,
      remainingMs: 0,
      pct: 0,
      stage: 0,
      ready: false,
    };
  }
  const now = Number.isFinite(nowMs) ? nowMs : Date.now();
  const elapsedMs = Math.max(0, now - s.startedAt);
  const durationMs = Math.max(60000, s.durationMs || s.durationMin * 60000);
  const remainingMs = Math.max(0, durationMs - elapsedMs);
  const pct = clamp(Math.floor((elapsedMs / durationMs) * 100), 0, 100);
  let stage = 0;
  if (pct >= 100) stage = 3;
  else if (pct >= 60) stage = 2;
  else if (pct >= 25) stage = 1;

  return {
    active: true,
    speciesId: s.speciesId,
    durationMin: s.durationMin,
    elapsedMs,
    remainingMs,
    pct,
    stage,
    ready: remainingMs === 0,
  };
}

export function completeFocusSession(state, nowMs = Date.now(), dateKey = getLocalDateKey()) {
  if (!state) return { ok: false, reason: 'invalid-state' };
  const f = ensureForestState(state);
  const s = f.activeSession;
  if (!s) return { ok: false, reason: 'no-active-session' };
  const prog = getFocusProgress(state, nowMs);
  if (!prog.ready) {
    return { ok: false, reason: 'not-ready', remainingMs: prog.remainingMs };
  }

  const sp = FOREST_SPECIES[s.speciesId] || FOREST_SPECIES.oak_tree;
  const idx = f.trees.length;
  const tree = {
    id: `tree_${Math.floor(nowMs)}_${idx}`,
    speciesId: sp.id,
    durationMin: s.durationMin,
    date: dateKey,
    withered: false,
    side: idx % 2 === 0 ? 'left' : 'right',
    slot: Math.floor(idx / 2),
  };
  f.trees.push(tree);
  while (f.trees.length > MAX_FOREST_TREES) f.trees.shift();
  f.totalFocusMinutes += s.durationMin;
  f.activeSession = null;

  const xpAmount = 20 + s.durationMin * 2;
  const xpResult = applyElementXP(state, sp.el, xpAmount);
  addSatchelCharges(state, sp.el, 1);

  return {
    ok: true,
    tree,
    xpAmount,
    xpResult,
    elKey: sp.el,
  };
}

export function abandonFocusSession(state, nowMs = Date.now(), dateKey = getLocalDateKey()) {
  if (!state) return { ok: false, reason: 'invalid-state' };
  const f = ensureForestState(state);
  const s = f.activeSession;
  if (!s) return { ok: false, reason: 'no-active-session' };

  const sp = FOREST_SPECIES[s.speciesId] || FOREST_SPECIES.oak_tree;
  const idx = f.trees.length;
  const tree = {
    id: `snag_${Math.floor(nowMs)}_${idx}`,
    speciesId: sp.id,
    durationMin: s.durationMin,
    date: dateKey,
    withered: true,
    side: idx % 2 === 0 ? 'left' : 'right',
    slot: Math.floor(idx / 2),
  };
  f.trees.push(tree);
  while (f.trees.length > MAX_FOREST_TREES) f.trees.shift();
  f.activeSession = null;

  return { ok: true, tree };
}

export function getLivingForestLayout(state, nowMs = Date.now()) {
  const leftProps = [
    { kind: 'tree', speciesId: 'pine_tree', stage: 3, withered: false, slotFrac: 0.14, depth: 0.35, scale: 1.4 },
    { kind: 'tree', speciesId: 'oak_tree', stage: 2, withered: false, slotFrac: 0.42, depth: 0.72, scale: 1.75 },
    { kind: 'fern', speciesId: 'pine_tree', stage: 2, withered: false, slotFrac: 0.72, depth: 0.92, scale: 1.0 },
  ];
  const rightProps = [
    { kind: 'tree', speciesId: 'oak_tree', stage: 3, withered: false, slotFrac: 0.84, depth: 0.4, scale: 1.45 },
    { kind: 'tree', speciesId: 'pine_tree', stage: 2, withered: false, slotFrac: 0.56, depth: 0.76, scale: 1.7 },
    { kind: 'mushroom', speciesId: 'lantern_cap', stage: 2, withered: false, slotFrac: 0.28, depth: 0.9, scale: 1.05 },
  ];

  const finds = state?.stats?.finds || 0;
  const streak = state?.calendar?.currentStreak || 0;
  const trials = Array.isArray(state?.trialsCompleted) ? state.trialsCompleted.length : 0;

  // Organic growth from outdoor finds, walk streaks, and sealed trials
  if (finds >= 2) {
    leftProps.push({ kind: 'tree', speciesId: 'cherry_bloom', stage: finds >= 6 ? 3 : 2, withered: false, slotFrac: 0.85, depth: 0.52, scale: 1.3 });
    rightProps.push({ kind: 'tree', speciesId: 'cedar_cairn', stage: finds >= 8 ? 3 : 2, withered: false, slotFrac: 0.18, depth: 0.54, scale: 1.3 });
  }
  if (streak >= 2 || finds >= 5) {
    leftProps.push({ kind: 'lantern', speciesId: 'lantern_cap', stage: 2, withered: false, slotFrac: 0.58, depth: 0.88, scale: 1.0 });
    rightProps.push({ kind: 'lantern', speciesId: 'lantern_cap', stage: 2, withered: false, slotFrac: 0.44, depth: 0.88, scale: 1.0 });
  }
  if (trials >= 1) {
    leftProps.push({ kind: 'tree', speciesId: 'lantern_cap', stage: 3, withered: false, slotFrac: 0.26, depth: 0.82, scale: 1.25 });
    rightProps.push({ kind: 'tree', speciesId: 'cherry_bloom', stage: 3, withered: false, slotFrac: 0.72, depth: 0.84, scale: 1.25 });
  }

  const trees = Array.isArray(state?.forest?.trees) ? state.forest.trees : [];
  let thrivingCount = 0;
  let witheredCount = 0;
  trees.forEach((t, i) => {
    if (t.withered) witheredCount += 1;
    else thrivingCount += 1;
    const list = t.side === 'right' ? rightProps : leftProps;
    const frac = 0.12 + (((t.slot * 29 + i * 17) % 76) / 100);
    const depth = 0.36 + (((i * 23 + t.slot * 11) % 58) / 100);
    list.push({
      kind: 'tree',
      speciesId: t.speciesId,
      stage: t.withered ? 1 : 3,
      withered: Boolean(t.withered),
      slotFrac: frac,
      depth,
      scale: t.withered ? 1.3 : depth > 0.72 ? 1.85 : 1.35,
    });
  });

  const prog = getFocusProgress(state, nowMs);
  let activeTree = null;
  if (prog.active) {
    activeTree = {
      kind: 'tree',
      speciesId: prog.speciesId,
      stage: prog.stage,
      withered: false,
      slotFrac: 0.64,
      depth: 0.96,
      scale: 2.0,
      isActiveFocus: true,
    };
    leftProps.push(activeTree);
  }

  leftProps.sort((a, b) => a.depth - b.depth);
  rightProps.sort((a, b) => a.depth - b.depth);

  return {
    leftProps,
    rightProps,
    activeTree,
    fireflyCount: Math.min(28, 6 + finds + streak * 2 + thrivingCount * 2),
    thrivingCount,
    witheredCount,
    totalMinutes: state?.forest?.totalFocusMinutes || 0,
  };
}

/* ---------------- Trials & Badges ---------------- */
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

export function getClaimableBountyCount(state, dateKey = getLocalDateKey()) {
  if (!state) return 0;
  return evaluateDailyBounties(state, dateKey).filter((b) => b.done && !b.claimed).length;
}

/* ---------------- Vision Label Mapping & Zero-Shot Classification ---------------- */
const NON_NATURE_COMPOUND_LABELS =
  /\b(?:swimming\s+trunks|bathing\s+trunks|timber\s+wolf|wood\s+rabbit|wood\s+pussy|lawn\s+mower|lawn\s+cart|garden\s+cart|wheelbarrow|barrow|sea\s+cucumber|cairn\s+terrier|rock\s+crab|rock\s+lobster|rock\s+beauty|rock\s+python|chrysanthemum\s+dog|tibetan\s+terrier|grass\s+snake|sand\s+viper|vine\s+snake|cliff\s+dwelling|bee\s+eater)\b/i;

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
    /\b(?:dais(?:y|ies)|lady(?:'?s)?[- ]slippers?|ladyslippers?|rapeseed|rose\s?hips?|sunflowers?|dandelions?|popp(?:y|ies)|tulips?|orchids?|roses?|lil(?:y|ies)|lotus(?:es)?|lavender|iris(?:es)?|marigolds?|hibiscus|thistles?|bluebells?|foxgloves?|violets?|peon(?:y|ies)|daffodils?|magnolias?|chrysanthemums?|flowers?|wildflowers?|flowerpots?|petals?|blooms?|blossoms?|bouquets?|(?:straw|black|blue|rasp|cran|elder|mul)?berr(?:y|ies)|pomegranates?|figs?|ladybugs?|ladybeetles?|lady beetles?|ladybirds?|monarchs?|butterfl(?:y|ies)|admirals?|ringlets?|lycaenids?|bees?|honeybees?|bumblebees?)\b/i,
  ],
];

export const ZERO_SHOT_THRESHOLDS = {
  minForagingProb: 0.6,
  minElProb: 0.28,
  minPosSim: 0.185,
  minMargin: 0.02,
  logitScale: 100,
};

export function mapLabelToElement(label) {
  if (typeof label !== 'string' || !label.trim()) return null;
  if (NON_NATURE_COMPOUND_LABELS.test(label)) return null;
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
    const engineName = classification.engine === 'mobilenet' ? 'MobileNetV4' : 'MobileCLIP Vision';
    return `Analyzed on-device by ${engineName} (${label}${pct}).`;
  }
  if (classification && classification.method === 'named') {
    return 'Photographed and named by you in the field.';
  }
  return 'Photographed in the field with an earlier version of the lens.';
}

export function describeRejectedFind(classification) {
  const reason = classification?.reason || 'low-confidence';
  if (reason === 'too-dark') {
    return 'Frame is too dark to spot any natural detail. Step into brighter light and try again.';
  }
  if (reason === 'overexposed') {
    return 'Frame is washed out or overexposed. Point away from glare or bright screens and try again.';
  }
  if (reason === 'blank-or-blurry') {
    return 'Frame is too uniform or out of focus. Hold steady near textured bark, leaves, stones, blooms, or fungi.';
  }
  if (reason === 'non-nature' && classification?.topLabel) {
    return `MobileCLIP Vision saw "${esc(classification.topLabel)}" instead of a wild specimen. Point your lens at bark, foliage, stones, flowers, or fungi.`;
  }
  if (reason === 'non-nature') {
    return 'No natural foraging specimen detected. Aim outdoors at bark, foliage, stones, flowers, or fungi.';
  }
  return 'No clear bark, foliage, stone, bloom, or mushroom stood out in that shot. Move closer to one specimen and try again.';
}

export function analyzePhotoTexture(rgba, width = 48, height = 48) {
  const n = width * height;
  if (!rgba || !rgba.length || width < 2 || height < 2 || rgba.length < n * 4) {
    return {
      usable: false,
      reason: 'blank-or-blurry',
      metrics: { meanLuma: 0, lumaStd: 0, meanSat: 0, edgeEnergy: 0, flatRatio: 1 },
    };
  }

  const lumas = new Float32Array(n);
  let sumL = 0;
  let sumSat = 0;
  for (let i = 0; i < n; i++) {
    const off = i * 4;
    const r = rgba[off] / 255;
    const g = rgba[off + 1] / 255;
    const b = rgba[off + 2] / 255;
    const mx = Math.max(r, g, b);
    const mn = Math.min(r, g, b);
    const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    lumas[i] = l;
    sumL += l;
    sumSat += mx > 0 ? (mx - mn) / mx : 0;
  }

  const meanLuma = sumL / n;
  const meanSat = sumSat / n;
  let varL = 0;
  let edgeSum = 0;
  let edgeCount = 0;
  let flatPairs = 0;
  let hPairs = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const dl = lumas[idx] - meanLuma;
      varL += dl * dl;
      if (x + 1 < width) {
        edgeSum += Math.abs(lumas[idx] - lumas[idx + 1]);
        edgeCount++;
        const a = idx * 4;
        const b = (idx + 1) * 4;
        const maxDiff = Math.max(
          Math.abs(rgba[a] - rgba[b]),
          Math.abs(rgba[a + 1] - rgba[b + 1]),
          Math.abs(rgba[a + 2] - rgba[b + 2])
        );
        if (maxDiff < 6) flatPairs++;
        hPairs++;
      }
      if (y + 1 < height) {
        edgeSum += Math.abs(lumas[idx] - lumas[idx + width]);
        edgeCount++;
      }
    }
  }

  const lumaStd = Math.sqrt(varL / n);
  const edgeEnergy = edgeCount > 0 ? edgeSum / edgeCount : 0;
  const flatRatio = hPairs > 0 ? flatPairs / hPairs : 1;
  const metrics = {
    meanLuma: +meanLuma.toFixed(4),
    lumaStd: +lumaStd.toFixed(4),
    meanSat: +meanSat.toFixed(4),
    edgeEnergy: +edgeEnergy.toFixed(4),
    flatRatio: +flatRatio.toFixed(4),
  };

  let usable = true;
  let reason = 'ok';
  if (meanLuma < 0.055 && lumaStd < 0.045) {
    usable = false;
    reason = 'too-dark';
  } else if (meanLuma > 0.92 && meanSat < 0.12 && lumaStd < 0.06) {
    usable = false;
    reason = 'overexposed';
  } else if (lumaStd < 0.032 || edgeEnergy < 0.018) {
    usable = false;
    reason = 'blank-or-blurry';
  }

  return { usable, reason, metrics };
}

export function evaluateZeroShotEmbedding(
  imageEmbed,
  prompts,
  { texture = null, thresholds = {} } = {}
) {
  if (texture && !texture.usable) {
    return {
      accepted: false,
      method: 'ai',
      engine: 'mobileclip',
      reason: texture.reason,
      elKey: null,
      label: null,
      score: 0,
      topLabel: texture.reason,
    };
  }
  if (!imageEmbed || !imageEmbed.length || !Array.isArray(prompts) || !prompts.length) {
    return {
      accepted: false,
      method: 'ai',
      engine: 'mobileclip',
      reason: 'low-confidence',
      elKey: null,
      label: null,
      score: 0,
      topLabel: null,
    };
  }

  const cfg = { ...ZERO_SHOT_THRESHOLDS, ...thresholds };
  const dim = imageEmbed.length;
  let normSq = 0;
  for (let i = 0; i < dim; i++) normSq += imageEmbed[i] * imageEmbed[i];
  const invNorm = normSq > 0 ? 1 / Math.sqrt(normSq) : 0;
  if (invNorm === 0) {
    return {
      accepted: false,
      method: 'ai',
      engine: 'mobileclip',
      reason: 'low-confidence',
      elKey: null,
      label: null,
      score: 0,
      topLabel: null,
    };
  }

  const sims = new Float64Array(prompts.length);
  let maxScaled = -Infinity;
  for (let p = 0; p < prompts.length; p++) {
    const pv = prompts[p].vec;
    let s = 0;
    const len = Math.min(dim, pv?.length || 0);
    for (let i = 0; i < len; i++) {
      s += imageEmbed[i] * invNorm * pv[i];
    }
    sims[p] = s;
    const scaled = s * cfg.logitScale;
    if (scaled > maxScaled) maxScaled = scaled;
  }

  const exps = new Float64Array(prompts.length);
  let expSum = 0;
  for (let p = 0; p < prompts.length; p++) {
    const e = Math.exp(sims[p] * cfg.logitScale - maxScaled);
    exps[p] = e;
    expSum += e;
  }

  let foragingProb = 0;
  const elProbs = { bark: 0, leaf: 0, stone: 0, bloom: 0, fungus: 0 };
  let bestPos = { sim: -Infinity, prob: 0, label: '', el: null };
  let bestNeg = { sim: -Infinity, prob: 0, label: '' };
  const bestPosByEl = {};

  for (let p = 0; p < prompts.length; p++) {
    const pr = prompts[p];
    const sim = sims[p];
    const prob = expSum > 0 ? exps[p] / expSum : 0;
    if (pr.kind === 'nature' && pr.el) {
      foragingProb += prob;
      elProbs[pr.el] = (elProbs[pr.el] || 0) + prob;
      if (sim > bestPos.sim) bestPos = { sim, prob, label: pr.label, el: pr.el };
      if (!bestPosByEl[pr.el] || sim > bestPosByEl[pr.el].sim) {
        bestPosByEl[pr.el] = { sim, prob, label: pr.label, el: pr.el };
      }
    } else if (sim > bestNeg.sim) {
      bestNeg = { sim, prob, label: pr.label };
    }
  }

  let topEl = EL_KEYS[0];
  let topElProb = -1;
  for (const elKey of EL_KEYS) {
    const prob = elProbs[elKey] || 0;
    if (prob > topElProb) {
      topElProb = prob;
      topEl = elKey;
    }
  }

  const margin = bestPos.sim - bestNeg.sim;
  const chosenPrompt = bestPosByEl[topEl] || bestPos;
  const accepted =
    foragingProb >= cfg.minForagingProb &&
    topElProb >= cfg.minElProb &&
    bestPos.sim >= cfg.minPosSim &&
    margin >= cfg.minMargin;

  if (accepted) {
    return {
      accepted: true,
      method: 'ai',
      engine: 'mobileclip',
      elKey: topEl,
      label: chosenPrompt.label,
      score: +foragingProb.toFixed(4),
      elScore: +topElProb.toFixed(4),
      sim: +bestPos.sim.toFixed(4),
      topLabel: chosenPrompt.label,
      topNegLabel: bestNeg.label || null,
      margin: +margin.toFixed(4),
    };
  }

  return {
    accepted: false,
    method: 'ai',
    engine: 'mobileclip',
    reason: bestNeg.sim >= bestPos.sim ? 'non-nature' : 'low-confidence',
    elKey: null,
    label: null,
    score: +(Number.isFinite(bestNeg.prob) ? bestNeg.prob : 0).toFixed(4),
    topLabel: bestNeg.label || null,
    bestNatureLabel: bestPos.label || null,
    foragingProb: +foragingProb.toFixed(4),
    elScore: +Math.max(0, topElProb).toFixed(4),
    posSim: Number.isFinite(bestPos.sim) ? +bestPos.sim.toFixed(4) : 0,
    negSim: Number.isFinite(bestNeg.sim) ? +bestNeg.sim.toFixed(4) : 0,
    margin: Number.isFinite(margin) ? +margin.toFixed(4) : 0,
  };
}
