/**
 * Hollow Knight x Lord of the Rings deep RPG progression, Lore Tablets, Charms,
 * Blade Reforging, Campfire NPC dialogues, 4-node Region Delves, and Epilogue Oaths
 * for The Verdant Knight: Songs of Aethelgard.
 */
import { ELEMENTS, addSatchelCharges, statOf } from './game-logic.js';

export const BLADE_RANKS = [
  {
    rank: 0,
    name: 'Weathered Ash-Branch',
    atkBonus: 0,
    shardCost: 0,
    satchelCost: {},
    desc: 'A salt-worn walking stave notch-carved at the Border Watch.',
  },
  {
    rank: 1,
    name: 'Briar-Bound Edge',
    atkBonus: 4,
    shardCost: 45,
    satchelCost: { bark: 1, stone: 1 },
    desc: 'Honed over mossy flagstones with ironwood rivets.',
  },
  {
    rank: 2,
    name: 'Khaz-Forged Ironwood',
    atkBonus: 8,
    shardCost: 85,
    satchelCost: { stone: 2, leaf: 1 },
    desc: 'Layered deep-earth basalt edge bound in living elder root.',
  },
  {
    rank: 3,
    name: 'Silver-Bough Blade',
    atkBonus: 13,
    shardCost: 140,
    satchelCost: { bloom: 2, fungus: 2 },
    desc: 'Quenched in starlit fountain dew; hums when Shadow-Rot nears.',
  },
  {
    rank: 4,
    name: 'Pure Sylvan Dawnblade',
    atkBonus: 20,
    shardCost: 220,
    satchelCost: { bark: 2, stone: 2, bloom: 2 },
    desc: 'The Old King’s unbroken reed-blade, annealed beneath both sun and moon.',
  },
];

export const CHARMS = {
  wayward_compass: {
    id: 'wayward_compass',
    name: 'Wayward Compass',
    notches: 1,
    icon: 'trail',
    price: null,
    source: 'Starter heirloom from Alden',
    desc: '+30% Amber Shards from specimens and reveals World Atlas route notes.',
    lore: 'Always points back toward living water when clouds swallow the ridge.',
  },
  thorns_bough: {
    id: 'thorns_bough',
    name: 'Thorns of the Bough',
    notches: 2,
    icon: 'leaf',
    price: 65,
    source: 'Alden the Grey Cartographer',
    desc: 'Begin every battle wrapped in +3 Thorns that lash melee attackers.',
    lore: 'Blackthorn tendrils wake when cold iron threatens their wearer.',
  },
  soul_catcher: {
    id: 'soul_catcher',
    name: 'Soul Catcher Charm',
    notches: 2,
    icon: 'spark',
    price: 85,
    source: 'Alden the Grey Cartographer',
    desc: 'Start battles with +1 Soul and gather +1 extra Soul on Strike.',
    lore: 'Woven by dusk-scholars to hold stray starlight inside a hollow vessel.',
  },
  stalwart_shell: {
    id: 'stalwart_shell',
    name: 'Stalwart Bark-Shell',
    notches: 2,
    icon: 'shield',
    price: null,
    source: 'Briar Crossing Boss Reward',
    desc: '+18 Max HP and start every fight with +4 Guard.',
    lore: 'Petals may scatter, yet the inner oak-ring endures seven winters.',
  },
  mothwing_cloak: {
    id: 'mothwing_cloak',
    name: 'Mothwing Cloak',
    notches: 2,
    icon: 'owl',
    price: null,
    source: 'Moonlit Glade Boss Reward',
    desc: '+15% Foliage skill damage and 20% passive Evade when struck.',
    lore: 'Cut from the pale-silk hush left behind after the Moth-Singers vanished.',
  },
  pale_ring: {
    id: 'pale_ring',
    name: 'Pale Monarch Seal',
    notches: 3,
    icon: 'sword',
    price: 140,
    source: 'Alden the Grey Cartographer',
    desc: '+25% Strike & Skill damage against Region Bosses; inflicts +1 Weaken on crits.',
    lore: 'Carved from white root-bone before the Five Seals fractured.',
  },
  spore_shroom: {
    id: 'spore_shroom',
    name: 'Spore Shroom Bell',
    notches: 1,
    icon: 'fungus',
    price: null,
    source: 'Spore Hollow Boss Reward',
    desc: 'Focus Soul also erupts spores for 8 dmg + 2 Poison to your foe.',
    lore: 'Breathing the slow pulse of the deep hollows turns mercy into defense.',
  },
  quick_focus: {
    id: 'quick_focus',
    name: 'Quick Focus Amber',
    notches: 2,
    icon: 'flame',
    price: null,
    source: 'Orin Milestone (3 Focus Grove Trees)',
    desc: 'Focus Soul costs only 2 Soul and restores 42 HP instead of 28.',
    lore: 'Patience learned while tending young saplings speeds the mending of bone.',
  },
  grey_mark: {
    id: 'grey_mark',
    name: 'Ranger’s Grey Mark',
    notches: 1,
    icon: 'fox',
    price: null,
    source: 'Granite Gate / Alden Ch. 3',
    desc: '+3 bonus power on Region Delve event stat checks and +15% Trial check edge.',
    lore: 'A chalk-sign etched on boundary stones by riders who kept faith.',
  },
  grubsong_acorn: {
    id: 'grubsong_acorn',
    name: 'Songseed Acorn',
    notches: 1,
    icon: 'bark',
    price: null,
    source: 'Orin Milestone (15 Herbarium Plates)',
    desc: 'Gain +1 Soul whenever an enemy deals HP damage to your Knight.',
    lore: 'Even a bruised root hums back into the earth when raindrops gather.',
  },
  dreamshield_petal: {
    id: 'dreamshield_petal',
    name: 'Dreamshield Petal',
    notches: 2,
    icon: 'bloom',
    price: null,
    source: 'Crown of the Old Grove Boss / Orin Ch. 3',
    desc: 'Every 3rd turn in battle weaves a +10 Guard Petal Barrier around you.',
    lore: 'Revolving star-petals forged by guardians who slept through a century.',
  },
  kingsoul_sprout: {
    id: 'kingsoul_sprout',
    name: 'Sylvan Kingsoul',
    notches: 3,
    icon: 'seal',
    price: null,
    source: 'Final Crown Epilogue Oath',
    desc: 'Start battles with +1 Soul and regenerate +1 Soul & +4 HP each turn.',
    lore: 'Unites pale crown-light and dark humus into an unending living vessel.',
  },
};

export const CHARM_KEYS = Object.keys(CHARMS);

