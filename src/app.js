/* ============================================================
   THE VERDANT KNIGHT: SONGS OF AETHELGARD (16-Bit RPG)
   ============================================================ */
import {
  APP_VERSION,
  BACKUP_KEY,
  DAILY_PAID_BOUTS,
  SAVE_KEY,
  ELEMENTS,
  EL_KEYS,
  TIER_REQ,
  TIER_BONUS,
  CLASSES,
  XP_NEXT,
  HERBARIUM,
  RECIPES,
  RECIPE_KEYS,
  GEAR_PERKS,
  DAILY_FORAGE_CAP,
  SATCHEL_MAX,
  QUESTS,
  freshState,
  loadSaveDetailed,
  saveState,
  exportSaveJSON,
  importSaveJSON,
  clamp,
  esc,
  statOf as calcStatOf,
  totalLevel as calcTotalLevel,
  unlockedTier,
  heroTitle as calcHeroTitle,
  maxStreakFor,
  wisLuckShift,
  applyElementXP,
  rollRarityForHarvest,
  updateTrailStreak,
  computeHarvestXP,
  getLocalDateKey,
  getTimeOfDay,
  matchSpeciesForHarvest,
  recordHerbariumDiscovery,
  getHerbariumProgress,
  recordDailyWalkActivity,
  evaluateDailyBounties,
  claimDailyBounty,
  ensureDailyState,
  getRemainingForages,
  consumeForageCharge,
  rechargeForageFromLens,
  computeImageAHash,
  checkAndRecordPhotoHash,
  addSatchelCharges,
  canBrewRecipe,
  brewElixir,
  useTrailElixir,
  setGearPerk,
  getSanctuaryProgress,
  FOCUS_DURATIONS,
  FOREST_SPECIES,
  SEASONS,
  SEASON_KEYS,
  ensureForestState,
  startFocusSession,
  getFocusProgress,
  completeFocusSession,
  abandonFocusSession,
  getLivingForestLayout,
  getEffectiveSeason,
  getClaimableQuestCount,
  getReadyTrialCount,
  getClaimableBountyCount,
  describeFindSource,
  describeRejectedFind,
} from './game-logic.js';
import { createVisionEngine, isModelCached } from './vision-engine.js';
import {
  EXPEDITIONS,
  createBattleState,
  createSkirmishBattleState,
  executePlayerAction,
  applyBattleVictory,
  getIntentPreview,
  getPaidBoutsLeft,
  restoreRun,
  snapshotRun,
} from './expedition-logic.js';
import {
  BLADE_RANKS,
  CHARMS,
  CHARM_KEYS,
  EPILOGUE_OATHS,
  LORE_TABLETS,
  NPCS,
  REALM_REGIONS,
  addShards,
  advanceNpcDialogue,
  advancePantheonAfterVictory,
  buyCharm,
  canReforgeBlade,
  chooseEpilogueOath,
  claimOrinMilestone,
  createPantheonRun,
  createRegionDelve,
  ensureRpgState,
  getActiveSynergies,
  getMaxNotches,
  getRegionById,
  getUsedNotches,
  hasCharm,
  reforgeBlade,
  resolveDelveChoice,
  toggleCharm,
} from './rpg-lore.js';
import {
  HERO_SPRITES,
  getPixelIconDataURL,
  getSpeciesPlateDataURL,
  renderKnightCanvas,
  renderChronicleCardCanvas,
} from './pixel-art.js';
import { createWorldRenderer, createForestBackdropRenderer } from './pixel-world.js';
import { createAudioEngine } from './audio-engine.js';
import { renderAethelgardMap, renderPantheonPanel } from './ui-map.js';
import { openLiveLensModal, stopActiveLensStream } from './ui-lens.js';

const $ = (id) => document.getElementById(id);

/** Set only inside the Android wrapper. */
const nativeApp = window.VerdantAndroid || null;

/* ---------------- Service Worker & Updates ---------------- */
function askWorkerVersion(worker) {
  return new Promise((resolve) => {
    const { port1, port2 } = new MessageChannel();
    port1.onmessage = (e) => resolve(e.data);
    setTimeout(() => resolve(null), 2000);
    worker.postMessage({ type: 'version' }, [port2]);
  });
}

async function handleWaitingWorker(worker) {
  // First visit after an update can already run the new page: just let its worker in.
  if ((await askWorkerVersion(worker)) === APP_VERSION) {
    worker.postMessage({ type: 'activate' });
    return;
  }
  toast('Update ready', 'Your progress is saved.', {
    label: 'Update',
    onClick: () => {
      navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
      worker.postMessage({ type: 'activate' });
    },
  });
}

if ('serviceWorker' in navigator && !nativeApp) {
  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('./sw.js');
      if (reg.waiting && navigator.serviceWorker.controller) handleWaitingWorker(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const next = reg.installing;
        next?.addEventListener('statechange', () => {
          if (next.state === 'installed' && navigator.serviceWorker.controller) handleWaitingWorker(next);
        });
      });
    } catch (err) {
      console.warn('Service worker registration failed:', err);
    }
  });
}

/* ---------------- On-Device Vision ---------------- */
const VISION_SIZE_LABEL = '25 to 50 MB';
const vision = createVisionEngine({
  onChange: (state) => {
    updateAIStatusChip();
    if (state.status === 'webgpu' || state.status === 'wasm') {
      toast('Vision AI ready', 'The Field Lens can now recognise your finds.');
    }
  },
});

function pxImg(key, cls = 'sm', alt = '') {
  return `<img class="px-ico ${cls}" src="${getPixelIconDataURL(key, 2)}" alt="${esc(alt)}">`;
}

function updateAIStatusChip() {
  const chip = $('aiStatusChip');
  if (!chip) return;
  chip.className = 'hud-chip';
  if (vision.ready) {
    chip.classList.add('ready');
    chip.innerHTML = `${pxImg('spark', 'sm')} <span>Vision AI on</span>`;
    return;
  }
  if (vision.status === 'loading') {
    chip.innerHTML = `${pxImg('spark', 'sm')} <span>Loading AI ${vision.progress}%</span>`;
    return;
  }
  chip.innerHTML = `${pxImg('lock', 'sm')} <span>${vision.status === 'failed' ? 'AI did not load' : 'Vision AI off'}</span>`;
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'chip-retry';
  btn.textContent = vision.status === 'failed' ? 'Retry' : 'Turn on';
  btn.addEventListener('click', () => {
    sfx.click();
    if (vision.status === 'failed') vision.load();
    else openVisionConsentModal();
  });
  chip.appendChild(btn);
}

/** The model is a large download and players are often on mobile data: always ask. */
function openVisionConsentModal() {
  openConfirmModal({
    title: 'Turn on Vision AI?',
    message: `The Field Lens can recognise bark, leaves, stones, flowers and fungi for +15% XP. It needs one ${VISION_SIZE_LABEL} download, then works offline. Photos never leave your device.`,
    confirmLabel: 'Download',
    cancelLabel: 'Not now',
    onConfirm: () => vision.load(),
  });
}

/* ---------------- App State & Persistence ---------------- */
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const prefersReducedMotion = () =>
  typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let S = null;
let draft = null;
let activeTab = 'trail';
let wildsSubTab = 'expeditions'; // 'expeditions' | 'npcs' | 'quests'
let codexSubTab = 'plates';      // 'plates' | 'photos' | 'lore'
let codexFilter = 'all';
let heroViewMode = 'portrait';   // 'portrait' | 'knight'
let activeBattle = null;
let activeDelve = null;
let activePantheonRun = null;
let pantheonBindings = [];
let selectedAtlasRegionId = null;
let lastFocusedEl = null;
let selectedFocusSpecies = 'oak_tree';
let selectedFocusMin = 25;
let focusTickerId = null;
let focusLeftDuringSession = false;
const activeTimers = new Set();

function scheduleTimer(fn, ms) {
  const id = setTimeout(() => {
    activeTimers.delete(id);
    fn();
  }, ms);
  activeTimers.add(id);
  return id;
}

function clearAllTimers() {
  for (const id of activeTimers) clearTimeout(id);
  activeTimers.clear();
  if (focusTickerId) {
    clearInterval(focusTickerId);
    focusTickerId = null;
  }
}

function handleSaveNotice(notice) {
  if (notice.type === 'pruned') {
    toast('Storage optimized', `Pruned ${notice.pruned} oldest thumbnail${notice.pruned === 1 ? '' : 's'} to keep saving.`);
  } else if (notice.type === 'quota-full') {
    toast('Storage full', 'Export JSON Save in Hero to back up your progress.');
  } else {
    toast('Save warning', 'Could not persist to localStorage.');
  }
}

function save() {
  if (!S) return;
  S.run = snapshotRun({ battle: activeBattle, delve: activeDelve, pantheon: activePantheonRun }, getLocalDateKey());
  saveState(S, localStorage, handleSaveNotice);
}

/** Ends whatever is in progress and saves, so a reload cannot bring it back. */
function clearRun() {
  activeBattle = null;
  activeDelve = null;
  activePantheonRun = null;
  save();
}

function loadSave() {
  return loadSaveDetailed(localStorage).state;
}

function toast(title, detail = '', action = null) {
  const wrap = $('toastWrap');
  if (!wrap) return;
  const el = document.createElement('div');
  el.className = 'toast';
  const strong = document.createElement('strong');
  strong.textContent = title;
  el.appendChild(strong);
  if (detail) {
    el.appendChild(document.createTextNode(' ' + detail));
  }
  if (action) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'px-btn small gold';
    btn.textContent = action.label;
    btn.addEventListener('click', () => {
      el.remove();
      action.onClick();
    });
    el.appendChild(btn);
    wrap.appendChild(el);
    return;
  }
  wrap.appendChild(el);
  scheduleTimer(() => el.remove(), 3800);
}

/* ---------------- Procedural Web Audio Engine ---------------- */
const audio = createAudioEngine();
const sfx = audio.sfx;

if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', () => audio.unlock(), { once: true });
}

function syncAudioState() {
  if (!S) {
    audio.setScene('title');
    return;
  }
  ensureRpgState(S);
  audio.setPrefs({ muted: Boolean(S.muted), ...(S.rpg.audioPrefs || {}) });
  if (activeTab === 'wilds' && activeBattle) {
    audio.setScene('battle');
    audio.setPhase2(Boolean(activeBattle.phase2Triggered));
  } else if (activeTab === 'wilds' && (activeDelve || activePantheonRun)) {
    audio.setScene('delve');
  } else if (getFocusProgress(S).active && !getFocusProgress(S).ready) {
    audio.setScene('focus');
  } else {
    audio.setScene('sanctuary');
  }
}

/* ---------------- Stat Helpers ---------------- */
const statOf = (elKey) => calcStatOf(S, elKey);
const totalLevel = () => calcTotalLevel(S);
const heroTitle = () => calcHeroTitle(S);

/* ---------------- Live World Renderers ---------------- */
const forestBgRenderer = createForestBackdropRenderer($('forestBgCanvas'));
const titleRenderer = createWorldRenderer($('titleCanvas'));
const worldRenderer = createWorldRenderer($('worldCanvas'), {
  onKnightClick() {
    sfx.heal();
    toast(`${S.name} cheers`, 'Ready for the trail and Wilds.');
  },
  onNpcClick(npcId) {
    if (!S || activeBattle) return;
    sfx.click();
    wildsSubTab = 'npcs';
    showTab('wilds');
    openNpcDialogueModal(npcId);
  },
});

/* ---------------- Confetti Pixel FX Canvas ---------------- */
const fxCv = $('fx');
const fxCtx = fxCv.getContext('2d');
let fxParts = [];
let fxRunning = false;
let fxLastTime = 0;

function fxResize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  fxCv.width = Math.floor(innerWidth * dpr);
  fxCv.height = Math.floor(innerHeight * dpr);
  fxCv.style.width = `${innerWidth}px`;
  fxCv.style.height = `${innerHeight}px`;
  fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', fxResize);
fxResize();

function fxLoop(now) {
  const dt = fxLastTime ? Math.min(0.05, (now - fxLastTime) / 1000) : 1 / 60;
  fxLastTime = now;
  const step = dt * 60;

  fxCtx.clearRect(0, 0, innerWidth, innerHeight);
  const alive = [];
  for (const p of fxParts) {
    p.x += p.vx * step;
    p.y += p.vy * step;
    p.vy += 0.12 * step;
    p.life -= step;
    if (p.life > 0) {
      alive.push(p);
      fxCtx.globalAlpha = Math.max(0, p.life / p.max);
      fxCtx.fillStyle = p.c;
      fxCtx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
    }
  }
  fxCtx.globalAlpha = 1;
  fxParts = alive;
  if (fxParts.length > 0) requestAnimationFrame(fxLoop);
  else {
    fxRunning = false;
    fxLastTime = 0;
    fxCtx.clearRect(0, 0, innerWidth, innerHeight);
  }
}

function burst(x, y, colors, n = 32, spread = 6) {
  if (prefersReducedMotion()) return;
  for (let i = 0; i < n; i++) {
    const a = rnd(0, Math.PI * 2);
    const sp = rnd(1, spread);
    const maxLife = rnd(28, 60);
    fxParts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2, life: maxLife, max: maxLife, c: pick(colors), s: 4 });
  }
  if (!fxRunning && fxParts.length > 0) {
    fxRunning = true;
    fxLastTime = performance.now();
    requestAnimationFrame(fxLoop);
  }
}

function burstAtEl(el, colors, n = 28) {
  if (!el) return;
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, colors, n);
}

/* ---------------- Navigation ---------------- */
function show(id) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.add('hidden'));
  $(id).classList.remove('hidden');
  if (id === 'scr-title') {
    worldRenderer.stop();
    forestBgRenderer.stop();
    titleRenderer.setMode('title', null);
    titleRenderer.start();
    audio.setScene('title');
  } else if (id === 'scr-game') {
    titleRenderer.stop();
    forestBgRenderer.setState(S);
    forestBgRenderer.start();
    syncWorldViewport();
    worldRenderer.start();
  } else {
    titleRenderer.stop();
    worldRenderer.stop();
    forestBgRenderer.setState(S);
    forestBgRenderer.start();
    audio.setScene('sanctuary');
  }
  window.scrollTo(0, 0);
}

function syncWorldViewport() {
  if (!S) return;
  forestBgRenderer.setState(S);
  const inBattleView = activeTab === 'wilds' && Boolean(activeBattle);
  $('scr-game').classList.toggle('in-battle', inBattleView);
  if (inBattleView) {
    worldRenderer.setMode('battle', S, activeBattle);
    $('worldLeftBadge').textContent = activeBattle.bossName;
    $('worldRightBadge').textContent = activeBattle.phase2Triggered ? `Turn ${activeBattle.turn} (P2)` : `Turn ${activeBattle.turn}`;
  } else {
    worldRenderer.setMode('sanctuary', S, null);
    const sanc = getSanctuaryProgress(S);
    const season = SEASONS[getEffectiveSeason(S)];
    $('worldLeftBadge').textContent = `${sanc.stageName} · ${season.shortName}`;
    $('worldRightBadge').textContent = `${sanc.companions.length}/4 Companions`;
  }
  syncAudioState();
}

function showTab(t) {
  activeTab = t;
  document.querySelectorAll('#tabnav button').forEach((b) => {
    const isSel = b.dataset.tab === t;
    b.classList.toggle('sel', isSel);
    b.setAttribute('aria-selected', String(isSel));
    b.tabIndex = isSel ? 0 : -1;
  });
  $('scr-game').dataset.tab = t;
  document.querySelectorAll('.tab-page').forEach((p) => p.classList.add('hidden'));
  $('tab-' + t).classList.remove('hidden');
  syncWorldViewport();
  window.scrollTo(0, 0);
  renderTab(t);
}

document.querySelectorAll('#tabnav button').forEach((b) => {
  b.addEventListener('click', () => {
    sfx.click();
    showTab(b.dataset.tab);
  });
});

$('tabnav').addEventListener('keydown', (e) => {
  const tabs = [...document.querySelectorAll('#tabnav button')];
  const idx = tabs.indexOf(document.activeElement);
  const next = { ArrowRight: idx + 1, ArrowLeft: idx - 1, Home: 0, End: tabs.length - 1 }[e.key];
  if (idx < 0 || next === undefined) return;
  e.preventDefault();
  const target = tabs[(next + tabs.length) % tabs.length];
  sfx.click();
  showTab(target.dataset.tab);
  target.focus();
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('modalWrap').classList.contains('hidden') && !$('modalBox').dataset.locked) {
    closeModal();
    return;
  }
  if (!S || $('scr-game').classList.contains('hidden') || !$('modalWrap').classList.contains('hidden')) return;
  if (document.activeElement && ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
  const tabs = ['trail', 'wilds', 'gear', 'codex', 'hero'];
  const idx = Number(e.key) - 1;
  if (idx >= 0 && idx < tabs.length) {
    sfx.click();
    showTab(tabs[idx]);
  }
});

