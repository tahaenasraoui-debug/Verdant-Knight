/**
 * Interactive Parchment Map of Aethelgard & Pantheon of the Old Grove UI renderers
 * for The Verdant Knight: Songs of Aethelgard.
 */
import { ELEMENTS, SEASONS, getEffectiveSeason, totalLevel } from './game-logic.js';
import {
  CHARMS,
  MAP_SANCTUARY_POS,
  PANTHEON_BINDINGS,
  REALM_REGIONS,
  hasCharm,
} from './rpg-lore.js';
import {
  EXPEDITIONS,
  computePlayerMaxHP,
  createDailyHuntExpedition,
} from './expedition-logic.js';
import { getPixelIconDataURL } from './pixel-art.js';

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function pxImg(key, cls = 'sm', alt = '') {
  return `<img class="px-ico ${cls}" src="${getPixelIconDataURL(key, 2)}" alt="${esc(alt)}">`;
}

export function renderAethelgardMap(
  container,
  state,
  { selectedRegionId, dateKey, onSelectRegion, onEmbarkDelve, onDirectBoss, onDailyHunt }
) {
  if (!container) return;
  container.innerHTML = '';

  const sealed = Array.isArray(state?.trialsCompleted) ? state.trialsCompleted : [];
  const dailyDone = Boolean(state?.daily?.huntCleared);
  const dailyHunt = createDailyHuntExpedition(state, dateKey);
  const heroHP = computePlayerMaxHP(state);

  const frontierReg = REALM_REGIONS.find((r) => !sealed.includes(r.id)) || REALM_REGIONS[REALM_REGIONS.length - 1];
  const activeReg = REALM_REGIONS.find((r) => r.id === selectedRegionId) || frontierReg;
  const activeExp = EXPEDITIONS.find((e) => e.id === activeReg.id);
  const hasCompass = hasCharm(state, 'wayward_compass');
  const season = SEASONS[getEffectiveSeason(state)];

  // 1. Compact Daily Wildwood Hunt Strip
  const huntCard = document.createElement('div');
  huntCard.className = 'exp-card' + (dailyDone ? ' sealed' : '');
  huntCard.innerHTML = `<div class="boss-thumb"><img src="${dailyHunt.sprite}" alt="${esc(dailyHunt.bossName)}"></div>
    <div>
      <div class="pixel-h" style="font-size:15px;">${esc(dailyHunt.name)}</div>
      <div class="muted-note">${dailyHunt.hp} HP | Scales to Lv ${totalLevel(state)} (Your HP ${heroHP})</div>
      <div class="hud-font" style="font-size:11px;color:var(--meadow-dark);margin-top:3px;">${dailyDone ? 'Rematch: 15' : 'Reward: +1 pt + 35'} ${ELEMENTS[dailyHunt.featuredEl].stat} XP + Amber Shards</div>
    </div>`;
  const huntBtn = document.createElement('button');
  huntBtn.type = 'button';
  huntBtn.className = `px-btn small ${dailyDone ? 'ghost' : 'gold'}`;
  huntBtn.textContent = dailyDone ? 'Spar Again' : 'Hunt Boss';
  huntBtn.addEventListener('click', () => onDailyHunt?.());
  huntCard.appendChild(huntBtn);
  container.appendChild(huntCard);

  // 2. Interactive Parchment Cartography Map of Aethelgard
  const pointsAll = [MAP_SANCTUARY_POS, ...REALM_REGIONS.map((r) => r.mapPos)];
  const pathSegments = [];
  for (let i = 0; i < pointsAll.length - 1; i++) {
    const a = pointsAll[i];
    const b = pointsAll[i + 1];
    const regB = REALM_REGIONS[i];
    const lit = i === 0 || sealed.includes(REALM_REGIONS[i - 1].id);
    pathSegments.push(
      `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${lit ? '#6b3e1e' : '#9c8662'}" stroke-width="3.5" stroke-dasharray="6 5" opacity="${lit ? 0.92 : 0.45}"/>`
    );
    if (!lit && !sealed.includes(regB.id) && regB.order > frontierReg.order + 1 && !hasCompass) {
      pathSegments.push(
        `<ellipse cx="${b.x}" cy="${b.y}" rx="42" ry="26" fill="#d8c39b" opacity="0.58"/>`
      );
    }
  }

  const mapWrap = document.createElement('div');
  mapWrap.className = 'atlas-map-wrap';
  mapWrap.innerHTML = `<svg class="atlas-svg" viewBox="0 0 600 236" role="img" aria-label="Parchment map of Aethelgard">
      <rect width="600" height="236" fill="#e8d6b3"/>
      <rect x="6" y="6" width="588" height="224" fill="none" stroke="#8c5a34" stroke-width="2" stroke-dasharray="4 3"/>
      <path d="M 18 190 Q 140 165, 240 205 T 580 185 L 580 230 L 18 230 Z" fill="#dcc59b" opacity="0.65"/>
      <path d="M 190 50 L 230 22 L 265 48 L 305 18 L 348 52 L 385 26 L 425 56" fill="none" stroke="#9e825e" stroke-width="2"/>
      <path d="M 455 180 Q 495 145, 535 190" fill="none" stroke="#6f9bb8" stroke-width="4" opacity="0.45"/>
      <text x="20" y="26" font-family="Silkscreen, monospace" font-size="10" fill="#5e3518">REALM OF AETHELGARD</text>
      <text x="20" y="40" font-family="Silkscreen, monospace" font-size="8.5" fill="#7a5735">${esc(season.name.toUpperCase())} · ${sealed.length}/5 SEALS</text>
      <g transform="translate(556,28)">
        <circle r="13" fill="#f6e7c1" stroke="#6b3e1e" stroke-width="2"/>
        <polygon points="0,-10 3,-3 10,0 3,3 0,10 -3,3 -10,0 -3,-3" fill="#8c4b1e"/>
        <text x="-3" y="-15" font-family="Silkscreen, monospace" font-size="7" fill="#5e3518">N</text>
      </g>
      <circle cx="${MAP_SANCTUARY_POS.x}" cy="${MAP_SANCTUARY_POS.y}" r="8" fill="#4cab42" stroke="#24140e" stroke-width="2"/>
      <text x="${MAP_SANCTUARY_POS.x - 32}" y="${MAP_SANCTUARY_POS.y + 20}" font-family="Silkscreen, monospace" font-size="8" fill="#2b5e27">GLADE HEARTH</text>
      ${pathSegments.join('')}
    </svg>`;

  REALM_REGIONS.forEach((reg) => {
    const isSealed = sealed.includes(reg.id);
    const isSel = reg.id === activeReg.id;
    const isFrontier = reg.id === frontierReg.id;
    const pin = document.createElement('button');
    pin.type = 'button';
    pin.className = `atlas-pin${isSel ? ' sel' : ''}${isSealed ? ' sealed' : ''}${isFrontier ? ' frontier' : ''}`;
    pin.style.left = `${((reg.mapPos.x / 600) * 100).toFixed(2)}%`;
    pin.style.top = `${((reg.mapPos.y / 236) * 100).toFixed(2)}%`;
    pin.setAttribute('aria-label', `${reg.name}${isSealed ? ' (Sealed)' : ''}`);
    pin.innerHTML = `<span class="pin-num">${isSealed ? '★' : reg.order}</span><span class="pin-lbl">${esc(reg.name.replace(/^Region [IVX]+:\s*/, ''))}</span>`;
    pin.addEventListener('click', () => onSelectRegion?.(reg.id));
    mapWrap.appendChild(pin);
  });
  container.appendChild(mapWrap);

  // 3. Selected Region Briefing & Launch Card
  const isSealed = sealed.includes(activeReg.id);
  const charmReward = CHARMS[activeReg.bossReward.charmId];
  const card = document.createElement('div');
  card.className = 'exp-card' + (isSealed ? ' sealed' : '');
  card.innerHTML = `<div class="boss-thumb"><img src="${activeExp.sprite}" alt="${esc(activeExp.bossName)}"></div>
    <div>
      <div class="pixel-h" style="font-size:15px;">${esc(activeReg.name)}</div>
      <div class="hud-font" style="font-size:11px;color:var(--meadow-dark);margin:2px 0;">${esc(activeReg.subtitle)} | Vanguard: ${esc(activeReg.skirmish.name)} | Guardian: ${esc(activeExp.bossName)}</div>
      <div class="muted-note" style="font-size:12px;">${esc(activeReg.loreIntro)}</div>
      <div class="hud-font" style="font-size:11px;color:var(--ink-muted);margin-top:4px;">Rec Power ${activeExp.recommendedPower} | Reward: ${activeExp.seal} (+${activeReg.bossReward.shards} Shards${charmReward ? ` + ${charmReward.name}` : ''})</div>
    </div>`;

  const acts = document.createElement('div');
  acts.style.display = 'grid';
  acts.style.gap = '6px';
  if (isSealed) {
    const stamp = document.createElement('span');
    stamp.className = 'seal-stamp';
    stamp.innerHTML = `${pxImg('check', 'sm')} Sealed`;
    acts.appendChild(stamp);
  }
  const delveBtn = document.createElement('button');
  delveBtn.type = 'button';
  delveBtn.className = `px-btn small ${isSealed ? 'ghost' : 'green'}`;
  delveBtn.textContent = 'Embark 4-Node Delve';
  delveBtn.addEventListener('click', () => onEmbarkDelve?.(activeReg.id));
  acts.appendChild(delveBtn);

  const directBtn = document.createElement('button');
  directBtn.type = 'button';
  directBtn.className = `px-btn small ${isSealed ? 'wood' : 'red'}`;
  directBtn.textContent = isSealed ? 'Rematch Boss' : 'Direct Boss';
  directBtn.addEventListener('click', () => onDirectBoss?.(activeReg.id));
  acts.appendChild(directBtn);

  card.appendChild(acts);
  container.appendChild(card);
}