export const LORE_TABLETS = [
  {
    id: 'tab_01',
    roman: 'I',
    title: 'Before the Hollowing',
    source: 'Border Stone at Sanctuary Glade',
    quote: 'In the First Sowing, five great roots held the sky above the Weald.',
    text: 'Before the long hush settled over Aethelgard, travelers walked from the Shire-meadows to the Crown Canopy under living lanterns. When the Pale Rot crept up from the under-moss, the Stag-King drove five bronze-bound Seals into the deep roots to buy time for a silent heir.',
  },
  {
    id: 'tab_02',
    roman: 'II',
    title: 'Songs of the Grey Pilgrim',
    source: 'Alden the Grey Cartographer',
    quote: 'Maps are promises that someone returned to tell the road.',
    text: 'Alden walked every sunken milestone before the mist rose. He says the Briar Thornhounds were once loyal herd-dogs of the East Watch, maddened by sap-fever and iron-smell until only steel or gentle song can quiet them.',
  },
  {
    id: 'tab_03',
    roman: 'III',
    title: 'Lineage of the Five Watches',
    source: 'Alden the Grey Cartographer',
    quote: 'Ironwood remembers the axe; oak remembers the rain.',
    text: 'Each order of the Verdant Guard swore by a living element: Oak Sentinels held the gates, Wind Striders carried messages through fog, Earth Breakers hewed ways beneath fallen boulders, Wild Mystics tended seed-banks, and Marrow Wards walked the deepest spore-caves alone.',
  },
  {
    id: 'tab_04',
    roman: 'IV',
    title: 'Where Notches Are Carved',
    source: 'Veyra the Moss-Smith',
    quote: 'A blade strikes once; a well-set charm fights beside your shadow.',
    text: 'Dwarven smiths of the Granite Threshold learned to seat small memory-stones into hollow leather baldric notches. When a Knight rests at a mossy Wayfarer Bench, old oaths etched into those stones reawaken.',
  },
  {
    id: 'tab_05',
    roman: 'V',
    title: 'The Quenching Dew',
    source: 'Veyra the Moss-Smith',
    quote: 'Never hurry star-iron with roaring bellows.',
    text: 'Veyra tempers blades not in coal-smoke alone, but in cold dew gathered from living leaves and lichen-water. Amber Shards carry the resinous heat of ancient pines felled long before the Rot began.',
  },
  {
    id: 'tab_06',
    roman: 'VI',
    title: 'Of Vessels and Pale Focus',
    source: 'Orin the Dream-Keeper',
    quote: 'Fill the quiet hollow within, and pain forgets where to strike.',
    text: 'What the scholars call Soul is simply unbroken attention held inside the chest. By striking rhythmically in battle or tending patient saplings in the Focus Grove, a Wanderer gathers enough light to knit torn flesh.',
  },
  {
    id: 'tab_07',
    roman: 'VII',
    title: 'The Silk-Winged Rememberers',
    source: 'Orin the Dream-Keeper',
    quote: 'Only the moths still sing the Stag-King’s true name.',
    text: 'Long ago the Moth-Seers chose silence so the Weald would never grow greedy for golden rings or jeweled crowns. Those who clear their heads through stillness hear the rustle of their cloaks along midnight paths.',
  },
  {
    id: 'tab_08',
    roman: 'VIII',
    title: 'Oath of Briar Crossing',
    source: 'Briar Crossing Waystone',
    quote: 'Cut only what strikes first; step lightly past the nest.',
    text: 'At the edge of the cultivated meadows, brambles arched upward in a single night to bar all carts from entering the outer woods. Beneath the thorns, hunters still leave salted acorns on flat stones for the hounds.',
  },
  {
    id: 'tab_09',
    roman: 'IX',
    title: 'Doors Beneath the Crag',
    source: 'Granite Gate Pillar',
    quote: 'Speak softly, stone listens slower than leaf.',
    text: 'When the Dwarven delvers closed the upper quarry before the Siege of Grey-Fell, they bound moss-covered basalt sentinels to keep plunderers out. Even now, rune-chisels glow whenever honest steel salutes the lintel.',
  },
  {
    id: 'tab_10',
    roman: 'X',
    title: 'The Lanterned Glade',
    source: 'Moonlit Glade Pedestal',
    quote: 'Look not at the double moon, keep both boots on silver gravel.',
    text: 'Moon-pollen drifts endlessly down through the western boughs, luring weary rangers into endless circles. Wayfarers who carry an honest lantern or tend live blooms walk straight through every mirage.',
  },
  {
    id: 'tab_11',
    roman: 'XI',
    title: 'Hymn of the Mycelial Deep',
    source: 'Spore Hollow Cairn',
    quote: 'Nothing dies in Aethelgard that the white threads cannot remake.',
    text: 'Below the root-vaults, the Spore-Mother’s golden caps digest fallen trunks and rusted mail alike. Even the pale sickness halted at her damp borders, for fungi fear neither dark nor slow centuries.',
  },
  {
    id: 'tab_12',
    roman: 'XII',
    title: 'The Last Antler-Crown',
    source: 'High Canopy Throne-Stone',
    quote: 'Heavy sits the crown woven from living horn and autumn gold.',
    text: 'The Elder Antler Guardian waited five hundred autumns on the sunlit summit for an heir strong enough in all five elements to renew the Root-Seals. No tyrant may bear that crown; only one who walked the earth and knew its smallest mosses.',
  },
  {
    id: 'tab_13',
    roman: 'XIII',
    title: 'Wayfarer Benches of the Old Road',
    source: 'Restbench Engraving',
    quote: 'Lay down pack and blade; let the mossy stone carry the watch.',
    text: 'Every half-league from the Border Watch to the Canopy, stonemasons set wide mossy benches beside clear springs. To pause there is not retreat, for heroes forge strength in stillness as well as storm.',
  },
  {
    id: 'tab_14',
    roman: 'XIV',
    title: 'Rings of the Growing Grove',
    source: 'Focus Grove Chronicle',
    quote: 'Every quiet hour plants another sentinel against the ash.',
    text: 'Ancient chronicles measure years not by kings, but by the rings of trees raised through patient vigils. Where barren snags mark broken vows, living sakura and cedar spires shelter wandering fireflies.',
  },
  {
    id: 'tab_15',
    roman: 'XV',
    title: 'Song of the Fourth Sowing',
    source: 'Oath upon the Canopy Crown',
    quote: 'The roots awaken; small hands renew what great kings could only seal.',
    text: 'With all five seals lifted and a new Oath sworn upon the Crown of the Old Grove, green shoots pierce the fallen stones of Aethelgard. The long twilight yields at last to an open trail beneath wide stars.',
  },
];