/* ---------------- Modal System ---------------- */
function openModal({ locked = false } = {}) {
  // Re-rendering an open dialog must not forget where focus should return to.
  if ($('modalWrap').classList.contains('hidden')) {
    lastFocusedEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  }
  const box = $('modalBox');
  if (locked) box.dataset.locked = '1';
  else delete box.dataset.locked;
  $('modalWrap').classList.remove('hidden');
  // `inert` keeps keyboard and screen readers inside the dialog.
  document.querySelector('main').inert = true;
  const focusable = box.querySelector('button:not(:disabled), input, [tabindex="0"]');
  if (focusable) focusable.focus();
}

function closeModal() {
  stopActiveLensStream();
  const wrap = $('modalWrap');
  if (wrap.classList.contains('hidden')) return;
  wrap.classList.add('hidden');
  delete $('modalBox').dataset.locked;
  $('modalBox').innerHTML = '';
  document.querySelector('main').inert = false;
  // Views re-render behind the dialog, so look the opener up again by id.
  const opener = document.contains(lastFocusedEl) ? lastFocusedEl : lastFocusedEl?.id ? $(lastFocusedEl.id) : null;
  (opener || document.querySelector('#tabnav button.sel'))?.focus({ preventScroll: true });
  lastFocusedEl = null;
}

if (typeof document !== 'undefined') {
  const markDeepFocusLeft = () => {
    if (!S?.rpg?.deepFocus) return;
    const prog = getFocusProgress(S);
    if (prog.active && !prog.ready) {
      focusLeftDuringSession = true;
    }
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      markDeepFocusLeft();
    } else if (focusLeftDuringSession) {
      focusLeftDuringSession = false;
      toast('Deep Focus Interrupted', 'Stay inside the Glade while your Focus sapling grows.');
    }
  });
  window.addEventListener('vk-app-backgrounded', markDeepFocusLeft);
}

$('modalWrap').addEventListener('click', (e) => {
  if (e.target === $('modalWrap') && !$('modalBox').dataset.locked) closeModal();
});

function openConfirmModal({ title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger = false, onConfirm }) {
  const box = $('modalBox');
  box.innerHTML = `<h2 id="modalTitle" class="pixel-h" style="font-size:1.25rem;">${esc(title)}</h2>
    <p style="margin:10px 0 16px;">${esc(message)}</p>
    <div style="display:flex; gap:8px;">
      <button type="button" class="px-btn ghost" id="btnConfirmCancel" style="flex:1;">${esc(cancelLabel)}</button>
      <button type="button" class="px-btn ${danger ? 'red' : 'green'}" id="btnConfirmOk" style="flex:1;">${esc(confirmLabel)}</button>
    </div>`;
  openModal();
  $('btnConfirmCancel').addEventListener('click', () => {
    sfx.click();
    closeModal();
  });
  $('btnConfirmOk').addEventListener('click', () => {
    closeModal();
    onConfirm();
  });
}

function saveTextFile(filename, text) {
  if (nativeApp) {
    // Android WebView cannot download blob: links, so the app writes the file and reports the result.
    nativeApp.saveJsonFile(text);
    return;
  }
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const a = document.createElement('a');
  a.download = filename;
  a.href = url;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------------- Character Creation ---------------- */
const BANNER_COLORS = ['#2d7a36', '#cf4a1f', '#3c85cf', '#d99a1e', '#7d4d24', '#6d3f75'];
const CREST_LABELS = ['Spear', 'Oak Leaf', 'Sun Star', 'Crown'];
const AURA_COLORS = ['#ffe27a', '#96db5a', '#7dc7ff', '#f27c9d', '#f79229', '#e8ecf2'];
const SIGIL_LABELS = ['None', 'Amber', 'Leaf Runic', 'Frost'];

const artImageCache = new Map();
function getCachedArtImage(src, onLoad) {
  if (!src) return null;
  let entry = artImageCache.get(src);
  if (!entry) {
    const img = new Image();
    entry = { img, callbacks: [] };
    img.onload = () => {
      const cbs = entry.callbacks.splice(0);
      cbs.forEach((fn) => fn());
    };
    img.src = src;
    artImageCache.set(src, entry);
  }
  if (!entry.img.complete && typeof onLoad === 'function' && !entry.callbacks.includes(onLoad)) {
    entry.callbacks.push(onLoad);
  }
  return entry.img;
}

Object.values(HERO_SPRITES).forEach((src) => getCachedArtImage(src));
getCachedArtImage('art/px-glade-day.png');
getCachedArtImage('art/px-glade-night.png');

function drawKnightToCanvas(canvas, clsKey, avatar, equipped) {
  if (!canvas) return;
  const heroSrc = HERO_SPRITES[clsKey] || HERO_SPRITES.oak;
  const heroImg = getCachedArtImage(heroSrc, () => drawKnightToCanvas(canvas, clsKey, avatar, equipped));
  const c = renderKnightCanvas(avatar, equipped, 4, { state: 'idle', tick: 0, heroImg, showBanner: true });
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (c) ctx.drawImage(c, 0, 0);
}

function initCreate() {
  draft = {
    name: '',
    pronouns: 'They/Them',
    cls: 'oak',
    skin: BANNER_COLORS[0],
    hair: 1,
    hairColor: AURA_COLORS[0],
    paint: 1,
  };
  const cg = $('classGrid');
  cg.innerHTML = '';

  const refreshDraft = () => drawKnightToCanvas(
    $('createKnightCanvas'),
    draft.cls,
    draft,
    { bark: 0, leaf: 0, stone: 0, bloom: 0, fungus: 0 }
  );

  Object.values(CLASSES).forEach((c) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'class-btn' + (draft.cls === c.key ? ' sel' : '');
    b.dataset.cls = c.key;
    b.setAttribute('aria-pressed', String(draft.cls === c.key));
    b.innerHTML = `<div class="portrait-box"><img src="${c.portrait}" alt="${c.name}"></div>
      <div>
        <div class="cname" style="color:${c.color}">${pxImg(ELEMENTS[c.el].icon, 'sm')} ${c.name}</div>
        <div class="cbonus">+15 ${ELEMENTS[c.el].stat} | ${c.item}</div>
        <div class="cdesc">${c.passiveDesc}</div>
      </div>`;
    b.addEventListener('click', () => {
      draft.cls = c.key;
      sfx.click();
      cg.querySelectorAll('.class-btn').forEach((x) => {
        const isSel = x.dataset.cls === c.key;
        x.classList.toggle('sel', isSel);
        x.setAttribute('aria-pressed', String(isSel));
      });
      refreshDraft();
    });
    cg.appendChild(b);
  });

  $('pronounRow').querySelectorAll('.seg-btn').forEach((p) => {
    const isSel = p.dataset.p === draft.pronouns;
    p.classList.toggle('sel', isSel);
    p.setAttribute('aria-pressed', String(isSel));
    p.onclick = () => {
      draft.pronouns = p.dataset.p;
      sfx.click();
      $('pronounRow').querySelectorAll('.seg-btn').forEach((x) => {
        x.classList.toggle('sel', x === p);
        x.setAttribute('aria-pressed', String(x === p));
      });
    };
  });

  buildSwatches($('skinRow'), BANNER_COLORS, (c) => { draft.skin = c; refreshDraft(); }, BANNER_COLORS.indexOf(draft.skin), (c) => `background:${c}`, false, (_, i) => `Banner color ${i + 1}`);
  buildSwatches($('hairRow'), CREST_LABELS, (_, i) => { draft.hair = i; refreshDraft(); }, draft.hair, null, true, (it) => `Banner crest ${it}`);
  buildSwatches($('hairColorRow'), AURA_COLORS, (c) => { draft.hairColor = c; refreshDraft(); }, AURA_COLORS.indexOf(draft.hairColor), (c) => `background:${c}`, false, (_, i) => `Relic aura ${i + 1}`);
  buildSwatches($('paintRow'), SIGIL_LABELS, (_, i) => { draft.paint = i; refreshDraft(); }, draft.paint, null, true, (it) => `Trail sigil ${it}`);

  $('inpName').value = draft.name;
  refreshDraft();
}

function buildSwatches(row, items, cb, selIdx, styleFn, isText, labelFn) {
  row.innerHTML = '';
  items.forEach((it, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sw' + (isText ? ' txt' : '') + (i === selIdx ? ' sel' : '');
    b.setAttribute('aria-pressed', String(i === selIdx));
    b.setAttribute('aria-label', labelFn ? labelFn(it, i) : String(it));
    if (isText) b.textContent = it;
    else b.setAttribute('style', styleFn(it));
    b.addEventListener('click', () => {
      sfx.click();
      row.querySelectorAll('.sw').forEach((x) => {
        x.classList.remove('sel');
        x.setAttribute('aria-pressed', 'false');
      });
      b.classList.add('sel');
      b.setAttribute('aria-pressed', 'true');
      cb(it, i);
    });
    row.appendChild(b);
  });
}

$('inpName').addEventListener('input', (e) => {
  draft.name = e.target.value;
});

$('btnBegin').addEventListener('click', () => {
  const name = (draft.name || '').trim();
  if (!name) {
    toast('The trees demand a name', 'Enter your knight’s name.');
    $('inpName').focus();
    return;
  }
  S = freshState({ ...draft, name }, getLocalDateKey());
  clearRun();
  sfx.win();
  show('scr-game');
  enterGame();
  openWelcomeModal();
  // Ask the browser not to evict the save when storage runs low.
  navigator.storage?.persist?.().catch(() => {});
});

async function openWelcomeModal() {
  const askForAi = !vision.ready && vision.status !== 'loading' && !(await isModelCached());
  const box = $('modalBox');
  box.innerHTML = `<div style="display:flex;gap:12px;align-items:center;">
      <div class="npc-portrait"><img src="${NPCS.alden.portrait}" alt=""></div>
      <h2 id="modalTitle" class="pixel-h" style="font-size:1.3rem;">Well met, ${esc(S.name)}</h2>
    </div>
    <ol class="welcome-steps">
      <li><strong>Walk.</strong> Go outside and find bark, leaves, stones, flowers or fungi.</li>
      <li><strong>Photograph.</strong> Each find fills your Herbarium and trains your knight.</li>
      <li><strong>Return.</strong> Spend what you gathered on the five Guardians in the Wilds.</li>
    </ol>
    ${askForAi ? `<p class="parchment-inset" style="margin-bottom:12px;">The Field Lens can recognise finds by itself with a one-time ${VISION_SIZE_LABEL} download. Without it, you name each find yourself. Photos never leave your device.</p>` : ''}
    <div style="display:grid;gap:8px;">
      ${askForAi ? '<button type="button" class="px-btn green block" id="btnWelcomeAi">Download Vision AI</button>' : ''}
      <button type="button" class="px-btn ${askForAi ? 'ghost' : 'green'} block" id="btnWelcomeGo">${askForAi ? 'Start without it' : 'Start walking'}</button>
    </div>`;
  openModal();
  $('btnWelcomeGo').addEventListener('click', () => {
    sfx.click();
    closeModal();
  });
  $('btnWelcomeAi')?.addEventListener('click', () => {
    sfx.click();
    closeModal();
    vision.load();
  });
}

$('btnBackTitle').addEventListener('click', () => {
  sfx.click();
  show('scr-title');
  syncTitleButtons();
});

/* ---------------- Title Controls & JSON Import ---------------- */
function syncTitleButtons() {
  const { state: saved, status } = loadSaveDetailed(localStorage);
  const damaged = status === 'repaired' || status === 'unreadable';
  $('titleSaveNote').classList.toggle('hidden', !damaged);
  if (damaged) {
    $('titleSaveMsg').textContent =
      status === 'repaired'
        ? 'Part of your save was damaged and has been repaired. The original was kept.'
        : 'Your save could not be read. The original was kept.';
  }
  const btn = $('btnContinue');
  btn.disabled = !saved;
  btn.textContent = saved ? `Continue: ${saved.name} (Lv ${calcTotalLevel(saved)})` : 'Continue Chronicle';
}

$('btnDamagedSave').addEventListener('click', () => {
  sfx.click();
  saveTextFile('verdant-knight-damaged-save.json', localStorage.getItem(BACKUP_KEY) || localStorage.getItem(SAVE_KEY) || '');
});

$('btnNew').addEventListener('click', () => {
  sfx.click();
  const existing = loadSave();
  if (existing) {
    openConfirmModal({
      title: 'Begin New Chronicle?',
      message: `Starting over replaces ${existing.name} (Lv ${calcTotalLevel(existing)}) stored in this browser.`,
      confirmLabel: 'Overwrite Save',
      danger: true,
      onConfirm: () => {
        initCreate();
        show('scr-create');
      },
    });
    return;
  }
  initCreate();
  show('scr-create');
});

$('btnContinue').addEventListener('click', () => {
  const s = loadSave();
  if (!s) return;
  S = s;
  sfx.click();
  show('scr-game');
  enterGame({ resume: true });
});

function handleJsonFileImport(file) {
  if (!file) return;
  const rd = new FileReader();
  rd.onload = () => {
    const res = importSaveJSON(String(rd.result || ''));
    if (!res.ok) {
      toast('Import failed', res.error);
      return;
    }
    const apply = () => {
      S = res.state;
      sfx.win();
      show('scr-game');
      enterGame({ resume: true });
      save();
      toast('Chronicle imported', res.repaired.length ? `${S.name} (damaged parts were reset)` : S.name);
    };
    const current = S || loadSave();
    if (!current) {
      apply();
      return;
    }
    openConfirmModal({
      title: 'Replace Your Chronicle?',
      message: `Importing ${res.state.name} (Lv ${calcTotalLevel(res.state)}) replaces ${current.name} (Lv ${calcTotalLevel(current)}) on this device. Export first if you want to keep it.`,
      confirmLabel: 'Replace',
      danger: true,
      onConfirm: apply,
    });
  };
  rd.readAsText(file);
}

$('btnTitleImport').addEventListener('click', () => $('titleImportFile').click());
$('titleImportFile').addEventListener('change', (e) => {
  const f = e.target.files?.[0];
  e.target.value = '';
  handleJsonFileImport(f);
});

/* ---------------- Game Loop Entry & HUD ---------------- */
function enterGame({ resume = false } = {}) {
  wildsSubTab = 'expeditions';
  codexSubTab = 'plates';
  codexFilter = 'all';
  heroViewMode = 'portrait';
  selectedAtlasRegionId = null;
  ensureDailyState(S, getLocalDateKey());
  ensureRpgState(S);
  const run = resume ? restoreRun(S, getLocalDateKey()) : { battle: null, delve: null, pantheon: null };
  activeBattle = run.battle;
  activeDelve = run.delve;
  activePantheonRun = run.pantheon;
  const resuming = Boolean(activeBattle || activeDelve || activePantheonRun);
  if (activePantheonRun) wildsSubTab = 'pantheon';
  isModelCached().then((cached) => cached && vision.load());
  renderHeader();
  updateNavBadges();
  showTab(resuming ? 'wilds' : 'trail');
  if (resuming) toast('Welcome back', 'Your expedition is where you left it.');
}

/** Views rebuild their buttons on every change; put keyboard focus back on the same one. */
function keepFocus(render) {
  const el = document.activeElement;
  const host = el?.closest('.tab-page') ? el.parentElement.closest('[id]') : null;
  const idx = host ? [...host.querySelectorAll('button')].indexOf(el) : -1;
  render();
  if (idx < 0 || document.contains(el) || !$('modalWrap').classList.contains('hidden')) return;
  const buttons = [...host.querySelectorAll('button')];
  const target = (el.id && $(el.id)) || buttons[idx];
  (target && !target.disabled ? target : buttons.find((b) => !b.disabled))?.focus({ preventScroll: true });
}

function renderActiveView() {
  renderHeader();
  updateNavBadges();
  syncWorldViewport();
  keepFocus(() => renderTab(activeTab));
}

function renderTab(t) {
  ({
    trail: renderTrail,
    wilds: renderWilds,
    gear: renderGear,
    codex: renderCodex,
    hero: renderHero,
  }[t] || (() => {}))();
}

function updateNavBadges() {
  if (!S) return;
  const dateKey = getLocalDateKey();
  const bountyCount = getClaimableBountyCount(S, dateKey);
  const trailBadge = $('badgeTrail');
  if (bountyCount > 0) {
    trailBadge.textContent = String(bountyCount);
    trailBadge.classList.remove('hidden');
  } else {
    trailBadge.classList.add('hidden');
  }

  const wildsCount = getReadyTrialCount(S) + getClaimableQuestCount(S);
  const wildsBadge = $('badgeWilds');
  if (wildsCount > 0) {
    wildsBadge.textContent = String(wildsCount);
    wildsBadge.classList.remove('hidden');
  } else {
    wildsBadge.classList.add('hidden');
  }

  const heroBadge = $('badgeHero');
  if (S.points > 0) {
    heroBadge.textContent = String(S.points);
    heroBadge.classList.remove('hidden');
  } else {
    heroBadge.classList.add('hidden');
  }

  const qBadge = $('subQuestBadge');
  if (qBadge) {
    const qc = getClaimableQuestCount(S);
    qBadge.textContent = qc > 0 ? `(${qc})` : '';
  }
}

