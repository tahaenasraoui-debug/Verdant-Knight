/**
 * Live 16-bit virtual-pixel (360x168) world canvas renderer:
 * - Title mode: sunlit mountain valley with drifting clouds, birds, and motes
 * - Sanctuary mode: day/night wooded glade, progressive shrine/oak, Knight & companions
 * - Battle mode: biome-tinted encounter stage, Knight vs transparent 64x64 pixel boss
 */
import { WOODLAND_PALETTE, drawPixelKnight } from './pixel-art.js';
import { getSanctuaryProgress, getTimeOfDay } from './game-logic.js';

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

export function createWorldRenderer(canvas, { onKnightClick } = {}) {
  const ctx = canvas.getContext('2d');
  canvas.width = WORLD_W;
  canvas.height = WORLD_H;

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

  const particles = [];
  const popups = [];
  const imageCache = new Map();
  const flashScratch = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  if (flashScratch) {
    flashScratch.width = 64;
    flashScratch.height = 64;
  }

  const clouds = [
    { x: 24, y: 18, w: 36, s: 0.08 },
    { x: 155, y: 28, w: 46, s: 0.05 },
    { x: 280, y: 14, w: 32, s: 0.1 },
  ];
  const stars = Array.from({ length: 28 }, (_, i) => ({
    x: (i * 53 + 17) % WORLD_W,
    y: (i * 29 + 7) % 68,
    phase: i * 11,
  }));
  const birds = [
    { x: 60, y: 36, speed: 0.32, offset: 0 },
    { x: 76, y: 42, speed: 0.3, offset: 7 },
    { x: 210, y: 26, speed: 0.28, offset: 3 },
  ];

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
        maxLife: 44,
        color,
        size: Math.random() > 0.4 ? 2 : 1,
      });
    }
  }

  function spawnPopup(x, y, text, color = '#ffe27a') {
    popups.push({
      x,
      y,
      text: String(text),
      color,
      life: 44,
    });
  }

  function triggerBattleEvents(events = []) {
    for (const ev of events) {
      if (ev.kind === 'player-attack') {
        knightAnim = 'attack';
        knightAnimTimer = 18;
        bossFlashTimer = 10;
        bossAnim = 'hurt';
        bossAnimTimer = 14;
        shakeTimer = 10;
        const skillCols = { leaf: '#4cab42', stone: '#b7d4e6', fungus: '#96db5a' };
        spawnBurst(262, 102, skillCols[ev.skill] || '#ffe27a', ev.crit ? 18 : 12);
        spawnPopup(252, 72, `-${ev.amount}`, ev.crit ? '#ffe27a' : '#fff9ea');
      } else if (ev.kind === 'guard') {
        knightAnim = 'guard';
        knightAnimTimer = 22;
        spawnBurst(82, 112, '#7da0b5', 10, -0.5);
        spawnPopup(76, 86, `+${ev.amount} GUARD`, '#b7d4e6');
      } else if (ev.kind === 'heal') {
        knightAnim = 'victory';
        knightAnimTimer = 20;
        spawnBurst(82, 114, '#96db5a', 12, -1.0);
        spawnPopup(78, 82, `+${ev.amount} HP`, '#96db5a');
      } else if (ev.kind === 'poison') {
        bossFlashTimer = 8;
        spawnBurst(262, 104, '#96db5a', 14);
        if (ev.amount) spawnPopup(254, 78, `-${ev.amount}`, '#96db5a');
      } else if (ev.kind === 'boss-attack') {
        bossAnim = 'attack';
        bossAnimTimer = 16;
        knightAnim = ev.hpDmg > 0 ? 'hurt' : 'guard';
        knightAnimTimer = 16;
        shakeTimer = ev.hpDmg > 0 ? 10 : 4;
        spawnBurst(82, 112, ev.hpDmg > 0 ? '#f79229' : '#7da0b5', 12);
        spawnPopup(76, 82, ev.hpDmg > 0 ? `-${ev.hpDmg}` : 'BLOCKED!', ev.hpDmg > 0 ? '#f27c9d' : '#b7d4e6');
      } else if (ev.kind === 'evade') {
        spawnBurst(84, 112, '#4cab42', 10);
        spawnPopup(76, 82, 'DODGE!', '#96db5a');
      } else if (ev.kind === 'boss-guard') {
        spawnBurst(262, 104, '#7da0b5', 10);
        spawnPopup(246, 78, `+${ev.amount} GUARD`, '#b7d4e6');
      } else if (ev.kind === 'thorns') {
        const tx = ev.target === 'boss' ? 258 : 82;
        spawnBurst(tx, 108, '#96db5a', 8);
        spawnPopup(tx, 84, `-${ev.amount} THORN`, '#ffe27a');
      } else if (ev.kind === 'poison-tick') {
        const tx = ev.target === 'boss' ? 258 : 82;
        spawnPopup(tx, 84, `-${ev.amount} PSN`, '#96db5a');
      } else if (ev.kind === 'victory') {
        knightAnim = 'victory';
        knightAnimTimer = 50;
        spawnBurst(260, 96, '#ffe27a', 22, -1.2);
        spawnBurst(82, 100, '#4cab42', 14, -1.2);
      }
    }
  }

  function setMode(nextMode, state, battle = null) {
    mode = nextMode;
    currentState = state;
    currentBattle = battle;
    if (nextMode === 'title') loadImage('art/px-title-valley.png');
    if (battle?.sprite) loadImage(battle.sprite);
  }

  function updateData(state, battle = null) {
    currentState = state;
    currentBattle = battle;
    if (battle?.sprite) loadImage(battle.sprite);
  }

  function drawSkyAndParallax(pal, tod) {
    // 3 horizontal Stardew sky bands + subtle dithering
    ctx.fillStyle = pal.top;
    ctx.fillRect(0, 0, WORLD_W, 42);
    ctx.fillStyle = pal.mid;
    ctx.fillRect(0, 42, WORLD_W, 42);
    ctx.fillStyle = pal.low;
    ctx.fillRect(0, 84, WORLD_W, 38);

    // Checkerboard sky transition band
    ctx.fillStyle = pal.mid;
    for (let x = 0; x < WORLD_W; x += 2) {
      ctx.fillRect(x, 40, 1, 2);
      ctx.fillStyle = pal.low;
      ctx.fillRect(x + 1, 82, 1, 2);
      ctx.fillStyle = pal.mid;
    }

    // Stars at night/dusk
    if (tod === 'night' || tod === 'dusk') {
      stars.forEach((st) => {
        const twinkle = ((Math.floor(tick / 18) + st.phase) % 5) === 0;
        ctx.fillStyle = twinkle ? '#fff9ea' : '#9eb8e6';
        ctx.fillRect(st.x, st.y, 1, 1);
      });
    }

    // Sun or Moon
    const orbX = tod === 'dawn' ? 68 : tod === 'day' ? 286 : tod === 'dusk' ? 276 : 292;
    const orbY = tod === 'dawn' ? 62 : tod === 'day' ? 26 : tod === 'dusk' ? 66 : 26;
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

    // Drifting pixel clouds
    clouds.forEach((cl) => {
      const cx = Math.floor((cl.x + tick * cl.s) % (WORLD_W + 60)) - 45;
      ctx.fillStyle = tod === 'night' ? '#364166' : tod === 'dusk' ? '#f2b89b' : '#fff9ea';
      ctx.fillRect(cx + 4, cl.y, cl.w - 8, 8);
      ctx.fillRect(cx, cl.y + 3, cl.w, 6);
      ctx.fillStyle = tod === 'night' ? '#242b47' : '#d2e6f0';
      ctx.fillRect(cx + 2, cl.y + 8, cl.w - 4, 2);
    });

    // Far jagged mountain/ridge silhouette
    ctx.fillStyle = pal.farRidge;
    for (let x = 0; x < WORLD_W; x += 12) {
      const h = 18 + Math.round(Math.sin(x * 0.045) * 10 + Math.cos(x * 0.11) * 5);
      ctx.fillRect(x, 114 - h, 12, h + 14);
    }

    // Distant pine tree sawtooth silhouette
    ctx.fillStyle = pal.pineFar;
    for (let x = 0; x < WORLD_W; x += 8) {
      const th = 12 + ((x * 7) % 11);
      ctx.fillRect(x + 3, 118 - th, 2, th);
      ctx.fillRect(x + 1, 122 - th, 6, th - 4);
      ctx.fillRect(x, 125 - Math.floor(th / 2), 8, 12);
    }

    // Midground sunlit/shadow pines
    ctx.fillStyle = pal.pineNear;
    ctx.fillRect(0, 122, WORLD_W, 12);
    for (let x = 6; x < WORLD_W; x += 26) {
      const ph = 18 + ((x * 5) % 9);
      ctx.fillStyle = pal.pineNear;
      ctx.fillRect(x + 4, 124 - ph, 3, ph);
      ctx.fillRect(x + 2, 127 - ph, 7, 5);
      ctx.fillRect(x, 131 - ph, 11, 7);
    }

    // Turf & dirt terrace
    ctx.fillStyle = pal.turf;
    ctx.fillRect(0, 130, WORLD_W, 38);
    ctx.fillStyle = '#388a32';
    for (let x = 0; x < WORLD_W; x += 16) {
      ctx.fillRect(x, 130, 8, 2);
    }
    ctx.fillStyle = pal.dirt || '#8c5a34';
    ctx.fillRect(0, 148, WORLD_W, 20);
    // Cobblestone path strip
    ctx.fillStyle = '#6b3e1e';
    ctx.fillRect(0, 148, WORLD_W, 2);
    for (let x = 4; x < WORLD_W; x += 14) {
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
      ctx.drawImage(bg, 0, -16, WORLD_W, 202);
    } else {
      drawSkyAndParallax(SKY_PALETTES.day, 'day');
    }

    // Ambient flapping birds & sunlit leaf motes
    birds.forEach((b) => {
      const bx = Math.floor((b.x + tick * b.speed) % (WORLD_W + 24)) - 12;
      const flap = Math.floor((tick + b.offset) / 10) % 2;
      ctx.fillStyle = '#24140e';
      ctx.fillRect(bx, b.y + (flap ? -1 : 0), 2, 1);
      ctx.fillRect(bx + 2, b.y + (flap ? 0 : 1), 2, 1);
      ctx.fillRect(bx + 4, b.y + (flap ? -1 : 0), 2, 1);
    });

    if (tick % 16 === 0 && particles.length < 18 && !reducedMotion()) {
      particles.push({
        x: Math.random() * WORLD_W,
        y: 12 + Math.random() * 50,
        vx: 0.25 + Math.random() * 0.25,
        vy: 0.15 + Math.random() * 0.15,
        life: 90,
        maxLife: 90,
        color: Math.random() > 0.5 ? '#ffe27a' : '#96db5a',
        size: 2,
      });
    }
  }

  function drawHearthAndLandmarks(sanctuary, tod) {
    const cx = 186;
    const cy = 138;

    // Warm fire glow at dusk/night
    if (tod === 'night' || tod === 'dusk') {
      ctx.fillStyle = 'rgba(247, 146, 41, 0.16)';
      ctx.fillRect(cx - 26, cy - 16, 52, 28);
      ctx.fillStyle = 'rgba(255, 226, 122, 0.14)';
      ctx.fillRect(cx - 16, cy - 10, 32, 18);
    }

    // Hearth ring + crackling logs & animated fire
    ctx.fillStyle = '#24140e';
    ctx.fillRect(cx - 10, cy + 2, 20, 6);
    ctx.fillStyle = '#698599';
    ctx.fillRect(cx - 9, cy + 3, 4, 3);
    ctx.fillRect(cx + 5, cy + 3, 4, 3);
    ctx.fillStyle = '#6b3e1e';
    ctx.fillRect(cx - 5, cy + 1, 10, 4);
    const fFrame = Math.floor(tick / 6) % 3;
    ctx.fillStyle = '#cf4a1f';
    ctx.fillRect(cx - 4, cy - 4 - fFrame, 8, 6);
    ctx.fillStyle = '#f79229';
    ctx.fillRect(cx - 3, cy - 3 - ((fFrame + 1) % 2), 6, 5);
    ctx.fillStyle = '#ffea80';
    ctx.fillRect(cx - 1, cy - 2 - (fFrame % 2), 3, 3);

    // Occasional rising campfire ember spark
    if (tick % 14 === 0 && particles.length < 28 && !reducedMotion()) {
      particles.push({
        x: cx - 2 + Math.random() * 4,
        y: cy - 5,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -0.35 - Math.random() * 0.25,
        life: 28,
        maxLife: 28,
        color: Math.random() > 0.4 ? '#ffea80' : '#f79229',
        size: 1,
      });
    }

    // Stage 1+: Young sapling -> Stage 3 Elder Flowering Oak on left mound
    if (sanctuary.stage >= 3) {
      // Elder Flowering Oak
      ctx.fillStyle = '#24140e';
      ctx.fillRect(42, 74, 16, 60);
      ctx.fillStyle = '#6b3e1e';
      ctx.fillRect(44, 76, 12, 56);
      ctx.fillStyle = '#9e6234';
      ctx.fillRect(46, 78, 4, 52);
      // Huge leafy crown
      ctx.fillStyle = '#1c4f24';
      ctx.fillRect(16, 42, 68, 42);
      ctx.fillStyle = '#2d7a36';
      ctx.fillRect(22, 46, 56, 32);
      ctx.fillStyle = '#4cab42';
      ctx.fillRect(28, 48, 42, 18);
      // Golden blossoms on oak
      ctx.fillStyle = '#f27c9d';
      ctx.fillRect(28, 56, 4, 4);
      ctx.fillRect(60, 62, 4, 4);
      ctx.fillStyle = '#ffe27a';
      ctx.fillRect(46, 50, 4, 4);
    } else if (sanctuary.stage >= 1) {
      // Thriving Sanctuary Sapling
      ctx.fillStyle = '#24140e';
      ctx.fillRect(46, 108, 6, 26);
      ctx.fillStyle = '#6b3e1e';
      ctx.fillRect(47, 110, 4, 23);
      ctx.fillStyle = '#1c4f24';
      ctx.fillRect(36, 90, 26, 20);
      ctx.fillStyle = '#4cab42';
      ctx.fillRect(39, 92, 20, 14);
    }

    // Stage 2+: Carved Timber Lantern Shrine Post on right
    if (sanctuary.stage >= 2) {
      const lx = 266;
      const ly = 98;
      ctx.fillStyle = '#24140e';
      ctx.fillRect(lx, ly, 6, 36);
      ctx.fillStyle = '#6b3e1e';
      ctx.fillRect(lx + 1, ly + 1, 4, 34);
      ctx.fillRect(lx - 4, ly, 14, 4);
      // Hanging warm lantern
      ctx.fillStyle = '#24140e';
      ctx.fillRect(lx - 4, ly + 4, 6, 8);
      ctx.fillStyle = (Math.floor(tick / 12) % 2) ? '#ffe27a' : '#f79229';
      ctx.fillRect(lx - 3, ly + 5, 4, 6);
    }

    // Companion 1: Golden Fireflies
    if (sanctuary.companions.includes('fireflies')) {
      for (let i = 0; i < 6; i++) {
        const fx = 90 + i * 38 + Math.round(Math.sin(tick * 0.04 + i * 1.7) * 8);
        const fy = 116 + Math.round(Math.cos(tick * 0.05 + i * 2.1) * 6);
        const glow = (Math.floor(tick / 10) + i) % 2 === 0;
        ctx.fillStyle = glow ? '#ffea80' : '#96db5a';
        ctx.fillRect(fx, fy, 2, 2);
      }
    }

    // Companion 2: Trotting / Resting Red Fox near hearth
    if (sanctuary.companions.includes('fox')) {
      const fx = 224 + Math.round(Math.sin(tick * 0.015) * 10);
      const fy = 128;
      ctx.fillStyle = '#24140e';
      ctx.fillRect(fx, fy + 2, 14, 9);
      ctx.fillStyle = '#cf4a1f';
      ctx.fillRect(fx + 1, fy + 3, 10, 6);
      ctx.fillStyle = '#f79229';
      ctx.fillRect(fx + 1, fy + 3, 6, 4);
      ctx.fillStyle = '#fff9ea';
      ctx.fillRect(fx + 10, fy + 4, 3, 3); // tail tip
      ctx.fillRect(fx, fy + 1, 2, 2);
    }

    // Companion 3: Barn Owl perched on lantern/tree
    if (sanctuary.companions.includes('owl')) {
      const ox = sanctuary.stage >= 2 ? 266 : 46;
      const oy = sanctuary.stage >= 2 ? 87 : 79;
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

    // Companion 4: Grazing Spotted Forest Fawn
    if (sanctuary.companions.includes('fawn')) {
      const dx = 310;
      const dy = 120 + (Math.floor(tick / 28) % 2);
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
    drawSkyAndParallax(pal, tod);

    const sanctuary = getSanctuaryProgress(currentState || {});
    drawHearthAndLandmarks(sanctuary, tod);

    // Grass tufts & herbarium flowers scaled to finds
    const count = currentState?.stats?.finds || 0;
    for (let i = 0; i < Math.min(12, count + 2); i++) {
      const tx = 14 + ((i * 31) % (WORLD_W - 28));
      const ty = 136 + (i % 3) * 3;
      ctx.fillStyle = '#2d7a36';
      ctx.fillRect(tx, ty, 3, 2);
      if (i % 2 === 0 && count >= 2) {
        ctx.fillStyle = i % 4 === 0 ? '#ffe27a' : '#f27c9d';
        ctx.fillRect(tx + 1, ty - 1, 2, 2);
      }
    }

    // Animated Pixel Knight idling/reacting cleanly beside campfire
    if (currentState) {
      const kState = knightReactTimer > 0 ? 'victory' : 'idle';
      drawPixelKnight(ctx, 112, 78, 2, currentState.avatar, currentState.equipped, {
        state: kState,
        tick,
      });
    }
  }

  function drawBossSprite(x, y, spriteSrc) {
    const img = loadImage(spriteSrc);
    const bob = bossAnim === 'attack' ? -6 : bossAnim === 'hurt' ? 4 : Math.round(Math.sin(tick * 0.08) * 2);
    const dx = x + (bossAnim === 'attack' ? -10 : bossAnim === 'hurt' ? 5 : 0);
    const dy = y + bob;

    // Ground contact shadow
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

  function drawBattleScene() {
    const biome = currentBattle?.biome || 'briar';
    const pal = BIOME_PALETTES[biome] || BIOME_PALETTES.briar;
    const tod = biome === 'glade' ? 'night' : biome === 'hollow' ? 'dusk' : 'day';
    drawSkyAndParallax(pal, tod);

    // Arena mossy stone markers
    ctx.fillStyle = '#24140e';
    ctx.fillRect(36, 134, 8, 12);
    ctx.fillRect(312, 134, 8, 12);
    ctx.fillStyle = pal.stone || '#698599';
    ctx.fillRect(37, 135, 6, 10);
    ctx.fillRect(313, 135, 6, 10);

    // Draw Knight on Left (scale 2 -> 64x72)
    if (currentState) {
      drawPixelKnight(ctx, 56, 76, 2, currentState.avatar, currentState.equipped, {
        state: knightAnim,
        tick,
        flash: knightAnim === 'hurt' && knightAnimTimer > 8,
      });
    }

    // Draw Boss Sprite on Right (64x64)
    if (currentBattle?.sprite) {
      drawBossSprite(232, 82, currentBattle.sprite);
    }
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
      pop.y -= 0.45;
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

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (shakeTimer > 0 && !reducedMotion()) {
      ctx.translate((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 3);
    }

    if (mode === 'title') {
      drawTitleScene();
    } else if (mode === 'battle') {
      drawBattleScene();
    } else {
      drawSanctuaryScene();
    }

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
    const vx = ((evt.clientX - rect.left) / rect.width) * WORLD_W;
    const vy = ((evt.clientY - rect.top) / rect.height) * WORLD_H;
    // Knight sits around (112..176, 78..150)
    if (vx >= 104 && vx <= 184 && vy >= 70 && vy <= 156) {
      knightReactTimer = 36;
      spawnBurst(144, 96, '#ffe27a', 10, -1.0);
      spawnBurst(144, 102, '#4cab42', 8, -0.8);
      spawnPopup(130, 74, 'READY!', '#ffe27a');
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