export const NPCS = {
  alden: {
    id: 'alden',
    name: 'Alden the Grey',
    title: 'Cartographer of the Hollowed Weald',
    portrait: 'art/px-npc-alden.png',
    role: 'Chronicle Guide & Charm Peddler',
    dialogues: [
      {
        title: 'Of Shadows in the Weald',
        speech:
          'Ah, a fresh cloak on the sunken road. Long since the Stag-King sealed the five root-gates against the Pale Rot. Take my old Wayward Compass, keep your eyes on bark and leaf, and bring back Amber Shards if you wish older charms.',
        tabletId: 'tab_02',
      },
      {
        title: 'The Five Ancient Watches',
        speech:
          'See how the brambles remember your footsteps? Oak Sentinels, Wind Striders, Earth Breakers, Wild Mystics, and Marrow Wards once patrolled this whole valley together. Seal the Granite Gate and even the mountain dwarves will stir in their halls.',
        tabletId: 'tab_03',
      },
      {
        title: 'Gift of the Grey Road',
        speech:
          'You carry the quiet steadiness of true Wayfarers. Take this chalk-etched Ranger’s Grey Mark, notched for pathfinders who read lichen and wind before drawing steel.',
        tabletId: 'tab_13',
        charmReward: 'grey_mark',
      },
    ],
  },
  veyra: {
    id: 'veyra',
    name: 'Veyra the Moss-Smith',
    title: 'Khaz-Master of Root & Anvil',
    portrait: 'art/px-npc-veyra.png',
    role: 'Blade Reforging & Hearth Craft',
    dialogues: [
      {
        title: 'Fire Under Quiet Stones',
        speech:
          'Hmph. Another ranger swinging an ash stave at thornhounds. Bring me Amber Shards and gathered Bark or Stone from your satchel, and I will wake real edge into your blade.',
        tabletId: 'tab_04',
      },
      {
        title: 'The Cold-Dew Quench',
        speech:
          'High elves used frost-water; my kin forge with root-sap and granite sparks. Each reforging adds lasting Strike and Skill weight without dulling your swiftness.',
        tabletId: 'tab_05',
      },
      {
        title: 'Of Unbroken Steel',
        speech:
          'Four times a reed-blade may be reborn on mossy stone, until its spine rings like dawn bells across the Canopy. Keep gathering under open sky, Knight.',
        tabletId: 'tab_09',
      },
    ],
  },
  orin: {
    id: 'orin',
    name: 'Orin the Dream-Keeper',
    title: 'Last Listener of the Moth-Singers',
    portrait: 'art/px-npc-orin.png',
    role: 'Soul Vessels & Herbarium Milestones',
    dialogues: [
      {
        title: 'The Vessel Within',
        speech:
          'Little shadow, do you hear how strikes echo inside a calm chest? That luminous pulse is Soul. Gather it with brave blows, then hold Focus to mend torn marrow mid-battle.',
        tabletId: 'tab_06',
      },
      {
        title: 'Patience of Growing Bark',
        speech:
          'Every sapling raised in the Focus Grove strengthens the outer forest against decay. Raise three thriving trees in quiet stillness and claim my Quick Focus Amber.',
        tabletId: 'tab_07',
      },
      {
        title: 'Where Dreams Take Root',
        speech:
          'Sixteen species in your Herbarium, fifteen tablets etched on stone, and the Crown itself beckoning high above the spores. When you stand before the Elder Guardian, let your Dreamshield Petal turn beside you.',
        tabletId: 'tab_14',
        charmReward: 'dreamshield_petal',
      },
    ],
  },
};

export const MAP_SANCTUARY_POS = { x: 76, y: 192 };

export const CHARM_SYNERGIES = [
  {
    id: 'toxic_bloom',
    name: 'Sporeburst Focus',
    charms: ['spore_shroom', 'quick_focus'],
    desc: 'Focus Soul erupts wild spores for 14 dmg and +4 Poison.',
  },
  {
    id: 'shadow_siphon',
    name: 'Moth-Soul Dance',
    charms: ['soul_catcher', 'mothwing_cloak'],
    desc: 'Every Evade dodge restores +1 Soul and +4 HP.',
  },
  {
    id: 'iron_bramble',
    name: 'Thornwall Bastion',
    charms: ['stalwart_shell', 'thorns_bough'],
    desc: 'Start every battle with +4 extra Guard and +2 extra Thorns.',
  },
  {
    id: 'kings_reckoning',
    name: 'Monarch’s Edge',
    charms: ['pale_ring', 'kingsoul_sprout'],
    desc: 'Weald-Blast deals +30% Soul dmg and inflicts +1 Weaken.',
  },
];

export const PANTHEON_BINDINGS = {
  no_elixirs: {
    id: 'no_elixirs',
    name: 'Binding of Fasts',
    desc: 'Alchemy elixirs are sealed during Pantheon battles.',
  },
  three_notches: {
    id: 'three_notches',
    name: 'Binding of Charms',
    desc: 'Only your first 3 Charm Notches remain active.',
  },
  ascended: {
    id: 'ascended',
    name: 'Binding of Guardians',
    desc: 'Every Pantheon Guardian rises with +35% HP and +20% ATK.',
  },
};