function renderHeader() {
  const cls = CLASSES[S.cls];
  $('headPortraitImg').src = cls.portrait;
  $('headPortraitImg').alt = cls.name;
  $('headName').textContent = S.name;
  $('headLevel').textContent = `Lv ${totalLevel()}`;
  $('headClass').innerHTML = `${esc(cls.name)} | ${esc(heroTitle())}`;

  const tod = getTimeOfDay();
  const cal = S.calendar || { currentStreak: 0, activeDays: [] };
  ensureRpgState(S);
  $('headClock').innerHTML = `<span title="Time of day">${pxImg(tod, 'sm')} ${tod}</span>
    <span title="Walk streak">${pxImg('flame', 'sm', 'Walk streak')} ${cal.currentStreak}d</span>
    <span title="Amber Shards">${pxImg('star', 'sm', 'Amber Shards')} ${S.rpg.shards}</span>`;

  $('btnMute').innerHTML = pxImg(S.muted ? 'soundOff' : 'soundOn', 'sm');
  $('btnMute').setAttribute('aria-pressed', String(S.muted));
  $('btnSettings').innerHTML = pxImg('reset', 'sm');
}

$('btnMute').addEventListener('click', () => {
  S.muted = !S.muted;
  save();
  syncAudioState();
  renderHeader();
  if (!S.muted) sfx.click();
});

function openSettingsModal() {
  if (!S) return;
  ensureRpgState(S);
  const prefs = S.rpg.audioPrefs;
  const curOverride = S.rpg.seasonOverride;
  const aiLabel = vision.ready
    ? `On (${vision.status === 'webgpu' ? 'WebGPU' : 'WASM'}), works offline`
    : vision.status === 'loading'
    ? `Downloading ${vision.progress}%`
    : `Off. One ${VISION_SIZE_LABEL} download`;

  const seasonBtns = [
    { id: '', label: 'Auto' },
    ...SEASON_KEYS.map((k) => ({ id: k, label: SEASONS[k].shortName })),
  ]
    .map(
      (o) =>
        `<button type="button" class="seg-btn${(curOverride || '') === o.id ? ' sel' : ''}" data-season="${o.id}">${esc(o.label)}</button>`
    )
    .join('');

  const box = $('modalBox');
  box.innerHTML = `<div>
    <h2 id="modalTitle" class="pixel-h" style="font-size:1.3rem;">Sanctuary Settings</h2>
    <div class="settings-grid">
      <div class="settings-row">
        <span><strong>Music</strong> <span class="muted-note">(Scene themes)</span></span>
        <button type="button" class="px-btn small ${prefs.music ? 'green' : 'ghost'}" id="setBtnMusic">${prefs.music ? 'ON' : 'OFF'}</button>
      </div>
      <div class="settings-row">
        <span><strong>SFX</strong> <span class="muted-note">(Combat &amp; UI)</span></span>
        <button type="button" class="px-btn small ${prefs.sfx ? 'green' : 'ghost'}" id="setBtnSfx">${prefs.sfx ? 'ON' : 'OFF'}</button>
      </div>
      <div class="settings-row">
        <span><strong>Ambience</strong> <span class="muted-note">(Hearth Fire &amp; Focus Rain)</span></span>
        <button type="button" class="px-btn small ${prefs.ambience ? 'green' : 'ghost'}" id="setBtnAmbience">${prefs.ambience ? 'ON' : 'OFF'}</button>
      </div>
      <div class="settings-row" style="display:grid;justify-content:stretch;gap:6px;">
        <div><strong>Forest Season</strong> <span class="muted-note">(${esc(SEASONS[getEffectiveSeason(S)].badge)})</span></div>
        <div class="pill-row">${seasonBtns}</div>
      </div>
      <div class="settings-row">
        <span><strong>Deep Focus Alert</strong> <span class="muted-note">(Warn if leaving app)</span></span>
        <button type="button" class="px-btn small ${S.rpg.deepFocus ? 'green' : 'ghost'}" id="setBtnDeepFocus">${S.rpg.deepFocus ? 'ON' : 'OFF'}</button>
      </div>
      <div class="settings-row">
        <div><strong>Vision AI</strong><div class="hud-font muted-note" style="font-size:11px;">${esc(aiLabel)}</div></div>
        <button type="button" class="px-btn small gold" id="setBtnCacheAi" ${vision.ready || vision.status === 'loading' ? 'disabled' : ''}>${vision.ready ? 'On' : 'Download'}</button>
      </div>
    </div>
    <div style="display:flex;gap:8px;margin-top:10px;">
      <button type="button" class="px-btn red small" id="setBtnReset" style="flex:1;">Reset Save</button>
      <button type="button" class="px-btn wood" id="setBtnClose" style="flex:2;">Done</button>
    </div>
  </div>`;

  openModal();
  const bindAudioToggle = (id, key) => {
    $(id).addEventListener('click', () => {
      prefs[key] = !prefs[key];
      save();
      syncAudioState();
      sfx.click();
      openSettingsModal();
    });
  };
  bindAudioToggle('setBtnMusic', 'music');
  bindAudioToggle('setBtnSfx', 'sfx');
  bindAudioToggle('setBtnAmbience', 'ambience');

  box.querySelectorAll('[data-season]').forEach((b) => {
    b.addEventListener('click', () => {
      S.rpg.seasonOverride = b.dataset.season || null;
      save();
      sfx.click();
      syncWorldViewport();
      renderActiveView();
      openSettingsModal();
    });
  });

  $('setBtnDeepFocus').addEventListener('click', () => {
    S.rpg.deepFocus = !S.rpg.deepFocus;
    save();
    sfx.click();
    openSettingsModal();
  });

  $('setBtnCacheAi').addEventListener('click', async () => {
    sfx.click();
    await vision.load();
    if ($('setBtnCacheAi')) openSettingsModal();
  });

  $('setBtnReset').addEventListener('click', () => {
    sfx.click();
    closeModal();
    openConfirmModal({
      title: 'Reset Chronicle?',
      message: 'Delete local progress and return to title? Tip: Export JSON Save in Hero first to keep a backup.',
      confirmLabel: 'Reset All',
      danger: true,
      onConfirm: () => {
        clearAllTimers();
        nativeApp?.cancelFocusNotification?.();
        nativeApp?.setKeepScreenOn?.(false);
        $('toastWrap').innerHTML = '';
        localStorage.removeItem(SAVE_KEY);
        localStorage.removeItem(BACKUP_KEY);
        S = null;
        activeBattle = null;
        activeDelve = null;
        activePantheonRun = null;
        syncTitleButtons();
        syncAudioState();
        show('scr-title');
        $('btnNew').focus();
      },
    });
  });

  $('setBtnClose').addEventListener('click', () => {
    sfx.click();
    closeModal();
  });
}

$('btnSettings').addEventListener('click', () => {
  sfx.click();
  openSettingsModal();
});

/* ---------------- TAB 1: TRAIL & DAILY BOUNTIES ---------------- */
function renderTrail() {
  const dateKey = getLocalDateKey();
  ensureDailyState(S, dateKey);
  updateAIStatusChip();

  const sc = S.streak ? S.streak.count : 0;
  const cap = maxStreakFor(S);
  $('streakChip').innerHTML = `${pxImg('flame', 'sm')} <span>Streak ${sc}x/${cap}${sc > 1 ? ` (+${(sc - 1) * 10}%)` : ''}</span>`;

  const remForages = getRemainingForages(S, dateKey);
  $('forageLabel').textContent = `Camp Forage (${remForages}/${DAILY_FORAGE_CAP} left)`;
  $('btnForage').disabled = remForages <= 0;

  const dew = S.trailBuffs?.sunpetalCharges || 0;
  $('trailBuffNote').textContent =
    dew > 0
      ? `Sunpetal Dew Active (${dew} lens shots left): +4.0% Rare/Legendary odds.`
      : remForages <= 0
      ? 'Camp Forages are spent for today. Two Field Lens photos refill one.'
      : 'Photograph a different kind of find each time to build your streak.';

  // Satchel Slots
  const satRow = $('satchelRow');
  satRow.innerHTML = '';
  EL_KEYS.forEach((k) => {
    const e = ELEMENTS[k];
    const cnt = S.satchel?.[k] || 0;
    const slot = document.createElement('div');
    slot.className = 'satchel-slot';
    slot.innerHTML = `${pxImg(e.icon, '')}<span class="satchel-cnt">${cnt}/${SATCHEL_MAX}</span><span style="font-size:11px;color:var(--ink-muted)">${e.stat}</span>`;
    satRow.appendChild(slot);
  });

  // Focus Grove & Daily Bounties
  renderFocusGrove();
  $('bountyDateLabel').textContent = dateKey;
  const bList = $('bountyList');
  bList.innerHTML = '';
  evaluateDailyBounties(S, dateKey).forEach((b) => {
    const card = document.createElement('div');
    card.className = 'bounty-card' + (b.done ? ' done' : '');
    card.innerHTML = `<div>
      <div style="font-weight:700;">${esc(b.name)} <span class="hud-font" style="font-size:11px;color:var(--ink-muted);">(${b.progress}/${b.target})</span></div>
      <div class="muted-note">${esc(b.desc)}</div>
      <div class="px-bar" style="margin-top:5px;--bar-c:var(--meadow-mid);"><i style="width:${clamp((b.progress / b.target) * 100, 0, 100)}%"></i></div>
    </div>`;

    if (b.claimed) {
      const doneTag = document.createElement('span');
      doneTag.className = 'seal-stamp';
      doneTag.style.background = 'var(--meadow-mid)';
      doneTag.innerHTML = `${pxImg('check', 'sm')} Done`;
      card.appendChild(doneTag);
    } else if (b.done) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'px-btn small gold';
      btn.textContent = 'Claim';
      btn.addEventListener('click', () => {
        const res = claimDailyBounty(S, b.id, dateKey);
        if (!res.ok) return;
        save();
        sfx.win();
        burstAtEl(btn, ['#ffe27a', '#4cab42'], 30);
        toast('Bounty claimed', `+1 pt, +1 ${ELEMENTS[res.satchelEl].stat} pouch, +25 ${ELEMENTS[res.xpEl].stat} XP`);
        renderActiveView();
      });
      card.appendChild(btn);
    } else {
      const tag = document.createElement('span');
      tag.className = 'hud-font muted-note';
      tag.style.fontSize = '10px';
      tag.textContent = '+1 pt';
      card.appendChild(tag);
    }
    bList.appendChild(card);
  });

  // Element Attunement Bars
  $('trailRank').textContent = `${S.stats.finds} logged`;
  const wrap = $('elBars');
  wrap.innerHTML = '';
  EL_KEYS.forEach((k) => {
    const e = ELEMENTS[k];
    const st = S.elements[k];
    const next = XP_NEXT(st.level);
    const pct = clamp((st.xp / next) * 100, 0, 100);
    const nextReq = TIER_REQ.find((r) => st.level < r);
    const row = document.createElement('div');
    row.className = 'el-row';
    row.innerHTML = `${pxImg(e.icon, '')}
      <div>
        <div class="el-row-top">
          <span style="color:${e.color};">${e.name} (${e.stat})</span>
          <span class="hud-font" style="font-size:11px;color:${e.color};">Lv ${st.level}</span>
        </div>
        <div class="px-bar" style="--bar-c:${e.color}"><i style="width:${pct}%"></i></div>
      </div>
      <div class="hud-font" style="font-size:11px;text-align:right;color:var(--ink-muted);">${st.xp}/${next}<br>${nextReq ? `T at Lv ${nextReq}` : 'Max Tier'}</div>`;
    wrap.appendChild(row);
  });
}

const FOCUS_STAGE_LABELS = ['Seed Mound', 'Tiny Sprout', 'Young Sapling', 'Blooming Tree'];

const focusStageText = (prog) => `Stage ${prog.stage + 1}/4: ${FOCUS_STAGE_LABELS[prog.stage]}`;

function formatCountdown(ms) {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function stopFocusTicker() {
  if (focusTickerId) {
    clearInterval(focusTickerId);
    focusTickerId = null;
  }
}

function startFocusTicker() {
  if (focusTickerId) return;
  focusTickerId = setInterval(() => {
    if (!S || activeTab !== 'trail') {
      stopFocusTicker();
      return;
    }
    const prog = getFocusProgress(S);
    if (!prog.active) {
      stopFocusTicker();
      return;
    }
    // Update text in place: rebuilding the card each second would swallow taps on its buttons.
    if (prog.ready || !$('focusCountdown')) renderFocusGrove();
    else {
      $('focusCountdown').textContent = formatCountdown(prog.remainingMs);
      $('focusFill').style.width = `${prog.pct}%`;
      $('focusStageLabel').textContent = focusStageText(prog);
    }
    forestBgRenderer.setState(S);
  }, 1000);
}

function renderFocusGrove() {
  if (!S) return;
  ensureForestState(S);
  const layout = getLivingForestLayout(S);
  const prog = getFocusProgress(S);
  const summaryEl = $('focusSummaryLabel');
  if (summaryEl) {
    const snagTxt = layout.witheredCount > 0 ? ` · ${layout.witheredCount} Snag` : '';
    summaryEl.textContent = `${layout.thrivingCount} Trees · ${layout.totalMinutes}m${snagTxt}`;
  }

  const body = $('focusGroveBody');
  if (!body) return;
  body.innerHTML = '';

  if (prog.active) {
    stopFocusTicker();
    const sp = FOREST_SPECIES[prog.speciesId] || FOREST_SPECIES.oak_tree;
    const elMeta = ELEMENTS[sp.el];
    const readyTxt = prog.ready ? 'Ready to harvest!' : 'Growing in your Glade';

    body.innerHTML = `<div class="focus-stage-row">
        <div>
          <div style="display:flex;align-items:center;gap:6px;font-weight:700;">${pxImg(sp.icon, 'sm')} <span>${esc(sp.name)}</span></div>
          <div class="hud-font" style="font-size:11px;color:${elMeta.color};margin-top:2px;" id="focusStageLabel">${focusStageText(prog)}</div>
        </div>
        <div class="focus-timer-big" id="focusCountdown" role="timer">${prog.ready ? 'READY' : formatCountdown(prog.remainingMs)}</div>
      </div>
      <div class="px-bar" style="--bar-c:${sp.leafColor};"><i id="focusFill" style="width:${prog.pct}%"></i></div>
      <div class="muted-note" style="font-size:11.5px;">${readyTxt}. Harvesting grants +${20 + prog.durationMin * 2} ${elMeta.stat} XP &amp; +1 Pouch.</div>
      <div class="focus-actions">
        <button type="button" class="px-btn small ${prog.ready ? 'gold' : 'green'}" id="btnFocusComplete" style="flex:1;" ${prog.ready ? '' : 'disabled'}>Harvest Tree</button>
        <button type="button" class="px-btn small ghost" id="btnFocusAbandon">Give Up</button>
      </div>`;

    $('btnFocusComplete').addEventListener('click', () => {
      const res = completeFocusSession(S, Date.now(), getLocalDateKey());
      if (!res.ok) return;
      stopFocusTicker();
      focusLeftDuringSession = false;
      nativeApp?.cancelFocusNotification?.();
      nativeApp?.setKeepScreenOn?.(false);
      const shardsGained = addShards(S, 10 + prog.durationMin);
      const orinUnlocks = claimOrinMilestone(S);
      save();
      sfx.win();
      syncAudioState();
      burstAtEl($('focusGroveCard'), ['#ffe27a', '#4cab42'], 34);
      toast(
        `${FOREST_SPECIES[res.tree.speciesId].name} Rooted`,
        `+${res.xpAmount} ${ELEMENTS[res.elKey].stat} XP & +${shardsGained} Amber Shards!`
      );
      if (orinUnlocks.length) {
        scheduleTimer(() => toast('Charm Unlocked (Orin)', orinUnlocks.map((c) => c.name).join(', ')), 450);
      }
      renderActiveView();
    });

    $('btnFocusAbandon').addEventListener('click', () => {
      sfx.click();
      openConfirmModal({
        title: 'Abandon Focus Sapling?',
        message: 'Leaving early withers your sapling into a barren forest snag with no XP.',
        confirmLabel: 'Uproot & Leave',
        danger: true,
        onConfirm: () => {
          stopFocusTicker();
          focusLeftDuringSession = false;
          nativeApp?.cancelFocusNotification?.();
          nativeApp?.setKeepScreenOn?.(false);
          abandonFocusSession(S, Date.now(), getLocalDateKey());
          save();
          syncAudioState();
          toast('Sapling Withered', 'A dry snag was added to your forest edge.');
          renderActiveView();
        },
      });
    });

    if (!prog.ready) startFocusTicker();
    return;
  }

  stopFocusTicker();
  const spList = Object.values(FOREST_SPECIES);
  const chosenSp = FOREST_SPECIES[selectedFocusSpecies] || FOREST_SPECIES.oak_tree;
  const spGrid = document.createElement('div');
  spGrid.className = 'focus-species-grid';
  spList.forEach((sp) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'focus-species-btn' + (selectedFocusSpecies === sp.id ? ' sel' : '');
    btn.setAttribute('aria-pressed', String(selectedFocusSpecies === sp.id));
    btn.title = `${sp.name} (+${ELEMENTS[sp.el].stat})`;
    btn.innerHTML = `${pxImg(sp.icon, '')}<span>${esc(ELEMENTS[sp.el].stat)}</span>`;
    btn.addEventListener('click', () => {
      sfx.click();
      selectedFocusSpecies = sp.id;
      renderFocusGrove();
    });
    spGrid.appendChild(btn);
  });

  const durRow = document.createElement('div');
  durRow.className = 'focus-dur-row';
  FOCUS_DURATIONS.forEach((mins) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'seg-btn' + (selectedFocusMin === mins ? ' sel' : '');
    btn.setAttribute('aria-pressed', String(selectedFocusMin === mins));
    btn.textContent = `${mins}m`;
    btn.addEventListener('click', () => {
      sfx.click();
      selectedFocusMin = mins;
      renderFocusGrove();
    });
    durRow.appendChild(btn);
  });

  const note = document.createElement('div');
  note.className = 'muted-note';
  note.style.fontSize = '11.5px';
  note.textContent = `${chosenSp.name}: +${20 + selectedFocusMin * 2} ${ELEMENTS[chosenSp.el].stat} XP + 1 Pouch when rooted.`;

  const startBtn = document.createElement('button');
  startBtn.type = 'button';
  startBtn.className = 'px-btn green block';
  startBtn.id = 'btnFocusStart';
  startBtn.textContent = `Plant ${chosenSp.name} (${selectedFocusMin}m Focus)`;
  startBtn.addEventListener('click', () => {
    const res = startFocusSession(S, { speciesId: selectedFocusSpecies, durationMin: selectedFocusMin });
    if (!res.ok) return;
    focusLeftDuringSession = false;
    save();
    sfx.brew();
    syncAudioState();
    nativeApp?.setKeepScreenOn?.(true);
    nativeApp?.scheduleFocusNotification?.(
      selectedFocusMin * 60 * 1000,
      'Focus Grove Blossomed',
      `${chosenSp.name} is rooted and ready to harvest!`
    );
    forestBgRenderer.setState(S);
    worldRenderer.updateData(S, activeBattle);
    toast('Sapling Planted', `${chosenSp.name} is growing in your Glade & Living Forest.`);
    renderFocusGrove();
  });

  body.appendChild(spGrid);
  body.appendChild(durRow);
  body.appendChild(note);
  body.appendChild(startBtn);
}

