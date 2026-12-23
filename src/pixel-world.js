/**
 * Live 16-bit virtual-pixel world canvas renderer:
 * Dynamically keeps square pixel aspect across 390px mobile, 960px, and 1440px screens.
 * - Title mode: sunlit mountain valley with drifting clouds, birds, and motes
 * - Sanctuary mode: day/night wooded glade, progressive shrine/oak, Knight & companions
 * - Battle mode: biome-tinted encounter stage, Knight vs transparent 64x64 pixel boss
 */
import { drawPixelKnight, HERO_SPRITES } from './pixel-art.js';
import {
  FOREST_SPECIES,
  SEASONS,
  getEffectiveSeason,
  getFocusProgress,
  getLivingForestLayout,
  getSanctuaryProgress,
  getTimeOfDay,
} from './game-logic.js';

/* ---------------- Crisp 16-Bit Pixel Tree & Woodland Prop Drawer ---------------- */
export function drawPixelForestTree(ctx, x, groundY, speciesId = 'oak_tree', stage = 3, withered = false, scale = 1, tick = 0) {
  if (!ctx || typeof ctx.fillRect !== 'function') return;
  const sp = FOREST_SPECIES[speciesId] || FOREST_SPECIES.oak_tree;
  const s = Math.max(1, scale);
  const sway = withered || stage === 0 ? 0 : Math.round(Math.sin(tick * 0.03 + x * 0.05) * (stage >= 3 ? 1 : 0.4));
  const P = (vx, vy, w, h, col) => {
    ctx.fillStyle = col;
    ctx.fillRect(
      Math.round(x + (vx + sway * (vy < -6 ? 1 : 0)) * s),
      Math.round(groundY + vy * s),
      Math.max(1, Math.round(w * s)),
      Math.max(1, Math.round(h * s))
    );
  };
  // Draw organic rounded cluster with 1px dark outline, shadow body, and stepped top highlights
  const Tuft = (cx, cy, r, baseCol, hiCol, dkCol) => {
    P(cx - r, cy - r + 1, r * 2, r * 2 - 2, '#1a110b');
    P(cx - r + 1, cy - r, r * 2 - 2, r * 2, '#1a110b');
    P(cx - r + 1, cy - r + 1, r * 2 - 2, r * 2 - 2, dkCol);
    P(cx - r + 1, cy - r + 1, r * 2 - 3, r * 2 - 3, baseCol);
    P(cx - r + 2, cy - r + 1, Math.max(2, r), Math.max(2, Math.floor(r * 0.85)), hiCol);
  };
  const O = '#1a110b';
  const pulse = (Math.floor(tick / 16) + Math.abs(Math.round(x))) % 2 === 0;

  // Ground shadow
  ctx.fillStyle = 'rgba(10, 18, 12, 0.36)';
  ctx.fillRect(Math.round(x - 6 * s), Math.round(groundY - 1 * s), Math.round(12 * s), Math.max(1, Math.round(2 * s)));

  if (withered) {
    P(-2, -17, 4, 17, O);
    P(-1, -16, 2, 16, '#423632');
    P(-1, -14, 1, 12, '#5e4f49');
    P(-6, -13, 5, 2, O);
    P(-5, -12, 4, 1, '#5e4f49');
    P(1, -10, 5, 2, O);
    P(1, -9, 4, 1, '#423632');
    return;
  }

  if (stage <= 0) {
    P(-4, -2, 8, 2, O);
    P(-3, -2, 6, 1, '#6b3e1e');
    P(-3, -5, 3, 3, O);
    P(0, -5, 3, 3, O);
    P(-2, -4, 2, 2, '#96db5a');
    P(0, -4, 2, 2, sp.leafColor);
    return;
  }

  if (stage === 1) {
    P(-1, -8, 2, 8, O);
    P(0, -7, 1, 7, sp.trunkColor);
    Tuft(0, -10, 4, sp.leafColor, sp.accentColor, '#143b22');
    return;
  }

  if (speciesId === 'lantern_cap') {
    const h = stage >= 3 ? 13 : 9;
    P(-2, -h, 5, h, O);
    P(-1, -h + 1, 3, h - 1, '#b8a07a');
    P(-1, -h + 1, 2, h - 2, '#efe0be');
    const cr = stage >= 3 ? 8 : 6;
    P(-cr, -h - 4, cr * 2, 6, O);
    P(-cr + 2, -h - 6, cr * 2 - 4, 5, O);
    P(-cr + 1, -h - 3, cr * 2 - 2, 4, '#24522e');
    P(-cr + 3, -h - 5, cr * 2 - 6, 5, sp.leafColor);
    P(-cr + 3, -h - 3, 2, 2, pulse ? '#ffe27a' : sp.accentColor);
    P(1, -h - 4, 2, 2, pulse ? '#fff9ea' : '#ffe27a');
    P(cr - 5, -h - 2, 2, 2, sp.accentColor);
    return;
  }

  if (speciesId === 'pine_tree') {
    const th = stage >= 3 ? 10 : 7;
    P(-2, -th, 4, th, O);
    P(-1, -th + 1, 2, th - 1, sp.trunkColor);
    const tiers = stage >= 3 ? 4 : 3;
    for (let t = 0; t < tiers; t++) {
      const halfW = (stage >= 3 ? 8 : 6) - t * 1.6;
      const by = -7 - t * 6;
      for (let row = 0; row < 6; row++) {
        const rw = Math.max(2, Math.round((halfW * (6 - row)) / 3));
        const rx = -Math.floor(rw / 2);
        P(rx - 1, by - row, rw + 2, 1, O);
        P(rx, by - row, rw, 1, row > 3 ? sp.accentColor : t === 0 ? '#164526' : sp.leafColor);
      }
    }
    return;
  }

  if (speciesId === 'cedar_cairn') {
    const th = stage >= 3 ? 16 : 11;
    P(-3, -6, 6, 6, O);
    P(-2, -5, 4, 5, '#4c6d82');
    P(-2, -5, 3, 2, '#7da0b5');
    P(-2, -th, 4, th - 5, O);
    P(-1, -th + 1, 2, th - 6, '#5e3518');
    Tuft(-4, -th - 2, 5, sp.leafColor, sp.accentColor, '#173832');
    Tuft(4, -th - 3, 5, sp.leafColor, sp.accentColor, '#173832');
    Tuft(0, -th - 6, 6, sp.leafColor, '#96db5a', '#173832');
    return;
  }

  // Oak & Cherry Blossom multi-cluster canopy
  const th = stage >= 3 ? 12 : 9;
  P(-2, -th, 5, th, O);
  P(-1, -th + 1, 3, th - 1, sp.trunkColor);
  P(-1, -th + 2, 1, th - 3, '#8c4b1e');
  const dk = speciesId === 'cherry_bloom' ? '#8c284a' : '#16421d';
  const r = stage >= 3 ? 6 : 4;
  Tuft(-4, -th - 2, r, sp.leafColor, sp.accentColor, dk);
  Tuft(4, -th - 2, r, sp.leafColor, sp.accentColor, dk);
  Tuft(0, -th - 6, r + 1, sp.leafColor, sp.accentColor, dk);
  if (stage >= 3) {
    P(-3, -th - 4, 1, 1, speciesId === 'cherry_bloom' ? '#fff3d1' : '#ffe27a');
    P(3, -th - 7, 1, 1, speciesId === 'cherry_bloom' ? '#fff3d1' : '#ffe27a');
  }
}

export const WORLD_W = 360;
export const WORLD_H = 168;