export const REALM_REGIONS = [
  {
    id: 't_briar',
    order: 1,
    name: 'Region I: Briar Crossing',
    subtitle: 'Sunken Hedgerows & Moss-Bound Tollgate',
    biome: 'briar',
    arenaBg: 'art/px-arena-briar.png',
    mapPos: { x: 168, y: 162 },
    recommendedPower: 42,
    loreIntro:
      'Thick blackthorn arches lean over broken wagon ruts. Yellow eyes blink behind dew-heavy ferns where ancient watch-hounds still guard an empty gate.',
    skirmish: {
      name: 'Bramble Stalker',
      title: 'Thorn-Wreathed Scout',
      sprite: 'art/px-mob-briar.png',
      biome: 'briar',
      arenaBg: 'art/px-arena-briar.png',
      hp: 46,
      atk: 8,
      shards: 22,
      featuredEl: 'bark',
      intents: [
        { key: 'snarl', label: 'Brambleshred', kind: 'attack', mult: 1.0 },
        { key: 'crouch', label: 'Thorn Bark', kind: 'guard', guard: 6, thorns: 1 },
      ],
    },
    roadEvent: {
      title: 'The Moss-Choked Milestone',
      prompt:
        'A lantern post tilts beside a knotted thicket. Silver sap oozes across three bronze runes while rustling paws circle in the brush.',
      choices: [
        {
          id: 'briar_check_def',
          label: 'Brace Oak Shield & Clear Brambles (DEF Check)',
          stat: 'bark',
          dc: 18,
          success: { shards: 24, tabletId: 'tab_08', note: 'You part the living thorns unhurt and uncover an engraved Boundary Tablet.' },
          fail: { hpLoss: 8, shards: 12, note: 'Thorns scratch past your greaves (-8 HP), yet you salvage Amber Shards.' },
        },
        {
          id: 'briar_check_dex',
          label: 'Creep Along Canopy Boughs (DEX Check)',
          stat: 'leaf',
          dc: 18,
          success: { shards: 20, startSoul: 2, note: 'Silent as wind-smoke, you slip past the scouts with +2 Soul gathered.' },
          fail: { hpLoss: 6, shards: 10, note: 'A dry branch snaps (-6 HP), alerting the thicket scouts.' },
        },
        {
          id: 'briar_safe',
          label: 'Leave Salted Acorns & Skirt the Ditch (Safe)',
          stat: null,
          dc: 0,
          success: { shards: 12, heal: 8, note: 'Old hunter courtesy calms your breath (+8 HP, +12 Shards).' },
        },
      ],
    },
    benchEvent: {
      title: 'Tollkeeper’s Mossy Bench',
      prompt: 'Rain drips quietly down an ivy-draped stone bench overlooking the Briar Thornhound’s den.',
      choices: [
        {
          id: 'bench_rest',
          label: 'Rest & Bind Wounds (Full HP Restore)',
          effect: { fullHeal: true, note: 'You catch your breath on the cool stone bench. Full HP restored.' },
        },
        {
          id: 'bench_focus',
          label: 'Meditate by the Lantern (+3 Soul + Unlock Lore)',
          effect: { startSoul: 3, tabletId: 'tab_08', note: 'Quiet resonance fills your Vessel (+3 Soul) and reveals an ancient inscription.' },
        },
        {
          id: 'bench_cache',
          label: 'Pry Loose Mortar Cache (+28 Shards & +1 Bark Pouch)',
          effect: { shards: 28, satchelEl: 'bark', note: 'Tucked beneath dry moss glints a pouch of old trade Amber (+28 Shards).' },
        },
      ],
    },
    bossReward: {
      shards: 45,
      charmId: 'stalwart_shell',
      tabletId: 'tab_08',
    },
  },
  {
    id: 't_granite',
    order: 2,
    name: 'Region II: Granite Gate',
    subtitle: 'Runed Quarries & Dwarven Lintels',
    biome: 'granite',
    arenaBg: 'art/px-arena-granite.png',
    mapPos: { x: 268, y: 122 },
    recommendedPower: 54,
    loreIntro:
      'Chiseled slate steps climb between echoing ravines. Lantern-pillars stand cold along the threshold where granite golems still test every passing oath.',
    skirmish: {
      name: 'Slate Shard-Sentinel',
      title: 'Runed Quarry Construct',
      sprite: 'art/px-mob-granite.png',
      biome: 'granite',
      arenaBg: 'art/px-arena-granite.png',
      hp: 68,
      atk: 10,
      shards: 28,
      featuredEl: 'stone',
      intents: [
        { key: 'bash', label: 'Chisel Swing', kind: 'attack', mult: 1.0 },
        { key: 'ward', label: 'Slate Shell', kind: 'guard', guard: 9, thorns: 0 },
      ],
    },
    roadEvent: {
      title: 'The Collapsed Khaz Lintels',
      prompt: 'A fallen keystone seals a forgotten side-alcove etched with dwarven anvil-sigils.',
      choices: [
        {
          id: 'granite_str',
          label: 'Heave the Basalt Keystone Clear (STR Check)',
          stat: 'stone',
          dc: 22,
          success: { shards: 32, satchelEl: 'stone', note: 'Muscle and leverage roll the stone aside (+32 Shards, +1 Stone Pouch).' },
          fail: { hpLoss: 10, shards: 14, note: 'Dust and pebbles bruise your shoulders (-10 HP), though Amber tumbles free.' },
        },
        {
          id: 'granite_wis',
          label: 'Decipher Forge-Glyphs on the Arch (WIS Check)',
          stat: 'bloom',
          dc: 20,
          success: { shards: 24, tabletId: 'tab_09', startSoul: 2, note: 'The lintel hums gently, pouring +2 Soul into your Vessel.' },
          fail: { hpLoss: 5, shards: 12, note: 'A static rune jolts your fingertips (-5 HP).' },
        },
        {
          id: 'granite_safe',
          label: 'Climb the Timber Scaffolding (Safe)',
          stat: null,
          dc: 0,
          success: { shards: 16, heal: 10, note: 'You skirt the rubble cleanly and bind scrapes (+10 HP, +16 Shards).' },
        },
      ],
    },
    benchEvent: {
      title: 'Dwarven Mason Bench',
      prompt: 'Wide hewn granite slabs flank an unlit brazier before the Moss Granite Golem’s bridge.',
      choices: [
        {
          id: 'bench_rest',
          label: 'Rest Beside the Cool Hearth (Full HP Restore)',
          effect: { fullHeal: true, note: 'Deep stone silence steadies your pulse. Full HP restored.' },
        },
        {
          id: 'bench_focus',
          label: 'Trace the Chiseled Tablet (+3 Soul + Unlock Lore)',
          effect: { startSoul: 3, tabletId: 'tab_09', note: 'Ancient quarry songs echo into your Vessel (+3 Soul).' },
        },
        {
          id: 'bench_cache',
          label: 'Gather Quarry Amber Seam (+34 Shards & +1 Stone Pouch)',
          effect: { shards: 34, satchelEl: 'stone', note: 'You chip warm fossilized resin from the archway (+34 Shards).' },
        },
      ],
    },
    bossReward: {
      shards: 55,
      charmId: 'grey_mark',
      tabletId: 'tab_09',
    },
  },
  {
    id: 't_glade',
    order: 3,
    name: 'Region III: Moonlit Glade',
    subtitle: 'Silver-Birch Mirrors & Moth Mist',
    biome: 'glade',
    arenaBg: 'art/px-arena-glade.png',
    mapPos: { x: 374, y: 176 },
    recommendedPower: 66,
    loreIntro:
      'Pale moonbeams slant through silver birch trunks without casting shadows. Ghost-white moths swirl above sunken sundials waiting for dreamers.',
    skirmish: {
      name: 'Dusk-Pollen Weaver',
      title: 'Gossamer Ambush Moth',
      sprite: 'art/px-mob-glade.png',
      biome: 'glade',
      arenaBg: 'art/px-arena-glade.png',
      hp: 86,
      atk: 12,
      shards: 34,
      featuredEl: 'bloom',
      intents: [
        { key: 'flutter', label: 'Silver Lash', kind: 'attack', mult: 1.0 },
        { key: 'haze', label: 'Pollen Haze', kind: 'afflict', mult: 0.65, weaken: 1 },
      ],
    },
    roadEvent: {
      title: 'The Ring of Pale Mushrooms',
      prompt: 'A perfect circle of silver-capped blooms pulses in slow rhythm across your trail.',
      choices: [
        {
          id: 'glade_wis',
          label: 'Name Each True Star Through the Mist (WIS Check)',
          stat: 'bloom',
          dc: 24,
          success: { shards: 34, startSoul: 2, tabletId: 'tab_10', note: 'The illusion parts like silk! +2 Soul & Tablet unlocked.' },
          fail: { hpLoss: 10, shards: 15, note: 'False moonlight saps your warmth (-10 HP).' },
        },
        {
          id: 'glade_dex',
          label: 'Dash Past Before the Pollen Settles (DEX Check)',
          stat: 'leaf',
          dc: 24,
          success: { shards: 30, satchelEl: 'leaf', note: 'Clean footwork leaves the mirage spinning behind (+30 Shards, +1 Leaf Pouch).' },
          fail: { hpLoss: 8, shards: 14, note: 'Mist stings your lungs (-8 HP) before you clear the ring.' },
        },
        {
          id: 'glade_safe',
          label: 'Wait for a Real Breeze to Part the Fog (Safe)',
          stat: null,
          dc: 0,
          success: { shards: 18, heal: 14, note: 'Calm patience steadies your spirit (+14 HP, +18 Shards).' },
        },
      ],
    },
    benchEvent: {
      title: 'Moth-Singer Waystone Bench',
      prompt: 'Translucent moths perch silently along an ivy-woven wooden bench beside the sundial clearing.',
      choices: [
        {
          id: 'bench_rest',
          label: 'Slumber Beneath Silver Leaves (Full HP Restore)',
          effect: { fullHeal: true, note: 'Soft wingbeats soothe every ache. Full HP restored.' },
        },
        {
          id: 'bench_focus',
          label: 'Drink Quiet Moonlight (+3 Soul + Unlock Lore)',
          effect: { startSoul: 3, tabletId: 'tab_10', note: 'Pale starlight gathers effortlessly (+3 Soul).' },
        },
        {
          id: 'bench_cache',
          label: 'Harvest Dew-Crystal Basin (+40 Shards & +1 Bloom Pouch)',
          effect: { shards: 40, satchelEl: 'bloom', note: 'Moon-cured amber beads rest in the basin (+40 Shards).' },
        },
      ],
    },
    bossReward: {
      shards: 70,
      charmId: 'mothwing_cloak',
      tabletId: 'tab_10',
    },
  },
  {
    id: 't_hollow',
    order: 4,
    name: 'Region IV: Spore Hollow',
    subtitle: 'Luminous Root-Caverns & Golden Caps',
    biome: 'hollow',
    arenaBg: 'art/px-arena-hollow.png',
    mapPos: { x: 468, y: 118 },
    recommendedPower: 78,
    loreIntro:
      'Descending stairs carved straight into ancient oak taproots lead to damp vaults lit only by giant glowing fungi and whispering underground streams.',
    skirmish: {
      name: 'Mire-Cap Crawler',
      title: 'Mycelial Vault Sentinel',
      sprite: 'art/px-mob-hollow.png',
      biome: 'hollow',
      arenaBg: 'art/px-arena-hollow.png',
      hp: 108,
      atk: 14,
      shards: 40,
      featuredEl: 'fungus',
      intents: [
        { key: 'lash', label: 'Tendril Whip', kind: 'attack', mult: 1.0 },
        { key: 'puff', label: 'Damp Spore', kind: 'afflict', mult: 0.7, poison: 2 },
      ],
    },
    roadEvent: {
      title: 'The Bioluminescent Ravine',
      prompt: 'A chasm brimful of thick golden spores blocks the root-stairway downward.',
      choices: [
        {
          id: 'hollow_end',
          label: 'Hold Breath & Tread the Lichen Crossing (END Check)',
          stat: 'fungus',
          dc: 28,
          success: { shards: 42, satchelEl: 'fungus', note: 'Steady lungs carry you past the drifting veil (+42 Shards, +1 Fungus Pouch).' },
          fail: { hpLoss: 12, shards: 18, note: 'Spore-cough racks your ribs (-12 HP), yet you reach solid root.' },
        },
        {
          id: 'hollow_def',
          label: 'Raise Shield Against Falling Cap-Slabs (DEF Check)',
          stat: 'bark',
          dc: 26,
          success: { shards: 36, tabletId: 'tab_11', note: 'You deflect crumbling shelf-fungi and read an ancient mycelial hymn.' },
          fail: { hpLoss: 10, shards: 16, note: 'Heavy damp timber clips your pauldron (-10 HP).' },
        },
        {
          id: 'hollow_safe',
          label: 'Trace the Side-Root Ledge Slowly (Safe)',
          stat: null,
          dc: 0,
          success: { shards: 22, heal: 16, note: 'Slow vigilance keeps every footing true (+16 HP, +22 Shards).' },
        },
      ],
    },
    benchEvent: {
      title: 'Mycelial Shrine Bench',
      prompt: 'A dry toadstool canopy shelters a carved slate bench above the Sporecap Wyrm’s pool.',
      choices: [
        {
          id: 'bench_rest',
          label: 'Catch Breath Beside Warm Fungi (Full HP Restore)',
          effect: { fullHeal: true, note: 'Earth-warmth knits bruised ribs cleanly. Full HP restored.' },
        },
        {
          id: 'bench_focus',
          label: 'Attune to the Root-Chorus (+3 Soul + Unlock Lore)',
          effect: { startSoul: 3, tabletId: 'tab_11', note: 'Deep cavern resonance fills your Vessel (+3 Soul).' },
        },
        {
          id: 'bench_cache',
          label: 'Tap Golden Resin Root (+46 Shards & +1 Fungus Pouch)',
          effect: { shards: 46, satchelEl: 'fungus', note: 'Ancient subterranean amber fills your pouch (+46 Shards).' },
        },
      ],
    },
    bossReward: {
      shards: 85,
      charmId: 'spore_shroom',
      tabletId: 'tab_11',
    },
  },
  {
    id: 't_crown',
    order: 5,
    name: 'Region V: Crown of the Old Grove',
    subtitle: 'Sunlit Canopy Summit & Sovereign Throne',
    biome: 'crown',
    arenaBg: 'art/px-arena-crown.png',
    mapPos: { x: 526, y: 66 },
    recommendedPower: 210,
    loreIntro:
      'High above the mist, golden oak boughs weave a cathedral open to wind and stars. Here waits the Elder Antler Guardian beside the First Seal.',
    skirmish: {
      name: 'Crownplate Stag-Guard',
      title: 'High-Bough Herald',
      sprite: 'art/px-mob-crown.png',
      biome: 'crown',
      arenaBg: 'art/px-arena-crown.png',
      hp: 136,
      atk: 17,
      shards: 52,
      featuredEl: 'bark',
      intents: [
        { key: 'horn', label: 'Gilded Gore', kind: 'attack', mult: 1.05 },
        { key: 'aegis', label: 'Canopy Ward', kind: 'guard', guard: 12, thorns: 2 },
      ],
    },
    roadEvent: {
      title: 'The Root-Steps of Kings',
      prompt: 'Five weathered banners flutter along the spiral stair leading up through golden clouds.',
      choices: [
        {
          id: 'crown_str',
          label: 'Lift the Fallen Standard-Pole Upright (STR Check)',
          stat: 'stone',
          dc: 34,
          success: { shards: 55, startSoul: 3, note: 'Sunlight catches the restored banner! +3 Soul & +55 Shards.' },
          fail: { hpLoss: 14, shards: 24, note: 'The heavy bronze strains your arm (-14 HP), though the banner holds.' },
        },
        {
          id: 'crown_wis',
          label: 'Recite the Five Elements’ True Names (WIS Check)',
          stat: 'bloom',
          dc: 34,
          success: { shards: 48, tabletId: 'tab_12', note: 'The canopy wind answers in unison, revealing the Stag-King’s memory.' },
          fail: { hpLoss: 10, shards: 20, note: 'Gale gusts bite your face (-10 HP) as words scatter.' },
        },
        {
          id: 'crown_safe',
          label: 'Bow Once & Ascend Slowly (Safe)',
          stat: null,
          dc: 0,
          success: { shards: 28, heal: 22, note: 'Humble composure restores vigor before the throne (+22 HP, +28 Shards).' },
        },
      ],
    },
    benchEvent: {
      title: 'Summit Throne-Bench',
      prompt: 'Carved from white oak beneath open heaven, the final bench faces the Sovereign of the Canopy.',
      choices: [
        {
          id: 'bench_rest',
          label: 'Rest Beneath the Sunlit Crown (Full HP Restore)',
          effect: { fullHeal: true, note: 'Both blade and heart stand whole. Full HP restored.' },
        },
        {
          id: 'bench_focus',
          label: 'Draw the Canopy Light Within (+4 Soul + Unlock Lore)',
          effect: { startSoul: 4, tabletId: 'tab_12', note: 'A radiant tide fills your Vessel (+4 Soul).' },
        },
        {
          id: 'bench_cache',
          label: 'Gather Sovereign Amber Tribute (+60 Shards & +1 Bloom Pouch)',
          effect: { shards: 60, satchelEl: 'bloom', note: 'Royal resin offerings shimmer in the stone hollow (+60 Shards).' },
        },
      ],
    },
    bossReward: {
      shards: 130,
      charmId: 'dreamshield_petal',
      tabletId: 'tab_12',
    },
  },
];