/* ---------------- TAB 2: WILDS (WORLD ATLAS, 4-NODE DELVES, NPCS & QUESTS) ---------------- */
function startExpeditionBattle(expeditionId, delveOpts = {}) {
  const dateKey = getLocalDateKey();
  activeBattle = createBattleState(S, expeditionId, dateKey, Math.random, delveOpts);
  if (!activeBattle) return;
  save();
  sfx.slash();
  window.scrollTo(0, 0);
  syncWorldViewport();
  renderWilds();
}

function startDelveSkirmish(delve) {
  if (!delve) return;
  activeBattle = createSkirmishBattleState(S, delve.regionId, { carryHp: delve.hp, startSoul: delve.soul });
  if (!activeBattle) return;
  save();
  sfx.slash();
  window.scrollTo(0, 0);
  syncWorldViewport();
  renderWilds();
}

function beginRegionDelve(regionId) {
  activeDelve = createRegionDelve(S, regionId);
  if (!activeDelve) return;
  save();
  sfx.click();
  renderWilds();
}

function handleCombatAction(action) {
  if (!activeBattle || activeBattle.status !== 'fighting') return;
  const { events } = executePlayerAction(activeBattle, S, action);

  if (action.type === 'strike' || (action.type === 'skill' && ['leaf', 'stone'].includes(action.el))) {
    sfx.slash();
  } else if (action.type === 'soul_blast' || action.type === 'soul_focus') {
    sfx.soul();
  } else if (action.type === 'guard' || (action.type === 'skill' && action.el === 'bark')) {
    sfx.shield();
  } else if (action.type === 'elixir' || (action.type === 'skill' && ['bloom', 'fungus'].includes(action.el))) {
    sfx.heal();
  }

  const p2Ev = events.find((e) => e.kind === 'phase2');
  if (p2Ev) {
    sfx.phase2();
    toast('Phase II Awakened', p2Ev.text);
  }

  worldRenderer.triggerBattleEvents(events);
  if (activeBattle.status === 'victory') sfx.win();
  else if (action.type === 'soul_focus' || events.some((e) => e.kind === 'heal')) sfx.heal();
  if (activeBattle.status === 'defeat') sfx.hurt();

  save();
  renderHeader();
  updateNavBadges();
  syncWorldViewport();
  keepFocus(renderWildsBattleDeck);
}

function renderWilds() {
  if (activeBattle) {
    $('wildsBattleView').classList.remove('hidden');
    $('wildsDelveView').classList.add('hidden');
    $('wildsBoardView').classList.add('hidden');
    renderWildsBattleDeck();
    return;
  }
  if (activeDelve) {
    $('wildsBattleView').classList.add('hidden');
    $('wildsDelveView').classList.remove('hidden');
    $('wildsBoardView').classList.add('hidden');
    renderDelveView();
    return;
  }
  $('wildsBattleView').classList.add('hidden');
  $('wildsDelveView').classList.add('hidden');
  $('wildsBoardView').classList.remove('hidden');

  const isExp = wildsSubTab === 'expeditions';
  const isNpc = wildsSubTab === 'npcs';
  const isPan = wildsSubTab === 'pantheon';
  const isQuests = wildsSubTab === 'quests';
  $('subWildsExp').className = `px-btn small ${isExp ? 'wood' : 'ghost'}`;
  $('subWildsNpc').className = `px-btn small ${isNpc ? 'wood' : 'ghost'}`;
  $('subWildsPantheon').className = `px-btn small ${isPan ? 'wood' : 'ghost'}`;
  $('subWildsQuests').className = `px-btn small ${isQuests ? 'wood' : 'ghost'}`;
  $('wildsExpPane').classList.toggle('hidden', !isExp);
  $('wildsNpcPane').classList.toggle('hidden', !isNpc);
  $('wildsPantheonPane').classList.toggle('hidden', !isPan);
  $('wildsQuestPane').classList.toggle('hidden', !isQuests);

  if (isExp) renderWildsBoard();
  else if (isNpc) renderNpcsPane();
  else if (isPan) renderPantheonPane();
  else renderQuestsPane();
}

function renderDelveView() {
  const view = $('wildsDelveView');
  const d = activeDelve;
  const reg = getRegionById(d?.regionId);
  if (!d || !reg) {
    activeDelve = null;
    renderWilds();
    return;
  }

  const stepNames = ['1. Road', '2. Vanguard', '3. Bench', '4. Guardian'];
  const pipsHtml = stepNames.map((nm, idx) => {
    const cls = idx < d.step ? 'done' : idx === d.step ? 'active' : '';
    return `<div class="delve-pip ${cls}">${nm}</div>`;
  }).join('');

  const soulPips = Array.from({ length: 6 }, (_, i) => `<span class="soul-pip${i < d.soul ? ' full' : ''}"></span>`).join('');
  const hpBar = `<div class="stat-box" style="margin-bottom:8px;">
    <div class="stat-box-head">
      <span>${esc(reg.name)} Delve</span>
      <span class="hud-font" style="font-size:11px;">HP ${d.hp}/${d.maxHp} | +${d.shardsEarned} Shards${d.carry?.shards ? ` (${d.carry.shards} carried)` : ''}</span>
    </div>
    <div class="px-bar" style="--bar-c:var(--meadow-mid);"><i style="width:${clamp((d.hp / d.maxHp) * 100, 0, 100)}%"></i></div>
    <div class="soul-row"><span class="hud-font" style="font-size:11px;">SPIRIT VESSEL</span><div class="soul-pips">${soulPips}</div></div>
  </div>`;

  if (d.step === 0) {
    const ev = reg.roadEvent;
    view.innerHTML = `<div class="delve-steps">${pipsHtml}</div>${hpBar}
      <div class="parchment-inset">
        <div class="hud-font" style="font-size:11px;color:var(--ink-muted);">${esc(reg.subtitle)}</div>
        <h3 class="pixel-h" style="font-size:1.25rem;margin:4px 0;">${esc(ev.title)}</h3>
        <p>${esc(ev.prompt)}</p>
        <div class="delve-choices" id="delveChoices"></div>
      </div>
      <div style="margin-top:8px;text-align:right;">
        <button type="button" class="px-btn small ghost" id="btnAbortDelve">Abandon Delve</button>
      </div>`;

    const cWrap = $('delveChoices');
    ev.choices.forEach((ch) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'px-btn small wood';
      btn.style.textAlign = 'left';
      if (ch.stat) {
        const curStat = statOf(ch.stat) + (hasCharm(S, 'grey_mark') ? 3 : 0);
        btn.innerHTML = `<span>${esc(ch.label)} <span class="hud-font" style="font-size:11px;color:var(--gold);">(${ELEMENTS[ch.stat].stat} ${curStat}/${ch.dc})</span></span>`;
      } else {
        btn.textContent = ch.label;
      }
      btn.addEventListener('click', () => {
        const res = resolveDelveChoice(d, S, ch.id);
        if (!res.ok) return;
        save();
        sfx[res.passed ? 'find' : 'hurt']();
        renderActiveView();
      });
      cWrap.appendChild(btn);
    });
    $('btnAbortDelve').addEventListener('click', () => {
      sfx.click();
      clearRun();
      renderWilds();
    });
    return;
  }

  if (d.step === 1) {
    const sk = reg.skirmish;
    view.innerHTML = `<div class="delve-steps">${pipsHtml}</div>${hpBar}
      ${d.lastResult ? `<div class="parchment-inset" style="margin-bottom:8px;border-color:${d.lastResult.passed ? 'var(--meadow-dark)' : 'var(--crimson-dark)'};">
        <div class="hud-font" style="font-size:11px;">${d.lastResult.rollDetail ? esc(d.lastResult.rollDetail) : 'PATH CLEARED'}</div>
        <p style="margin-top:3px;">${esc(d.lastResult.note)}</p>
        ${d.carry?.shards ? '<p class="muted-note">Defeat the Vanguard to bring these spoils home.</p>' : ''}
      </div>` : ''}
      <div class="exp-card">
        <div class="boss-thumb"><img src="${sk.sprite}" alt="${esc(sk.name)}"></div>
        <div>
          <div class="pixel-h" style="font-size:15px;">Vanguard Ambush: ${esc(sk.name)}</div>
          <div class="muted-note">${esc(sk.title)} | ${sk.hp} HP | Reward: +${sk.shards} Amber Shards</div>
        </div>
        <button type="button" class="px-btn small red" id="btnStartSkirmish">Engage Vanguard</button>
      </div>`;
    $('btnStartSkirmish').addEventListener('click', () => startDelveSkirmish(d));
    return;
  }

  if (d.step === 2) {
    const bv = reg.benchEvent;
    view.innerHTML = `<div class="delve-steps">${pipsHtml}</div>${hpBar}
      <div class="parchment-inset">
        <div class="hud-font" style="font-size:11px;color:var(--meadow-dark);">WAYFARER SANCTUARY BENCH</div>
        <h3 class="pixel-h" style="font-size:1.25rem;margin:4px 0;">${esc(bv.title)}</h3>
        <p>${esc(bv.prompt)}</p>
        <div class="delve-choices" id="benchChoices"></div>
      </div>`;
    const bWrap = $('benchChoices');
    bv.choices.forEach((ch) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'px-btn small green';
      btn.textContent = ch.label;
      btn.addEventListener('click', () => {
        resolveDelveChoice(d, S, ch.id);
        save();
        sfx.heal();
        renderActiveView();
      });
      bWrap.appendChild(btn);
    });
    return;
  }

  // Step 3: Final Boss Threshold
  const exp = EXPEDITIONS.find((e) => e.id === reg.id);
  view.innerHTML = `<div class="delve-steps">${pipsHtml}</div>${hpBar}
    ${d.lastResult ? `<div class="parchment-inset" style="margin-bottom:8px;">
      <p>${esc(d.lastResult.note)}</p>
    </div>` : ''}
    <div class="exp-card">
      <div class="boss-thumb"><img src="${exp.sprite}" alt="${esc(exp.bossName)}"></div>
      <div>
        <div class="pixel-h" style="font-size:15px;">Guardian Threshold: ${esc(exp.bossName)}</div>
        <div class="muted-note">${esc(exp.bossTitle)} | ${exp.hp} HP | Seal: ${esc(exp.seal)}</div>
      </div>
      <button type="button" class="px-btn small gold" id="btnStartDelveBoss">Challenge Guardian</button>
    </div>`;
  $('btnStartDelveBoss').addEventListener('click', () => {
    startExpeditionBattle(reg.id, { carryHp: d.hp, startSoul: d.soul });
  });
}

function toastPractice() {
  toast('Practice bout', `Only ${DAILY_PAID_BOUTS} rematches pay each day. The trail always does.`);
}

