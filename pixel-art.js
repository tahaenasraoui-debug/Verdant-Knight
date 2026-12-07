/**
 * Handcrafted 16-bit Stardew/Terraria pixel sprite atlas:
 * - Hue-shifted woodland palette (warm espresso outlines, never flat #000)
 * - 32x36 animated modular Pixel Knight renderer (tiers I-III visible)
 * - 33 crisp 16x16 UI & companion pixel icons
 * - 45 distinct 16x16 Herbarium botanical plates (color & silhouette modes)
 * - 640x380 Walk Chronicle PNG share card renderer
 */
import { CLASSES, HERBARIUM, heroTitle, getHerbariumProgress } from './game-logic.js';

export const HERO_SPRITES = {
  oak: 'art/px-hero-oak.png',
  wind: 'art/px-hero-wind.png',
  earth: 'art/px-hero-earth.png',
  wild: 'art/px-hero-wild.png',
  marrow: 'art/px-hero-marrow.png',
};

export const WOODLAND_PALETTE = {
  outline: '#24140e',
  woodDark: '#3f2210',
  woodMid: '#6b3e1e',
  woodLight: '#9e6234',
  woodPale: '#c98b4e',
  creamLight: '#f6e7c1',
  creamMid: '#d9be8b',
  creamDark: '#b3905b',
  leafDeep: '#1c4f24',
  leafMid: '#2d7a36',
  leafBright: '#4cab42',
  leafGlow: '#96db5a',
  slateDark: '#2a3b4c',
  slateMid: '#49667a',
  slateLight: '#7da0b5',
  slatePale: '#b7d4e6',
  bloomDeep: '#7c1f3e',
  bloomMid: '#c43b68',
  bloomBright: '#f27c9d',
  goldDark: '#b86b11',
  goldMid: '#e5b344',
  goldBright: '#ffe27a',
  flameRed: '#cf4a1f',
  flameOrange: '#f79229',
  flameYellow: '#ffea80',
  purpleDeep: '#472a6b',
  purpleBright: '#9b6ee6',
  indigoDark: '#221c35',
  indigoMid: '#473c73',
  white: '#fff9ea',
};

const PAL_CHAR = {
  '.': null,
  k: WOODLAND_PALETTE.outline,
  w: WOODLAND_PALETTE.white,
  a: WOODLAND_PALETTE.creamLight,
  c: WOODLAND_PALETTE.creamMid,
  d: WOODLAND_PALETTE.creamDark,
  b: WOODLAND_PALETTE.woodDark,
  m: WOODLAND_PALETTE.woodMid,
  n: WOODLAND_PALETTE.woodLight,
  o: WOODLAND_PALETTE.woodPale,
  e: WOODLAND_PALETTE.leafDeep,
  g: WOODLAND_PALETTE.leafMid,
  l: WOODLAND_PALETTE.leafBright,
  y: WOODLAND_PALETTE.leafGlow,
  s: WOODLAND_PALETTE.slateDark,
  t: WOODLAND_PALETTE.slateMid,
  u: WOODLAND_PALETTE.slateLight,
  v: WOODLAND_PALETTE.slatePale,
  r: WOODLAND_PALETTE.bloomDeep,
  p: WOODLAND_PALETTE.bloomMid,
  i: WOODLAND_PALETTE.bloomBright,
  h: WOODLAND_PALETTE.goldDark,
  j: WOODLAND_PALETTE.goldMid,
  z: WOODLAND_PALETTE.goldBright,
  f: WOODLAND_PALETTE.flameRed,
  q: WOODLAND_PALETTE.flameOrange,
  x: WOODLAND_PALETTE.flameYellow,
  U: WOODLAND_PALETTE.purpleDeep,
  V: WOODLAND_PALETTE.purpleBright,
  N: WOODLAND_PALETTE.indigoDark,
  M: WOODLAND_PALETTE.indigoMid,
};