const SKY_PALETTES = {
  dawn: { top: '#4f5d96', mid: '#c97885', low: '#f5b971', farRidge: '#364463', pineFar: '#274f48', pineNear: '#1e6336', turf: '#4cab42', dirt: '#8c5a34' },
  day: { top: '#3c85cf', mid: '#7ac6ed', low: '#c7f0fc', farRidge: '#48829e', pineFar: '#2c6b4d', pineNear: '#217a37', turf: '#58b843', dirt: '#9e683b' },
  dusk: { top: '#3b336b', mid: '#a84f69', low: '#f09151', farRidge: '#383059', pineFar: '#264240', pineNear: '#1b5231', turf: '#3b8c3b', dirt: '#754727' },
  night: { top: '#11162b', mid: '#1e284d', low: '#2f406b', farRidge: '#18243d', pineFar: '#163333', pineNear: '#114027', turf: '#286333', dirt: '#54341e' },
};

const BIOME_PALETTES = {
  briar: { top: '#244b37', mid: '#487a4e', low: '#8fc76e', pineFar: '#1e4f2f', pineNear: '#153b22', turf: '#4cab42', stone: '#4c6d82' },
  granite: { top: '#2c3d52', mid: '#56758c', low: '#9ec2d4', pineFar: '#29404a', pineNear: '#1d3038', turf: '#538a49', stone: '#7da0b5' },
  glade: { top: '#25214d', mid: '#50428a', low: '#9785cc', pineFar: '#233b42', pineNear: '#183033', turf: '#3b8c4e', stone: '#7d6aa6' },
  hollow: { top: '#1a2e22', mid: '#315435', low: '#6b9445', pineFar: '#193b25', pineNear: '#10291b', turf: '#4a7a2c', stone: '#5e503d' },
  crown: { top: '#1f4259', mid: '#4e8a6b', low: '#ffe27a', pineFar: '#1c5238', pineNear: '#144226', turf: '#58b843', stone: '#b8860b' },
  daily: SKY_PALETTES.day,
};

const BIOME_TINTS = {
  briar: null,
  granite: 'rgba(110, 148, 180, 0.20)',
  glade: 'rgba(115, 76, 175, 0.22)',
  hollow: 'rgba(74, 128, 52, 0.22)',
  crown: 'rgba(255, 220, 110, 0.14)',
  daily: 'rgba(247, 146, 41, 0.10)',
};