function renderWildsBattleDeck() {
  const view = $('wildsBattleView');
  const b = activeBattle;
  if (!b) return;
  const p = b.player;
  const boss = b.boss;
  const pPct = clamp((p.hp / p.maxHp) * 100, 0, 100);
  const bPct = clamp((boss.hp / boss.maxHp) * 100, 0, 100);
  const soul = p.soul || 0;
  const maxSoul = p.maxSoul || 6;

  if (b.status === 'victory') {
    if (b.isPantheon && activePantheonRun) {
      view.innerHTML = `<div class="parchment-inset" style="text-align:center; padding:14px;">
        <h2 class="pixel-h" style="font-size:1.45rem; color:var(--meadow-dark);">Pantheon Stage ${b.pantheonStage || 1}/5 Cleared!</h2>
        <p style="margin:6px 0 12px;">${esc(b.bossName)} yields inside the Old Grove Pantheon.</p>
        <button type="button" class="px-btn gold" id="btnClaimPantheonStage">Continue Pantheon Trial</button>
      </div>`;
      $('btnClaimPantheonStage').addEventListener('click', () => {
        const vic = applyBattleVictory(b, S, getLocalDateKey());
        const adv = advancePantheonAfterVictory(activePantheonRun, S, b.player.hp, b.player.soul);
        activeBattle = null;
        if (vic.practice) toastPractice();
        if (adv.done) {
          activePantheonRun = null;
          toast('Pantheon Crowned!', `+${(vic.shardsEarned || 0) + (adv.bonusShards || 0)} Amber Shards | Lore Tablet XV`);
        } else {
          toast('Stage Cleared', adv.atBench ? 'Wayfarer Sanctuary Bench awaits!' : `+${vic.shardsEarned || 0} Amber Shards`);
        }
        save();
        sfx.win();
        wildsSubTab = 'pantheon';
        renderActiveView();
      });
      return;
    }

    if (b.isSkirmish && activeDelve) {
      view.innerHTML = `<div class="parchment-inset" style="text-align:center; padding:14px;">
        <h2 class="pixel-h" style="font-size:1.45rem; color:var(--meadow-dark);">Vanguard Vanquished!</h2>
        <p style="margin:6px 0 12px;">The path opens ahead to the mossy Wayfarer Bench.</p>
        <button type="button" class="px-btn gold" id="btnClaimSkirmish">Continue to Wayfarer Bench</button>
      </div>`;
      $('btnClaimSkirmish').addEventListener('click', () => {
        const vic = applyBattleVictory(b, S, getLocalDateKey(), activeDelve);
        if (activeDelve) {
          activeDelve.hp = Math.max(1, b.player.hp);
          activeDelve.soul = b.player.soul || 0;
          activeDelve.shardsEarned += vic.shardsEarned || 0;
          activeDelve.step = 2;
          activeDelve.lastResult = null;
        }
        activeBattle = null;
        save();
        sfx.win();
        if (vic.practice) toastPractice();
        else toast('Vanguard Cleared', `+${vic.shardsEarned} Amber Shards`);
        renderActiveView();
      });
      return;
    }

    view.innerHTML = `<div class="parchment-inset" style="text-align:center; padding:14px;">
      <h2 class="pixel-h" style="font-size:1.5rem; color:var(--meadow-dark);">Victory Over ${esc(b.bossName)}!</h2>
      <p style="margin:6px 0 12px;">${b.seal ? `Claim your Realm Seal (${esc(b.seal)}) and spoils.` : 'Daily Wildwood Hunt cleared!'}</p>
      <button type="button" class="px-btn gold" id="btnClaimVictory">Claim Spoils &amp; Return to Glade</button>
    </div>`;
    $('btnClaimVictory').addEventListener('click', () => {
      const vic = applyBattleVictory(b, S, getLocalDateKey());
      clearRun();
      sfx.win();
      burstAtEl($('btnClaimVictory'), ['#ffe27a', '#4cab42', '#ffffff'], 45);
      if (vic.ok) {
        const parts = [];
        if (vic.seal) parts.push(`Seal: ${vic.seal} (+${vic.rewardPoints} pts)`);
        if (vic.shardsEarned) parts.push(`+${vic.shardsEarned} Shards`);
        if (vic.unlockedCharm && CHARMS[vic.unlockedCharm]) parts.push(`Charm: ${CHARMS[vic.unlockedCharm].name}`);
        if (vic.unlockedTablet) parts.push('New Lore Tablet!');
        if (vic.practice) toastPractice();
        else toast('Expedition Complete', parts.join(' | ') || `+${vic.xpAmount} XP`);
      }
      renderActiveView();
      if (vic.epilogueReady) {
        scheduleTimer(openEpilogueOathModal, 350);
      }
    });
    return;
  }

  if (b.status === 'defeat') {
    view.innerHTML = `<div class="parchment-inset" style="text-align:center; padding:14px;">
      <h2 class="pixel-h" style="font-size:1.4rem; color:var(--crimson-dark);">Tactical Retreat</h2>
      <p style="margin:6px 0 12px;">You slipped back safely to the campfire. Gather more specimens, socket Charms, or reforge your blade!</p>
      <button type="button" class="px-btn wood" id="btnRetreatDone">Return to Sanctuary</button>
    </div>`;
    $('btnRetreatDone').addEventListener('click', () => {
      sfx.click();
      clearRun();
      renderActiveView();
    });
    return;
  }

  const SKILL_NAMES = {
    bark: 'Oak Bastion',
    leaf: 'Gale Slash',
    stone: 'Granite Crush',
    bloom: 'Sunpetal Mend',
    fungus: 'Spore Cloud',
  };

  const primaryEl = CLASSES[S.cls].el;
  const activeCharmIds = Array.isArray(b.activeCharms) ? b.activeCharms : S.rpg?.charmsEquipped || [];
  const focusCost = activeCharmIds.includes('quick_focus') ? 2 : 3;
  const soulPips = Array.from({ length: maxSoul }, (_, i) => `<span class="soul-pip${i < soul ? ' full' : ''}"></span>`).join('');
  const charmNames = activeCharmIds.map((id) => CHARMS[id]?.name).filter(Boolean);
  const activeSyns = getActiveSynergies(S, activeCharmIds);
  const elixirsSealed = Array.isArray(b.bindings) && b.bindings.includes('no_elixirs');
  const recentLog = b.log.slice(-4).map((l) => `<div>&gt; ${esc(l)}</div>`).join('');

  view.innerHTML = `
    <div class="intent-banner">
      <span>${pxImg('sword', 'sm')} <strong>Incoming:</strong> ${esc(getIntentPreview(b))}</span>
      <span>${esc(b.bladeName || 'Blade')}${b.phase2Triggered ? ' | PHASE II' : ''} | Turn ${b.turn}</span>
    </div>

    <div class="combatant-bars">
      <div class="stat-box">
        <div class="stat-box-head">
          <span>${esc(S.name)}</span>
          <span class="hud-font" style="font-size:11px;">${p.hp}/${p.maxHp} HP</span>
        </div>
        <div class="px-bar" style="--bar-c:var(--meadow-mid);"><i style="width:${pPct}%"></i></div>
        <div class="soul-row">
          <span class="hud-font" style="font-size:11px;color:var(--ink-muted);">SOUL ${soul}/${maxSoul}</span>
          <div class="soul-pips">${soulPips}</div>
        </div>
        <div class="status-tags">
          ${p.guard > 0 ? `<span class="status-tag">Guard ${p.guard}</span>` : ''}
          ${p.thorns > 0 ? `<span class="status-tag">Thorns ${p.thorns}</span>` : ''}
          ${p.evade ? '<span class="status-tag">Evade</span>' : ''}
          ${p.focus ? '<span class="status-tag">Focus 1.65x</span>' : ''}
          ${p.poison > 0 ? `<span class="status-tag">Poison ${p.poison}</span>` : ''}
          ${p.weaken > 0 ? `<span class="status-tag">Weakened</span>` : ''}
          ${activeSyns.map((sy) => `<span class="status-tag" style="background:#dff0d5;border-color:var(--meadow-dark);">${esc(sy.name)}</span>`).join('')}
        </div>
      </div>

      <div class="stat-box">
        <div class="stat-box-head">
          <span>${esc(b.bossName)}</span>
          <span class="hud-font" style="font-size:11px;">${boss.hp}/${boss.maxHp} HP</span>
        </div>
        <div class="px-bar" style="--bar-c:var(--crimson);"><i style="width:${bPct}%"></i></div>
        ${charmNames.length ? `<div class="hud-font muted-note" style="font-size:11px;">Charms: ${esc(charmNames.join(', '))}</div>` : ''}
        <div class="status-tags">
          ${b.phase2Triggered ? '<span class="status-tag" style="background:#ffe27a;">Phase II</span>' : ''}
          ${boss.guard > 0 ? `<span class="status-tag">Guard ${boss.guard}</span>` : ''}
          ${boss.thorns > 0 ? `<span class="status-tag">Thorns ${boss.thorns}</span>` : ''}
          ${boss.poison > 0 ? `<span class="status-tag">Poison ${boss.poison}</span>` : ''}
          ${boss.weaken > 0 ? `<span class="status-tag">Weakened</span>` : ''}
        </div>
      </div>
    </div>

    <div class="action-grid">
      <button type="button" class="px-btn red" id="actStrike">${pxImg('sword', 'sm')} Strike (+Soul &amp; +1 ${ELEMENTS[primaryEl].stat})</button>
      <button type="button" class="px-btn wood" id="actGuard">${pxImg('shield', 'sm')} Brace Guard</button>
      <button type="button" class="px-btn green small" id="actSoulFocus" ${soul < focusCost ? 'disabled' : ''}>${pxImg('heart', 'sm')} Focus Soul (${focusCost} Soul)</button>
      <button type="button" class="px-btn gold small" id="actSoulBlast" ${soul < 3 ? 'disabled' : ''}>${pxImg('spark', 'sm')} Weald-Blast (3 Soul)</button>
    </div>

    <div>
      <div class="hud-font muted-note" style="font-size:11px; margin-bottom:5px;">Botanical Skills (Spend 1 Satchel Charge)</div>
      <div class="skill-hotbar" id="battleSkills"></div>
    </div>

    <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
      <div class="pill-row" id="battleElixirs"></div>
      <button type="button" class="px-btn small ghost" id="btnFleeBattle">Retreat</button>
    </div>

    <div class="combat-log">${recentLog}</div>
  `;

  $('actStrike').addEventListener('click', () => handleCombatAction({ type: 'strike' }));
  $('actGuard').addEventListener('click', () => handleCombatAction({ type: 'guard' }));
  $('actSoulFocus').addEventListener('click', () => handleCombatAction({ type: 'soul_focus' }));
  $('actSoulBlast').addEventListener('click', () => handleCombatAction({ type: 'soul_blast' }));
  $('btnFleeBattle').addEventListener('click', () => {
    sfx.click();
    const flee = () => {
      clearRun();
      renderActiveView();
    };
    if (!activeDelve && !activePantheonRun) {
      flee();
      return;
    }
    openConfirmModal({
      title: 'Retreat to the Glade?',
      message: activePantheonRun ? 'This ends your whole Pantheon run.' : 'This ends the delve, and spoils you are carrying are lost.',
      confirmLabel: 'Retreat',
      cancelLabel: 'Keep fighting',
      danger: true,
      onConfirm: flee,
    });
  });

  const skillsWrap = $('battleSkills');
  EL_KEYS.forEach((k) => {
    const e = ELEMENTS[k];
    const charges = S.satchel?.[k] || 0;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'px-slot skill-slot';
    btn.disabled = charges <= 0;
    btn.innerHTML = `${pxImg(e.icon, '')}
      <span class="skill-name">${SKILL_NAMES[k]}</span>
      <span class="hud-font" style="font-size:11px;color:${charges > 0 ? e.color : 'var(--ink-muted)'};">${charges} left</span>`;
    btn.addEventListener('click', () => handleCombatAction({ type: 'skill', el: k }));
    skillsWrap.appendChild(btn);
  });

  const elixWrap = $('battleElixirs');
  RECIPE_KEYS.filter((rk) => RECIPES[rk].battleOnly).forEach((rk) => {
    const r = RECIPES[rk];
    const cnt = S.elixirs?.[rk] || 0;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'px-btn small gold';
    btn.disabled = elixirsSealed || cnt <= 0;
    btn.innerHTML = `${pxImg(r.icon, 'sm')} ${r.name} (${elixirsSealed ? 'Sealed' : cnt})`;
    btn.addEventListener('click', () => handleCombatAction({ type: 'elixir', recipeId: rk }));
    elixWrap.appendChild(btn);
  });
}

function renderWildsBoard() {
  const dateKey = getLocalDateKey();
  const sealedCount = Array.isArray(S.trialsCompleted) ? S.trialsCompleted.length : 0;
  $('sealSummary').textContent = `${sealedCount}/${EXPEDITIONS.length} Seals | ${getPaidBoutsLeft(S, dateKey)}/${DAILY_PAID_BOUTS} paid rematches left`;

  renderAethelgardMap($('expList'), S, {
    selectedRegionId: selectedAtlasRegionId,
    dateKey,
    onSelectRegion(regId) {
      sfx.click();
      selectedAtlasRegionId = regId;
      renderWildsBoard();
    },
    onEmbarkDelve(regId) {
      beginRegionDelve(regId);
    },
    onDirectBoss(regId) {
      startExpeditionBattle(regId);
    },
    onDailyHunt() {
      startExpeditionBattle('daily_hunt');
    },
  });
}

function renderPantheonPane() {
  renderPantheonPanel($('pantheonBody'), S, {
    pantheonRun: activePantheonRun,
    selectedBindings: pantheonBindings,
    onToggleBinding(bid) {
      sfx.click();
      const idx = pantheonBindings.indexOf(bid);
      if (idx >= 0) pantheonBindings.splice(idx, 1);
      else pantheonBindings.push(bid);
      renderPantheonPane();
    },
    onStartPantheon() {
      activePantheonRun = createPantheonRun(S, pantheonBindings);
      if (!activePantheonRun) return;
      save();
      sfx.slash();
      renderPantheonPane();
    },
    onFightNext() {
      if (!activePantheonRun) return;
      const reg = REALM_REGIONS[activePantheonRun.stage];
      if (!reg) return;
      startExpeditionBattle(reg.id, {
        isPantheon: true,
        pantheonStage: activePantheonRun.stage + 1,
        carryHp: activePantheonRun.hp,
        startSoul: activePantheonRun.soul,
        bindings: activePantheonRun.bindings,
      });
    },
    onBenchRest(choice) {
      if (!activePantheonRun) return;
      advancePantheonAfterVictory(activePantheonRun, S, activePantheonRun.hp, activePantheonRun.soul, choice);
      save();
      sfx.heal();
      renderPantheonPane();
    },
    onAbandon() {
      sfx.click();
      clearRun();
      syncAudioState();
      renderPantheonPane();
    },
  });
}

function renderNpcsPane() {
  ensureRpgState(S);
  $('npcShardLabel').textContent = `${S.rpg.shards} Amber Shards`;
  const wrap = $('npcList');
  wrap.innerHTML = '';

  // 1. Alden the Grey Cartographer (Dialogue + Charm Shop)
  const alden = NPCS.alden;
  const aldenCard = document.createElement('div');
  aldenCard.className = 'npc-card';
  aldenCard.innerHTML = `<div class="npc-portrait"><img src="${alden.portrait}" alt="${esc(alden.name)}"></div>
    <div>
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
        <div>
          <div class="pixel-h" style="font-size:1.15rem;">${esc(alden.name)}</div>
          <div class="hud-font muted-note" style="font-size:11px;">${esc(alden.title)}</div>
        </div>
        <button type="button" class="px-btn small gold" id="btnTalkAlden">Converse (${Math.min(3, S.rpg.npcProgress.alden || 0)}/3)</button>
      </div>
      <div class="npc-quote">“Old maps reveal where forgotten charms still slumber. Bring me Amber Shards from the trail.”</div>
      <div class="charm-shop-grid" id="aldenShop"></div>
    </div>`;
  wrap.appendChild(aldenCard);
  $('btnTalkAlden').addEventListener('click', () => openNpcDialogueModal('alden'));

  const shopEl = $('aldenShop');
  CHARM_KEYS.map((k) => CHARMS[k]).filter((c) => c.price !== null).forEach((ch) => {
    const owned = S.rpg.charmsOwned.includes(ch.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'px-slot charm-slot' + (owned ? ' active' : '');
    btn.disabled = owned || S.rpg.shards < ch.price;
    btn.innerHTML = `${pxImg(ch.icon, '')}
      <strong style="font-size:11.5px;">${esc(ch.name)}</strong>
      <span style="font-size:11px;">${esc(ch.desc)}</span>
      <span class="hud-font" style="font-size:11px;color:${owned ? 'var(--gold)' : 'var(--meadow-dark)'};">${owned ? 'Owned' : `${ch.price} Shards · ${ch.notches}N`}</span>`;
    if (!owned) {
      btn.addEventListener('click', () => {
        const res = buyCharm(S, ch.id);
        if (!res.ok) return;
        save();
        sfx.brew();
        toast('Charm Acquired', `${ch.name}${res.autoEquipped ? ' (Equipped!)' : ''}`);
        renderActiveView();
      });
    }
    shopEl.appendChild(btn);
  });

  // 2. Veyra the Moss-Smith (Dialogue + Blade Reforging Anvil)
  const veyra = NPCS.veyra;
  const curBlade = BLADE_RANKS[S.rpg.bladeRank || 0];
  const anvil = canReforgeBlade(S);
  const nextBlade = anvil.next;
  const costText = nextBlade
    ? `${nextBlade.shardCost} Shards + ${Object.entries(nextBlade.satchelCost).map(([el, req]) => `${req} ${ELEMENTS[el].stat}`).join(' + ')}`
    : 'Max Masterwork Reached';

  const veyraCard = document.createElement('div');
  veyraCard.className = 'npc-card';
  veyraCard.innerHTML = `<div class="npc-portrait"><img src="${veyra.portrait}" alt="${esc(veyra.name)}"></div>
    <div>
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
        <div>
          <div class="pixel-h" style="font-size:1.15rem;">${esc(veyra.name)}</div>
          <div class="hud-font muted-note" style="font-size:11px;">${esc(veyra.title)}</div>
        </div>
        <button type="button" class="px-btn small gold" id="btnTalkVeyra">Converse (${Math.min(3, S.rpg.npcProgress.veyra || 0)}/3)</button>
      </div>
      <div class="parchment-inset" style="margin:8px 0;display:grid;gap:4px;">
        <div><strong>Current Blade:</strong> ${esc(curBlade.name)} <span class="hud-font" style="font-size:11px;color:var(--meadow-dark);">(+${curBlade.atkBonus} ATK)</span></div>
        <div class="muted-note" style="font-size:12px;">${esc(curBlade.desc)}</div>
        ${nextBlade ? `<div class="hud-font" style="font-size:11px;margin-top:4px;">Next: ${esc(nextBlade.name)} (+${nextBlade.atkBonus} ATK) | Cost: ${esc(costText)}</div>` : ''}
      </div>
      <button type="button" class="px-btn small green" id="btnReforgeBlade" ${anvil.can ? '' : 'disabled'}>${nextBlade ? `Reforge to ${nextBlade.name}` : 'Pure Dawnblade Forged'}</button>
    </div>`;
  wrap.appendChild(veyraCard);
  $('btnTalkVeyra').addEventListener('click', () => openNpcDialogueModal('veyra'));
  $('btnReforgeBlade').addEventListener('click', () => {
    const res = reforgeBlade(S);
    if (!res.ok) return;
    save();
    sfx.level();
    burstAtEl($('btnReforgeBlade'), ['#ffe27a', '#fff9ea', '#cf4a1f'], 32);
    toast('Blade Reforged!', `${res.blade.name} (+${res.blade.atkBonus} ATK)`);
    renderActiveView();
  });

  // 3. Orin the Dream-Keeper (Dialogue + Focus/Herbarium Dream Milestones)
  const orin = NPCS.orin;
  const thrivingCount = (S.forest?.trees || []).filter((t) => !t.withered).length;
  const herbCount = Object.keys(S.herbarium || {}).length;
  const canClaimFocus = thrivingCount >= 3 && !S.rpg.charmsOwned.includes('quick_focus');
  const canClaimSong = herbCount >= 15 && !S.rpg.charmsOwned.includes('grubsong_acorn');

  const orinCard = document.createElement('div');
  orinCard.className = 'npc-card';
  orinCard.innerHTML = `<div class="npc-portrait"><img src="${orin.portrait}" alt="${esc(orin.name)}"></div>
    <div>
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
        <div>
          <div class="pixel-h" style="font-size:1.15rem;">${esc(orin.name)}</div>
          <div class="hud-font muted-note" style="font-size:11px;">${esc(orin.title)}</div>
        </div>
        <button type="button" class="px-btn small gold" id="btnTalkOrin">Converse (${Math.min(3, S.rpg.npcProgress.orin || 0)}/3)</button>
      </div>
      <div class="npc-quote">“Tend quiet trees in the Focus Grove and learn 15 wild plates; the Moth-Singers keep lost charms for watchful spirits.”</div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
        <span class="status-tag">Focus Trees ${thrivingCount}/3</span>
        <span class="status-tag">Herbarium ${herbCount}/15</span>
        <button type="button" class="px-btn small ${canClaimFocus || canClaimSong ? 'green' : 'ghost'}" id="btnOrinClaim" ${canClaimFocus || canClaimSong ? '' : 'disabled'}>Claim Dream Gift</button>
      </div>
    </div>`;
  wrap.appendChild(orinCard);
  $('btnTalkOrin').addEventListener('click', () => openNpcDialogueModal('orin'));
  $('btnOrinClaim').addEventListener('click', () => {
    const claimed = claimOrinMilestone(S);
    if (!claimed.length) return;
    save();
    sfx.rare();
    toast('Dream Gift Claimed', claimed.map((c) => c.name).join(', '));
    renderActiveView();
  });
}

function openNpcDialogueModal(npcId) {
  const res = advanceNpcDialogue(S, npcId);
  if (!res) return;
  save();
  sfx.click();
  const box = $('modalBox');
  box.innerHTML = `<div>
    <div style="display:flex;gap:12px;align-items:center;margin-bottom:10px;">
      <div class="npc-portrait" style="flex-shrink:0;"><img src="${res.npc.portrait}" alt="${esc(res.npc.name)}"></div>
      <div>
        <div class="hud-font" style="font-size:11px;color:var(--meadow-dark);">CHAPTER ${res.chapter}/${res.totalChapters}</div>
        <h2 id="modalTitle" class="pixel-h" style="font-size:1.3rem;">${esc(res.npc.name)}</h2>
        <div class="muted-note" style="font-size:11.5px;">${esc(res.entry.title)}</div>
      </div>
    </div>
    <p class="npc-quote">“${esc(res.entry.speech)}”</p>
    ${res.unlockedTab ? `<div class="seal-stamp" style="background:var(--meadow-mid);margin-bottom:8px;">New Lore Tablet Unlocked!</div>` : ''}
    ${res.unlockedCharmId && CHARMS[res.unlockedCharmId] ? `<div class="seal-stamp" style="background:var(--gold);color:var(--ink);margin-bottom:8px;">Gift: ${esc(CHARMS[res.unlockedCharmId].name)}!</div>` : ''}
    <button type="button" class="px-btn wood block" id="btnNpcClose">Farewell</button>
  </div>`;
  openModal();
  $('btnNpcClose').addEventListener('click', () => {
    sfx.click();
    closeModal();
    renderActiveView();
  });
}

function openEpilogueOathModal() {
  const box = $('modalBox');
  box.innerHTML = `<div>
    <div class="hud-font" style="font-size:11px;color:var(--meadow-dark);text-align:center;">CROWN OF THE OLD GROVE UNLOCKED</div>
    <h2 id="modalTitle" class="pixel-h" style="font-size:1.35rem;text-align:center;margin:4px 0 8px;">Choose Your Oath Upon the Canopy</h2>
    <p style="font-size:13px;">The Elder Antler Guardian steps aside before the First Root-Seal. Swear your Oath for Aethelgard to claim the Sylvan Kingsoul and final Lore Tablet XV.</p>
    <div class="oath-grid" id="oathChoices"></div>
  </div>`;
  const oWrap = $('oathChoices');
  EPILOGUE_OATHS.forEach((o) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'parchment-inset';
    btn.style.textAlign = 'left';
    btn.style.cursor = 'pointer';
    btn.innerHTML = `<div style="font-weight:700;color:var(--meadow-dark);">${esc(o.title)}</div>
      <div class="hud-font" style="font-size:11px;margin:2px 0;">${esc(o.subtitle)}</div>
      <div style="font-size:12px;">${esc(o.lore)}</div>`;
    btn.addEventListener('click', () => {
      const res = chooseEpilogueOath(S, o.id);
      if (!res.ok) return;
      save();
      closeModal();
      sfx.win();
      toast(o.title, 'Sylvan Kingsoul & Tablet XV unlocked!');
      renderActiveView();
    });
    oWrap.appendChild(btn);
  });
  openModal({ locked: true });
}

