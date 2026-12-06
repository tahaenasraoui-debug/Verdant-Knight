/**
 * Handcrafted 16-bit Stardew/Terraria pixel sprite atlas:
 * - Hue-shifted woodland palette (warm espresso outlines, never flat #000)
 * - 32x36 animated modular Pixel Knight renderer (tiers I-III visible)
 * - 33 crisp 16x16 UI & companion pixel icons
 * - 45 distinct 16x16 Herbarium botanical plates (color & silhouette modes)
 * - 640x380 Walk Chronicle PNG share card renderer
 */
import { CLASSES, HERBARIUM, heroTitle, getHerbariumProgress } from './game-logic.js';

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

/* ---------------- 32x36 Animated Pixel Knight Renderer ---------------- */
export function drawPixelKnight(ctx, originX, originY, scale, avatar, equipped = {}, anim = {}) {
  if (!ctx || typeof ctx.fillRect !== 'function') return;

  const skin = avatar?.skin || '#c98d5f';
  const skinDark = shadeHex(skin, -28);
  const hairCol = avatar?.hairColor || '#5a3a1e';
  const hairLight = shadeHex(hairCol, 28);
  const hairDark = shadeHex(hairCol, -26);
  const hairIdx = Number.isInteger(avatar?.hair) ? avatar.hair : 1;
  const paintIdx = Number.isInteger(avatar?.paint) ? avatar.paint : 0;

  const barkT = equipped.bark || 0;
  const leafT = equipped.leaf || 0;
  const stoneT = equipped.stone || 0;
  const bloomT = equipped.bloom || 0;
  const fungusT = equipped.fungus || 0;

  const state = anim.state || 'idle';
  const tick = Number.isFinite(anim.tick) ? anim.tick : 0;
  const flashWhite = Boolean(anim.flash);

  // Subtle idle breathing / combat offsets in virtual pixels
  const breathY = state === 'idle' ? (Math.floor(tick / 20) % 2) : 0;
  const walkStep = state === 'walk' ? (Math.floor(tick / 8) % 2 ? 1 : -1) : 0;
  const lungeX = state === 'attack' ? 3 : state === 'hurt' ? -2 : 0;
  const guardBrace = state === 'guard' ? 1 : 0;
  const vicHop = state === 'victory' ? (Math.floor(tick / 10) % 2 ? -2 : 0) : 0;

  const P = (vx, vy, w, h, col) => {
    ctx.fillStyle = flashWhite ? '#fff9ea' : col;
    ctx.fillRect(
      Math.round(originX + (vx + lungeX) * scale),
      Math.round(originY + (vy + breathY + vicHop) * scale),
      Math.round(w * scale),
      Math.round(h * scale)
    );
  };

  // Ground contact shadow (not shifted vertically)
  ctx.fillStyle = 'rgba(20, 12, 8, 0.35)';
  ctx.fillRect(Math.round(originX + (8 + lungeX) * scale), Math.round(originY + 33 * scale), Math.round(16 * scale), Math.round(2 * scale));

  // 1. Cloak / Mantle behind knight
  const capeCol = leafT >= 3 ? '#1c5a2b' : leafT === 2 ? '#2d7a36' : '#6b3e1e';
  const capeTrim = leafT >= 3 ? '#e5b344' : leafT >= 2 ? '#4cab42' : '#4a2a12';
  const sway = Math.floor(tick / 14) % 2;
  P(8 - sway, 15, 16 + sway, 14, WOODLAND_PALETTE.outline);
  P(9 - sway, 16, 14 + sway, 12, capeCol);
  P(9 - sway, 26, 14 + sway, 2, capeTrim);

  // 2. Boots & Greaves (with walk stride & Bark Tier I greaves)
  const lFootY = 27 + (walkStep > 0 ? -1 : 0);
  const rFootY = 27 + (walkStep < 0 ? -1 : 0);
  const bootCol = barkT >= 1 ? '#7d4d24' : '#4d2b16';
  const bootLight = barkT >= 1 ? '#b0783f' : '#734222';
  P(10, lFootY, 5, 7, WOODLAND_PALETTE.outline);
  P(17, rFootY, 5, 7, WOODLAND_PALETTE.outline);
  P(11, lFootY + 1, 3, 5, bootCol);
  P(18, rFootY + 1, 3, 5, bootCol);
  P(11, lFootY + 1, 3, 2, barkT >= 1 ? WOODLAND_PALETTE.leafBright : bootLight);
  P(18, rFootY + 1, 3, 2, barkT >= 1 ? WOODLAND_PALETTE.leafBright : bootLight);
  P(11, lFootY + 4, 3, 2, '#3b2010');
  P(18, rFootY + 4, 3, 2, '#3b2010');

  // 3. Torso Tunic / Ironwood / Sylvan Plate
  const torsoBase = barkT >= 3 ? '#3b7338' : barkT >= 2 ? '#7a4b25' : '#2d7a36';
  const torsoHi = barkT >= 3 ? '#74b856' : barkT >= 2 ? '#a86f38' : '#4cab42';
  P(9, 15, 14, 13, WOODLAND_PALETTE.outline);
  P(10, 16, 12, 11, torsoBase);
  P(11, 16, 10, 4, torsoHi);
  // Pauldrons at T2/T3
  if (barkT >= 2) {
    P(7, 15, 4, 5, WOODLAND_PALETTE.outline);
    P(21, 15, 4, 5, WOODLAND_PALETTE.outline);
    P(8, 16, 3, 3, barkT >= 3 ? WOODLAND_PALETTE.goldMid : '#9e6234');
    P(21, 16, 3, 3, barkT >= 3 ? WOODLAND_PALETTE.goldMid : '#9e6234');
  }
  // Belt + Sash
  P(10, 24, 12, 2, fungusT >= 1 ? '#5a8f29' : '#3f2210');
  P(15, 24, 2, 2, WOODLAND_PALETTE.goldBright);

  // Bloom Charm / Amulet on chest
  if (bloomT >= 1) {
    P(14, 17, 4, 4, WOODLAND_PALETTE.outline);
    P(15, 18, 2, 2, bloomT >= 2 ? '#ff9922' : '#ffe27a');
  }

  // 4. Arms (+ Leaf Wraps bracers)
  P(7, 17 + guardBrace, 3, 7, WOODLAND_PALETTE.outline);
  P(22, 17, 3, 7, WOODLAND_PALETTE.outline);
  P(8, 18 + guardBrace, 2, 4, leafT >= 1 ? '#369648' : '#25612c');
  P(22, 18, 2, 4, leafT >= 1 ? '#369648' : '#25612c');
  P(8, 22 + guardBrace, 2, 2, skin);
  P(22, 22, 2, 2, skin);

  // 5. Left-side Shield (Wood / Mycelium Shield T2 / Spore-Mother Aegis T3)
  if (fungusT >= 2 || guardBrace > 0) {
    const sx = 3;
    const sy = 16 + guardBrace;
    P(sx, sy, 6, 9, WOODLAND_PALETTE.outline);
    const shCore = fungusT >= 3 ? '#5a8f29' : fungusT === 2 ? '#7b4c29' : '#6b3e1e';
    const shTrim = fungusT >= 3 ? '#b5f558' : '#e5b344';
    P(sx + 1, sy + 1, 4, 7, shCore);
    P(sx + 1, sy + 1, 4, 1, shTrim);
    P(sx + 2, sy + 3, 2, 3, fungusT >= 2 ? '#ffe27a' : shTrim);
  }

  // 6. Head & Expressive Face
  P(10, 5, 12, 11, WOODLAND_PALETTE.outline);
  P(11, 6, 10, 9, skin);
  P(11, 13, 10, 2, skinDark);
  // Heroic eyes (closer spacing + 2px iris + top sparkle pixel)
  P(13, 10, 2, 2, WOODLAND_PALETTE.outline);
  P(17, 10, 2, 2, WOODLAND_PALETTE.outline);
  P(13, 10, 1, 1, WOODLAND_PALETTE.white);
  P(17, 10, 1, 1, WOODLAND_PALETTE.white);
  // Subtle warm cheek & mouth
  P(11, 12, 2, 1, shadeHex(skin, -18));
  P(19, 12, 2, 1, shadeHex(skin, -18));
  P(15, 13, 2, 1, shadeHex(skinDark, -25));

  // Trail markings
  if (paintIdx === 1) {
    // Mud Smear
    P(11, 11, 2, 2, '#6b3e1e');
    P(19, 11, 2, 2, '#6b3e1e');
  } else if (paintIdx === 2) {
    // Leaf Runic glowing sigil
    P(15, 7, 2, 2, '#7ce85b');
  } else if (paintIdx === 3) {
    // Ash war stripes
    P(11, 11, 3, 1, '#c9c9c9');
    P(18, 11, 3, 1, '#c9c9c9');
  }

  // 7. Hairstyle (sculpted bangs & side locks)
  P(10, 4, 12, 4, WOODLAND_PALETTE.outline);
  P(11, 5, 10, 3, hairCol);
  P(12, 5, 8, 1, hairLight);
  P(11, 7, 3, 2, hairDark);
  P(18, 7, 3, 2, hairDark);
  if (hairIdx === 0) {
    // Braids
    P(9, 7, 3, 8, WOODLAND_PALETTE.outline);
    P(20, 7, 3, 8, WOODLAND_PALETTE.outline);
    P(10, 8, 1, 6, hairCol);
    P(21, 8, 1, 6, hairCol);
    P(10, 13, 1, 1, WOODLAND_PALETTE.goldMid);
    P(21, 13, 1, 1, WOODLAND_PALETTE.goldMid);
  } else if (hairIdx === 1) {
    // Wild Shag
    P(11, 3, 3, 2, hairDark);
    P(16, 3, 4, 2, hairCol);
    P(9, 7, 2, 5, hairDark);
    P(21, 7, 2, 5, hairDark);
  } else if (hairIdx === 2) {
    // Ponytail
    P(20, 5, 4, 6, WOODLAND_PALETTE.outline);
    P(21, 6, 2, 5, hairCol);
  }

  // 8. Headgear: Briar Hood (leaf T2+) OR Bloom-Rune Circlet (bloom T3)
  if (leafT >= 2) {
    P(9, 3, 14, 4, WOODLAND_PALETTE.outline);
    P(10, 4, 12, 2, '#2d7a36');
    P(10, 4, 4, 2, '#4cab42');
  }
  if (bloomT >= 3) {
    P(11, 4, 10, 3, WOODLAND_PALETTE.outline);
    P(12, 5, 8, 1, WOODLAND_PALETTE.goldBright);
    P(15, 4, 2, 2, '#e84c82');
  }

  // 9. Right-hand Weapon (dynamic tier & attack swing!)
  const wSwingY = state === 'attack' ? 14 : state === 'victory' ? 10 : 18;
  const wX = state === 'attack' ? 25 : 23;
  if (stoneT >= 3) {
    // Granite Greatsword
    P(wX, wSwingY - 10, 4, 14, WOODLAND_PALETTE.outline);
    P(wX + 1, wSwingY - 9, 2, 11, '#8eaebf');
    P(wX + 1, wSwingY - 8, 1, 9, '#d8eef7');
    P(wX - 1, wSwingY + 2, 6, 2, WOODLAND_PALETTE.goldMid);
  } else if (stoneT === 2) {
    // Basalt Mace
    P(wX + 1, wSwingY - 4, 2, 8, WOODLAND_PALETTE.outline);
    P(wX + 1, wSwingY - 3, 2, 6, '#7a4b25');
    P(wX - 1, wSwingY - 8, 6, 5, WOODLAND_PALETTE.outline);
    P(wX, wSwingY - 7, 4, 3, '#698599');
  } else if (stoneT === 1) {
    // Flint Dagger
    P(wX, wSwingY - 4, 3, 7, WOODLAND_PALETTE.outline);
    P(wX + 1, wSwingY - 3, 1, 5, '#b7d4e6');
  } else {
    // Trail Hardwood Staff
    P(wX + 1, wSwingY - 6, 2, 14, WOODLAND_PALETTE.outline);
    P(wX + 1, wSwingY - 5, 1, 12, '#9e6234');
  }
}