export function createWorldRenderer(canvas, { onKnightClick, onNpcClick } = {}) {
  const ctx = canvas.getContext('2d');
  let vw = WORLD_W;
  let vh = WORLD_H;
  canvas.width = vw;
  canvas.height = vh;

  let mode = 'sanctuary';
  let currentState = null;
  let currentBattle = null;
  let tick = 0;
  let rafId = null;
  let knightReactTimer = 0;
  let knightAnim = 'idle';
  let knightAnimTimer = 0;
  let bossAnim = 'idle';
  let bossAnimTimer = 0;
  let bossFlashTimer = 0;
  let shakeTimer = 0;
  let slashTimer = 0;
  let slashColor = '#ffe27a';
  let guardTimer = 0;

  const particles = [];
  const popups = [];
  const imageCache = new Map();
  const flashScratch = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  if (flashScratch) {
    flashScratch.width = 64;
    flashScratch.height = 64;
  }

  const clouds = [
    { frac: 0.08, y: 18, w: 38, s: 0.08 },
    { frac: 0.42, y: 28, w: 48, s: 0.05 },
    { frac: 0.76, y: 14, w: 34, s: 0.1 },
  ];
  const stars = Array.from({ length: 34 }, (_, i) => ({
    frac: ((i * 53 + 17) % 100) / 100,
    y: (i * 29 + 7) % 68,
    phase: i * 11,
  }));
  const birds = [
    { frac: 0.16, y: 36, speed: 0.32, offset: 0 },
    { frac: 0.21, y: 42, speed: 0.3, offset: 7 },
    { frac: 0.58, y: 26, speed: 0.28, offset: 3 },
  ];

  function syncCanvasAspect() {
    if (mode === 'title') {
      if (vw !== 360 || vh !== 202) {
        vw = 360;
        vh = 202;
        canvas.width = vw;
        canvas.height = vh;
      }
      return;
    }
    const rect = typeof canvas.getBoundingClientRect === 'function' ? canvas.getBoundingClientRect() : null;
    if (rect && rect.width > 40 && rect.height > 40) {
      const targetW = Math.max(320, Math.min(820, Math.round(WORLD_H * (rect.width / rect.height))));
      if (Math.abs(targetW - vw) > 2 || vh !== WORLD_H) {
        vw = targetW;
        vh = WORLD_H;
        canvas.width = vw;
        canvas.height = vh;
      }
    }
  }

  function loadImage(src) {
    if (!src || typeof Image === 'undefined') return null;
    if (imageCache.has(src)) return imageCache.get(src);
    const img = new Image();
    img.src = src;
    imageCache.set(src, img);
    return img;
  }

  function reducedMotion() {
    return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  }

  function spawnBurst(x, y, color = '#96db5a', count = 12, vyBias = -0.8) {
    if (reducedMotion()) return;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 0.6 + Math.random() * 1.6;
      particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd + vyBias,
        life: 24 + Math.floor(Math.random() * 20),
        color,
        size: Math.random() > 0.4 ? 2 : 1,
      });
    }
  }

  function spawnPopup(x, y, text, color = '#ffe27a') {
    const nearby = popups.filter((p) => Math.abs(p.x - x) < 42).length;
    popups.push({
      x,
      y: y - nearby * 12,
      text: String(text),
      color,
      life: 44,
    });
  }

  function gladeMapX(x) {
    if (vw <= 480) {
      const sx = Math.max(0, Math.min(480 - vw, Math.round((480 - vw) / 2)));
      return Math.round(x - sx);
    }
    return Math.round((x / 480) * vw);
  }

  function getSanctuaryKnightX() {
    return Math.max(24, gladeMapX(142));
  }

  function getHeroImg() {
    const cls = currentState?.cls || 'oak';
    return loadImage(HERO_SPRITES[cls] || HERO_SPRITES.oak);
  }

  function battleCoords() {
    const kx = Math.max(20, gladeMapX(116));
    const bx = Math.min(vw - 84, Math.max(kx + 96, gladeMapX(300)));
    return { kx, kcx: kx + 32, bx, bcx: bx + 32 };
  }

  function triggerBattleEvents(events = []) {
    const { kcx, bcx } = battleCoords();
    for (const ev of events) {
      if (ev.kind === 'player-attack') {
        knightAnim = 'attack';
        knightAnimTimer = 18;
        bossFlashTimer = 10;
        bossAnim = 'hurt';
        bossAnimTimer = 14;
        shakeTimer = 10;
        const skillCols = { leaf: '#4cab42', stone: '#b7d4e6', fungus: '#96db5a' };
        slashTimer = 14;
        slashColor = skillCols[ev.skill] || '#ffe27a';
        spawnBurst(bcx, 102, slashColor, ev.crit ? 18 : 12);
        spawnPopup(bcx - 10, 74, `-${ev.amount}`, ev.crit ? '#ffe27a' : '#fff9ea');
      } else if (ev.kind === 'guard') {
        knightAnim = 'guard';
        knightAnimTimer = 22;
        guardTimer = 18;
        spawnBurst(kcx, 112, '#7da0b5', 10, -0.5);
        spawnPopup(kcx - 12, 82, `+${ev.amount} GUARD`, '#b7d4e6');
      } else if (ev.kind === 'heal') {
        knightAnim = 'victory';
        knightAnimTimer = 20;
        spawnBurst(kcx, 114, '#96db5a', 12, -1.0);
        spawnPopup(kcx - 10, 82, `+${ev.amount} HP`, '#96db5a');
      } else if (ev.kind === 'poison') {
        bossFlashTimer = 8;
        spawnBurst(bcx, 104, '#96db5a', 14);
        if (ev.amount) spawnPopup(bcx - 10, 78, `-${ev.amount}`, '#96db5a');
      } else if (ev.kind === 'boss-attack') {
        bossAnim = 'attack';
        bossAnimTimer = 16;
        knightAnim = ev.hpDmg > 0 ? 'hurt' : 'guard';
        knightAnimTimer = 16;
        if (ev.hpDmg <= 0) guardTimer = 16;
        shakeTimer = ev.hpDmg > 0 ? 10 : 4;
        spawnBurst(kcx, 112, ev.hpDmg > 0 ? '#f79229' : '#7da0b5', 12);
        spawnPopup(kcx - 12, 82, ev.hpDmg > 0 ? `-${ev.hpDmg}` : 'BLOCKED!', ev.hpDmg > 0 ? '#f27c9d' : '#b7d4e6');
      } else if (ev.kind === 'evade') {
        spawnBurst(kcx, 112, '#4cab42', 10);
        spawnPopup(kcx - 12, 82, 'DODGE!', '#96db5a');
      } else if (ev.kind === 'boss-guard') {
        spawnBurst(bcx, 104, '#7da0b5', 10);
        spawnPopup(bcx - 16, 78, `+${ev.amount} GUARD`, '#b7d4e6');
      } else if (ev.kind === 'thorns') {
        const tx = ev.target === 'boss' ? bcx : kcx;
        spawnBurst(tx, 108, '#96db5a', 8);
        spawnPopup(tx - 12, 84, `-${ev.amount} THORN`, '#ffe27a');
      } else if (ev.kind === 'poison-tick') {
        const tx = ev.target === 'boss' ? bcx : kcx;
        spawnPopup(tx - 10, 84, `-${ev.amount} PSN`, '#96db5a');
      } else if (ev.kind === 'phase2') {
        shakeTimer = 18;
        bossFlashTimer = 14;
        spawnBurst(bcx, 96, ev.auraColor || '#ffe27a', 24, -0.7);
        spawnPopup(bcx - 22, 62, 'PHASE II!', ev.auraColor || '#ffe27a');
      } else if (ev.kind === 'victory') {
        knightAnim = 'victory';
        knightAnimTimer = 50;
        spawnBurst(bcx, 96, '#ffe27a', 22, -1.2);
        spawnBurst(kcx, 100, '#4cab42', 14, -1.2);
      }
    }
  }

  function preloadWorldAssets(state, battle) {
    loadImage('art/px-glade-day.png');
    loadImage('art/px-glade-night.png');
    if (state?.cls && HERO_SPRITES[state.cls]) loadImage(HERO_SPRITES[state.cls]);
    if (battle?.sprite) loadImage(battle.sprite);
    if (battle?.arenaBg) loadImage(battle.arenaBg);
  }

  function setMode(nextMode, state, battle = null) {
    mode = nextMode;
    currentState = state;
    currentBattle = battle;
    if (nextMode === 'title') loadImage('art/px-title-valley.png');
    preloadWorldAssets(state, battle);
    syncCanvasAspect();
  }

  function updateData(state, battle = null) {
    currentState = state;
    currentBattle = battle;
    preloadWorldAssets(state, battle);
  }

  function drawSkyAndParallax(pal, tod) {
    // 3 horizontal Stardew sky bands (clean un-stitched bands)
    ctx.fillStyle = pal.top;
    ctx.fillRect(0, 0, vw, 42);
    ctx.fillStyle = pal.mid;
    ctx.fillRect(0, 42, vw, 42);
    ctx.fillStyle = pal.low;
    ctx.fillRect(0, 84, vw, 38);

    if (tod === 'night' || tod === 'dusk') {
      stars.forEach((st) => {
        const twinkle = ((Math.floor(tick / 18) + st.phase) % 5) === 0;
        ctx.fillStyle = twinkle ? '#fff9ea' : '#9eb8e6';
        ctx.fillRect(Math.floor(st.frac * vw), st.y, 1, 1);
      });
    }

    const orbX = Math.round(vw * (tod === 'dawn' ? 0.18 : 0.8));
    const orbY = tod === 'dawn' ? 62 : tod === 'dusk' ? 66 : 24;
    if (tod === 'night') {
      ctx.fillStyle = '#ffe27a';
      ctx.fillRect(orbX, orbY, 10, 10);
      ctx.fillStyle = pal.top;
      ctx.fillRect(orbX + 4, orbY + 1, 7, 7);
    } else {
      ctx.fillStyle = tod === 'day' ? '#ffe27a' : '#f79229';
      ctx.fillRect(orbX - 1, orbY, 14, 12);
      ctx.fillRect(orbX, orbY - 1, 12, 14);
      ctx.fillStyle = '#fff9ea';
      ctx.fillRect(orbX + 2, orbY + 2, 8, 8);
    }

    clouds.forEach((cl) => {
      const cx = Math.floor((cl.frac * vw + tick * cl.s) % (vw + 60)) - 45;
      ctx.fillStyle = tod === 'night' ? '#364166' : tod === 'dusk' ? '#f2b89b' : '#fff9ea';
      ctx.fillRect(cx + 4, cl.y, cl.w - 8, 8);
      ctx.fillRect(cx, cl.y + 3, cl.w, 6);
      ctx.fillStyle = tod === 'night' ? '#242b47' : '#d2e6f0';
      ctx.fillRect(cx + 2, cl.y + 8, cl.w - 4, 2);
    });

    ctx.fillStyle = pal.farRidge;
    for (let x = 0; x < vw; x += 12) {
      const h = 18 + Math.round(Math.sin(x * 0.045) * 10 + Math.cos(x * 0.11) * 5);
      ctx.fillRect(x, 114 - h, 12, h + 14);
    }

    ctx.fillStyle = pal.pineFar;
    for (let x = 0; x < vw; x += 8) {
      const th = 12 + ((x * 7) % 11);
      ctx.fillRect(x + 3, 118 - th, 2, th);
      ctx.fillRect(x + 1, 122 - th, 6, th - 4);
      ctx.fillRect(x, 125 - Math.floor(th / 2), 8, 12);
    }

    ctx.fillStyle = pal.pineNear;
    ctx.fillRect(0, 122, vw, 12);
    for (let x = 6; x < vw; x += 26) {
      const ph = 18 + ((x * 5) % 9);
      ctx.fillStyle = pal.pineNear;
      ctx.fillRect(x + 4, 124 - ph, 3, ph);
      ctx.fillRect(x + 2, 127 - ph, 7, 5);
      ctx.fillRect(x, 131 - ph, 11, 7);
    }

    ctx.fillStyle = pal.turf;
    ctx.fillRect(0, 130, vw, 38);
    ctx.fillStyle = '#388a32';
    for (let x = 0; x < vw; x += 16) {
      ctx.fillRect(x, 130, 8, 2);
    }
    ctx.fillStyle = pal.dirt || '#8c5a34';
    ctx.fillRect(0, 148, vw, 20);
    ctx.fillStyle = '#6b3e1e';
    ctx.fillRect(0, 148, vw, 2);
    for (let x = 4; x < vw; x += 14) {
      ctx.fillStyle = '#a87d56';
      ctx.fillRect(x, 152, 8, 4);
      ctx.fillStyle = '#755338';
      ctx.fillRect(x + 2, 158, 6, 3);
    }
  }

  function drawTitleScene() {
    const bg = loadImage('art/px-title-valley.png');
    if (bg && bg.complete && bg.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(bg, 0, 0, vw, vh);
    } else {
      drawSkyAndParallax(SKY_PALETTES.day, 'day');
    }

    birds.forEach((b) => {
      const bx = Math.floor((b.frac * vw + tick * b.speed) % (vw + 24)) - 12;
      const flap = Math.floor((tick + b.offset) / 10) % 2;
      ctx.fillStyle = '#24140e';
      ctx.fillRect(bx, b.y + (flap ? -1 : 0), 2, 1);
      ctx.fillRect(bx + 2, b.y + (flap ? 0 : 1), 2, 1);
      ctx.fillRect(bx + 4, b.y + (flap ? -1 : 0), 2, 1);
    });

    if (tick % 16 === 0 && particles.length < 18 && !reducedMotion()) {
      particles.push({
        x: Math.random() * vw,
        y: 12 + Math.random() * 50,
        vx: 0.25 + Math.random() * 0.25,
        vy: 0.15 + Math.random() * 0.15,
        life: 90,
        color: Math.random() > 0.5 ? '#ffe27a' : '#96db5a',
        size: 2,
      });
    }
  }

  function drawGladeBackdrop(tod, pal, biomeTint = null, isBattle = false, overrideSrc = null) {
    const isNightGlade = tod === 'night' || tod === 'dusk';
    const customImg = overrideSrc ? loadImage(overrideSrc) : null;
    const usingCustomArena = Boolean(customImg && customImg.complete && customImg.naturalWidth > 0);
    const bgSrc = isNightGlade ? 'art/px-glade-night.png' : 'art/px-glade-day.png';
    const bg = usingCustomArena ? customImg : loadImage(bgSrc);

    if (bg && bg.complete && bg.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = false;
      let mapX;
      let mapY;
      if (vw <= 480) {
        const sx = Math.max(0, Math.min(480 - vw, Math.round((480 - vw) / 2)));
        ctx.drawImage(bg, sx, 0, vw, 168, 0, 0, vw, vh);
        mapX = (x) => Math.round(x - sx);
        mapY = (y) => Math.round(y);
      } else {
        const sy = Math.min(24, Math.round((vw - 480) * 0.12));
        const sh = Math.max(142, 168 - sy);
        ctx.drawImage(bg, 0, sy, 480, sh, 0, 0, vw, vh);
        mapX = (x) => Math.round((x / 480) * vw);
        mapY = (y) => Math.round(((y - sy) / sh) * vh);
      }

      // When falling back to Sanctuary Glade for battle, patch the stone firepit onto meadow turf
      if (isBattle && !usingCustomArena) {
        const py = isNightGlade ? 122 : 120;
        const dx = mapX(258);
        const dw = Math.max(24, mapX(376) - dx);
        const dy = mapY(py);
        ctx.drawImage(bg, 148, py, 114, 168 - py, dx, dy, dw, vh - dy);
      }

      if (tod === 'dawn') {
        ctx.fillStyle = 'rgba(245, 165, 95, 0.16)';
        ctx.fillRect(0, 0, vw, vh);
      } else if (tod === 'dusk' && !usingCustomArena) {
        ctx.fillStyle = 'rgba(176, 78, 92, 0.18)';
        ctx.fillRect(0, 0, vw, vh);
      }
      if (biomeTint && !usingCustomArena) {
        ctx.fillStyle = biomeTint;
        ctx.fillRect(0, 0, vw, vh);
      }
      return { mapX, mapY, hasGladeBg: true };
    }

    drawSkyAndParallax(pal, tod);
    return {
      mapX: (x) => Math.round((x / 480) * vw),
      mapY: (y) => y,
      hasGladeBg: false,
    };
  }

  function getCampfireNpcLayout() {
    const npcBaseY = 120;
    return [
      { id: 'alden', name: 'ALDEN', x: Math.max(76, gladeMapX(268)), y: npcBaseY },
      { id: 'veyra', name: 'VEYRA', x: Math.min(vw - 48, gladeMapX(356)), y: npcBaseY + 2 },
      { id: 'orin', name: 'ORIN', x: Math.min(vw - 22, gladeMapX(406)), y: npcBaseY },
    ];
  }

  function drawCampfireNpcs() {
    const pulse = Math.floor(tick / 14) % 2;
    for (const npc of getCampfireNpcLayout()) {
      const bob = Math.floor((tick + npc.x) / 26) % 2;
      const x = npc.x;
      const y = npc.y + bob;
      // Ground shadow
      ctx.fillStyle = 'rgba(16, 12, 8, 0.38)';
      ctx.fillRect(x - 7, y + 18, 15, 3);
      if (npc.id === 'alden') {
        // Alden the Grey: conical pilgrim hat, beard, grey cloak, glowing oak staff
        ctx.fillStyle = '#24140e';
        ctx.fillRect(x - 3, y - 6, 6, 3);
        ctx.fillRect(x - 6, y - 2, 12, 4);
        ctx.fillRect(x - 5, y + 2, 10, 14);
        ctx.fillStyle = '#698599';
        ctx.fillRect(x - 2, y - 5, 4, 3);
        ctx.fillRect(x - 5, y - 1, 10, 2);
        ctx.fillStyle = '#9cb3c2';
        ctx.fillRect(x - 4, y - 1, 8, 1);
        ctx.fillStyle = '#f2c19b';
        ctx.fillRect(x - 2, y + 2, 4, 2);
        ctx.fillStyle = '#e8edf2';
        ctx.fillRect(x - 3, y + 4, 6, 4);
        ctx.fillRect(x - 2, y + 8, 4, 1);
        ctx.fillStyle = '#53697a';
        ctx.fillRect(x - 4, y + 7, 8, 8);
        ctx.fillStyle = '#3d2415';
        ctx.fillRect(x - 3, y + 15, 2, 3);
        ctx.fillRect(x + 1, y + 15, 2, 3);
        ctx.fillStyle = '#6b3e1e';
        ctx.fillRect(x - 7, y, 2, 18);
        ctx.fillStyle = pulse ? '#ffe27a' : '#f79229';
        ctx.fillRect(x - 8, y - 2, 3, 3);
        ctx.fillStyle = '#fff9ea';
        ctx.fillRect(x - 7, y - 1, 1, 1);
      } else if (npc.id === 'veyra') {
        // Veyra of the Anvil: copper braids, leather forge apron, hammer & smoking anvil
        ctx.fillStyle = '#24140e';
        ctx.fillRect(x - 5, y, 10, 16);
        ctx.fillStyle = '#cf4a1f';
        ctx.fillRect(x - 4, y + 1, 8, 4);
        ctx.fillRect(x - 5, y + 4, 2, 4);
        ctx.fillRect(x + 3, y + 4, 2, 4);
        ctx.fillStyle = '#f2c19b';
        ctx.fillRect(x - 3, y + 3, 6, 3);
        ctx.fillStyle = '#24140e';
        ctx.fillRect(x - 2, y + 4, 1, 1);
        ctx.fillRect(x + 1, y + 4, 1, 1);
        ctx.fillStyle = '#4a6443';
        ctx.fillRect(x - 4, y + 6, 8, 9);
        ctx.fillStyle = '#8c4b1e';
        ctx.fillRect(x - 3, y + 6, 6, 9);
        ctx.fillStyle = '#e5b84b';
        ctx.fillRect(x - 1, y + 10, 2, 1);
        ctx.fillStyle = '#24140e';
        ctx.fillRect(x - 3, y + 15, 2, 3);
        ctx.fillRect(x + 1, y + 15, 2, 3);
        ctx.fillStyle = '#6b3e1e';
        ctx.fillRect(x + 5, y + 7, 2, 6);
        ctx.fillStyle = '#9cb3c2';
        ctx.fillRect(x + 4, y + 5, 4, 2);
        ctx.fillStyle = '#384f5e';
        ctx.fillRect(x + 5, y + 14, 7, 4);
        ctx.fillStyle = '#698599';
        ctx.fillRect(x + 4, y + 14, 8, 1);
        if (pulse) {
          ctx.fillStyle = '#ffea80';
          ctx.fillRect(x + 7, y + 11, 2, 2);
        }
      } else {
        // Orin Dream-Keeper: moth-horned pale mask, indigo mantle & glowing cyan wisp
        ctx.fillStyle = '#24140e';
        ctx.fillRect(x - 4, y - 3, 2, 3);
        ctx.fillRect(x + 2, y - 3, 2, 3);
        ctx.fillRect(x - 5, y, 10, 16);
        ctx.fillStyle = '#f6eedc';
        ctx.fillRect(x - 4, y - 2, 2, 3);
        ctx.fillRect(x + 2, y - 2, 2, 3);
        ctx.fillRect(x - 3, y, 6, 5);
        ctx.fillStyle = '#24140e';
        ctx.fillRect(x - 2, y + 2, 1, 2);
        ctx.fillRect(x + 1, y + 2, 1, 2);
        ctx.fillStyle = '#4d3b6b';
        ctx.fillRect(x - 4, y + 5, 8, 11);
        ctx.fillStyle = '#7e68a6';
        ctx.fillRect(x - 3, y + 6, 6, 2);
        ctx.fillStyle = '#24140e';
        ctx.fillRect(x - 3, y + 16, 2, 2);
        ctx.fillRect(x + 1, y + 16, 2, 2);
        ctx.fillStyle = pulse ? '#7dc7ff' : '#fff3d1';
        ctx.fillRect(x + 6, y + (pulse ? 1 : 3), 3, 3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(x + 7, y + (pulse ? 2 : 4), 1, 1);
      }
    }
  }

  function drawHearthAndLandmarks(sanctuary, tod, mapX, mapY, hasGladeBg = false) {
    const isNightGlade = tod === 'night' || tod === 'dusk';
    const cx = hasGladeBg ? mapX(isNightGlade ? 326 : 314) : Math.round(vw * 0.54);
    const cy = hasGladeBg ? mapY(isNightGlade ? 140 : 135) : 138;

    // Warm firelight aura in night/dusk
    if (tod === 'night' || tod === 'dusk') {
      ctx.fillStyle = 'rgba(247, 146, 41, 0.14)';
      ctx.fillRect(cx - 26, cy - 12, 52, 20);
      ctx.fillRect(cx - 20, cy - 17, 40, 28);
      ctx.fillStyle = 'rgba(255, 226, 122, 0.18)';
      ctx.fillRect(cx - 12, cy - 10, 24, 16);
    }

    if (!hasGladeBg) {
      ctx.fillStyle = '#24140e';
      ctx.fillRect(cx - 10, cy + 2, 20, 6);
      ctx.fillStyle = '#698599';
      ctx.fillRect(cx - 9, cy + 3, 4, 3);
      ctx.fillRect(cx + 5, cy + 3, 4, 3);
    }
    // Crossed hardwood logs + 3-frame warm hearth fire sized cleanly to stone ring
    ctx.fillStyle = '#24140e';
    ctx.fillRect(cx - 9, cy + 1, 18, 5);
    ctx.fillStyle = '#6b3e1e';
    ctx.fillRect(cx - 8, cy + 2, 16, 3);
    ctx.fillStyle = '#9e6234';
    ctx.fillRect(cx - 6, cy + 2, 5, 2);
    ctx.fillRect(cx + 2, cy + 2, 4, 2);

    const fFrame = Math.floor(tick / 6) % 3;
    ctx.fillStyle = '#cf4a1f';
    ctx.fillRect(cx - 7, cy - 5 - fFrame, 14, 7);
    ctx.fillRect(cx - 4, cy - 9 - ((fFrame + 1) % 2), 8, 5);
    ctx.fillStyle = '#f79229';
    ctx.fillRect(cx - 5, cy - 4 - ((fFrame + 1) % 2), 10, 6);
    ctx.fillRect(cx - 2, cy - 8 - (fFrame % 2), 4, 4);
    ctx.fillStyle = '#ffea80';
    ctx.fillRect(cx - 3, cy - 2 - (fFrame % 2), 6, 4);
    ctx.fillStyle = '#fff9ea';
    ctx.fillRect(cx - 1, cy - 2, 2, 2);

    if (tick % 14 === 0 && particles.length < 28 && !reducedMotion()) {
      particles.push({
        x: cx - 2 + Math.random() * 4,
        y: cy - 5,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -0.35 - Math.random() * 0.25,
        life: 28,
        color: Math.random() > 0.4 ? '#ffea80' : '#f79229',
        size: 1,
      });
    }

    const shrineX = hasGladeBg ? Math.max(18, Math.min(vw - 24, mapX(96))) : Math.max(16, Math.round(vw * 0.12));
    if (sanctuary.stage >= 3) {
      // Carved golden woodland shrine waystone
      ctx.fillStyle = '#24140e';
      ctx.fillRect(shrineX + 12, 104, 18, 30);
      ctx.fillStyle = '#698599';
      ctx.fillRect(shrineX + 14, 106, 14, 26);
      ctx.fillStyle = '#b7d4e6';
      ctx.fillRect(shrineX + 15, 107, 4, 22);
      ctx.fillStyle = '#4cab42';
      ctx.fillRect(shrineX + 10, 102, 22, 5);
      ctx.fillStyle = '#ffe27a';
      ctx.fillRect(shrineX + 19, 113, 4, 6);
      ctx.fillStyle = '#f27c9d';
      ctx.fillRect(shrineX + 12, 103, 3, 3);
      ctx.fillRect(shrineX + 27, 103, 3, 3);
    } else if (sanctuary.stage >= 1) {
      ctx.fillStyle = '#24140e';
      ctx.fillRect(shrineX + 16, 118, 10, 16);
      ctx.fillStyle = '#698599';
      ctx.fillRect(shrineX + 17, 119, 8, 14);
      ctx.fillStyle = '#4cab42';
      ctx.fillRect(shrineX + 15, 116, 12, 4);
    }

    const lx = hasGladeBg ? Math.max(18, Math.min(vw - 24, mapX(386))) : Math.round(vw * 0.74);
    if (sanctuary.stage >= 2) {
      const ly = 98;
      ctx.fillStyle = '#24140e';
      ctx.fillRect(lx, ly, 6, 36);
      ctx.fillStyle = '#6b3e1e';
      ctx.fillRect(lx + 1, ly + 1, 4, 34);
      ctx.fillRect(lx - 4, ly, 14, 4);
      ctx.fillStyle = '#24140e';
      ctx.fillRect(lx - 4, ly + 4, 6, 8);
      ctx.fillStyle = (Math.floor(tick / 12) % 2) ? '#ffe27a' : '#f79229';
      ctx.fillRect(lx - 3, ly + 5, 4, 6);
    }

    if (sanctuary.companions.includes('fireflies')) {
      for (let i = 0; i < 6; i++) {
        const fx = Math.round(vw * 0.2 + ((i * vw * 0.13) % (vw * 0.68))) + Math.round(Math.sin(tick * 0.04 + i * 1.7) * 8);
        const fy = 114 + Math.round(Math.cos(tick * 0.05 + i * 2.1) * 6);
        ctx.fillStyle = ((Math.floor(tick / 10) + i) % 2 === 0) ? '#ffea80' : '#96db5a';
        ctx.fillRect(fx, fy, 2, 2);
      }
    }

    if (sanctuary.companions.includes('fox')) {
      const fx = Math.max(18, Math.min(vw - 24, cx - 54)) + Math.round(Math.sin(tick * 0.015) * 6);
      const fy = 136;
      ctx.fillStyle = '#24140e';
      ctx.fillRect(fx, fy + 2, 14, 9);
      ctx.fillStyle = '#cf4a1f';
      ctx.fillRect(fx + 1, fy + 3, 10, 6);
      ctx.fillStyle = '#f79229';
      ctx.fillRect(fx + 1, fy + 3, 6, 4);
      ctx.fillStyle = '#fff9ea';
      ctx.fillRect(fx + 10, fy + 4, 3, 3);
      ctx.fillRect(fx, fy + 1, 2, 2);
    }

    if (sanctuary.companions.includes('owl')) {
      const ox = sanctuary.stage >= 2 ? lx : shrineX + 16;
      const oy = sanctuary.stage >= 2 ? 87 : 93;
      const blink = Math.floor(tick / 60) % 6 === 0;
      ctx.fillStyle = '#24140e';
      ctx.fillRect(ox, oy, 8, 11);
      ctx.fillStyle = '#9e6234';
      ctx.fillRect(ox + 1, oy + 1, 6, 9);
      ctx.fillStyle = '#f6e7c1';
      ctx.fillRect(ox + 2, oy + 4, 4, 5);
      if (!blink) {
        ctx.fillStyle = '#ffe27a';
        ctx.fillRect(ox + 2, oy + 2, 1, 1);
        ctx.fillRect(ox + 5, oy + 2, 1, 1);
      }
    }

    if (sanctuary.companions.includes('fawn')) {
      const dx = hasGladeBg ? Math.max(18, Math.min(vw - 24, mapX(416))) : Math.round(vw * 0.86);
      const dy = 128 + (Math.floor(tick / 28) % 2);
      ctx.fillStyle = '#24140e';
      ctx.fillRect(dx, dy + 4, 16, 12);
      ctx.fillStyle = '#9e6234';
      ctx.fillRect(dx + 1, dy + 5, 12, 7);
      ctx.fillStyle = '#c98b4e';
      ctx.fillRect(dx + 2, dy + 1, 5, 6);
      ctx.fillStyle = '#fff9ea';
      ctx.fillRect(dx + 7, dy + 6, 2, 2);
      ctx.fillRect(dx + 10, dy + 7, 2, 2);
    }
  }

  function drawSanctuaryScene() {
    const tod = getTimeOfDay();
    const pal = SKY_PALETTES[tod] || SKY_PALETTES.day;
    const season = SEASONS[getEffectiveSeason(currentState || {})] || SEASONS.spring;
    const { mapX, mapY, hasGladeBg } = drawGladeBackdrop(tod, pal, season.tint, false);

    const sanctuary = getSanctuaryProgress(currentState || {});
    drawHearthAndLandmarks(sanctuary, tod, mapX, mapY, hasGladeBg);

    if (currentState) {
      const focusProg = getFocusProgress(currentState);
      if (focusProg.active) {
        const sx = mapX(226);
        const sy = mapY(144);
        drawPixelForestTree(ctx, sx, sy, focusProg.speciesId, focusProg.stage, false, 1.35, tick);
        if (tick % 16 === 0 && particles.length < 32 && !reducedMotion()) {
          particles.push({
            x: sx + (Math.random() - 0.5) * 14,
            y: sy - 16 - focusProg.stage * 4,
            vx: (Math.random() - 0.5) * 0.2,
            vy: -0.35,
            life: 26,
            color: (FOREST_SPECIES[focusProg.speciesId] || FOREST_SPECIES.oak_tree).accentColor,
            size: 1,
          });
        }
        // Subtle peaceful rain streaks in Sanctuary Glade while concentrating
        if (tick % 4 === 0 && particles.length < 44 && !reducedMotion()) {
          particles.push({
            x: Math.random() * vw,
            y: 4,
            vx: -0.18,
            vy: 1.5,
            life: 32,
            color: '#9ec2d4',
            size: 1,
          });
        }
      }

      drawCampfireNpcs();

      const kx = getSanctuaryKnightX();
      const kState = knightReactTimer > 0 ? 'victory' : 'idle';
      drawPixelKnight(ctx, kx, 82, 2, currentState.avatar, currentState.equipped, {
        state: kState,
        tick,
        heroImg: getHeroImg(),
        showBanner: true,
      });

      // Gentle seasonal wind/petal/leaf/snow motes
      if (tick % 12 === 0 && particles.length < 38 && !reducedMotion()) {
        const cols = season.particleColors || ['#ffe27a'];
        particles.push({
          x: Math.random() * vw,
          y: 2,
          vx: season.particleType === 'snow' ? (Math.random() - 0.5) * 0.2 : 0.28 + Math.random() * 0.22,
          vy: 0.22 + Math.random() * 0.2,
          life: 64,
          color: cols[Math.floor(Math.random() * cols.length)],
          size: season.particleType === 'leaves' ? 2 : 1,
        });
      }
    }
  }

  function drawBossSprite(x, y, spriteSrc) {
    const img = loadImage(spriteSrc);
    const bob = bossAnim === 'attack' ? -6 : bossAnim === 'hurt' ? 4 : Math.round(Math.sin(tick * 0.08) * 2);
    const dx = x + (bossAnim === 'attack' ? -10 : bossAnim === 'hurt' ? 5 : 0);
    const dy = y + bob;

    ctx.fillStyle = 'rgba(20, 12, 8, 0.38)';
    ctx.fillRect(x + 12, y + 60, 44, 5);

    if (img && img.complete && img.naturalWidth > 0) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, dx, dy, 64, 64);

      if (bossFlashTimer > 0 && flashScratch) {
        const fctx = flashScratch.getContext('2d');
        fctx.clearRect(0, 0, 64, 64);
        fctx.imageSmoothingEnabled = false;
        fctx.drawImage(img, 0, 0, 64, 64);
        fctx.globalCompositeOperation = 'source-in';
        fctx.fillStyle = '#fff9ea';
        fctx.fillRect(0, 0, 64, 64);
        fctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(flashScratch, dx, dy, 64, 64);
      }
    } else {
      ctx.fillStyle = '#4cab42';
      ctx.fillRect(dx + 16, dy + 16, 32, 40);
    }
  }

  function drawBattleVfx(kx, bx) {
    if (guardTimer > 0) {
      const gx = kx + 54;
      for (let i = 0; i < 12; i++) {
        const yy = 94 + i * 4;
        const arc = Math.round(Math.sin((i / 11) * Math.PI) * 5);
        ctx.fillStyle = '#24140e';
        ctx.fillRect(gx + arc - 1, yy - 1, 5, 5);
        ctx.fillStyle = (i + Math.floor(tick / 4)) % 3 === 0 ? '#ffe27a' : '#7da0b5';
        ctx.fillRect(gx + arc, yy, 3, 3);
      }
    }

    if (slashTimer > 0) {
      const prog = 1 - slashTimer / 14;
      for (let step = 0; step < 16; step++) {
        const t = step / 15;
        if (t > prog + 0.35) continue;
        const sx = Math.round(bx + 8 + t * 48);
        const sy = Math.round(86 + t * 50 - Math.sin(t * Math.PI) * 8);
        ctx.fillStyle = '#24140e';
        ctx.fillRect(sx - 1, sy - 1, 6, 5);
        ctx.fillStyle = step % 3 === 0 ? '#fff9ea' : slashColor;
        ctx.fillRect(sx, sy, 4, 3);
      }
    }
  }

  function drawBattleScene() {
    const biome = currentBattle?.biome || 'briar';
    const pal = BIOME_PALETTES[biome] || BIOME_PALETTES.briar;
    const tod = biome === 'glade' ? 'night' : biome === 'hollow' ? 'dusk' : 'day';
    const tint = Object.hasOwn(BIOME_TINTS, biome) ? BIOME_TINTS[biome] : null;
    drawGladeBackdrop(tod, pal, tint, true, currentBattle?.arenaBg || null);

    const { kx, bx } = battleCoords();
    if (currentState) {
      drawPixelKnight(ctx, kx, 82, 2, currentState.avatar, currentState.equipped, {
        state: knightAnim,
        tick,
        flash: knightAnim === 'hurt' && knightAnimTimer > 8,
        heroImg: getHeroImg(),
        showBanner: false,
      });
    }

    if (currentBattle?.phase2Triggered) {
      const aura = currentBattle.phase2?.auraColor || '#ffe27a';
      const ring = 26 + Math.round(Math.sin(tick * 0.14) * 3);
      ctx.save();
      ctx.globalAlpha = 0.28 + Math.sin(tick * 0.14) * 0.1;
      ctx.fillStyle = aura;
      ctx.fillRect(bx + 32 - ring, 114 - ring, ring * 2, ring * 2);
      ctx.globalAlpha = 0.45;
      ctx.fillRect(bx + 10, 140, 44, 4);
      ctx.restore();
    }

    if (currentBattle?.sprite) {
      drawBossSprite(bx, 84, currentBattle.sprite);
    }
    drawBattleVfx(kx, bx);
  }

  function stepParticlesAndPopups() {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04;
      p.life -= 1;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }

    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.y -= 0.42;
      pop.life -= 1;
      if (pop.life <= 0) {
        popups.splice(i, 1);
        continue;
      }
      ctx.font = 'bold 10px Silkscreen, monospace';
      ctx.fillStyle = '#24140e';
      ctx.fillText(pop.text, Math.round(pop.x) + 1, Math.round(pop.y) + 1);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
    }
  }

  function renderFrame() {
    syncCanvasAspect();
    tick += 1;
    if (knightReactTimer > 0) knightReactTimer -= 1;
    if (knightAnimTimer > 0) {
      knightAnimTimer -= 1;
      if (knightAnimTimer === 0) knightAnim = 'idle';
    }
    if (bossAnimTimer > 0) {
      bossAnimTimer -= 1;
      if (bossAnimTimer === 0) bossAnim = 'idle';
    }
    if (bossFlashTimer > 0) bossFlashTimer -= 1;
    if (shakeTimer > 0) shakeTimer -= 1;
    if (slashTimer > 0) slashTimer -= 1;
    if (guardTimer > 0) guardTimer -= 1;

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (shakeTimer > 0 && !reducedMotion()) {
      ctx.translate((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 3);
    }

    if (mode === 'title') drawTitleScene();
    else if (mode === 'battle') drawBattleScene();
    else drawSanctuaryScene();

    stepParticlesAndPopups();
    ctx.restore();
  }

  function loop() {
    if (typeof document !== 'undefined' && document.hidden) {
      rafId = null;
      return;
    }
    renderFrame();
    if (!reducedMotion() && typeof requestAnimationFrame !== 'undefined') {
      rafId = requestAnimationFrame(loop);
    }
  }

  function start() {
    renderFrame();
    if (!rafId && !reducedMotion() && typeof requestAnimationFrame !== 'undefined') {
      rafId = requestAnimationFrame(loop);
    }
  }

  function stop() {
    if (rafId && typeof cancelAnimationFrame !== 'undefined') {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function handleCanvasClick(evt) {
    if (mode !== 'sanctuary') return;
    const rect = canvas.getBoundingClientRect();
    const vx = ((evt.clientX - rect.left) / rect.width) * vw;
    const vy = ((evt.clientY - rect.top) / rect.height) * vh;

    for (const npc of getCampfireNpcLayout()) {
      if (Math.abs(vx - npc.x) <= 13 && vy >= npc.y - 6 && vy <= npc.y + 24) {
        spawnBurst(npc.x, npc.y + 6, '#ffe27a', 10, -0.8);
        spawnPopup(npc.x - 14, npc.y - 6, npc.name, '#ffe27a');
        if (onNpcClick) onNpcClick(npc.id);
        return;
      }
    }

    const kx = getSanctuaryKnightX();
    if (vx >= kx - 12 && vx <= kx + 68 && vy >= 74 && vy <= 156) {
      knightReactTimer = 36;
      spawnBurst(kx + 32, 96, '#ffe27a', 10, -1.0);
      spawnBurst(kx + 32, 102, '#4cab42', 8, -0.8);
      spawnPopup(kx + 18, 74, 'READY!', '#ffe27a');
      if (onKnightClick) onKnightClick();
    }
  }

  if (typeof canvas.addEventListener === 'function') {
    canvas.addEventListener('click', handleCanvasClick);
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else start();
    });
  }

  return {
    setMode,
    updateData,
    start,
    stop,
    renderFrame,
    spawnBurst,
    triggerBattleEvents,
  };
}

