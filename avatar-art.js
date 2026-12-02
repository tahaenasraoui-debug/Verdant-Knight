/**
 * Illustrated storybook knight renderer for The Verdant Knight.
 * Pure string output (no DOM access) so it runs in browsers and in Node tests.
 *
 * renderKnightSVG(avatar, opts)          full-body paper doll (viewBox 0 0 240 300)
 * renderKnightPortraitSVG(avatar, opts)  head-and-shoulders crop for medallions
 */

const INK = '#2a1d14';
const SW = 2.2;

const CLOTH = { oak: '#8b6a45', wind: '#4f8a55', earth: '#6f7d88', wild: '#a8577e', marrow: '#6f8a4a' };
const IRIS = { oak: '#7a5230', wind: '#3f8a4a', earth: '#4f6c88', wild: '#a0466e', marrow: '#62782f' };

const WOOD = '#8a5a33';
const WOOD_DK = '#5e3b20';
const LEAF = '#4a9a55';
const LEAF_DK = '#2a5e33';
const STONE = '#a3aeb8';
const STONE_DK = '#66737e';
const FUNGUS = '#8fad5c';
const FUNGUS_DK = '#55703a';
const GOLD = '#d9a93b';
const GOLD_HI = '#f4d77f';
const GOLD_DK = '#9c7420';

const HEX_RE = /^#[0-9a-fA-F]{6}$/;
let uid = 0;

export function shadeHex(hex, amt) {
  if (typeof hex !== 'string' || !HEX_RE.test(hex)) return hex;
  const n = parseInt(hex.slice(1), 16);
  const target = amt < 0 ? 0 : 255;
  const p = Math.min(1, Math.abs(amt));
  const mix = (c) => Math.round(c + (target - c) * p);
  const r = mix((n >> 16) & 255);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
}

const tier = (eq, k) => {
  const v = eq && Number.isInteger(eq[k]) ? eq[k] : 0;
  return Math.max(0, Math.min(3, v));
};

function path(d, fill, extra = '') {
  return `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round" stroke-linecap="round"${extra ? ' ' + extra : ''}/>`;
}