export const EPILOGUE_OATHS = [
  {
    id: 'seal_vessel',
    title: 'Oath of the Hollow Vessel',
    subtitle: 'Take the Stag-King’s Burden Inside Yourself',
    lore: 'Like a silent vessel descending to the black root-vaults, you bind the Pale Rot behind unbroken bark so the meadows above may bloom untouched.',
    charmId: 'kingsoul_sprout',
    badgeTitle: 'Bearer of the Sealed Root',
  },
  {
    id: 'shatter_dream',
    title: 'Oath of the Shattered Crown',
    subtitle: 'Break the Golden Seal & Scatter Its Ashes to Rain',
    lore: 'Following the counsel of the Moth-Singers, you splinter the ancient crown into living moss and let rain wash every old sorrow from the soil.',
    charmId: 'kingsoul_sprout',
    badgeTitle: 'Breaker of the Pale Crown',
  },
  {
    id: 'fourth_age',
    title: 'Oath of the Fourth Sowing',
    subtitle: 'Reforge the Five Watches & Open the High Road',
    lore: 'Beside Alden, Veyra, and Orin, you plant a living crown-sapling at the Summit, ushering in the Fourth Sowing of open trails and shared hearths.',
    charmId: 'kingsoul_sprout',
    badgeTitle: 'Herald of the Fourth Sowing',
  },
];