export function shadeHex(hex, amt) {
  const num = parseInt(String(hex || '#888888').replace('#', ''), 16);
  const clampByte = (n) => Math.max(0, Math.min(255, n));
  const r = clampByte((num >> 16) + amt);
  const g = clampByte(((num >> 8) & 0xff) + amt);
  const b = clampByte((num & 0xff) + amt);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

/* ---------------- 16x16 Crisp Pixel Icons ---------------- */
export const PIXEL_ICONS = {
  bark: [
    '......kkkk......',
    '....kkmmmkk.....',
    '...kmmnnmmmk....',
    '..kmmmnnnmmmk...',
    '..kkkkkkkkkkk...',
    '...koonnnoook...',
    '...koooooonnk...',
    '....koonnnnk....',
    '....konnmmmk....',
    '.....kmmmmk.....',
    '......kmmk......',
    '......kkkk......',
    '................',
    '................',
    '................',
    '................',
  ],
  leaf: [
    '..........kkkkk.',
    '........kkllyllk',
    '.......kllyygylk',
    '......klygyggglk',
    '.....klyggkgglk.',
    '....klyggkgglk..',
    '...klgggkgglk...',
    '...kggkggllk....',
    '..kggkggllk.....',
    '..kgkggllk......',
    '..kegkllk.......',
    '.kekkllk........',
    'kek.kkk.........',
    'kk..............',
    '................',
    '................',
  ],
  stone: [
    '......kkkk......',
    '.....kuvvuk.....',
    '....kuvvvuvk....',
    '...kuvutuuutk...',
    '..kuttutttuttk..',
    '..kutttttssttk..',
    '...ktstttsstk...',
    '....kssssstk....',
    '...kkuuuutskk...',
    '..kuvvutttsssk..',
    '..kttssssssskk..',
    '...kkkkkkkkkk...',
    '................',
    '................',
    '................',
    '................',
  ],
  bloom: [
    '.....kk..kk.....',
    '....kiik.kiik...',
    '...kipkkpkpik...',
    '..kkppkzzkppkk..',
    '.kippkzjjzppipk.',
    '.kpppkjzzjkppek.',
    '..kkkpkzzkpkek..',
    '...kppkggkppk...',
    '....kkkggkkk....',
    '......kggk......',
    '....kkglgk......',
    '...kllyggk......',
    '....kkkegk......',
    '......kggk......',
    '......kkkk......',
    '................',
  ],
  fungus: [
    '....kkkkkkkk....',
    '..kkffwffwffkk..',
    '.kfwwfffffffwfk.',
    '.kffffwwffffffk.',
    'kffwfffffffwfffk',
    'krrrrrrrrrrrrrrk',
    '.kkkkkkkkkkkkkk.',
    '.....kaaaak.....',
    '.....kaaccak....',
    '.....kaccak.....',
    '....kaaccak.....',
    '....kacddak.....',
    '...kggddccggk...',
    '..kllyggggyllk..',
    '...kkkkkkkkkk...',
    '................',
  ],
  camera: [
    '.....kkkkkk.....',
    '....kuzzzzuk....',
    '..kkkkkkkkkkkk..',
    '.kmmmmmmmmmmmmk.',
    '.kmnnkkkkkknmmk.',
    '.kmnkssvssuknmk.',
    '.kmnkstvvuskmnk.',
    '.kmnkstvvtukmnk.',
    '.kmnkssuuuskmnk.',
    '.kmnnkkkkkknmmk.',
    '.kbbbbbbbbbbbbk.',
    '..kkkkkkkkkkkk..',
    '................',
    '................',
    '................',
    '................',
  ],
  forage: [
    '.......kk.......',
    '......kllk......',
    '.....klyylk.....',
    '......kggk......',
    '....kkkkkkkk....',
    '...koonnnoook...',
    '..kkkkkkkkkkkk..',
    '..kmnoomnoommk..',
    '...kmmmmmmmmk...',
    '...knmmoommnk...',
    '....kbbbbbbk....',
    '.....kkkkkk.....',
    '................',
    '................',
    '................',
    '................',
  ],
  trail: [
    '.......kk.......',
    '......kllk......',
    '.....klyllk.....',
    '....kggggggk....',
    '.....kkllkk.....',
    '....klyllglk....',
    '...kggggggggk...',
    '....kkggggkk....',
    '...klgggggggk...',
    '..keeeeeeeeeek..',
    '......kmmk......',
    '......kbbk......',
    '...kkkaaackkk...',
    '..kccaaaaaccdk..',
    '...kkkkkkkkkk...',
    '................',
  ],
  wilds: [
    '..kk........kk..',
    '.kvwk......kwvk.',
    '.kuvwk....kwvuk.',
    '..kuvwk..kwvuk..',
    '...kttkkkkttk...',
    '....ktvkkvtk....',
    '...kjjkttkjjk...',
    '..kmmktjjtkmmk..',
    '..kbbkzzzzkbbk..',
    '...kskjhhjksk...',
    '....kskjjksk....',
    '...kk......kk...',
    '................',
    '................',
    '................',
    '................',
  ],
  gear: [
    '...kkkkkkkkkk...',
    '..kttttttttttk..',
    '.kttuvvvvvvuttk.',
    '.ktuvukjjkuvutk.',
    '.ktuvkjzzjkuttk.',
    '.kttukzzzzkuttk.',
    '..ktukzjjzkutk..',
    '..ktsskkkkkttk..',
    '...ktstttsstk...',
    '....ksshhssk....',
    '.....kssssk.....',
    '......kkkk......',
    '................',
    '................',
    '................',
    '................',
  ],
  codex: [
    '..kkkkkkkkkkk...',
    '.kmmmmmmmmmmmk..',
    '.kmzooooooooamk.',
    '.kmmaaaaaaaamnk.',
    '.kmkggggggggamk.',
    '.kmmgllyllggank.',
    '.kmkggggggggamk.',
    '.kmmacccccccank.',
    '.kmzooooooooamk.',
    '.kbbbbbbbbbbbak.',
    '.kddddddddddcck.',
    '..kkkkkkkkkkkk..',
    '................',
    '................',
    '................',
    '................',
  ],
  hero: [
    '.....kkkkkk.....',
    '....kuzzzzuk....',
    '...kuuuvvuuuk...',
    '...kttttttttk...',
    '....kkkkkkkk....',
    '....kaaaaaak....',
    '....kakkakak....',
    '....kaddddak....',
    '...kggggggggk...',
    '..kggnnnnnnggk..',
    '..kggnzzzngggk..',
    '...keeeeeeeeek..',
    '...kkkkkkkkkk...',
    '................',
    '................',
    '................',
  ],
  heart: [
    '................',
    '..kkkk....kkkk..',
    '.kppppk..kppppk.',
    'kpiiiipkkppprppk',
    'kpiwippprpprrrpk',
    'kppppppppprrrrpk',
    '.kppppppprrrrpk.',
    '..kppppprrrrpk..',
    '...kppprrrrpk...',
    '....kpprrrpk....',
    '.....kprrpk.....',
    '......kppk......',
    '.......kk.......',
    '................',
    '................',
    '................',
  ],
  shield: [
    '..kkkkkkkkkkkk..',
    '.ktuvvvvvvvvutk.',
    '.ktuvvvvvvvuttk.',
    '.ktuvukjjkuvttk.',
    '.ktuvkjzzjkuttk.',
    '.ktttkjzzjktttk.',
    '..kssskjjksssk..',
    '..kssssttssssk..',
    '...kssssssssk...',
    '....kssssssk....',
    '.....kssssk.....',
    '......kkkk......',
    '................',
    '................',
    '................',
    '................',
  ],
  sword: [
    '...........kkkk.',
    '..........kuvwk.',
    '.........kuvvwk.',
    '........kuvuvk..',
    '.......kuvuvk...',
    '......kuvuvk....',
    '.....kuvuvk.....',
    '.kk.kuvuvk......',
    '.kjkutuvk.......',
    '..kzjjkk........',
    '..kjjjkk........',
    '.kmmkzzjk.......',
    'kbbk..kjk.......',
    'kkk....kk.......',
    '................',
    '................',
  ],
  spark: [
    '.......kk.......',
    '......kzzk......',
    '.....kzzzzk.....',
    '.....kzwwzk.....',
    '..kkkkzwwzkkkk..',
    '.kzzzzwwwwzzzzk.',
    '..kkkkzwwzkkkk..',
    '.....kzwwzk.....',
    '.....kzzzzk.....',
    '......kzzk......',
    '.......kk.......',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  sun: [
    '.......kk.......',
    '..kk..kzzk..kk..',
    '..kzk.kjjk.kzk..',
    '....kkkkkkkk....',
    '..kkzzzzzzzzkk..',
    'kkzzwwwwzzzzzzkk',
    '.kzzwzzwzzzzzzk.',
    '..kzzzzzzzzzzk..',
    '..kkzzzzzzjjkk..',
    '....kkkkkkkk....',
    '..kzk.kjjk.kzk..',
    '..kk..kzzk..kk..',
    '.......kk.......',
    '................',
    '................',
    '................',
  ],
  moon: [
    '......kkkkkk....',
    '....kkzzzzzzk...',
    '...kzzwwzzjk....',
    '..kzzwzzkjk.....',
    '..kzzwzk........',
    '..kzzwzk........',
    '..kzzwzzkjk.....',
    '...kzzwwzzjjk...',
    '....kkzzzzzzjk..',
    '......kkkkkkkk..',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  dawn: [
    '................',
    '.......kk.......',
    '..kk..kzzk..kk..',
    '...kkkzzzzkkk...',
    '..kzzwwwwzzqqk..',
    '.kzzwzzqqqqqqqk.',
    'kggggggggggggggk',
    'keelllggggllleek',
    '.kkkkkkkkkkkkkk.',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  dusk: [
    '................',
    '....kkkkkkkk....',
    '..kkfqqqqqqfkk..',
    '.kqfqqzzzzqqqfk.',
    'kqqqzzzzzzzzqqqk',
    'kNNNNNNNNNNNNNNk',
    'kMMMMggggggMMMMk',
    '.kkkkkkkkkkkkkk.',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  flame: [
    '.......kk.......',
    '......kfqk......',
    '.....kffqqk.....',
    '....kffqqxqk....',
    '...kffqqxxqqk...',
    '..kffqqxxxqqqk..',
    '..kffqxxwxxqqk..',
    '..kffqxxwxxffk..',
    '...kfqxxxxffk...',
    '...kffqqqqffk...',
    '....kffffffk....',
    '.....kkkkkk.....',
    '................',
    '................',
    '................',
    '................',
  ],
  seal: [
    '....kkkkkkkk....',
    '..kkrrrrrrrrkk..',
    '.krpppppppppppk.',
    'krppkkzzzzkkpppk',
    'krppkzjjjzzkpppk',
    'krppkzjzzjzkpppk',
    'krppkkzzzzkkpppk',
    '.krrrrrrrrrrrrk.',
    '..kkkrrkrrkkkk..',
    '....krrkrrk.....',
    '....kpk.kpk.....',
    '....kk...kk.....',
    '................',
    '................',
    '................',
    '................',
  ],
  flask: [
    '.....kkkkkk.....',
    '.....kmmmmk.....',
    '......kmmk......',
    '.....kkuvuk.....',
    '.....kuvvuk.....',
    '....kuvvvvuk....',
    '...kuvggggguk...',
    '..kuvgllyllguk..',
    '..kuvggggggguk..',
    '..kuvgglyggguk..',
    '...kuvvvvvvuk...',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
    '................',
  ],
  lock: [
    '.....kkkkkk.....',
    '....kuvvvvuk....',
    '...kuuk..kuuk...',
    '...kuuk..kuuk...',
    '..kkkkkkkkkkkk..',
    '..kjjjjjjjjjjk..',
    '..kjjzzkzzjjjk..',
    '..kjjjjkjjjjjk..',
    '..kjhjjkjjhhjk..',
    '..khhhhhhhhhhk..',
    '...kkkkkkkkkk...',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  star: [
    '.......kk.......',
    '......kzzk......',
    '.....kzzzzk.....',
    '.kkkkzwwwwzkkkk.',
    'kzzzzzwwwwzzzzzk',
    '.kzzjzzzzzzjzzk.',
    '..kzjjzzzzjjzk..',
    '...kzzzzzzzzk...',
    '..kzzzzkkzzzzk..',
    '.kzzkkk..kkkzzk.',
    '.kkk........kkk.',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  check: [
    '................',
    '............kkk.',
    '...........klyk.',
    '..........klylk.',
    '.........klylk..',
    '.kkk....klylk...',
    'klllk..klylk....',
    '.klllkklggk.....',
    '..klllyggk......',
    '...kllggk.......',
    '....kggk........',
    '.....kk.........',
    '................',
    '................',
    '................',
    '................',
  ],
  soundOn: [
    '......kk........',
    '.....kuuk..kk...',
    '....kuuvk..kzk..',
    '..kkutuvk...kzk.',
    '.kuvttuvk.kk.kzk',
    '.kuvttuvk.kzk.kk',
    '.kuvttuvk.kzk.kk',
    '.kuvttuvk.kk.kzk',
    '..kkutuvk...kzk.',
    '....kuuvk..kzk..',
    '.....kuuk..kk...',
    '......kk........',
    '................',
    '................',
    '................',
    '................',
  ],
  soundOff: [
    '......kk........',
    '.....kuuk.......',
    '....kuuvk.kk.kk.',
    '..kkutuvk.kfkfk.',
    '.kuvttuvk..kffk.',
    '.kuvttuvk.kfkfk.',
    '.kuvttuvk.kk.kk.',
    '..kkutuvk.......',
    '....kuuvk.......',
    '.....kuuk.......',
    '......kk........',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  export: [
    '.......kk.......',
    '......kzzk......',
    '.....kzzzzk.....',
    '....kzkzzkzk....',
    '......kzzk......',
    '......kzzk......',
    '..kk..kzzk..kk..',
    '.kmmk..kk..kmmk.',
    '.kmmkkkkkkkkmmk.',
    '.kmmmmmmmmmmmmk.',
    '..kkkkkkkkkkkk..',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  reset: [
    '....kkkkkkkk....',
    '..kkzzzzzzzzkk..',
    '.kzzkk....kkzzk.',
    '.kzk...kk...kzk.',
    'kzzk..kzzk..kzk.',
    'kkk..kzzzzk.....',
    '.....kzzzzk.kkk.',
    '.kzk..kzzk..kzk.',
    '.kzzkk....kkzzk.',
    '..kkzzzzzzzzkk..',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  fox: [
    '................',
    '..kk......kk....',
    '.kfqk....kqfk...',
    '.kfqkkkkkkqfk...',
    '.kfqqqqqqqqfk...',
    '.kqkqqqqqqkqk...',
    '.kqqqaawwaaqk...',
    '..kqqkwwkqqk....',
    '...kaaaaaak.....',
    '..kqqawwaqqqk...',
    '.kqqaqqqqaqqqk..',
    '.kqqqkkkkkqqfk..',
    '.kmmk....kmmk...',
    '..kk......kk....',
    '................',
    '................',
  ],
  owl: [
    '....kk....kk....',
    '...kmmk..kmmk...',
    '..kmnnmkkmnnmk..',
    '..kmnkkmmkknmk..',
    '..kmkzkmmkzkmk..',
    '..kmmkkzzkkmmk..',
    '..kmmnaaaanmmk..',
    '..kmnaaccaanmk..',
    '...kmnaaaanmk...',
    '...kmmnccnmmk...',
    '....kmmnnmmk....',
    '....kjk..kjk....',
    '...kkk....kkk...',
    '................',
    '................',
    '................',
  ],
  fawn: [
    '.......kk...kk..',
    '......koookoook.',
    '......konnnnok..',
    '......konkknok..',
    '..kkkkkkkknoook.',
    '.koonwonoookkk..',
    'konwonooonok....',
    'koononwonoook...',
    '.knnnnnnnnnnk...',
    '.kmmk....kmmk...',
    '.kbbk....kbbk...',
    '..kk......kk....',
    '................',
    '................',
    '................',
    '................',
  ],
};

/* ---------------- 45 Distinct 16x16 Herbarium Plates ---------------- */
export const HERBARIUM_SPRITES = {
  // BARK (9)
  bark_acorn: PIXEL_ICONS.bark,
  bark_pinecone: [
    '......kkkk......',
    '.....kmmmmk.....',
    '....kmnnnmmk....',
    '...kmmkmmkmmk...',
    '...knmkmmkmnk...',
    '..kmnmkmmkmnmk..',
    '..kmmkmnnmkmmk..',
    '...kmmkmmkmmk...',
    '...kmnnmmnnmk...',
    '....kmmmmmmk....',
    '.....kbbbbk.....',
    '......kkkk......',
    '................',
    '................',
    '................',
    '................',
  ],
  bark_birch: [
    '..kkkkkkkkkkk...',
    '.kaaaaaaaaaaak..',
    '.kakkkkaaaakak..',
    '.kaaaakkkaaaak..',
    '.kacccaaaaacck..',
    '.kakkcaaaakcak..',
    '.kcccaakkkacck..',
    '.kcccaaaaaacck..',
    '..kddddddddddk..',
    '...kkkkkkkkkk...',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  bark_willow: [
    '..........kkk...',
    '........kkmmk...',
    '......kkmnnk....',
    '....klmmkk......',
    '...kllykkglk....',
    '..klylk.klglk...',
    '..kggk...kglk...',
    '..kgk.....kegk..',
    '..kk.......kgk..',
    '...........kk...',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  bark_chestnut: [
    '.....kkkkkk.....',
    '...kkllllllkk...',
    '..kllmmmmmmllk..',
    '..klmmmmnnmmlk..',
    '.kllmmmnnnmmllk.',
    '.klmmmmnwwmmmlk.',
    '.klmmmmmmmmmmlk.',
    '..klmooooooomlk.',
    '...kkllllllkk...',
    '.....kkkkkk.....',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  bark_driftwood: [
    '................',
    '..kk............',
    '.kaak.....kkk...',
    '..kcckkkkcaack..',
    '..kccaaaaaaack..',
    '...kccccddccck..',
    '...kddccddccckk.',
    '..kddk..kkddddk.',
    '..kkk.....kkkk..',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  bark_cedar: [
    '....kkkkkkkk....',
    '...kqqffffqqk...',
    '..kqffqqffqqqk..',
    '..kfqqffqqffqk..',
    '..kfqfqqffqqfk..',
    '..kqffffqqfffk..',
    '...krrffrrffk...',
    '...krrrrrrrrk...',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  bark_redwood: [
    '...kkkkkkkkkk...',
    '..krrffrrffrrk..',
    '..krffrrrrffrk..',
    '..krrffrrffrrk..',
    '..krffrrrrffrk..',
    '..krrffrrffrrk..',
    '..krggffrrffrk..',
    '..kllggffrrffk..',
    '..kkkkkkkkkkkk..',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  bark_oldgrove: [
    '....kkkkkkkk....',
    '..kkmmzzzzmmkk..',
    '.kmmzjjjjjjzmmk.',
    'kmzjzzzzzzzzjzmk',
    'kmjzjjllggjjzjmk',
    'kmjzjjlyyljjzjmk',
    '.kmzjjllggjjzmk.',
    '..kmmzzzzzzmmk..',
    '...kbbbbbbbbk...',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],

  // LEAF (9)
  leaf_clover: [
    '....kkk..kkk....',
    '...kllykkyllk...',
    '...kllgkkgglk...',
    '.kkklgggggglkkk.',
    'kllygggkkgggyllk',
    'kllgggkkkkggglgk',
    '.kkkggkggkggkkk.',
    '.....kggk.......',
    '.....kegk.......',
    '.....kegk.......',
    '......kk........',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  leaf_fern: [
    '......kkkkk.....',
    '....kkllyllk....',
    '...klyggkglk....',
    '..kllgk..kkk....',
    '..klgk.kllylk...',
    '.kllgkkllygk....',
    '.klggklgggk.....',
    '..kggkgglk......',
    '..keggglk.......',
    '...keglk........',
    '....kggk........',
    '.....kk.........',
    '................',
    '................',
    '................',
    '................',
  ],
  leaf_pine: PIXEL_ICONS.leaf,
  leaf_ivy: [
    '......kk........',
    '....kkllk...kk..',
    '..klllylk..kllk.',
    '..kllllgk.klylk.',
    '...kkkegkklggk..',
    '....kkggkeggk...',
    '..kllgggklggk...',
    '..kllylk.kegk...',
    '...kkk....kk....',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  leaf_maple: [
    '.......kk.......',
    '......kfqk......',
    '..kk.kffqqk.kk..',
    '.kqqkffqqqqkfqk.',
    '.kffqqffqqffqqk.',
    '..kffqqqffqqfk..',
    'kk.krrrrffrrk.kk',
    'kqqkrrrrrrrrkfqk',
    '.kkkrrkrrkrrkkk.',
    '......kmmk......',
    '......kbbk......',
    '.......kk.......',
    '................',
    '................',
    '................',
    '................',
  ],
  leaf_reed: [
    '......kkkk......',
    '.....kmmmmk.....',
    '.....kmmmmk.....',
    '.....kmnnmk.....',
    '.....kmnnmk.....',
    '.....kmmmmk.....',
    '..kk..kggk..kk..',
    '..klk.kggk.klk..',
    '...kllkggkllk...',
    '....klkegklk....',
    '.....kggggk.....',
    '......kggk......',
    '......kkkk......',
    '................',
    '................',
    '................',
  ],
  leaf_mantis: [
    '..........k..k..',
    '.........klylk..',
    '........klyggk..',
    '....kkkkklgk....',
    '...kllyyylgk....',
    '..kllggggklgk...',
    '..klgk..kllgk...',
    '.kggk...kggkggk.',
    'kegk....kegk.kk.',
    'kk......kk......',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  leaf_silverfrond: [
    '......kkkkk.....',
    '....kkuvvuuk....',
    '...kuvwtkvtuk...',
    '..kuvvtk.kkk....',
    '..kuvtk.kuvvuk..',
    '.kuvvtkuvvutk...',
    '.kuvttkuvvtk....',
    '..kttkttuvk.....',
    '..ksstttuvk.....',
    '...ksttuk.......',
    '....kssk........',
    '.....kk.........',
    '................',
    '................',
    '................',
    '................',
  ],
  leaf_autumn: [
    '..........kkkkk.',
    '........kkzzzzzk',
    '.......kzzwwzzjk',
    '......kzzwjzzjzk',
    '.....kzzjzkjjzk.',
    '....kzzjzkjjzk..',
    '...kjjjkjjzzk...',
    '..kjjjkjjjjk....',
    '..khjjkjjzk.....',
    '..khkzzzzk......',
    '..kqkzzk........',
    '.kqkkzk.........',
    'kqk.kk..........',
    'kk..............',
    '................',
    '................',
  ],

  // STONE (9)
  stone_flint: [
    '.......kk.......',
    '......kuvk......',
    '.....kuvvtk.....',
    '....kuvtttk.....',
    '...kuvutttsk....',
    '...kuttssstk....',
    '..kutttsssssk...',
    '..ktssssssssk...',
    '...ksssssssk....',
    '....kkkkkkk.....',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  stone_pebble: PIXEL_ICONS.stone,
  stone_granite: [
    '..kkkkkkkkkkk...',
    '.kuvvuuuuuvvuk..',
    '.kuutssuuutsvk..',
    '.kutstttutttsk..',
    '.kttuvutsssttk..',
    '.kssuttttuvutk..',
    '.ksssssstssstk..',
    '..kkkkkkkkkkk...',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  stone_slate: [
    '...kkkkkkkkkk...',
    '..kssuuuuuuusk..',
    '.kuuvvvvvvvvutk.',
    '.kttttttttttttk.',
    'kuutssssssssuutk',
    'kssssssssssssssk',
    '.kkkkkkkkkkkkkk.',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  stone_quartz: [
    '.......kk.......',
    '......kwwk......',
    '...kk.kwvk.kk...',
    '..kwvkvwvkvwvk..',
    '..kvwvvwvvwvvk..',
    '..kuvvwwwvvvuk..',
    '..kuuuvvvuuuuk..',
    '...kttuuutttk...',
    '...kssssssssk...',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  stone_basalt: [
    '......kkkk......',
    '.....kNNNNk.....',
    '....kNMttMNk....',
    '...kNMszzsMNk...',
    '..kNMssttssMNk..',
    '..kNNsttttsNNk..',
    '...kNNssssNNk...',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  stone_geode: [
    '....kkkkkkkk....',
    '..kkssuuuuussk..',
    '.ksukUVVVVVUksk.',
    '.ksukVwVVwVUksk.',
    '.ksukUVVVVVUksk.',
    '.ksskUUUUUUUssk.',
    '..kksssssssskk..',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  stone_starfall: [
    '....kkkkkk......',
    '..kkNNzzNNkk....',
    '.kNsszzzzssNk...',
    'kNsszwwwwzssNk..',
    'kNsstzzzzttssNk.',
    '.kNNsstttssNNk..',
    '..kkssNNNsskk...',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  stone_firsttooth: [
    '......kkkk......',
    '.....kzzzzk.....',
    '....kzwvvwzk....',
    '....kuvwwvuk....',
    '...kuuvvvvuuk...',
    '...kutuuuuutk...',
    '..kttzzttzzttk..',
    '..kssttzzttssk..',
    '...kssssssssk...',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],

  // BLOOM (9)
  bloom_daisy: [
    '.....kk..kk.....',
    '....kwwkkwwk....',
    '..kkwwkzzkwwkk..',
    '.kwwaaazzwwaaak.',
    '..kkkzkzzkzkkaa.',
    '..kwwaaazzwwkkk.',
    '...kkwwkzzkwwk..',
    '....kwwkkwwk....',
    '......kggk......',
    '.....klggk......',
    '......kggk......',
    '......kkkk......',
    '................',
    '................',
    '................',
    '................',
  ],
  bloom_dandelion: [
    '....kkkkkkkk....',
    '..kkzzzzzzzzkk..',
    '.kzzzwzzzzwzzzk.',
    'kzzjjzzzzzzjjzzk',
    '.kzzzjjzzjjzzzk.',
    '..kkzzzzzzzzkk..',
    '.....kkggkk.....',
    '....klgggglk....',
    '.....kegggk.....',
    '......kggk......',
    '......kkkk......',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  bloom_berry: [
    '......kkkk......',
    '.....klgglk.....',
    '...kkkggkkkk....',
    '..kVVUk..kVVUk..',
    '.kVwVUk..kVwVUk.',
    '..kUUUkVVUkUUUk.',
    '...kUUkVwVUkUk..',
    '....kkUUUUUkk...',
    '.....kUUUUUk....',
    '......kkkkk.....',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  bloom_rosehip: [
    '......kkkk......',
    '.....kllllk.....',
    '....kkggggkk....',
    '...krrrrrrrrk...',
    '..krrppiipprrk..',
    '..krpiwppiprrk..',
    '..krrppppprrrk..',
    '...krrrrrrrrk...',
    '....kkkmmkkk....',
    '......kmmk......',
    '.......kk.......',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  bloom_foxglove: [
    '......kkkk......',
    '.....kgggk......',
    '...kkppppk......',
    '..kippppk.......',
    '...kkkkggk......',
    '......kggpkpk...',
    '.....kggkipppk..',
    '....kkggkppppk..',
    '...kipppk.kkk...',
    '....kkkkggk.....',
    '......kegk......',
    '.......kk.......',
    '................',
    '................',
    '................',
    '................',
  ],
  bloom_bluebell: [
    '.....kkkkkk.....',
    '....kggkgggk....',
    '...kggk.kVUk....',
    '..kggk..kVwVk...',
    '..kVUk..kVVVk...',
    '.kVwVk..kkwkk...',
    '.kVVVk..........',
    '..kwk...........',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  bloom_monarch: [
    '..kkk......kkk..',
    '.kqqfk....kfqqk.',
    'kqqwwqk..kqwwqqk',
    'kqqfqqkbbkqfqfqq',
    '.kqqqkkaakqqqqk.',
    '..kkkkkbbkkkkk..',
    '.kqfqfkbbkfqfqk.',
    '.kqqfqqbbqqfqqk.',
    '..kkkk....kkkk..',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  bloom_ladyslipper: [
    '.....kkkkkk.....',
    '....kppppppk....',
    '...kpzzzzzzpk...',
    '..kppzzwwzzppk..',
    '...kkzzzzzzkk...',
    '....kzzjjzzk....',
    '.....kzzzzk.....',
    '.....kkggkk.....',
    '....klgggglk....',
    '.....kkkkkk.....',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  bloom_firstmorning: [
    '......kkkk......',
    '...kkkzzzzkkk...',
    '..kpzzwwwwzzpk..',
    '.kppzzwwwwzzppk.',
    '.kipppzzzzpppkk.',
    '..kppppjjppppk..',
    '...krrkggkrrk...',
    '....kklgglkk....',
    '......kkkk......',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],

  // FUNGUS (9)
  fungus_morel: [
    '......kkkk......',
    '.....kmmmmk.....',
    '....kmnkmmmk....',
    '...kmmkmkmnmk...',
    '...kmnkmmkmmk...',
    '...kmmkmnkmmk...',
    '....kmmmmmmk....',
    '.....kaaaak.....',
    '.....kaccak.....',
    '.....kaddak.....',
    '......kkkk......',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  fungus_shelf: [
    '..kkkkkkkk......',
    '.koonnnmmmk.....',
    '.kccaaaoook.....',
    '..kkkkkkkkk.....',
    '.....kkkkkkkkk..',
    '....kmmmmnnnoook',
    '....kccaaaaaaoak',
    '.....kkkkkkkkkk.',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  fungus_moss: [
    '................',
    '....kkkkkk......',
    '..kkllyllgkk....',
    '.kllyllggggggkk.',
    'kllgggggglllyllk',
    'kggggggggeellggk',
    '.kkkkkkkkkkkkkk.',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  fungus_lichen: [
    '...kkkkkkkkk....',
    '..kccccccccck...',
    '..kcuvvukuvuk...',
    '...kvukckvuk....',
    '...kuuk.kuuk....',
    '....kuk..kvuk...',
    '....kk....kuk...',
    '..........kk....',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  fungus_chanterelle: [
    '..kkkkkkkkkkk...',
    '.kzzzzqqqqzzzk..',
    'kzzqqqqzzzzqqqk.',
    '.kqqzzqqqqzzqk..',
    '..kkqqqqqqqqkk..',
    '....kqqqqqqk....',
    '.....kqqqqk.....',
    '.....kqqffk.....',
    '......kffk......',
    '.......kk.......',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  fungus_puffball: [
    '....kkkkkkkk....',
    '..kkaaaaaaaakk..',
    '.kaawwaaaaaccck.',
    'kaawwaaacaaaccck',
    'kaaaaaaaacddacck',
    '.kccaaacddddcck.',
    '..kccddddddddk..',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  fungus_agaric: PIXEL_ICONS.fungus,
  fungus_lantern: [
    '....kkkkkkkk....',
    '..kkllyyyyylkk..',
    '.klywyyyyywwylk.',
    '.kyyyyyyyyyyyyk.',
    'kllggggggggggllk',
    '.kkkkkkkkkkkkkk.',
    '.....kyyyyk.....',
    '.....klyylk.....',
    '....klyyyylk....',
    '.....kggggk.....',
    '......kkkk......',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
  fungus_sporemother: [
    '....kkkkkkkk....',
    '..kkVVyzzzyVVkk.',
    '.kVyzzzzzzzzzyVk',
    'kVyzwwyyyyywwzyV',
    'kVyzzzzzzzzzzzyV',
    '.kVVyylllllyyVVk',
    '..kggyyyyyygggk.',
    '....kkkkkkkk....',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
    '................',
  ],
};

export function validateSpriteGrid(grid) {
  if (!Array.isArray(grid) || grid.length !== 16) return false;
  for (const row of grid) {
    if (typeof row !== 'string' || row.length !== 16) return false;
    for (const ch of row) {
      if (!Object.hasOwn(PAL_CHAR, ch)) return false;
    }
  }
  return true;
}

const _dataUrlCache = new Map();

export function renderSpriteGridToCanvas(grid, pixelScale = 2, { silhouette = false } = {}) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 16 * pixelScale;
  c.height = 16 * pixelScale;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  for (let y = 0; y < 16; y++) {
    const row = grid[y];
    for (let x = 0; x < 16; x++) {
      const ch = row[x];
      if (ch === '.') continue;
      let fill = PAL_CHAR[ch];
      if (silhouette) {
        fill = ch === 'k' ? '#5e4229' : '#b89b6d';
      }
      ctx.fillStyle = fill;
      ctx.fillRect(x * pixelScale, y * pixelScale, pixelScale, pixelScale);
    }
  }
  return c;
}

export function getPixelIconDataURL(key, pixelScale = 2) {
  const grid = PIXEL_ICONS[key] || PIXEL_ICONS.spark;
  const cacheKey = `icon:${key}:${pixelScale}`;
  if (_dataUrlCache.has(cacheKey)) return _dataUrlCache.get(cacheKey);
  const c = renderSpriteGridToCanvas(grid, pixelScale);
  if (!c) return '';
  const url = c.toDataURL();
  _dataUrlCache.set(cacheKey, url);
  return url;
}

export function getSpeciesPlateDataURL(speciesId, discovered = true, pixelScale = 3) {
  const grid = HERBARIUM_SPRITES[speciesId] || PIXEL_ICONS.leaf;
  const cacheKey = `plate:${speciesId}:${discovered ? 1 : 0}:${pixelScale}`;
  if (_dataUrlCache.has(cacheKey)) return _dataUrlCache.get(cacheKey);
  const c = renderSpriteGridToCanvas(grid, pixelScale, { silhouette: !discovered });
  if (!c) return '';
  const url = c.toDataURL();
  _dataUrlCache.set(cacheKey, url);
  return url;
}

/* ---------------- 64x64 Crisp Class Hero Sprite + Layer Renderer ---------------- */
let _heroFlashCanvas = null;

function drawHeroFallback(P, ctx, scale, originX, originY, breathY, vicHop, lungeX, walkStep, guardBrace, avatar, equipped) {
  const skin = avatar?.skin || '#c98d5f';
  const hairCol = avatar?.hairColor || '#5a3a1e';
  const barkT = equipped.bark || 0;
  const leafT = equipped.leaf || 0;
  ctx.fillStyle = 'rgba(20, 12, 8, 0.35)';
  ctx.fillRect(Math.round(originX + (8 + lungeX) * scale), Math.round(originY + 33 * scale), Math.round(16 * scale), Math.round(2 * scale));
  P(10, 5, 12, 11, WOODLAND_PALETTE.outline);
  P(11, 6, 10, 9, skin);
  P(10, 4, 12, 4, WOODLAND_PALETTE.outline);
  P(11, 5, 10, 3, hairCol);
  P(13, 10, 2, 2, WOODLAND_PALETTE.outline);
  P(17, 10, 2, 2, WOODLAND_PALETTE.outline);
  P(9, 15, 14, 13, WOODLAND_PALETTE.outline);
  P(10, 16, 12, 11, leafT >= 2 ? '#2d7a36' : '#3b7338');
  P(10, 27 + (walkStep > 0 ? -1 : 0), 5, 7, WOODLAND_PALETTE.outline);
  P(17, 27 + (walkStep < 0 ? -1 : 0), 5, 7, WOODLAND_PALETTE.outline);
  P(11, 28, 3, 5, barkT >= 1 ? '#7d4d24' : '#4d2b16');
  P(18, 28, 3, 5, barkT >= 1 ? '#7d4d24' : '#4d2b16');
  if (guardBrace > 0) {
    P(4, 16, 5, 8, WOODLAND_PALETTE.outline);
  }
}

function drawRelicAndBannerEffects(ctx, originX, originY, scale, avatar, equipped, anim) {
  const step = Math.max(1, Math.round(scale * 0.5));
  const breathY = anim.state === 'idle' ? (Math.floor((anim.tick || 0) / 22) % 2) : 0;
  const vicHop = anim.state === 'victory' ? (Math.floor((anim.tick || 0) / 10) % 2 ? -2 : 0) : 0;
  const lungeX = anim.state === 'attack' ? 3 : anim.state === 'hurt' ? -2 : 0;
  const tick = anim.tick || 0;

  const R = (vx, vy, w, h, col) => {
    ctx.fillStyle = col;
    ctx.fillRect(
      Math.round(originX + (vx + lungeX) * scale),
      Math.round(originY + (vy + breathY + vicHop) * scale),
      Math.max(1, Math.round(w * scale)),
      Math.max(1, Math.round(h * scale))
    );
  };

  // Optional Heraldry Banner behind hero on workshop / preview cards
  if (anim.showBanner) {
    const poleX = -5;
    const clothCol = avatar?.skin || '#d99a1e';
    const clothShade = shadeHex(clothCol, -36);
    const crestCol = avatar?.hairColor || '#ffe27a';
    const finial = Number.isInteger(avatar?.hair) ? avatar.hair : 1;
    const wave = Math.floor(tick / 14) % 2;

    // Carved wooden pole
    R(poleX, 4, 2, 30, WOODLAND_PALETTE.outline);
    R(poleX, 5, 1, 28, '#9e6234');
    // Brass finial variations (0: Spear, 1: Oak Leaf, 2: Sun Star, 3: Crown)
    R(poleX - 1, 2, 4, 3, WOODLAND_PALETTE.outline);
    R(poleX, 3, 2, 2, finial === 2 ? '#ffe27a' : finial === 1 ? '#4cab42' : crestCol);
    // Pennant banner cloth
    R(poleX + 1, 6, 7 + wave, 11, WOODLAND_PALETTE.outline);
    R(poleX + 1, 7, 6 + wave, 9, clothCol);
    R(poleX + 1, 13, 5 + wave, 3, clothShade);
    // Crest emblem centered on banner
    R(poleX + 3, 9, 3, 3, crestCol);
  }

  // Floating Trail Sigil (paint index 1..3)
  const paintIdx = Number.isInteger(avatar?.paint) ? avatar.paint : 0;
  if (paintIdx > 0) {
    const sy = 6 + Math.round(Math.sin(tick * 0.08) * 1.2);
    const sigCol = paintIdx === 1 ? '#e5b344' : paintIdx === 2 ? '#96db5a' : '#b7d4e6';
    R(26, sy, 3, 3, WOODLAND_PALETTE.outline);
    R(27, sy + 1, 1, 1, sigCol);
  }

  // Subtle orbiting Tier I-III Relic Sparks (drawn crisp without cluttering sprite)
  const auraCol = avatar?.hairColor || '#ffe27a';
  if ((equipped.bark || 0) >= 1) R(2, 24, 2, 2, '#e5b344');
  if ((equipped.leaf || 0) >= 1) R(28, 12 + (Math.floor(tick / 12) % 2), 2, 2, '#4cab42');
  if ((equipped.stone || 0) >= 1) R(27, 22, 2, 2, '#7da0b5');
  if ((equipped.bloom || 0) >= 1) R(14, 2, 3, 2, equipped.bloom >= 3 ? '#ffe27a' : auraCol);
  if ((equipped.fungus || 0) >= 1) R(6, 28 - (Math.floor(tick / 16) % 2), 2, 2, '#96db5a');
  return step;
}

export function drawPixelKnight(ctx, originX, originY, scale, avatar, equipped = {}, anim = {}) {
  if (!ctx || typeof ctx.fillRect !== 'function') return;

  const state = anim.state || 'idle';
  const tick = Number.isFinite(anim.tick) ? anim.tick : 0;
  const flashWhite = Boolean(anim.flash);
  const breathY = state === 'idle' ? (Math.floor(tick / 20) % 2) : 0;
  const walkStep = state === 'walk' ? (Math.floor(tick / 8) % 2 ? 1 : -1) : 0;
  const lungeX = state === 'attack' ? 3 : state === 'hurt' ? -2 : 0;
  const guardBrace = state === 'guard' ? 1 : 0;
  const vicHop = state === 'victory' ? (Math.floor(tick / 10) % 2 ? -2 : 0) : 0;

  const heroImg = anim.heroImg;
  if (heroImg && heroImg.complete && heroImg.naturalWidth > 0 && typeof ctx.drawImage === 'function') {
    // Ground contact shadow aligned neatly beneath 64x64 hero sprite
    ctx.fillStyle = 'rgba(20, 12, 8, 0.35)';
    ctx.fillRect(
      Math.round(originX + (7 + lungeX) * scale),
      Math.round(originY + 33 * scale),
      Math.round(18 * scale),
      Math.max(2, Math.round(2 * scale))
    );

    drawRelicAndBannerEffects(ctx, originX, originY, scale, avatar, equipped, anim);

    const drawSize = Math.round(32 * scale);
    const dx = Math.round(originX + lungeX * scale);
    const dy = Math.round(originY + (3 + breathY + vicHop + (guardBrace ? 1 : 0)) * scale);
    const prevSmooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(heroImg, dx, dy, drawSize, drawSize);

    if (flashWhite && typeof document !== 'undefined') {
      if (!_heroFlashCanvas) {
        _heroFlashCanvas = document.createElement('canvas');
        _heroFlashCanvas.width = 64;
        _heroFlashCanvas.height = 64;
      }
      const fctx = _heroFlashCanvas.getContext('2d');
      fctx.clearRect(0, 0, 64, 64);
      fctx.imageSmoothingEnabled = false;
      fctx.drawImage(heroImg, 0, 0, 64, 64);
      fctx.globalCompositeOperation = 'source-in';
      fctx.fillStyle = '#fff9ea';
      fctx.fillRect(0, 0, 64, 64);
      fctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(_heroFlashCanvas, dx, dy, drawSize, drawSize);
    }
    ctx.imageSmoothingEnabled = prevSmooth;
    return;
  }

  // Fallback for Node unit tests or before raster sprite finishes loading
  const P = (vx, vy, w, h, col) => {
    ctx.fillStyle = flashWhite ? '#fff9ea' : col;
    ctx.fillRect(
      Math.round(originX + (vx + lungeX) * scale),
      Math.round(originY + (vy + breathY + vicHop) * scale),
      Math.round(w * scale),
      Math.round(h * scale)
    );
  };
  drawHeroFallback(P, ctx, scale, originX, originY, breathY, vicHop, lungeX, walkStep, guardBrace, avatar, equipped);
  drawRelicAndBannerEffects(ctx, originX, originY, scale, avatar, equipped, anim);
}

export function renderKnightCanvas(avatar, equipped = {}, scale = 4, anim = {}) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  const hasBanner = Boolean(anim?.showBanner);
  c.width = (hasBanner ? 40 : 32) * scale;
  c.height = 36 * scale;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  drawPixelKnight(ctx, hasBanner ? 7 * scale : 0, 0, scale, avatar, equipped, anim);
  return c;
}

export function renderKnightDataURL(avatar, equipped = {}, scale = 4, anim = {}) {
  const c = renderKnightCanvas(avatar, equipped, scale, anim);
  return c ? c.toDataURL() : '';
}

/* ---------------- Walk Chronicle Postcard (640x380 PNG Export) ---------------- */
export function renderChronicleCardCanvas(state, { streakDays = 0, heroImg = null, bgImg = null } = {}) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 380;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  // Sky + Meadow Backdrop (use painted glade backdrop if loaded)
  if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
    ctx.drawImage(bgImg, 14, 14, 612, 352);
  } else {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, 260);
    skyGrad.addColorStop(0, '#4d92d9');
    skyGrad.addColorStop(1, '#a9e2f5');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(14, 14, 612, 240);
    ctx.fillStyle = '#386e48';
    ctx.fillRect(14, 150, 612, 110);
    ctx.fillStyle = '#53a644';
    ctx.fillRect(14, 240, 612, 126);
  }

  // Outer carved oak border
  ctx.fillStyle = '#3f2210';
  ctx.fillRect(0, 0, 640, 14);
  ctx.fillRect(0, 366, 640, 14);
  ctx.fillRect(0, 0, 14, 380);
  ctx.fillRect(626, 0, 14, 380);
  ctx.fillStyle = '#9e6234';
  ctx.fillRect(4, 4, 632, 6);
  ctx.fillRect(4, 370, 632, 6);
  ctx.fillRect(4, 4, 6, 372);
  ctx.fillRect(630, 4, 6, 372);

  // Parchment Folio Box on Right
  ctx.fillStyle = '#6b3e1e';
  ctx.fillRect(210, 34, 400, 312);
  ctx.fillStyle = '#f6e7c1';
  ctx.fillRect(216, 40, 388, 300);

  // Hero Sprite on Left
  drawPixelKnight(ctx, 48, 174, 4, state.avatar, state.equipped, { state: 'victory', tick: 0, heroImg, showBanner: true });

  // Title & Identity Text
  const cls = CLASSES[state.cls] || CLASSES.oak;
  const prog = getHerbariumProgress(state);
  ctx.fillStyle = '#24140e';
  ctx.font = 'bold 24px Pixelify Sans, monospace';
  ctx.fillText(String(state.name || 'Knight'), 236, 78);
  ctx.fillStyle = '#6b3e1e';
  ctx.font = '15px sans-serif';
  ctx.fillText(`${cls.name} · ${heroTitle(state)}`, 236, 102);

  // Summary Badges
  ctx.fillStyle = '#24140e';
  ctx.font = 'bold 14px monospace';
  ctx.fillText(`Specimens: ${state.stats?.finds || 0}    Herbarium: ${prog.discovered}/${prog.total}`, 236, 138);
  ctx.fillText(`Walk Streak: ${streakDays}d    Seals: ${(state.trialsCompleted || []).length}/5`, 236, 162);

  ctx.fillStyle = '#d9be8b';
  ctx.fillRect(236, 178, 348, 2);

  ctx.fillStyle = '#6b3e1e';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('RECENT FIELD PLATES:', 236, 202);

  const recent = (state.finds || []).slice(-4).reverse();
  recent.forEach((f, idx) => {
    ctx.fillStyle = '#24140e';
    ctx.font = '14px sans-serif';
    ctx.fillText(`• ${f.name} (${String(f.rarity || 'common').toUpperCase()})`, 240, 228 + idx * 24);
  });
  if (!recent.length) {
    ctx.fillStyle = '#6b3e1e';
    ctx.font = '14px sans-serif';
    ctx.fillText('No field specimens logged yet, step onto the trail!', 240, 232);
  }

  ctx.fillStyle = '#8c4b1e';
  ctx.font = 'bold 12px monospace';
  ctx.fillText('THE VERDANT KNIGHT · CHRONICLES OF THE REALM', 236, 326);
  return c;
}