function renderQuestsPane() {
  const claimedCount = S.questsClaimed.length;
  $('questSummary').textContent = `${claimedCount}/${QUESTS.length} Claimed`;
  const list = $('questList');
  list.innerHTML = '';

  QUESTS.forEach((q) => {
    const p = q.prog(S);
    const done = p >= q.target;
    const claimed = S.questsClaimed.includes(q.id);
    const card = document.createElement('div');
    card.className = 'bounty-card' + (done ? ' done' : '');
    card.innerHTML = `<div>
      <div style="font-weight:700;">${esc(q.name)} <span class="hud-font" style="font-size:11px;color:var(--ink-muted);">(${p}/${q.target})</span></div>
      <div class="muted-note">${esc(q.desc)} | ${esc(q.rtext)}</div>
      <div class="px-bar" style="margin-top:5px;--bar-c:var(--meadow-mid);"><i style="width:${clamp((p / q.target) * 100, 0, 100)}%"></i></div>
    </div>`;
    if (claimed) {
      card.insertAdjacentHTML('beforeend', `<span class="seal-stamp" style="background:var(--meadow-mid);">${pxImg('check', 'sm')} Done</span>`);
    } else if (done) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'px-btn small green';
      btn.textContent = 'Claim';
      btn.addEventListener('click', () => {
        if (S.questsClaimed.includes(q.id)) return;
        S.questsClaimed.push(q.id);
        S.points += q.reward.points || 0;
        save();
        sfx.win();
        burstAtEl(btn, ['#ffe27a', '#4cab42'], 30);
        toast('Quest complete', `${q.name} (${q.rtext})`);
        renderActiveView();
      });
      card.appendChild(btn);
    }
    list.appendChild(card);
  });
}

$('subWildsExp').addEventListener('click', () => {
  sfx.click();
  wildsSubTab = 'expeditions';
  renderWilds();
});

$('subWildsNpc').addEventListener('click', () => {
  sfx.click();
  wildsSubTab = 'npcs';
  renderWilds();
});

$('subWildsPantheon').addEventListener('click', () => {
  sfx.click();
  wildsSubTab = 'pantheon';
  renderWilds();
});

$('subWildsQuests').addEventListener('click', () => {
  sfx.click();
  wildsSubTab = 'quests';
  renderWilds();
});

/* ---------------- TAB 3: GEAR, CHARM NOTCHES & CAMPFIRE ALCHEMY ---------------- */
function renderGear() {
  ensureRpgState(S);
  drawKnightToCanvas($('gearKnightCanvas'), S.cls, S.avatar, S.equipped);
  const curBlade = BLADE_RANKS[S.rpg.bladeRank || 0] || BLADE_RANKS[0];
  const bladeEl = $('gearBladeLabel');
  if (bladeEl) bladeEl.textContent = `${curBlade.name} (+${curBlade.atkBonus} ATK)`;

  // Charm Notches Bench
  const usedNotches = getUsedNotches(S);
  const maxNotches = getMaxNotches(S);
  $('charmNotchCount').textContent = `${usedNotches}/${maxNotches} Notches`;
  const nRow = $('notchRow');
  nRow.innerHTML = '';
  for (let i = 0; i < maxNotches; i++) {
    const pip = document.createElement('span');
    pip.className = 'notch-pip' + (i < usedNotches ? ' used' : '');
    nRow.appendChild(pip);
  }
  const existingSyn = $('charmNotchesCard').querySelector('.synergy-strip');
  if (existingSyn) existingSyn.remove();
  const synergies = getActiveSynergies(S);
  if (synergies.length > 0) {
    const synBox = document.createElement('div');
    synBox.className = 'synergy-strip';
    synBox.innerHTML = `<div class="hud-font" style="font-size:11px;color:var(--meadow-dark);">ACTIVE CHARM SYNERGIES</div>` +
      synergies.map((sy) => `<div><strong>${esc(sy.name)}:</strong> ${esc(sy.desc)}</div>`).join('');
    nRow.insertAdjacentElement('afterend', synBox);
  }
  const cGrid = $('charmGrid');
  cGrid.innerHTML = '';
  CHARM_KEYS.forEach((cid) => {
    const ch = CHARMS[cid];
    const owned = S.rpg.charmsOwned.includes(cid);
    const eqd = S.rpg.charmsEquipped.includes(cid);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'px-slot charm-slot' + (eqd ? ' active' : '');
    btn.disabled = !owned;
    btn.setAttribute('aria-pressed', String(eqd));
    btn.innerHTML = `${pxImg(owned ? ch.icon : 'lock', '')}
      <strong style="font-size:11.5px;">${owned ? esc(ch.name) : 'Locked Charm'}</strong>
      <span style="font-size:11px;">${owned ? esc(ch.desc) : esc(ch.source)}</span>
      <span class="hud-font" style="font-size:11px;color:${eqd ? 'var(--gold)' : 'var(--ink-muted)'};">${owned ? `${ch.notches} Notch${ch.notches > 1 ? 'es' : ''}${eqd ? ' · SET' : ''}` : `${ch.notches}N`}</span>`;
    if (owned) {
      btn.addEventListener('click', () => {
        const res = toggleCharm(S, cid);
        if (!res.ok) {
          toast('Notches full', `Need ${res.needed} free notch(es). Unequip another charm first.`);
          sfx.hurt();
          return;
        }
        save();
        sfx.click();
        renderActiveView();
      });
    }
    cGrid.appendChild(btn);
  });

  const dateKey = getLocalDateKey();
  const alcWrap = $('alchemyGrid');
  alcWrap.innerHTML = '';
  RECIPE_KEYS.forEach((rk) => {
    const r = RECIPES[rk];
    const owned = S.elixirs?.[rk] || 0;
    const canBrew = canBrewRecipe(S, rk);
    const costStr = Object.entries(r.cost).map(([el, req]) => `${req} ${ELEMENTS[el].stat} (${S.satchel?.[el] || 0})`).join(' + ');

    const card = document.createElement('div');
    card.className = 'recipe-card';
    card.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;">
      <strong style="display:inline-flex;align-items:center;gap:6px;">${pxImg(r.icon, 'sm')} ${esc(r.name)}</strong>
      <span class="hud-font" style="font-size:11px;color:var(--meadow-dark);">x${owned}</span>
    </div>
    <div style="font-size:12px;">${esc(r.desc)}</div>
    <div class="hud-font muted-note" style="font-size:11px;">Cost: ${esc(costStr)}</div>`;

    const rowBtns = document.createElement('div');
    rowBtns.style.display = 'flex';
    rowBtns.style.gap = '6px';

    const brewBtn = document.createElement('button');
    brewBtn.type = 'button';
    brewBtn.className = 'px-btn small green';
    brewBtn.style.flex = '1';
    brewBtn.disabled = !canBrew;
    brewBtn.textContent = 'Brew';
    brewBtn.addEventListener('click', () => {
      const res = brewElixir(S, rk, dateKey);
      if (!res.ok) return;
      save();
      sfx.brew();
      burstAtEl(brewBtn, [r.color, '#ffe27a'], 22);
      toast('Brewed', `${r.name} (x${res.count})`);
      renderActiveView();
    });
    rowBtns.appendChild(brewBtn);

    if (!r.battleOnly) {
      const useBtn = document.createElement('button');
      useBtn.type = 'button';
      useBtn.className = 'px-btn small gold';
      useBtn.disabled = owned <= 0;
      useBtn.textContent = 'Activate';
      useBtn.addEventListener('click', () => {
        const res = useTrailElixir(S, rk);
        if (!res.ok) return;
        save();
        sfx.heal();
        toast('Sunpetal Dew active', '+4.0% Rare/Legendary Lens luck for 2 captures');
        renderActiveView();
      });
      rowBtns.appendChild(useBtn);
    }

    card.appendChild(rowBtns);
    alcWrap.appendChild(card);
  });

  const wrap = $('gearList');
  wrap.innerHTML = '';
  EL_KEYS.forEach((k) => {
    const e = ELEMENTS[k];
    const st = S.elements[k];
    const maxT = unlockedTier(st.level);

    const group = document.createElement('div');
    group.className = 'gear-group';
    group.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;">
      <strong style="color:${e.color};display:inline-flex;align-items:center;gap:6px;">${pxImg(e.icon, 'sm')} ${e.name} (${e.stat})</strong>
      <span class="hud-font muted-note" style="font-size:11px;">Lv ${st.level}</span>
    </div>`;

    const tg = document.createElement('div');
    tg.className = 'tier-grid';
    for (let t = 1; t <= 3; t++) {
      const un = maxT >= t;
      const eqd = S.equipped[k] === t;
      const d = document.createElement('button');
      d.type = 'button';
      d.className = 'px-slot' + (eqd ? ' active' : '');
      d.disabled = !un;
      d.setAttribute('aria-pressed', String(eqd));
      d.innerHTML = `${pxImg(e.gicon[t - 1], '')}
        <span style="font-size:12px;font-weight:700;">${e.gear[t - 1]}</span>
        ${un ? `<span class="hud-font" style="font-size:11px;">+${TIER_BONUS[t - 1]} ${e.stat}${eqd ? ' WORN' : ''}</span>` : `<span class="hud-font" style="font-size:11px;">Lv ${TIER_REQ[t - 1]}</span>`}`;
      if (un) {
        d.addEventListener('click', () => {
          S.equipped[k] = S.equipped[k] === t ? 0 : t;
          sfx.click();
          save();
          renderActiveView();
          burstAtEl(d, [e.color, '#ffe27a'], 18);
        });
      }
      tg.appendChild(d);
    }
    group.appendChild(tg);

    if (maxT >= 1) {
      const perkRow = document.createElement('div');
      perkRow.className = 'perk-row';
      Object.values(GEAR_PERKS[k]).forEach((perk) => {
        const isSel = (S.gearPerks?.[k] || Object.keys(GEAR_PERKS[k])[0]) === perk.key;
        const pb = document.createElement('button');
        pb.type = 'button';
        pb.className = 'perk-btn' + (isSel ? ' sel' : '');
        pb.innerHTML = `<div style="font-weight:700;">${esc(perk.name)}</div><div class="muted-note" style="font-size:11px;">${esc(perk.desc)}</div>`;
        pb.addEventListener('click', () => {
          setGearPerk(S, k, perk.key);
          sfx.click();
          save();
          keepFocus(renderGear);
        });
        perkRow.appendChild(pb);
      });
      group.appendChild(perkRow);
    }

    wrap.appendChild(group);
  });
}