export function ensureRpgState(state) {
  if (!state) return null;
  if (!state.rpg || typeof state.rpg !== 'object') {
    state.rpg = {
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
  const r = state.rpg;
  if (!Number.isInteger(r.shards) || r.shards < 0) r.shards = 25;
  if (!Number.isInteger(r.bladeRank) || r.bladeRank < 0 || r.bladeRank > 4) r.bladeRank = 0;
  if (!Array.isArray(r.charmsOwned)) r.charmsOwned = ['wayward_compass'];
  if (!Array.isArray(r.charmsEquipped)) r.charmsEquipped = ['wayward_compass'];
  if (!Array.isArray(r.loreUnlocked)) r.loreUnlocked = ['tab_01'];
  if (!r.loreUnlocked.includes('tab_01')) r.loreUnlocked.unshift('tab_01');
  if (!r.npcProgress || typeof r.npcProgress !== 'object') r.npcProgress = { alden: 0, veyra: 0, orin: 0 };
  if (!Number.isInteger(r.delvesCleared) || r.delvesCleared < 0) r.delvesCleared = 0;
  if (!Number.isInteger(r.pantheonBest) || r.pantheonBest < 0 || r.pantheonBest > 5) r.pantheonBest = 0;
  if (typeof r.pantheonCleared !== 'boolean') r.pantheonCleared = false;
  if (!Array.isArray(r.pantheonBindingsCleared)) r.pantheonBindingsCleared = [];
  if (r.seasonOverride === undefined) r.seasonOverride = null;
  if (!r.audioPrefs || typeof r.audioPrefs !== 'object') {
    r.audioPrefs = { music: true, sfx: true, ambience: true };
  }
  if (typeof r.deepFocus !== 'boolean') r.deepFocus = false;
  return r;
}

export function getRegionById(regionId) {
  return REALM_REGIONS.find((r) => r.id === regionId) || null;
}

export function addShards(state, amount) {
  const r = ensureRpgState(state);
  if (!r || !Number.isFinite(amount) || amount <= 0) return 0;
  const gain = Math.max(1, Math.round(amount));
  r.shards += gain;
  return gain;
}

export function getMaxNotches(state) {
  const seals = Array.isArray(state?.trialsCompleted) ? state.trialsCompleted.length : 0;
  const thriving = Array.isArray(state?.forest?.trees)
    ? state.forest.trees.filter((t) => !t.withered).length
    : 0;
  return Math.min(10, 4 + seals + (thriving >= 3 ? 1 : 0));
}

export function getUsedNotches(state) {
  const eq = state?.rpg?.charmsEquipped || [];
  return eq.reduce((sum, id) => sum + (CHARMS[id]?.notches || 0), 0);
}

export function hasCharm(state, charmId) {
  return Boolean(state?.rpg?.charmsEquipped?.includes(charmId));
}

export function unlockCharm(state, charmId) {
  const r = ensureRpgState(state);
  if (!r || !Object.hasOwn(CHARMS, charmId)) return false;
  if (!r.charmsOwned.includes(charmId)) {
    r.charmsOwned.push(charmId);
    return true;
  }
  return false;
}

export function toggleCharm(state, charmId) {
  const r = ensureRpgState(state);
  const charm = CHARMS[charmId];
  if (!r || !charm) return { ok: false, reason: 'unknown' };
  if (!r.charmsOwned.includes(charmId)) return { ok: false, reason: 'not-owned' };

  const idx = r.charmsEquipped.indexOf(charmId);
  if (idx >= 0) {
    r.charmsEquipped.splice(idx, 1);
    return { ok: true, equipped: false, usedNotches: getUsedNotches(state), maxNotches: getMaxNotches(state) };
  }
  const used = getUsedNotches(state);
  const maxN = getMaxNotches(state);
  if (used + charm.notches > maxN) {
    return { ok: false, reason: 'not-enough-notches', needed: charm.notches, free: maxN - used };
  }
  r.charmsEquipped.push(charmId);
  return { ok: true, equipped: true, usedNotches: used + charm.notches, maxNotches: maxN };
}

export function buyCharm(state, charmId) {
  const r = ensureRpgState(state);
  const charm = CHARMS[charmId];
  if (!r || !charm || !charm.price) return { ok: false, reason: 'not-for-sale' };
  if (r.charmsOwned.includes(charmId)) return { ok: false, reason: 'already-owned' };
  if (r.shards < charm.price) return { ok: false, reason: 'insufficient-shards', cost: charm.price };

  r.shards -= charm.price;
  r.charmsOwned.push(charmId);
  const freeNotches = getMaxNotches(state) - getUsedNotches(state);
  if (freeNotches >= charm.notches) {
    r.charmsEquipped.push(charmId);
  }
  return { ok: true, charm, autoEquipped: r.charmsEquipped.includes(charmId) };
}

export function canReforgeBlade(state) {
  const r = ensureRpgState(state);
  if (!r || r.bladeRank >= BLADE_RANKS.length - 1) return { can: false, reason: 'max-rank', next: null };
  const next = BLADE_RANKS[r.bladeRank + 1];
  if (r.shards < next.shardCost) return { can: false, reason: 'insufficient-shards', next };
  for (const [el, req] of Object.entries(next.satchelCost)) {
    if ((state.satchel?.[el] || 0) < req) {
      return { can: false, reason: 'insufficient-satchel', missingEl: el, next };
    }
  }
  return { can: true, next };
}

export function reforgeBlade(state) {
  const check = canReforgeBlade(state);
  if (!check.can || !check.next) return { ok: false, reason: check.reason, next: check.next };
  const r = state.rpg;
  const next = check.next;
  r.shards -= next.shardCost;
  for (const [el, req] of Object.entries(next.satchelCost)) {
    state.satchel[el] -= req;
  }
  r.bladeRank = next.rank;
  return { ok: true, rank: next.rank, blade: next };
}

export function unlockLoreTablet(state, tabletId) {
  const r = ensureRpgState(state);
  if (!r || !LORE_TABLETS.some((t) => t.id === tabletId)) return false;
  if (!r.loreUnlocked.includes(tabletId)) {
    r.loreUnlocked.push(tabletId);
    return true;
  }
  return false;
}

export function advanceNpcDialogue(state, npcId) {
  const r = ensureRpgState(state);
  const npc = NPCS[npcId];
  if (!r || !npc) return null;
  const idx = Math.min(npc.dialogues.length - 1, r.npcProgress[npcId] || 0);
  const entry = npc.dialogues[idx];
  const unlockedTab = entry.tabletId ? unlockLoreTablet(state, entry.tabletId) : false;
  const unlockedCharmId = entry.charmReward && unlockCharm(state, entry.charmReward) ? entry.charmReward : null;
  if ((r.npcProgress[npcId] || 0) < npc.dialogues.length) {
    r.npcProgress[npcId] = (r.npcProgress[npcId] || 0) + 1;
  }
  return {
    npc,
    chapter: idx + 1,
    totalChapters: npc.dialogues.length,
    entry,
    unlockedTab,
    unlockedCharmId,
  };
}

export function claimOrinMilestone(state) {
  ensureRpgState(state);
  const thriving = Array.isArray(state?.forest?.trees)
    ? state.forest.trees.filter((t) => !t.withered).length
    : 0;
  const herbCount = state?.herbarium ? Object.keys(state.herbarium).length : 0;
  const claimed = [];
  if (thriving >= 3 && unlockCharm(state, 'quick_focus')) {
    claimed.push(CHARMS.quick_focus);
  }
  if (herbCount >= 15 && unlockCharm(state, 'grubsong_acorn')) {
    claimed.push(CHARMS.grubsong_acorn);
  }
  if (thriving >= 1) unlockLoreTablet(state, 'tab_14');
  return claimed;
}

export function createRegionDelve(state, regionId) {
  const reg = getRegionById(regionId);
  if (!reg) return null;
  const baseHp = 60 + statOf(state, 'bark') * 2 + statOf(state, 'fungus') * 2 + (hasCharm(state, 'stalwart_shell') ? 18 : 0);
  const startSoul = (hasCharm(state, 'soul_catcher') ? 1 : 0) + (hasCharm(state, 'kingsoul_sprout') ? 1 : 0);
  return {
    regionId: reg.id,
    step: 0, // 0: roadEvent, 1: skirmish, 2: benchEvent, 3: boss, 4: complete
    hp: baseHp,
    maxHp: baseHp,
    soul: Math.min(6, startSoul),
    shardsEarned: 0,
    carry: null,
    lastResult: null,
  };
}

/** Pays out spoils carried from the road event. Returns the shards gained. */
export function bankDelveCarry(delve, state, paid = true) {
  const carry = delve?.carry;
  if (!carry) return 0;
  delve.carry = null;
  if (!paid) return 0;
  if (carry.satchelEl) addSatchelCharges(state, carry.satchelEl, 1);
  return addShards(state, carry.shards);
}

export function resolveDelveChoice(delve, state, choiceId) {
  const reg = getRegionById(delve?.regionId);
  if (!delve || !reg) return { ok: false };

  if (delve.step === 0) {
    const ch = reg.roadEvent.choices.find((c) => c.id === choiceId);
    if (!ch) return { ok: false };
    let passed = true;
    let rollDetail = null;
    if (ch.stat) {
      const bonus = hasCharm(state, 'grey_mark') ? 3 : 0;
      const val = statOf(state, ch.stat) + bonus;
      passed = val >= ch.dc;
      rollDetail = `${ELEMENTS[ch.stat].stat} ${val} vs DC ${ch.dc}`;
    }
    const outcome = passed ? ch.success : ch.fail;
    if (outcome.hpLoss) delve.hp = Math.max(1, delve.hp - outcome.hpLoss);
    if (outcome.heal) delve.hp = Math.min(delve.maxHp, delve.hp + outcome.heal);
    if (outcome.startSoul) delve.soul = Math.min(6, delve.soul + outcome.startSoul);
    // Road spoils are carried, and only banked once the Vanguard falls.
    delve.carry = { shards: outcome.shards || 0, satchelEl: outcome.satchelEl || null };
    if (outcome.tabletId) unlockLoreTablet(state, outcome.tabletId);
    delve.step = 1;
    delve.lastResult = { passed, rollDetail, note: outcome.note };
    return { ok: true, passed, rollDetail, outcome, nextStep: 1 };
  }

  if (delve.step === 2) {
    const ch = reg.benchEvent.choices.find((c) => c.id === choiceId);
    if (!ch) return { ok: false };
    const ef = ch.effect;
    if (ef.fullHeal) delve.hp = delve.maxHp;
    if (ef.startSoul) delve.soul = Math.min(6, delve.soul + ef.startSoul);
    if (ef.shards) {
      const gained = addShards(state, ef.shards);
      delve.shardsEarned += gained;
    }
    if (ef.satchelEl) addSatchelCharges(state, ef.satchelEl, 1);
    if (ef.tabletId) unlockLoreTablet(state, ef.tabletId);
    delve.step = 3;
    delve.lastResult = { passed: true, rollDetail: null, note: ef.note };
    return { ok: true, nextStep: 3, note: ef.note };
  }

  return { ok: false };
}

export function chooseEpilogueOath(state, oathId) {
  const r = ensureRpgState(state);
  const oath = EPILOGUE_OATHS.find((o) => o.id === oathId);
  if (!r || !oath) return { ok: false };
  r.epilogueOath = oath.id;
  const newCharm = unlockCharm(state, oath.charmId);
  const newTab = unlockLoreTablet(state, 'tab_15');
  return { ok: true, oath, newCharm, newTab };
}

export function getEffectiveEquippedCharms(state, notchCap = null) {
  const equipped = Array.isArray(state?.rpg?.charmsEquipped) ? state.rpg.charmsEquipped : [];
  if (!Number.isInteger(notchCap) || notchCap <= 0) {
    return equipped.filter((id) => Object.hasOwn(CHARMS, id));
  }
  const active = [];
  let used = 0;
  for (const id of equipped) {
    const c = CHARMS[id];
    if (!c) continue;
    if (used + c.notches <= notchCap) {
      active.push(id);
      used += c.notches;
    }
  }
  return active;
}

export function getActiveSynergies(state, effectiveCharms = null) {
  const active = Array.isArray(effectiveCharms)
    ? effectiveCharms
    : getEffectiveEquippedCharms(state, null);
  return CHARM_SYNERGIES.filter((syn) => syn.charms.every((cid) => active.includes(cid)));
}

export function recordPantheonProgress(state, stageCleared, bindings = [], fullClear = false) {
  const r = ensureRpgState(state);
  if (!r) return;
  const clamped = Math.max(0, Math.min(5, Math.floor(stageCleared || 0)));
  r.pantheonBest = Math.max(r.pantheonBest || 0, clamped);
  if (fullClear) {
    r.pantheonCleared = true;
    r.pantheonBest = 5;
    for (const b of bindings) {
      if (Object.hasOwn(PANTHEON_BINDINGS, b) && !r.pantheonBindingsCleared.includes(b)) {
        r.pantheonBindingsCleared.push(b);
      }
    }
    unlockLoreTablet(state, 'tab_15');
  }
}

export function createPantheonRun(state, bindings = []) {
  const r = ensureRpgState(state);
  const validBindings = Array.isArray(bindings)
    ? bindings.filter((b) => Object.hasOwn(PANTHEON_BINDINGS, b))
    : [];
  const cap = validBindings.includes('three_notches') ? 3 : null;
  const charms = getEffectiveEquippedCharms(state, cap);
  const maxHp =
    60 + statOf(state, 'bark') * 2 + statOf(state, 'fungus') * 2 + (charms.includes('stalwart_shell') ? 18 : 0);
  const startSoul = (charms.includes('soul_catcher') ? 1 : 0) + (charms.includes('kingsoul_sprout') ? 1 : 0);
  if (!r) return null;
  return {
    stage: 0, // 0..4 for REALM_REGIONS[0..4]
    totalStages: REALM_REGIONS.length,
    bindings: validBindings,
    hp: maxHp,
    maxHp,
    soul: Math.min(6, startSoul),
    atBench: false,
    shardsEarned: 0,
  };
}

export function advancePantheonAfterVictory(run, state, survivorsHp, remainingSoul, benchRestChoice = null) {
  if (!run) return { done: false };
  if (Number.isFinite(survivorsHp)) run.hp = Math.max(1, Math.min(run.maxHp, survivorsHp));
  if (Number.isFinite(remainingSoul)) run.soul = Math.max(0, Math.min(6, remainingSoul));

  if (benchRestChoice) {
    if (benchRestChoice === 'rest') {
      run.hp = run.maxHp;
    } else if (benchRestChoice === 'soul') {
      run.soul = Math.min(6, run.soul + 3);
    }
    run.atBench = false;
    run.stage += 1;
    return { done: false, atBench: false, nextStage: run.stage };
  }

  const clearedStage = run.stage + 1;
  if (clearedStage >= run.totalStages) {
    recordPantheonProgress(state, 5, run.bindings, true);
    const bonusShards = 120 + run.bindings.length * 45;
    addShards(state, bonusShards);
    run.shardsEarned += bonusShards;
    return { done: true, clearedStage: 5, bonusShards };
  }

  recordPantheonProgress(state, clearedStage, run.bindings, false);
  // Offer a Wayfarer Rest Bench after Boss 2 (clearedStage 2) and Boss 4 (clearedStage 4)
  if (clearedStage === 2 || clearedStage === 4) {
    run.atBench = true;
    return { done: false, atBench: true, clearedStage };
  }

  run.stage += 1;
  return { done: false, atBench: false, nextStage: run.stage, clearedStage };
}