export function renderPantheonPanel(
  container,
  state,
  { pantheonRun, selectedBindings, onToggleBinding, onStartPantheon, onFightNext, onBenchRest, onAbandon }
) {
  if (!container) return;
  container.innerHTML = '';

  const best = state?.rpg?.pantheonBest || 0;
  const cleared = Boolean(state?.rpg?.pantheonCleared);
  const clearedBindings = Array.isArray(state?.rpg?.pantheonBindingsCleared) ? state.rpg.pantheonBindingsCleared : [];

  const header = document.createElement('div');
  header.className = 'parchment-inset';
  header.style.marginBottom = '10px';
  header.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
      <div>
        <div class="hud-font" style="font-size:11px;color:var(--meadow-dark);">ENDGAME BOSS GAUNTLET</div>
        <h3 class="pixel-h" style="font-size:1.25rem;">Pantheon of the Old Grove</h3>
      </div>
      <span class="seal-stamp" style="background:${cleared ? 'var(--gold)' : 'var(--wood-mid)'};color:${cleared ? 'var(--ink)' : 'var(--parchment-light)'};">${cleared ? 'Crowned 5/5' : `Best ${best}/5`}</span>
    </div>
    <p class="muted-note" style="margin-top:4px;font-size:12.5px;">Face all five Guardians in sequence with carried HP and Soul. Wayfarer Benches await only after Guardian II and Guardian IV.</p>`;
  container.appendChild(header);

  if (pantheonRun) {
    const reg = REALM_REGIONS[pantheonRun.stage] || REALM_REGIONS[0];
    const exp = EXPEDITIONS.find((e) => e.id === reg.id);
    const ladderHtml = REALM_REGIONS.map((r, idx) => {
      const done = idx < pantheonRun.stage || (pantheonRun.atBench && idx <= pantheonRun.stage);
      const cur = !done && idx === pantheonRun.stage;
      return `<div class="delve-pip${done ? ' done' : cur ? ' active' : ''}">${r.order}. ${esc(r.name.replace(/^Region [IVX]+:\s*/, ''))}</div>`;
    }).join('');

    const runBox = document.createElement('div');
    runBox.innerHTML = `<div class="delve-steps" style="grid-template-columns:repeat(5,1fr);">${ladderHtml}</div>
      <div class="stat-tile" style="margin-bottom:10px;">
        <div style="display:flex;justify-content:space-between;">
          <strong>Run Vitals</strong>
          <span class="hud-font">${pantheonRun.hp}/${pantheonRun.maxHp} HP | ${pantheonRun.soul}/6 Soul</span>
        </div>
        ${pantheonRun.bindings.length ? `<div class="hud-font" style="font-size:11px;color:var(--crimson-dark);margin-top:4px;">Bindings: ${pantheonRun.bindings.map((b) => esc(PANTHEON_BINDINGS[b]?.name || b)).join(' · ')}</div>` : ''}
      </div>`;

    if (pantheonRun.atBench) {
      const benchWrap = document.createElement('div');
      benchWrap.className = 'parchment-inset';
      benchWrap.innerHTML = `<div class="hud-font" style="font-size:11px;color:var(--meadow-dark);">SANCTUARY BENCH</div>
        <p style="margin:4px 0 8px;">Before stepping toward Guardian ${pantheonRun.stage + 2}, take one respite beside the silver flame.</p>
        <div class="delve-choices">
          <button type="button" class="px-btn small green" id="btnPanBenchRest">Bind Wounds (Restore Full ${pantheonRun.maxHp} HP)</button>
          <button type="button" class="px-btn small gold" id="btnPanBenchSoul">Channel Vessel (+3 Soul toward Next Foe)</button>
        </div>`;
      runBox.appendChild(benchWrap);
      container.appendChild(runBox);
      container.querySelector('#btnPanBenchRest').addEventListener('click', () => onBenchRest?.('rest'));
      container.querySelector('#btnPanBenchSoul').addEventListener('click', () => onBenchRest?.('soul'));
      return;
    }

    const stageCard = document.createElement('div');
    stageCard.className = 'exp-card';
    stageCard.innerHTML = `<div class="boss-thumb"><img src="${exp.sprite}" alt="${esc(exp.bossName)}"></div>
      <div>
        <div class="pixel-h" style="font-size:15px;">Stage ${pantheonRun.stage + 1}/5: ${esc(exp.bossName)}</div>
        <div class="muted-note">${esc(exp.bossTitle)} | Base ${exp.hp} HP${pantheonRun.bindings.includes('ascended') ? ' (Ascended +35%)' : ''}</div>
      </div>
      <div style="display:grid;gap:6px;">
        <button type="button" class="px-btn small red" id="btnPanChallenge">Challenge Guardian</button>
        <button type="button" class="px-btn small ghost" id="btnPanAbandon">Retire</button>
      </div>`;
    runBox.appendChild(stageCard);
    container.appendChild(runBox);
    container.querySelector('#btnPanChallenge').addEventListener('click', () => onFightNext?.());
    container.querySelector('#btnPanAbandon').addEventListener('click', () => onAbandon?.());
    return;
  }

  // Binding Seals Selection Grid
  const bindWrap = document.createElement('div');
  bindWrap.className = 'binding-grid';
  Object.values(PANTHEON_BINDINGS).forEach((b) => {
    const active = selectedBindings.includes(b.id);
    const mastered = clearedBindings.includes(b.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `px-slot charm-slot${active ? ' active' : ''}`;
    btn.innerHTML = `<strong style="font-size:11.5px;">${esc(b.name)}</strong>
      <span style="font-size:11px;">${esc(b.desc)}</span>
      <span class="hud-font" style="font-size:11px;color:${active ? 'var(--gold)' : mastered ? 'var(--meadow-dark)' : 'var(--ink-muted)'};">${active ? 'CHAINED' : mastered ? 'MASTERED ★' : 'OPTIONAL'}</span>`;
    btn.addEventListener('click', () => onToggleBinding?.(b.id));
    bindWrap.appendChild(btn);
  });
  container.appendChild(bindWrap);

  const launchBtn = document.createElement('button');
  launchBtn.type = 'button';
  launchBtn.className = 'px-btn gold block';
  launchBtn.id = 'btnStartPantheon';
  launchBtn.style.marginTop = '10px';
  launchBtn.textContent = selectedBindings.length
    ? `Enter Pantheon (${selectedBindings.length} Binding${selectedBindings.length === 1 ? '' : 's'})`
    : 'Enter Pantheon of the Old Grove (5 Bosses)';
  launchBtn.addEventListener('click', () => onStartPantheon?.());
  container.appendChild(launchBtn);
}