function line(d, color, width = 1.6, extra = '') {
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${extra ? ' ' + extra : ''}/>`;
}

function linGrad(id, top, bottom) {
  return `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>`;
}

function buildDefs(p, c) {
  return `<defs>
    <radialGradient id="${p}skin" cx="0.42" cy="0.34" r="0.75"><stop offset="0" stop-color="${shadeHex(c.skin, 0.14)}"/><stop offset="0.6" stop-color="${c.skin}"/><stop offset="1" stop-color="${shadeHex(c.skin, -0.14)}"/></radialGradient>
    ${linGrad(`${p}hair`, shadeHex(c.hair, 0.16), shadeHex(c.hair, -0.22))}
    ${linGrad(`${p}cloth`, shadeHex(c.cloth, 0.14), shadeHex(c.cloth, -0.22))}
    ${linGrad(`${p}wood`, '#a8744a', WOOD_DK)}
    ${linGrad(`${p}iron`, '#6e4a2c', '#3e2614')}
    ${linGrad(`${p}sylvan`, '#3f8a5a', '#1d4a30')}
    ${linGrad(`${p}leaf`, '#5fae66', LEAF_DK)}
    ${linGrad(`${p}leafdk`, '#3c7a45', '#1c3f24')}
    ${linGrad(`${p}stone`, '#dbe2e7', STONE_DK)}
    ${linGrad(`${p}basalt`, '#6b7682', '#2f3740')}
    ${linGrad(`${p}gold`, GOLD_HI, GOLD_DK)}
    ${linGrad(`${p}fungus`, '#b8cf86', FUNGUS_DK)}
    ${linGrad(`${p}boot`, '#5a3d27', '#2e1d10')}
    <radialGradient id="${p}amber" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stop-color="#ffe08a"/><stop offset="0.55" stop-color="#e8952a"/><stop offset="1" stop-color="#9c4e0c"/></radialGradient>
    <radialGradient id="${p}aegis" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stop-color="#c7dc95"/><stop offset="1" stop-color="#4c6a33"/></radialGradient>
    <radialGradient id="${p}aura" cx="0.5" cy="0.55" r="0.5"><stop offset="0" stop-color="#fff3c4" stop-opacity="0.55"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
  </defs>`;
}

/* ---------- back layers ---------- */
function capeLayer(p, leafT) {
  if (leafT === 2) {
    return `<g class="knight-cape">${path('M90,150 Q120,140 150,150 Q164,206 172,262 Q146,272 120,268 Q94,272 68,262 Q76,206 90,150Z', `url(#${p}leafdk)`)}
      ${line('M104,160 Q100,210 92,262', 'rgba(255,255,255,0.18)', 2)}${line('M136,160 Q140,210 148,262', 'rgba(0,0,0,0.18)', 2)}</g>`;
  }
  if (leafT === 3) {
    return `<g class="knight-cape">${path('M88,148 Q120,136 152,148 Q180,200 190,272 Q166,264 152,278 Q136,266 120,276 Q104,266 88,278 Q74,264 50,272 Q60,200 88,148Z', `url(#${p}leaf)`)}
      ${line('M120,152 L120,270', GOLD_HI, 1.8, 'opacity="0.85"')}
      ${line('M120,186 Q100,196 82,222 M120,186 Q140,196 158,222 M120,222 Q102,234 92,258 M120,222 Q138,234 148,258', GOLD_HI, 1.5, 'opacity="0.8"')}</g>`;
  }
  return '';
}

function hoodLayer(p, leafT) {
  if (leafT < 2) return '';
  const trim = leafT === 3 ? `stroke="${GOLD}"` : '';
  return `<path d="M70,112 Q64,38 120,34 Q176,38 170,112 Q172,140 152,152 L88,152 Q68,140 70,112Z" fill="url(#${p}leafdk)" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round"/>
    ${leafT === 3 ? `<path d="M76,110 Q72,46 120,42 Q168,46 164,110" fill="none" ${trim} stroke-width="2.4" stroke-linecap="round" opacity="0.9"/>` : ''}`;
}

function backHair(p, style) {
  const fill = `url(#${p}hair)`;
  if (style === 0) return path('M76,92 L164,92 Q166,122 156,132 L84,132 Q74,122 76,92Z', fill);
  if (style === 1) {
    return path('M73,92 Q66,118 80,136 Q88,128 94,140 Q106,130 120,138 Q134,130 146,140 Q152,128 160,138 Q174,118 167,92Z', fill);
  }
  if (style === 2) {
    return path('M150,58 Q194,58 192,112 Q190,152 168,176 Q178,144 168,114 Q160,88 144,74Z', fill) +
      path('M76,92 L164,92 Q164,120 156,128 L84,128 Q76,120 76,92Z', fill);
  }
  return '';
}

/* ---------- body ---------- */
function legs(p, barkT) {
  const trousers = '#4c4034';
  let out = '';
  out += `<rect x="99" y="224" width="19" height="40" rx="6" fill="${trousers}" stroke="${INK}" stroke-width="${SW}"/>`;
  out += `<rect x="122" y="224" width="19" height="40" rx="6" fill="${shadeHex(trousers, -0.1)}" stroke="${INK}" stroke-width="${SW}"/>`;
  if (barkT >= 1) {
    const g = barkT === 3 ? `url(#${p}sylvan)` : barkT === 2 ? `url(#${p}iron)` : `url(#${p}wood)`;
    out += path('M99,236 h19 v16 q-9.5,5 -19,0Z', g) + path('M122,236 h19 v16 q-9.5,5 -19,0Z', g);
    if (barkT === 3) out += line('M101,238 h15 M124,238 h15', GOLD_HI, 1.6);
  }
  out += path('M97,254 h22 v20 q0,6 -6,6 h-20 q-7,0 -7,-6 q0,-6 7,-7Z', `url(#${p}boot)`);
  out += path('M121,254 h22 v13 q7,1 7,7 q0,6 -7,6 h-16 q-6,0 -6,-6Z', `url(#${p}boot)`);
  out += line('M98,259 h20 M122,259 h20', 'rgba(255,255,255,0.22)', 1.6);
  return out;
}

function arms(p, c, leafT) {
  const sleeve = '#e3d6b8';
  let out = path('M93,158 Q76,164 74,190 L72,214 Q80,222 90,216 L94,192 Q97,176 100,166Z', sleeve);
  out += path('M147,158 Q164,164 166,190 L168,214 Q160,222 150,216 L146,192 Q143,176 140,166Z', shadeHex(sleeve, -0.06));
  if (leafT >= 1) {
    const g = `url(#${p}leaf)`;
    out += path('M74,194 L94,194 L92,214 Q82,219 72,213Z', g) + path('M146,194 L166,194 L168,213 Q158,219 148,214Z', g);
    out += line('M76,200 Q83,203 91,200 M75,207 Q82,210 90,207 M149,200 Q156,203 164,200 M150,207 Q157,210 165,207', '#cfe8b6', 1.3);
  }
  return out;
}

const TORSO = 'M92,156 Q120,146 148,156 L154,226 Q120,236 86,226Z';

function torso(p, c, barkT) {
  let out = '';
  if (barkT === 0) {
    out += path(TORSO, `url(#${p}cloth)`);
    out += path('M108,152 L120,172 L132,152 Q120,148 108,152Z', '#efe4c8');
    out += line('M90,214 Q120,224 150,214', shadeHex(c.cloth, 0.3), 1.6, 'opacity="0.7"');
  } else if (barkT === 1) {
    out += path(TORSO, `url(#${p}wood)`);
    out += path('M108,152 L120,170 L132,152 Q120,148 108,152Z', '#efe4c8');
    out += line('M120,172 L120,212', WOOD_DK, 2);
    out += line('M114,178 L126,184 M126,178 L114,184 M114,190 L126,196 M126,190 L114,196 M114,202 L126,208 M126,202 L114,208', '#e9d3a6', 1.3);
    out += line('M98,170 Q100,196 96,218 M142,170 Q140,196 144,218', 'rgba(60,35,15,0.45)', 1.4);
    out += `<ellipse cx="92" cy="161" rx="14" ry="10" fill="url(#${p}wood)" stroke="${INK}" stroke-width="${SW}"/><ellipse cx="148" cy="161" rx="14" ry="10" fill="url(#${p}wood)" stroke="${INK}" stroke-width="${SW}"/>`;
    out += line('M83,160 Q92,156 101,160 M139,160 Q148,156 157,160', 'rgba(255,230,190,0.5)', 1.4);
  } else if (barkT === 2) {
    out += path(TORSO, `url(#${p}iron)`);
    out += line('M90,186 Q120,196 150,186 M88,206 Q120,216 152,206', '#2a170a', 1.8);
    out += line('M120,156 L120,226', 'rgba(255,220,170,0.25)', 1.6);
    [[100, 172], [140, 172], [98, 194], [142, 194], [97, 214], [143, 214]].forEach(([x, y]) => {
      out += `<circle cx="${x}" cy="${y}" r="2.2" fill="${GOLD}" stroke="${INK}" stroke-width="0.8"/>`;
    });
    out += path('M76,166 Q78,148 96,150 Q104,160 100,172 Q88,176 76,166Z', `url(#${p}iron)`);
    out += path('M164,166 Q162,148 144,150 Q136,160 140,172 Q152,176 164,166Z', `url(#${p}iron)`);
    out += line('M80,162 Q88,156 98,158 M160,162 Q152,156 142,158', GOLD, 1.4);
  } else {
    out += path(TORSO, `url(#${p}sylvan)`);
    out += `<path d="${TORSO}" fill="none" stroke="${GOLD}" stroke-width="1.6" transform="translate(120 190) scale(0.9) translate(-120 -190)" opacity="0.85"/>`;
    out += line('M96,200 Q120,210 144,200', GOLD, 1.5, 'opacity="0.8"');
    out += path('M120,172 L128,182 L120,194 L112,182Z', `url(#${p}gold)`);
    out += `<path d="M120,175.5 L125,182 L120,190 L115,182Z" fill="#3fd17a" stroke="${INK}" stroke-width="0.9"/>`;
    out += path('M94,158 Q70,146 62,166 Q72,168 78,174 Q86,166 96,170Z', `url(#${p}sylvan)`);
    out += path('M146,158 Q170,146 178,166 Q168,168 162,174 Q154,166 144,170Z', `url(#${p}sylvan)`);
    out += line('M67,165 Q78,153 93,160 M173,165 Q162,153 147,160', GOLD, 1.8);
    out += line('M70,162 Q82,158 92,162 M170,162 Q158,158 148,162', GOLD_HI, 1.2);
  }
  return out;
}

function mantle(p, leafT) {
  if (leafT !== 1) return '';
  return path('M88,156 Q120,140 152,156 Q151,168 142,166 Q136,174 128,168 Q120,176 112,168 Q104,174 98,166 Q89,168 88,156Z', `url(#${p}leaf)`) +
    line('M104,158 L104,166 M120,154 L120,166 M136,158 L136,166', '#cfe8b6', 1.2);
}

function beltAndSash(p, eq, cls) {
  let out = '';
  if (tier(eq, 'fungus') >= 1) {
    out += path('M140,154 L151,162 L98,230 L86,221Z', `url(#${p}fungus)`);
    out += [[136, 168], [124, 184], [112, 199], [100, 214]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#eaf5c4"/>`).join('');
  }
  out += path('M87,214 Q120,224 153,214 L154,224 Q120,234 86,224Z', '#4e3420');
  out += `<rect x="113" y="216" width="14" height="11" rx="2" fill="url(#${p}gold)" stroke="${INK}" stroke-width="1.4"/><rect x="117" y="219" width="6" height="5" rx="1" fill="#4e3420"/>`;
  if (cls === 'marrow' && tier(eq, 'fungus') === 0) {
    out += path('M134,222 h14 v12 q-7,5 -14,0Z', '#7a5a3a');
    out += `<path d="M137,229 q4,-6 8,0Z" fill="#c9d98f" stroke="${INK}" stroke-width="0.9"/><rect x="140.2" y="229" width="1.6" height="3" fill="#efe4c8"/>`;
  }
  return out;
}

function scarf(eq, cls) {
  if (cls !== 'wind' || tier(eq, 'leaf') !== 0) return '';
  return path('M102,146 Q120,160 138,146 L140,156 Q120,170 100,156Z', LEAF) +
    path('M128,160 Q148,172 152,196 L142,194 Q140,176 122,164Z', LEAF_DK);
}

/* ---------- head ---------- */
function head(p, c, av) {
  let out = '';
  out += path('M111,134 h18 v20 q-9,6 -18,0Z', shadeHex(c.skin, -0.12));
  out += `<ellipse cx="80" cy="104" rx="7" ry="10" fill="${c.skin}" stroke="${INK}" stroke-width="${SW}"/><ellipse cx="160" cy="104" rx="7" ry="10" fill="${c.skin}" stroke="${INK}" stroke-width="${SW}"/>`;
  out += line('M80,99 Q77,104 80,110 M160,99 Q163,104 160,110', shadeHex(c.skin, -0.3), 1.4);
  out += path('M78,96 Q78,52 120,50 Q162,52 162,96 Q162,128 141,141 Q120,152 99,141 Q78,128 78,96Z', `url(#${p}skin)`);
  out += `<ellipse cx="96" cy="119" rx="7" ry="4" fill="#e8746b" opacity="0.32"/><ellipse cx="144" cy="119" rx="7" ry="4" fill="#e8746b" opacity="0.32"/>`;
  [[103, 105], [137, 105]].forEach(([x, y]) => {
    out += `<ellipse cx="${x}" cy="${y}" rx="5.6" ry="7.2" fill="${INK}"/>`;
    out += `<ellipse cx="${x}" cy="${y + 1.2}" rx="4" ry="5.4" fill="${c.iris}"/>`;
    out += `<circle cx="${x - 1.8}" cy="${y - 2.6}" r="1.9" fill="#fff"/><circle cx="${x + 1.9}" cy="${y + 2.2}" r="0.95" fill="#fff" opacity="0.9"/>`;
  });
  out += line('M95.5,100 Q103,94 110.5,99.5 M129.5,99.5 Q137,94 144.5,100', INK, 2.6);
  out += line('M95,90 Q103,85 111,89 M129,89 Q137,85 145,90', shadeHex(c.hair, -0.25), 3);
  out += line('M120.5,110 Q118,116 121.5,118.5', shadeHex(c.skin, -0.32), 1.8);
  out += line('M113,125 Q120,130.5 127,125', '#7a3b2e', 2);
  out += paint(av.paint);
  return out;
}

function paint(kind) {
  if (kind === 1) return line('M88,112 l11,2 M89,118 l10,1 M141,114 l11,-2 M142,119 l10,-1', '#6b4a2a', 2.8, 'opacity="0.75"');
  if (kind === 2) {
    const leaf = (x, y) => `<path d="M${x},${y} q6,-6 12,0 q-6,6 -12,0Z" fill="#2e7d3f" opacity="0.85"/>`;
    return leaf(87, 116) + leaf(141, 116) + line('M92,116 h3 M146,116 h3', '#a8d89a', 0.9);
  }
  if (kind === 3) return line('M100,113 v8 M140,113 v8 M114,108 h12', '#e2ddd3', 2.4, 'opacity="0.9"');
  return '';
}

function frontHair(p, c, style) {
  const fill = `url(#${p}hair)`;
  const shine = line('M96,62 Q112,54 130,56', shadeHex(c.hair, 0.4), 3, 'opacity="0.6"');
  if (style === 0) {
    let out = path('M78,100 Q74,50 120,47 Q166,50 162,100 Q158,78 142,70 Q130,66 121,76 Q118,66 104,70 Q86,78 78,100Z', fill);
    out += path('M79,94 Q73,112 84,126 L91,120 Q85,108 87,94Z', fill) + path('M161,94 Q167,112 156,126 L149,120 Q155,108 153,94Z', fill);
    [84, 156].forEach((x) => {
      for (let i = 0; i < 5; i++) {
        out += `<ellipse cx="${x}" cy="${128 + i * 10}" rx="6.4" ry="6.8" fill="${fill}" stroke="${INK}" stroke-width="1.8"/>`;
      }
      out += `<rect x="${x - 5}" y="176" width="10" height="6" rx="2" fill="url(#${p}gold)" stroke="${INK}" stroke-width="1.2"/>`;
      out += path(`M${x - 4},182 L${x},194 L${x + 4},182Z`, fill);
    });
    return out + shine;
  }
  if (style === 1) {
    return path('M73,102 Q71,48 120,44 Q169,48 167,102 L157,88 L151,99 L143,82 L135,97 L127,80 L119,95 L111,80 L103,97 L95,82 L87,99 L80,89Z', fill) +
      path('M76,96 Q69,112 77,124 Q79,112 83,104Z', fill) + path('M164,96 Q171,112 163,124 Q161,112 157,104Z', fill) + shine;
  }
  if (style === 2) {
    return path('M78,100 Q74,50 120,46 Q164,48 162,94 Q150,72 128,72 Q110,74 98,92 Q90,86 78,100Z', fill) +
      path('M146,58 q10,-6 14,4 q-8,4 -14,-4Z', `url(#${p}gold)`) + shine;
  }
  return path('M80,94 Q80,52 120,50 Q160,52 160,94 Q156,74 140,68 Q120,62 100,68 Q84,74 80,94Z', fill) +
    line('M96,64 l2,6 M108,58 l1,7 M122,56 l0,7 M136,58 l-1,7 M148,64 l-2,6', shadeHex(c.hair, -0.3), 1.4) + shine;
}

/* ---------- accessories ---------- */
function bloomGear(p, eq, cls) {
  const t = tier(eq, 'bloom');
  let out = '';
  if (t === 0 && cls === 'wild') {
    out += line('M109,152 Q120,166 131,152', '#5e3b20', 1.5);
    out += path('M120,164 q6,6 0,12 q-6,-6 0,-12Z', '#8a5a33') + line('M120,164 q-3,-5 1,-8', '#3f8a4a', 1.6);
  }
  if (t === 1) {
    out += line('M109,152 Q120,166 131,152', '#5e3b20', 1.5);
    out += `<circle cx="120" cy="170" r="6.5" fill="#f1c94a" stroke="${INK}" stroke-width="1.6"/>`;
    out += line('M120,163.5 v-3 M120,176.5 v3 M113.5,170 h-3 M126.5,170 h3 M115,165 l-2,-2 M125,165 l2,-2 M115,175 l-2,2 M125,175 l2,2', '#c98d1a', 1.2);
  }
  if (t >= 2) {
    out += line('M108,152 Q120,166 132,152', GOLD_DK, 1.6);
    out += `<circle cx="120" cy="170" r="8" fill="url(#${p}gold)" stroke="${INK}" stroke-width="1.6"/>`;
    out += `<ellipse cx="120" cy="170" rx="4.6" ry="5.6" fill="url(#${p}amber)"/><circle cx="118.4" cy="167.6" r="1.3" fill="#fff" opacity="0.9"/>`;
  }
  if (t === 3) {
    out += line('M82,84 Q120,70 158,84', GOLD_DK, 5.2);
    out += line('M82,84 Q120,70 158,84', GOLD_HI, 2.6);
    out += `<path d="M110,76 q-6,-6 0,-10 q4,4 0,10Z M130,76 q6,-6 0,-10 q-4,4 0,10Z" fill="#4a9a55" stroke="${INK}" stroke-width="1"/>`;
    [[120, 73, 5.2]].forEach(([x, y, r]) => {
      out += `<circle cx="${x}" cy="${y}" r="${r}" fill="#e05a8c" stroke="${INK}" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="1.8" fill="${GOLD_HI}"/>`;
    });
    out += `<circle cx="96" cy="79" r="2.6" fill="#ee84ba" stroke="${INK}" stroke-width="0.9"/><circle cx="144" cy="79" r="2.6" fill="#ee84ba" stroke="${INK}" stroke-width="0.9"/>`;
  }
  return out;
}

function weapon(p, eq) {
  const t = tier(eq, 'stone');
  if (t === 1) {
    return `<rect x="150" y="203" width="18" height="5.5" rx="2" fill="${WOOD_DK}" stroke="${INK}" stroke-width="1.6"/>` +
      path('M154.5,203 L159,168 L163.5,203Z', `url(#${p}stone)`) + line('M159,172 L159,200', 'rgba(255,255,255,0.55)', 1.1) +
      `<circle cx="159" cy="233" r="3.6" fill="${WOOD_DK}" stroke="${INK}" stroke-width="1.4"/>`;
  }
  if (t === 2) {
    let out = `<rect x="156" y="166" width="6" height="66" rx="2" fill="url(#${p}wood)" stroke="${INK}" stroke-width="1.6"/>`;
    out += path('M146,152 L159,145 L172,152 L172,170 L159,178 L146,170Z', `url(#${p}basalt)`);
    [[159, 150], [167, 156], [167, 166], [159, 172], [151, 166], [151, 156]].forEach(([x, y]) => {
      out += `<circle cx="${x}" cy="${y}" r="1.7" fill="#c9d2d9"/>`;
    });
    return out + line('M150,155 L157,151', 'rgba(255,255,255,0.4)', 1.4);
  }
  if (t === 3) {
    let out = path('M154,206 L154,94 L159,80 L164,94 L164,206Z', `url(#${p}stone)`);
    out += line('M159,88 L159,200', 'rgba(70,84,96,0.6)', 1.3);
    out += line('M156.5,120 l2,-3 l2,3 M156.5,142 l2,-3 l2,3 M156.5,164 l2,-3 l2,3', GOLD, 1.2);
    out += `<rect x="142" y="203" width="34" height="7.5" rx="3" fill="url(#${p}gold)" stroke="${INK}" stroke-width="1.6"/>`;
    out += `<rect x="156" y="210" width="6" height="18" fill="#4e3420" stroke="${INK}" stroke-width="1.2"/>`;
    out += `<circle cx="159" cy="233" r="4.6" fill="url(#${p}gold)" stroke="${INK}" stroke-width="1.4"/>`;
    return out;
  }
  return '';
}

function shield(p, eq, cls) {
  const t = tier(eq, 'fungus');
  if (t === 2) {
    return path('M48,172 Q70,163 92,172 L90,202 Q86,226 70,240 Q54,226 50,202Z', `url(#${p}fungus)`) +
      line('M54,176 Q70,170 86,176', '#e3efc0', 1.6, 'opacity="0.8"') +
      `<path d="M60,200 q10,-14 20,0Z" fill="#e8d9b0" stroke="${INK}" stroke-width="1.3"/><rect x="68" y="200" width="4" height="12" rx="1.5" fill="#efe4c8" stroke="${INK}" stroke-width="1.1"/>` +
      `<circle cx="65" cy="196" r="1.4" fill="${FUNGUS_DK}"/><circle cx="74" cy="194" r="1.4" fill="${FUNGUS_DK}"/>`;
  }
  if (t === 3) {
    let out = `<circle cx="70" cy="202" r="29" fill="url(#${p}aegis)" stroke="${INK}" stroke-width="${SW}"/>`;
    out += `<circle cx="70" cy="202" r="25.5" fill="none" stroke="${GOLD}" stroke-width="3.2"/>`;
    out += line('M70,180 v44 M48,202 h44', 'rgba(40,60,25,0.45)', 1.4);
    [[58, 190], [83, 192], [56, 214], [82, 215], [70, 186]].forEach(([x, y]) => {
      out += `<circle cx="${x}" cy="${y}" r="4" fill="#f2ffb8" opacity="0.35"/><circle cx="${x}" cy="${y}" r="1.8" fill="#f6ffd2"/>`;
    });
    out += `<circle cx="70" cy="202" r="7" fill="url(#${p}gold)" stroke="${INK}" stroke-width="1.6"/><circle cx="68" cy="200" r="2" fill="#fff6d4" opacity="0.8"/>`;
    return out;
  }
  if (cls === 'oak') {
    return `<circle cx="74" cy="206" r="17" fill="url(#${p}wood)" stroke="${INK}" stroke-width="${SW}"/>` +
      `<circle cx="74" cy="206" r="11" fill="none" stroke="${WOOD_DK}" stroke-width="1.4"/><circle cx="74" cy="206" r="5" fill="#8d8d8d" stroke="${INK}" stroke-width="1.4"/>` +
      line('M62,196 Q68,192 76,191', 'rgba(255,230,190,0.5)', 1.4);
  }
  return '';
}

function hands(p, c, eq, cls) {
  let out = `<circle cx="81" cy="220" r="9.5" fill="url(#${p}skin)" stroke="${INK}" stroke-width="${SW}"/>`;
  if (cls === 'earth' && tier(eq, 'stone') === 0) {
    out += path('M148,206 h22 v8 h-22Z', `url(#${p}stone)`);
    out += `<circle cx="159" cy="220" r="10.5" fill="url(#${p}stone)" stroke="${INK}" stroke-width="${SW}"/>`;
    out += line('M152,216 h14 M152,221 h14 M155,226 h8', STONE_DK, 1.3);
  } else {
    out += `<circle cx="159" cy="220" r="9.5" fill="url(#${p}skin)" stroke="${INK}" stroke-width="${SW}"/>`;
  }
  return out;
}

/* ---------- public API ---------- */
function normalize(avatar = {}, opts = {}) {
  const cls = typeof opts.cls === 'string' && CLOTH[opts.cls] ? opts.cls : 'oak';
  return {
    cls,
    eq: opts.equipped || {},
    av: {
      hair: Number.isInteger(avatar.hair) ? Math.max(0, Math.min(3, avatar.hair)) : 1,
      paint: Number.isInteger(avatar.paint) ? Math.max(0, Math.min(3, avatar.paint)) : 0,
    },
    colors: {
      skin: HEX_RE.test(avatar.skin || '') ? avatar.skin : '#c98d5f',
      hair: HEX_RE.test(avatar.hairColor || '') ? avatar.hairColor : '#5a3a1e',
      cloth: CLOTH[cls],
      iris: IRIS[cls],
    },
  };
}

function knightBody(avatar, opts) {
  const { cls, eq, av, colors } = normalize(avatar, opts);
  const p = `vk${++uid}_`;
  const leafT = tier(eq, 'leaf');
  const barkT = tier(eq, 'bark');
  const body = [
    capeLayer(p, leafT),
    hoodLayer(p, leafT),
    backHair(p, av.hair),
    legs(p, barkT),
    arms(p, colors, leafT),
    torso(p, colors, barkT),
    mantle(p, leafT),
    beltAndSash(p, eq, cls),
    scarf(eq, cls),
    head(p, colors, av),
    frontHair(p, colors, av.hair),
    bloomGear(p, eq, cls),
    weapon(p, eq),
    shield(p, eq, cls),
    hands(p, colors, eq, cls),
  ].join('');
  return { p, colors, body };
}

function escAttr(s) {
  return String(s).replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
}

export function renderKnightSVG(avatar, opts = {}) {
  const { p, colors, body } = knightBody(avatar, opts);
  const label = escAttr(opts.label || 'Your knight');
  return `<svg class="knight-svg" viewBox="0 0 240 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">${buildDefs(p, colors)}
    <ellipse class="knight-aura" cx="120" cy="170" rx="110" ry="130" fill="url(#${p}aura)"/>
    <ellipse cx="120" cy="284" rx="60" ry="8" fill="#1a120a" opacity="0.18"/>
    <g class="knight-body">${body}</g></svg>`;
}

export function renderKnightPortraitSVG(avatar, opts = {}) {
  const { p, colors, body } = knightBody(avatar, opts);
  return `<svg class="knight-portrait" viewBox="58 34 124 124" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${buildDefs(p, colors)}<g>${body}</g></svg>`;
}