/* ---------------- TAB 4: HERBARIUM, PHOTO CODEX & LORE TABLETS ---------------- */
function renderCodex() {
  ensureRpgState(S);
  const prog = getHerbariumProgress(S);
  const loreCount = S.rpg.loreUnlocked.length;
  $('codexCount').textContent = `${prog.discovered}/${prog.total} Plates | ${loreCount}/${LORE_TABLETS.length} Lore`;

  const isPlates = codexSubTab === 'plates';
  const isPhotos = codexSubTab === 'photos';
  const isLore = codexSubTab === 'lore';
  $('subCodexPlates').className = `px-btn small ${isPlates ? 'wood' : 'ghost'}`;
  $('subCodexPhotos').className = `px-btn small ${isPhotos ? 'wood' : 'ghost'}`;
  $('subCodexLore').className = `px-btn small ${isLore ? 'wood' : 'ghost'}`;
  $('codexPlatesWrap').classList.toggle('hidden', !isPlates);
  $('codexPhotosWrap').classList.toggle('hidden', !isPhotos);
  $('codexLoreWrap').classList.toggle('hidden', !isLore);
  $('codexFilters').classList.toggle('hidden', isLore);

  if (isLore) {
    const lWrap = $('loreList');
    lWrap.innerHTML = '';
    LORE_TABLETS.forEach((tab) => {
      const unlocked = S.rpg.loreUnlocked.includes(tab.id);
      const card = document.createElement('div');
      card.className = 'tablet-card' + (unlocked ? ' unlocked' : '');
      card.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;">
          <strong style="font-family:var(--font-display);font-size:15px;">Tablet ${esc(tab.roman)}: ${unlocked ? esc(tab.title) : 'Unmarked Moss-Stone'}</strong>
          <span class="hud-font muted-note" style="font-size:11px;">${unlocked ? esc(tab.source) : 'Locked'}</span>
        </div>
        ${unlocked
          ? `<div class="npc-quote">“${esc(tab.quote)}”</div><p style="font-size:12.5px;">${esc(tab.text)}</p>`
          : `<p class="muted-note" style="font-size:12px;margin-top:4px;">Seek lore along ${esc(tab.source)}.</p>`}`;
      lWrap.appendChild(card);
    });
    return;
  }

  const filtersWrap = $('codexFilters');
  filtersWrap.innerHTML = '';
  [{ key: 'all', label: 'All' }, ...EL_KEYS.map((k) => ({ key: k, label: ELEMENTS[k].name.split(/[\s,]+/)[0] }))].forEach((fd) => {
    const b = document.createElement('button');
    b.type = 'button';
    const sel = codexFilter === fd.key;
    b.className = 'seg-btn' + (sel ? ' sel' : '');
    b.setAttribute('aria-pressed', String(sel));
    b.textContent = fd.label;
    b.addEventListener('click', () => {
      sfx.click();
      codexFilter = fd.key;
      renderCodex();
    });
    filtersWrap.appendChild(b);
  });

  if (isPlates) {
    const grid = $('herbariumGrid');
    grid.innerHTML = '';
    HERBARIUM.filter((sp) => codexFilter === 'all' || sp.el === codexFilter).forEach((sp) => {
      const entry = S.herbarium?.[sp.id] || null;
      const disc = Boolean(entry);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `px-slot plate-slot ${sp.tier}` + (disc ? ' active' : '');
      card.setAttribute('aria-label', disc ? `${sp.name}, discovered ${entry.count} times` : `Undiscovered ${sp.tier} plate`);
      card.innerHTML = `<img class="px-ico xl" src="${getSpeciesPlateDataURL(sp.id, disc, 3)}" alt="${disc ? esc(sp.name) : 'Undiscovered plate'}">
        <span style="font-size:12px;font-weight:700;line-height:1.15;">${disc ? esc(sp.name) : '???'}</span>
        <span class="hud-font" style="font-size:11px;color:${disc ? 'var(--gold)' : 'var(--ink-muted)'};">${disc ? `Found x${entry.count}` : sp.tier.toUpperCase()}</span>`;
      card.addEventListener('click', () => {
        sfx.click();
        openHerbariumPlateModal(sp, entry);
      });
      grid.appendChild(card);
    });
    return;
  }

  const filtered = [...S.finds].reverse().filter((f) => codexFilter === 'all' || f.el === codexFilter);
  $('codexEmpty').style.display = filtered.length ? 'none' : 'block';
  const g = $('codexGrid');
  g.innerHTML = '';
  filtered.forEach((f) => {
    const e = ELEMENTS[f.el];
    const c = document.createElement('button');
    c.type = 'button';
    c.className = 'photo-card';
    c.innerHTML = `${f.thumb ? `<img class="photo" loading="lazy" src="${esc(f.thumb)}" alt="${esc(f.name)}">` : `<div style="height:110px;display:grid;place-items:center;background:var(--parchment-light);">${pxImg(e.icon, 'lg')}</div>`}
      <div style="padding:8px;">
        <div style="font-weight:700;font-size:13px;">${esc(f.name)}</div>
        <div class="hud-font" style="font-size:11px;color:${e.color};margin-top:2px;">+${f.xp} ${e.stat} | ${esc(f.rarity)}</div>
        <div class="muted-note" style="font-size:11px;">${esc(f.date)}</div>
      </div>`;
    c.addEventListener('click', () => {
      sfx.click();
      openCodexDetailModal(f);
    });
    g.appendChild(c);
  });
}

$('subCodexPlates').addEventListener('click', () => {
  sfx.click();
  codexSubTab = 'plates';
  renderCodex();
});

$('subCodexPhotos').addEventListener('click', () => {
  sfx.click();
  codexSubTab = 'photos';
  renderCodex();
});

$('subCodexLore').addEventListener('click', () => {
  sfx.click();
  codexSubTab = 'lore';
  renderCodex();
});

function openHerbariumPlateModal(sp, entry) {
  const e = ELEMENTS[sp.el];
  const disc = Boolean(entry);
  const mastery = entry ? (entry.count >= 6 ? 3 : entry.count >= 3 ? 2 : 1) : 0;
  const stars = Array.from({ length: 3 }, (_, i) => pxImg(i < mastery ? 'star' : 'lock', 'sm')).join(' ');
  const box = $('modalBox');
  box.innerHTML = `<div style="text-align:center;">
    <div class="hud-font" style="font-size:11px;color:${e.color};">${esc(e.name)} | ${sp.tier.toUpperCase()}</div>
    <h2 id="modalTitle" class="pixel-h" style="font-size:1.35rem;margin:6px 0;">${disc ? esc(sp.name) : 'Undiscovered Species'}</h2>
    <img class="px-ico" style="width:64px;height:64px;margin:8px auto;" src="${getSpeciesPlateDataURL(sp.id, disc, 4)}" alt="${disc ? esc(sp.name) : 'Undiscovered silhouette'}">
    <div style="margin:6px 0;">${stars}</div>
    <p style="margin:8px 0 14px;">${disc ? esc(sp.note) : `Search sunlit trails for ${e.name.toLowerCase()} specimens (often active around ${sp.timeHint}).`}</p>
    <div class="hud-font muted-note" style="font-size:11px;margin-bottom:14px;">${disc ? `Sightings: ${entry.count} | First: ${esc(entry.firstDate)}` : 'Not logged yet'}</div>
    <button type="button" class="px-btn wood block" id="btnPlateClose">Close Plate</button>
  </div>`;
  openModal();
  $('btnPlateClose').addEventListener('click', () => {
    sfx.click();
    closeModal();
  });
}

function openCodexDetailModal(find) {
  const e = ELEMENTS[find.el];
  const byCamera = find.method ? find.method !== 'forage' : Boolean(find.thumb);
  const sourceDesc = describeFindSource(
    byCamera,
    find.method === 'ai'
      ? { method: 'ai', label: find.aiLabel || 'nature', score: find.aiScore }
      : { method: find.method }
  );
  const box = $('modalBox');
  box.innerHTML = `<div style="text-align:center;">
    <div class="hud-font" style="font-size:11px;color:${e.color};">${esc(find.rarity).toUpperCase()} SPECIMEN</div>
    <h2 id="modalTitle" class="pixel-h" style="font-size:1.35rem;margin:6px 0;">${esc(find.name)}</h2>
    ${find.thumb ? `<img class="find-thumb photo" src="${esc(find.thumb)}" alt="${esc(find.name)}">` : `<div style="margin:12px 0;">${pxImg(e.icon, 'xl')}</div>`}
    <div class="hud-font" style="font-size:11px;color:${e.color};">+${find.xp} ${e.stat} XP | Logged ${esc(find.date)}</div>
    <p style="margin:10px 0 16px;">${sourceDesc}</p>
    <button type="button" class="px-btn wood block" id="btnCodexClose">Close</button>
  </div>`;
  openModal();
  $('btnCodexClose').addEventListener('click', () => {
    sfx.click();
    closeModal();
  });
}

/* ---------------- TAB 5: HERO, SANCTUARY & BACKUP ---------------- */
function renderHeroArtwork() {
  const c = CLASSES[S.cls];
  const stage = $('heroVisualStage');
  const isPortrait = heroViewMode === 'portrait';
  $('btnHeroViewPortrait').classList.toggle('sel', isPortrait);
  $('btnHeroViewPortrait').setAttribute('aria-pressed', String(isPortrait));
  $('btnHeroViewKnight').classList.toggle('sel', !isPortrait);
  $('btnHeroViewKnight').setAttribute('aria-pressed', String(!isPortrait));

  if (isPortrait) {
    stage.innerHTML = `<div class="portrait-box" style="width:128px;height:128px;"><img src="${c.portrait}" alt="${c.name}"></div>`;
  } else {
    stage.innerHTML = '<div class="knight-stage" style="width:184px;"><canvas id="heroKnightCanvas" width="160" height="144"></canvas></div>';
    drawKnightToCanvas($('heroKnightCanvas'), S.cls, S.avatar, S.equipped);
  }
}

$('btnHeroViewPortrait').addEventListener('click', () => {
  sfx.click();
  heroViewMode = 'portrait';
  renderHeroArtwork();
});

$('btnHeroViewKnight').addEventListener('click', () => {
  sfx.click();
  heroViewMode = 'knight';
  renderHeroArtwork();
});

function renderHero() {
  const c = CLASSES[S.cls];
  renderHeroArtwork();
  $('heroName').textContent = S.name;
  $('heroTitle').textContent = heroTitle();
  $('heroMeta').textContent = `${c.name} (${S.pronouns}) | Finds: ${S.stats.finds} | Best Variety: ${(S.streak && S.streak.best) || 0}x`;
  $('allocBadge').textContent = S.points > 0 ? `(${S.points})` : '';
  $('btnAlloc').disabled = S.points <= 0;

  const g = $('statGrid');
  g.innerHTML = '';
  EL_KEYS.forEach((k) => {
    const e = ELEMENTS[k];
    const row = document.createElement('div');
    row.className = 'stat-row';
    row.innerHTML = `${pxImg(e.icon, '')}
      <div><strong style="color:${e.color}">${e.stat}</strong> <span class="muted-note">${e.name}${c.el === k ? ' (+15 Class)' : ''}</span></div>
      <div class="hud-font" style="font-weight:700;">${statOf(k)}</div>`;
    g.appendChild(row);
  });

  const luck = wisLuckShift(S);
  const maxSt = maxStreakFor(S);
  ensureRpgState(S);
  const blade = BLADE_RANKS[S.rpg.bladeRank || 0] || BLADE_RANKS[0];
  const oath = EPILOGUE_OATHS.find((o) => o.id === S.rpg.epilogueOath);
  $('heroRelicCard').innerHTML = `<div class="panel-head"><h3 class="pixel-h" style="font-size:1.1rem;">Relic: ${esc(c.item)}</h3><span class="hud-font" style="font-size:11px;color:var(--meadow-dark);">${esc(c.passiveTitle)}</span></div>
    <p>${esc(c.passiveDesc)}</p>
    <div class="parchment-inset" style="margin-top:8px;font-size:12px;display:grid;gap:4px;">
      <div style="display:flex;justify-content:space-between;"><span>Weapon</span><strong class="hud-font">${esc(blade.name)} (+${blade.atkBonus})</strong></div>
      <div style="display:flex;justify-content:space-between;"><span>Amber Shards &amp; Notches</span><strong class="hud-font">${S.rpg.shards} Shards · ${getUsedNotches(S)}/${getMaxNotches(S)}N</strong></div>
      <div style="display:flex;justify-content:space-between;"><span>WIS Lens Luck</span><strong class="hud-font">+${luck.toFixed(1)}%</strong></div>
      <div style="display:flex;justify-content:space-between;"><span>Max Trail Variety</span><strong class="hud-font">${maxSt}x</strong></div>
      ${oath ? `<div style="display:flex;justify-content:space-between;color:var(--meadow-dark);"><span>Canopy Oath</span><strong>${esc(oath.badgeTitle)}</strong></div>` : ''}
    </div>`;

  const sanc = getSanctuaryProgress(S);
  $('sanctuaryStageLabel').textContent = sanc.stageName;
  const cal = S.calendar || { currentStreak: 0, bestStreak: 0, restGraceAvailable: true };
  const dayWord = cal.currentStreak === 1 ? 'day' : 'days';
  $('walkStreakSummary').innerHTML = `<div style="display:flex;justify-content:space-between;"><span>Walk Streak</span><strong>${cal.currentStreak} ${dayWord} (Best ${cal.bestStreak}d)</strong></div>
    <div style="display:flex;justify-content:space-between;margin-top:4px;"><span>Campfire Rest Grace</span><strong>${cal.restGraceAvailable ? 'Ready (1 missed day safe)' : 'Recharges at 3d streak'}</strong></div>`;

  const compDefs = [
    { key: 'fireflies', ico: 'spark', name: 'Grove Fireflies', req: '2 Finds' },
    { key: 'fox', ico: 'fox', name: 'Hearth Red Fox', req: '6 Herbarium or Briar' },
    { key: 'owl', ico: 'owl', name: 'Lantern Barn Owl', req: '12 Herbarium or Glade' },
    { key: 'fawn', ico: 'fawn', name: 'Elder Forest Fawn', req: '20 Herbarium or Crown' },
  ];
  const compWrap = $('companionGrid');
  compWrap.innerHTML = '';
  compDefs.forEach((cd) => {
    const un = sanc.companions.includes(cd.key);
    const el = document.createElement('div');
    el.className = 'companion-pill' + (un ? ' unlocked' : '');
    el.innerHTML = `${pxImg(un ? cd.ico : 'lock', '')}<div><div style="font-weight:700;">${cd.name}</div><div class="muted-note" style="font-size:11px;">${un ? 'At Glade' : cd.req}</div></div>`;
    compWrap.appendChild(el);
  });
}

$('btnAlloc').addEventListener('click', () => {
  if (S.points > 0) {
    sfx.click();
    openAllocModal();
  }
});

let allocTmp = null;
function openAllocModal() {
  allocTmp = { pts: S.points, add: { bark: 0, leaf: 0, stone: 0, bloom: 0, fungus: 0 } };
  renderAllocModal();
  openModal();
}

function renderAllocModal() {
  const box = $('modalBox');
  const rows = EL_KEYS.map((k) => {
    const e = ELEMENTS[k];
    return `<div class="stat-row">
      ${pxImg(e.icon, '')}
      <div><strong style="color:${e.color}">${e.stat}</strong> <span class="hud-font" style="font-size:11px;">${statOf(k) + allocTmp.add[k]}${allocTmp.add[k] ? ` (+${allocTmp.add[k]})` : ''}</span></div>
      <div class="alloc-btns">
        <button type="button" data-k="${k}" data-d="-1" ${allocTmp.add[k] <= 0 ? 'disabled' : ''}>-</button>
        <button type="button" data-k="${k}" data-d="1" ${allocTmp.pts <= 0 ? 'disabled' : ''}>+</button>
      </div>
    </div>`;
  }).join('');

  box.innerHTML = `<h2 id="modalTitle" class="pixel-h" style="font-size:1.25rem;">Allocate Stat Points</h2>
    <p style="margin:6px 0 12px;">Remaining: <strong class="hud-font">${allocTmp.pts}</strong> pts. Raises HP, Skill Damage, Guard &amp; Trial power.</p>
    <div class="stat-grid">${rows}</div>
    <div style="display:flex;gap:8px;margin-top:14px;">
      <button type="button" class="px-btn ghost" id="btnAllocCancel" style="flex:1;">Cancel</button>
      <button type="button" class="px-btn green" id="btnAllocDone" style="flex:2;">Confirm</button>
    </div>`;

  box.querySelectorAll('.alloc-btns button').forEach((b) => {
    b.addEventListener('click', () => {
      const k = b.dataset.k;
      const d = +b.dataset.d;
      if (d > 0 && allocTmp.pts > 0) { allocTmp.add[k]++; allocTmp.pts--; }
      else if (d < 0 && allocTmp.add[k] > 0) { allocTmp.add[k]--; allocTmp.pts++; }
      sfx.click();
      renderAllocModal();
    });
  });

  $('btnAllocCancel').addEventListener('click', () => {
    sfx.click();
    closeModal();
  });

  $('btnAllocDone').addEventListener('click', () => {
    EL_KEYS.forEach((k) => { S.alloc[k] += allocTmp.add[k]; });
    S.points = allocTmp.pts;
    save();
    closeModal();
    sfx.level();
    renderActiveView();
  });
}

$('btnShareCard').addEventListener('click', () => {
  const c = renderChronicleCardCanvas(S, {
    streakDays: S.calendar?.currentStreak || 0,
    heroImg: getCachedArtImage(HERO_SPRITES[S.cls] || HERO_SPRITES.oak),
    bgImg: getCachedArtImage('art/px-glade-day.png'),
  });
  if (!c) return;
  const a = document.createElement('a');
  a.download = `verdant-knight-${String(S.name || 'chronicle').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
  a.href = c.toDataURL('image/png');
  a.click();
  sfx.win();
  toast('Walk Chronicle saved', 'PNG card downloaded');
});

$('btnExportSave').addEventListener('click', () => {
  save();
  saveTextFile(`verdant-knight-save-${getLocalDateKey()}.json`, exportSaveJSON(S));
  sfx.click();
  if (!nativeApp) toast('Save exported', 'Keep this JSON file safe');
});

$('btnImportSave').addEventListener('click', () => $('heroImportFile').click());
$('heroImportFile').addEventListener('change', (e) => {
  const f = e.target.files?.[0];
  e.target.value = '';
  handleJsonFileImport(f);
});

/* ---------------- Progression, Vision Classification & Harvest ---------------- */
let pendingLevelUps = 0;
function addXP(elKey, amt, { deferSave = false } = {}) {
  const result = applyElementXP(S, elKey, amt);
  if (result.leveled) {
    pendingLevelUps += result.levelsGained;
    sfx.level();
    const e = ELEMENTS[elKey];
    burst(innerWidth / 2, innerHeight / 2, [e.color, '#ffe27a', '#4cab42', '#ffffff'], 64, 7);
    toast(`${e.name} Lv ${result.newLevel}`, `+${result.levelsGained * 2} stat pts`);
    result.newlyUnlockedTiers.forEach((tierNum, idx) => {
      scheduleTimer(() => toast(`Tier ${['I', 'II', 'III'][tierNum - 1]} Unlocked`, e.gear[tierNum - 1]), 650 + idx * 450);
    });
  }
  if (!deferSave) save();
}

function maybeOpenAlloc() {
  if (pendingLevelUps > 0 && S.points > 0 && $('modalWrap').classList.contains('hidden')) {
    pendingLevelUps = 0;
    openAllocModal();
  }
}

let textureSampleCanvas = null;
function getTextureRgba48(canvas) {
  if (canvas && canvas.width === 48 && canvas.height === 48) {
    return canvas.getContext('2d').getImageData(0, 0, 48, 48).data;
  }
  if (!textureSampleCanvas) {
    textureSampleCanvas = document.createElement('canvas');
    textureSampleCanvas.width = 48;
    textureSampleCanvas.height = 48;
  }
  const sctx = textureSampleCanvas.getContext('2d');
  sctx.clearRect(0, 0, 48, 48);
  if (canvas) {
    sctx.drawImage(canvas, 0, 0, canvas.width || 48, canvas.height || 48, 0, 0, 48, 48);
  }
  return sctx.getImageData(0, 0, 48, 48).data;
}

/** Photo Log thumbnails: large enough to recognise, small enough for hundreds per save. */
const THUMB_SIZE = 144;

function processCapturedDataUrl(dataUrl) {
  if (!dataUrl) return;
  const img = new Image();
  img.onload = () => {
    if (!img.width || !img.height) return;
    const side = Math.min(img.width, img.height);
    const sx = (img.width - side) / 2;
    const sy = (img.height - side) / 2;

    const drawSquare = (size) => {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
      return canvas;
    };
    const rgba = drawSquare(48).getContext('2d').getImageData(0, 0, 48, 48).data;
    const photoHash = computeImageAHash(rgba, 48, 48);
    let thumb = null;
    try { thumb = drawSquare(THUMB_SIZE).toDataURL('image/jpeg', 0.72); } catch (err) {}

    let aiDataUrl = dataUrl;
    try { aiDataUrl = drawSquare(256).toDataURL('image/jpeg', 0.9); } catch (err) {}

    runScan(
      'lens',
      () => vision.classify({ rgba48: rgba, dataUrl: aiDataUrl, waitMs: 25000 }),
      (classification) => {
        const nameIt = () => showNameFindModal({ thumb, photoHash });
        if (classification.needsName) {
          nameIt();
          return;
        }
        if (!classification.accepted) {
          showRejectedFindModal({ thumb, classification, nameIt });
          return;
        }
        completeFind(classification.elKey, thumb, true, classification, photoHash);
      }
    );
  };
  img.onerror = () => toast('Unreadable image', 'The Realm could not decode that photo.');
  img.src = dataUrl;
}

function openFieldLens() {
  openLiveLensModal({
    modalBox: $('modalBox'),
    openModal,
    closeModal,
    onCaptureDataUrl: processCapturedDataUrl,
    onChooseFileFallback: () => $('fileInput').click(),
    async classifyPreviewFrame(canvas, dataUrl) {
      if (!vision.canPreview) {
        return { accepted: true, text: vision.ready ? 'Hold steady, then capture' : 'Capture, then name your find' };
      }
      const res = await vision.classify({ rgba48: getTextureRgba48(canvas), dataUrl });
      if (res.accepted) return { accepted: true, text: `${ELEMENTS[res.elKey].name}: ${res.label}` };
      return { accepted: false, text: res.topLabel ? `Looks like: ${res.topLabel}` : 'Move closer to bark, leaves, stone, flowers or fungi' };
    },
    sfx,
  });
}

$('harvestBtn').addEventListener('click', () => {
  sfx.click();
  openFieldLens();
});

$('fileInput').addEventListener('change', (e) => {
  const f = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!f) return;
  if (navigator.vibrate) navigator.vibrate([100, 50, 100]);

  const rd = new FileReader();
  rd.onerror = () => toast('Unreadable photo', 'Please try another image file.');
  rd.onload = () => processCapturedDataUrl(rd.result);
  rd.readAsDataURL(f);
});

$('btnForage').addEventListener('click', () => {
  const dateKey = getLocalDateKey();
  if (!consumeForageCharge(S, dateKey).ok) {
    toast('No Forages Left', 'Take 2 Field Lens photos to refill Camp Forage.');
    renderTrail();
    return;
  }
  sfx.click();
  const elKey = pick(EL_KEYS);
  runScan(
    'forage',
    () => null,
    () => completeFind(elKey, null, false, { method: 'forage' }, null)
  );
});

async function runScan(mode, cb, onDone) {
  const isLens = mode === 'lens';
  $('scanText').textContent = isLens ? 'Classifying on-device' : 'Foraging nearby undergrowth';
  $('scanDots').textContent = '.';
  $('scanZone').classList.remove('hidden');
  $('harvestBtn').disabled = true;
  $('btnForage').disabled = true;

  let dots = 0;
  const iv = setInterval(() => {
    dots = (dots + 1) % 3;
    $('scanDots').textContent = '.'.repeat(1 + dots);
  }, 200);

  const minDelayMs = prefersReducedMotion() ? 150 : isLens ? 480 : 320;
  let result;
  let failed = false;
  try {
    const [, out] = await Promise.all([
      new Promise((r) => setTimeout(r, minDelayMs)),
      Promise.resolve().then(() => cb()),
    ]);
    result = out;
  } catch (err) {
    failed = true;
    console.warn('Harvest scan error:', err);
  } finally {
    clearInterval(iv);
    $('scanZone').classList.add('hidden');
    $('harvestBtn').disabled = false;
    $('btnForage').disabled = S ? getRemainingForages(S, getLocalDateKey()) <= 0 : false;
  }
  if (!failed && typeof onDone === 'function') {
    onDone(result);
  }
}

function completeFind(elKey, thumb, byCamera, classification, photoHash) {
  const dateKey = getLocalDateKey();
  const timeOfDay = getTimeOfDay();
  const daily = ensureDailyState(S, dateKey);

  let duplicate = false;
  if (byCamera && photoHash) {
    duplicate = checkAndRecordPhotoHash(S, photoHash, dateKey).duplicate;
  }

  const rarity = rollRarityForHarvest(byCamera && !duplicate ? 'lens' : 'forage', S, Math.random, elKey);
  if (byCamera && !duplicate && (S.trailBuffs?.sunpetalCharges || 0) > 0) {
    S.trailBuffs.sunpetalCharges -= 1;
  }

  const species = matchSpeciesForHarvest(elKey, rarity.key, classification?.label, timeOfDay, Math.random, S.herbarium);
  const herbDiscovery = recordHerbariumDiscovery(S, species, rarity.key, dateKey);

  let streakRes = null;
  if (byCamera && !duplicate) {
    streakRes = updateTrailStreak(S, elKey);
    daily.bestStreak = Math.max(daily.bestStreak, streakRes.count);
  }

  const baseXp = Math.round(34 * rarity.mult);
  const xpResult = computeHarvestXP(baseXp, {
    byCamera,
    aiMatched: classification && classification.method === 'ai',
    streakCount: byCamera && streakRes ? streakRes.count : 1,
    isClassElement: CLASSES[S.cls].el === elKey,
    duplicate,
  });

  const shortDate = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  S.finds.push({
    el: elKey,
    speciesId: species.id,
    name: species.name,
    rarity: rarity.key,
    xp: xpResult.finalXp,
    thumb,
    method: classification ? classification.method : byCamera ? 'fallback' : 'forage',
    aiLabel: classification?.label || null,
    aiScore: Number.isFinite(classification?.score) ? classification.score : null,
    date: shortDate,
  });

  S.stats.finds++;
  if (byCamera) S.stats.camFinds++;
  else S.stats.forages++;

  daily.finds += 1;
  if (byCamera && !duplicate) {
    daily.lensFinds += 1;
    rechargeForageFromLens(S, dateKey);
  }
  daily.elCounts[elKey] = (daily.elCounts[elKey] || 0) + 1;
  recordDailyWalkActivity(S, dateKey);

  let pouchGain = 0;
  if (!duplicate) {
    pouchGain = addSatchelCharges(S, elKey, 1).gained;
  }

  const baseShards = duplicate ? 4 : byCamera ? 14 : 8;
  const rarityShards = rarity.key === 'legendary' ? 14 : rarity.key === 'rare' ? 8 : rarity.key === 'uncommon' ? 3 : 0;
  const shardGain = addShards(
    S,
    Math.round((baseShards + rarityShards) * (hasCharm(S, 'wayward_compass') ? 1.3 : 1))
  );
  claimOrinMilestone(S);

  if (rarity.key === 'legendary' || rarity.key === 'rare') sfx.rare();
  else sfx.find();

  addXP(elKey, xpResult.finalXp, { deferSave: true });
  save();

  worldRenderer.spawnBurst(144, 108, [ELEMENTS[elKey].color, '#ffe27a'], 16, -1.0);
  showFindModal({ elKey, species, herbDiscovery, xpResult, rarity, thumb, byCamera, classification, streakRes, duplicate, pouchGain, shardGain });
  renderActiveView();
}

function showFindModal({ elKey, species, herbDiscovery, xpResult, rarity, thumb, byCamera, classification, streakRes, duplicate, pouchGain, shardGain = 0 }) {
  const e = ELEMENTS[elKey];
  const box = $('modalBox');
  const sourceNote = duplicate
    ? 'Duplicate frame detected today: 35% Field Study XP granted.'
    : describeFindSource(byCamera, classification);
  const bonusChips = xpResult.bonuses.map((b) => `<span class="status-tag">${esc(b.label)}</span>`).join('');
  const newPlateTag = herbDiscovery.isNew
    ? `<div class="seal-stamp" style="background:var(--meadow-mid);margin:6px auto;">NEW HERBARIUM PLATE (${herbDiscovery.discoveredCount}/${herbDiscovery.totalCount})</div>`
    : `<div class="hud-font muted-note" style="font-size:11px;margin:4px 0;">Plate Sighting x${herbDiscovery.count}</div>`;

  box.innerHTML = `<div style="text-align:center;">
    <div class="hud-font" style="font-size:11px;color:${e.color};">${rarity.name.toUpperCase()} SPECIMEN</div>
    <h2 id="modalTitle" class="pixel-h" style="font-size:1.4rem;margin:4px 0;">${esc(species.name)}</h2>
    ${newPlateTag}
    <div style="display:flex;justify-content:center;align-items:center;gap:12px;margin:10px 0;">
      <img class="px-ico" style="width:64px;height:64px;border:3px solid var(--ink);background:var(--parchment-inset);padding:4px;" src="${getSpeciesPlateDataURL(species.id, true, 4)}" alt="${esc(species.name)}">
      ${thumb ? `<img class="photo" style="width:112px;height:112px;object-fit:cover;border:3px solid var(--ink);" src="${esc(thumb)}" alt="Your photo">` : ''}
    </div>
    <p style="font-size:13px;margin-bottom:8px;">${esc(species.note)}</p>
    <div class="hud-font" style="font-size:12px;color:${e.color};">+${xpResult.finalXp} ${e.stat} XP ${pouchGain ? `| +${pouchGain} ${e.stat} Pouch` : ''} ${shardGain ? `| +${shardGain} Shards` : ''}</div>
    <div class="status-tags" style="justify-content:center;margin:8px 0;">${bonusChips}</div>
    ${streakRes?.heldByGrace ? '<div class="hud-font" style="font-size:11px;color:var(--meadow-dark);">Leaf Cloak preserved your streak!</div>' : ''}
    <div class="muted-note" style="margin:6px 0 14px;font-size:11.5px;">${sourceNote}</div>
    <button type="button" class="px-btn green block" id="btnFindOk">Store in Herbarium</button>
  </div>`;

  openModal({ locked: true });
  const mc = $('modalBox').getBoundingClientRect();
  burst(mc.left + mc.width / 2, mc.top + mc.height / 2, [e.color, '#ffe27a', '#ffffff'], rarity.key === 'legendary' ? 68 : 34, 6);

  $('btnFindOk').addEventListener('click', () => {
    sfx.click();
    closeModal();
    scheduleTimer(maybeOpenAlloc, 180);
  });
}

/** Without the model, the walker says what they found. Pays no AI bonus. */
function showNameFindModal({ thumb, photoHash }) {
  const box = $('modalBox');
  box.innerHTML = `<div style="text-align:center;">
    <h2 id="modalTitle" class="pixel-h" style="font-size:1.35rem;margin:4px 0 10px;">What did you find?</h2>
    ${thumb ? `<img class="find-thumb photo" src="${esc(thumb)}" alt="Your photo">` : ''}
    <div class="name-grid" id="nameChoices"></div>
    <button type="button" class="px-btn ghost block" id="btnNameCancel">None of these</button>
  </div>`;
  EL_KEYS.forEach((k) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'px-btn small wood';
    btn.dataset.el = k;
    btn.innerHTML = `${pxImg(ELEMENTS[k].icon, 'sm')} ${esc(ELEMENTS[k].name)}`;
    btn.addEventListener('click', () => {
      closeModal();
      completeFind(k, thumb, true, { method: 'named' }, photoHash);
    });
    $('nameChoices').appendChild(btn);
  });
  openModal();
  $('btnNameCancel').addEventListener('click', () => {
    sfx.click();
    closeModal();
  });
}

function showRejectedFindModal({ thumb, classification, nameIt }) {
  sfx.hurt();
  const box = $('modalBox');
  const reasonNote = describeRejectedFind(classification);
  // The model leaned towards nature but was unsure, so the player may overrule it.
  const canName = classification?.reason === 'low-confidence';
  const confidenceTag = Number.isFinite(classification?.foragingProb) && classification?.method === 'ai'
    ? `Nature Match: ${Math.round(classification.foragingProb * 100)}%`
    : 'No XP or Shards Awarded';

  box.innerHTML = `<div style="text-align:center;">
    <div class="hud-font" style="font-size:11px;color:var(--crimson);">FIELD LENS REJECTED</div>
    <h2 id="modalTitle" class="pixel-h" style="font-size:1.35rem;margin:4px 0;">No Foraging Specimen Detected</h2>
    <div style="display:flex;justify-content:center;align-items:center;gap:12px;margin:10px 0;">
      <img class="px-ico" style="width:64px;height:64px;border:3px solid var(--crimson);background:var(--parchment-inset);padding:4px;" src="${getPixelIconDataURL('lock', 4)}" alt="No specimen">
      ${thumb ? `<img class="photo" style="width:112px;height:112px;object-fit:cover;border:3px solid var(--ink);" src="${esc(thumb)}" alt="Your photo">` : ''}
    </div>
    <p style="font-size:13px;margin-bottom:8px;">${reasonNote}</p>
    <div class="hud-font" style="font-size:11px;color:var(--ink-muted);margin-bottom:10px;">${esc(confidenceTag)} | Tip: Look for tree bark, green leaves, wild stones, blossoms, or fungi (or use Camp Forage).</div>
    <div style="display:flex;gap:8px;">
      <button type="button" class="px-btn green" id="btnRejectRetry" style="flex:1;">Retake Specimen</button>
      <button type="button" class="px-btn wood" id="btnRejectClose" style="flex:1;">Return to Glade</button>
    </div>
    ${canName ? '<button type="button" class="px-btn ghost small block" id="btnRejectName" style="margin-top:8px;">It is a specimen: name it myself</button>' : ''}
  </div>`;

  openModal();
  $('btnRejectRetry').addEventListener('click', () => {
    sfx.click();
    closeModal();
    openFieldLens();
  });
  $('btnRejectClose').addEventListener('click', () => {
    sfx.click();
    closeModal();
  });
  $('btnRejectName')?.addEventListener('click', () => {
    sfx.click();
    closeModal();
    nameIt();
  });
}

/* ---------------- Boot Static Pixel Icons & Initial Screen ---------------- */
(function boot() {
  $('icoCamMain').src = getPixelIconDataURL('camera', 2);
  $('icoForageMain').src = getPixelIconDataURL('forage', 2);
  ['trail', 'wilds', 'gear', 'codex', 'hero'].forEach((k) => {
    $('navIco-' + k).src = getPixelIconDataURL(k, 2);
  });

  const elRow = $('titleElements');
  if (elRow) {
    elRow.innerHTML = EL_KEYS.map((k) => {
      const e = ELEMENTS[k];
      return `<span class="el-badge-sq">${pxImg(e.icon, 'sm')} ${e.stat} ${e.name.split(/[\s,]+/)[0]}</span>`;
    }).join('');
  }

  syncTitleButtons();
  show('scr-title');
})();