export function renderKnightCanvas(avatar, equipped = {}, scale = 4, anim = {}) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 32 * scale;
  c.height = 36 * scale;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  drawPixelKnight(ctx, 0, 0, scale, avatar, equipped, anim);
  return c;
}

export function renderKnightDataURL(avatar, equipped = {}, scale = 4, anim = {}) {
  const c = renderKnightCanvas(avatar, equipped, scale, anim);
  return c ? c.toDataURL() : '';
}

/* ---------------- Walk Chronicle Postcard (640x380 PNG Export) ---------------- */
export function renderChronicleCardCanvas(state, { streakDays = 0 } = {}) {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 380;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;

  // Sky + Meadow Backdrop
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 260);
  skyGrad.addColorStop(0, '#4d92d9');
  skyGrad.addColorStop(1, '#a9e2f5');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(14, 14, 612, 240);

  ctx.fillStyle = '#386e48';
  ctx.fillRect(14, 150, 612, 110);
  ctx.fillStyle = '#53a644';
  ctx.fillRect(14, 240, 612, 126);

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

  // Pixel Knight on Left
  drawPixelKnight(ctx, 50, 146, 4, state.avatar, state.equipped, { state: 'victory', tick: 0 });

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
    ctx.fillText('No field specimens logged yet — step onto the trail!', 240, 232);
  }

  ctx.fillStyle = '#8c4b1e';
  ctx.font = 'bold 12px monospace';
  ctx.fillText('THE VERDANT KNIGHT · CHRONICLES OF THE REALM', 236, 326);
  return c;
}