/* ---------------- Full-Viewport Living Concentration Forest Backdrop ---------------- */
export function createForestBackdropRenderer(canvas) {
  const ctx = canvas?.getContext?.('2d');
  if (!ctx) {
    return { setState() {}, start() {}, stop() {}, renderFrame() {} };
  }

  let vw = 360;
  let vh = 202;
  let cssW = 960;
  let cssH = 600;
  let pixelScale = 3;
  let currentState = null;
  let tick = 0;
  let rafId = null;
  const imgCache = new Map();
  const motes = [];

  function loadImg(src) {
    if (!src || typeof Image === 'undefined') return null;
    if (imgCache.has(src)) return imgCache.get(src);
    const img = new Image();
    img.src = src;
    imgCache.set(src, img);
    return img;
  }

  function reducedMotion() {
    return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
  }

  function syncSize() {
    if (typeof window === 'undefined') return;
    cssW = Math.max(320, window.innerWidth || 960);
    cssH = Math.max(320, window.innerHeight || 600);
    pixelScale = 2;
    const nw = Math.max(240, Math.round(cssW / pixelScale));
    const nh = Math.max(240, Math.round(cssH / pixelScale));
    if (nw !== vw || nh !== vh) {
      vw = nw;
      vh = nh;
      canvas.width = vw;
      canvas.height = vh;
    }
  }

  function setState(state) {
    currentState = state;
    loadImg('art/px-forest-canopy.png');
  }

  function drawFernProp(x, groundY, s) {
    ctx.fillStyle = '#1b4724';
    ctx.fillRect(Math.round(x - 5 * s), Math.round(groundY - 4 * s), Math.round(10 * s), Math.round(4 * s));
    ctx.fillStyle = '#4cab42';
    ctx.fillRect(Math.round(x - 4 * s), Math.round(groundY - 6 * s), Math.round(3 * s), Math.round(3 * s));
    ctx.fillRect(Math.round(x + 1 * s), Math.round(groundY - 5 * s), Math.round(3 * s), Math.round(2 * s));
  }

  function drawLanternProp(x, groundY, s) {
    const lx = Math.round(x);
    const ly = Math.round(groundY - 12 * s);
    ctx.fillStyle = '#24140e';
    ctx.fillRect(lx, ly, Math.round(2 * s), Math.round(12 * s));
    ctx.fillRect(lx - Math.round(2 * s), ly + Math.round(2 * s), Math.round(4 * s), Math.round(4 * s));
    ctx.fillStyle = (Math.floor(tick / 14) % 2) ? '#ffe27a' : '#f79229';
    ctx.fillRect(lx - Math.round(1 * s), ly + Math.round(3 * s), Math.round(2 * s), Math.round(2 * s));
  }

  function renderFrame() {
    syncSize();
    tick += 1;
    ctx.save();
    ctx.imageSmoothingEnabled = false;

    const tod = getTimeOfDay();
    const bg = loadImg('art/px-forest-canopy.png');
    if (bg && bg.complete && bg.naturalWidth > 0) {
      const targetAspect = vw / vh;
      const srcW = 480;
      const srcH = 270;
      const srcAspect = srcW / srcH;
      if (targetAspect > srcAspect) {
        const cropH = Math.round(srcW / targetAspect);
        const sy = Math.max(0, Math.round((srcH - cropH) / 2));
        ctx.drawImage(bg, 0, sy, srcW, cropH, 0, 0, vw, vh);
      } else {
        const cropW = Math.round(srcH * targetAspect);
        const sx = Math.max(0, Math.round((srcW - cropW) / 2));
        ctx.drawImage(bg, sx, 0, cropW, srcH, 0, 0, vw, vh);
      }
    } else {
      ctx.fillStyle = '#12261b';
      ctx.fillRect(0, 0, vw, vh);
    }

    const season = SEASONS[getEffectiveSeason(currentState || {})] || SEASONS.spring;
    // Real time-of-day woodland wash + seasonal atmosphere tint
    if (tod === 'night') {
      ctx.fillStyle = 'rgba(10, 18, 36, 0.42)';
      ctx.fillRect(0, 0, vw, vh);
    } else if (tod === 'dusk') {
      ctx.fillStyle = 'rgba(64, 24, 42, 0.24)';
      ctx.fillRect(0, 0, vw, vh);
    } else if (tod === 'dawn') {
      ctx.fillStyle = 'rgba(240, 165, 92, 0.10)';
      ctx.fillRect(0, 0, vw, vh);
    }
    if (season.tint) {
      ctx.fillStyle = season.tint;
      ctx.fillRect(0, 0, vw, vh);
    }

    // Compute visible outer wing width outside the centered 980px UI shell
    const layout = getLivingForestLayout(currentState || {}, Date.now());
    const contentW = Math.min(cssW, 980);
    const wingCss = Math.max(0, (cssW - contentW) / 2);
    const wingV = wingCss / pixelScale;

    if (wingV >= 28) {
      const groundBase = Math.round(vh * 0.96);
      const drawWing = (props, originX, width) => {
        for (const pr of props) {
          const px = Math.round(originX + pr.slotFrac * Math.max(16, width - 20));
          const py = Math.round(groundBase - (1 - pr.depth) * Math.min(48, vh * 0.14));
          const ps = pr.scale * 1.15;
          if (pr.kind === 'fern' || pr.kind === 'mushroom') {
            drawFernProp(px, py, ps);
          } else if (pr.kind === 'lantern') {
            drawLanternProp(px, py, ps);
          } else {
            drawPixelForestTree(ctx, px, py, pr.speciesId, pr.stage, pr.withered, ps, tick);
          }
        }
      };
      drawWing(layout.leftProps, 10, wingV - 14);
      drawWing(layout.rightProps, vw - wingV + 4, wingV - 14);
    }

    // Subtle dark vertical glow behind main column so UI panels command full contrast
    if (wingV >= 16) {
      const centerHalf = (contentW / 2 + 24) / pixelScale;
      const midX = vw / 2;
      const g = ctx.createLinearGradient(midX - centerHalf - 20, 0, midX + centerHalf + 20, 0);
      g.addColorStop(0, 'rgba(10, 22, 16, 0)');
      g.addColorStop(0.18, 'rgba(10, 22, 16, 0.34)');
      g.addColorStop(0.82, 'rgba(10, 22, 16, 0.34)');
      g.addColorStop(1, 'rgba(10, 22, 16, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(Math.max(0, midX - centerHalf - 20), 0, Math.min(vw, (centerHalf + 20) * 2), vh);
    }

    // Ambient woodland fireflies & seasonal leaves/petals/snow in outer wings
    if (!reducedMotion() && tick % 10 === 0 && motes.length < layout.fireflyCount) {
      const inLeft = wingV >= 24 && Math.random() < 0.5;
      const mx = wingV >= 24
        ? (inLeft ? Math.random() * wingV : vw - Math.random() * wingV)
        : Math.random() * vw;
      const cols = season.particleColors || ['#ffe27a', '#96db5a'];
      const isFalling = season.particleType !== 'fireflies';
      motes.push({
        x: mx,
        y: isFalling ? vh * (0.05 + Math.random() * 0.45) : vh * (0.28 + Math.random() * 0.65),
        vx: isFalling ? (Math.random() - 0.35) * 0.22 : (Math.random() - 0.5) * 0.18,
        vy: isFalling ? 0.12 + Math.random() * 0.14 : -0.06 - Math.random() * 0.14,
        life: 60 + Math.floor(Math.random() * 60),
        color: cols[Math.floor(Math.random() * cols.length)],
        size: season.particleType === 'leaves' ? 2 : 1,
      });
    }

    for (let i = motes.length - 1; i >= 0; i--) {
      const m = motes[i];
      m.x += m.vx + Math.sin(tick * 0.05 + i) * 0.08;
      m.y += m.vy;
      m.life -= 1;
      if (m.life <= 0) {
        motes.splice(i, 1);
        continue;
      }
      ctx.fillStyle = m.color;
      ctx.fillRect(Math.round(m.x), Math.round(m.y), m.size || 1, m.size || 1);
    }

    ctx.restore();
  }

  function loop() {
    if (typeof document !== 'undefined' && document.hidden) {
      rafId = null;
      return;
    }
    renderFrame();
    if (!reducedMotion() && typeof requestAnimationFrame !== 'undefined') {
      rafId = requestAnimationFrame(loop);
    }
  }

  function start() {
    loadImg('art/px-forest-canopy.png');
    renderFrame();
    if (!rafId && !reducedMotion() && typeof requestAnimationFrame !== 'undefined') {
      rafId = requestAnimationFrame(loop);
    }
  }

  function stop() {
    if (rafId && typeof cancelAnimationFrame !== 'undefined') {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('resize', renderFrame);
  }
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) stop();
      else start();
    });
  }

  return { setState, start, stop, renderFrame };
}
