/* Chapters 03 to 06, shop discovery, quick view, wishlist.
   Everything renders from catalogue.js; nothing is hardcoded per product here. */
import { products, byId, collections, statusLabel, canBuy, journal } from './catalogue.js';
import { signup, SIGNUP_MSG } from './config.js';

const root = document.documentElement;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isStatic = () => root.classList.contains('static');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ARROW = '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

/* ---------- pinned-section helpers ---------- */
const rawProgress = el => { const r = el.getBoundingClientRect(); return -r.top / Math.max(1, r.height - innerHeight); };
const inView = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
function scrollToProgress(el, p) {
  if (isStatic()) { el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); return; }
  scrollTo({ top: el.offsetTop + p * (el.offsetHeight - innerHeight) + 2, behavior: reduce ? 'auto' : 'smooth' });
}
// a chapter with n items: intro takes `lead`, the rest is split evenly
const stepOf = (p, n, lead = .12, tail = .06) => clamp(Math.floor((p - lead) / ((1 - lead - tail) / n)), 0, n - 1);
const progressOfStep = (i, n, lead = .12, tail = .06) => lead + (i + .5) * ((1 - lead - tail) / n);

function tabs(container, items, label, onPick) {
  container.innerHTML = items.map((it, i) => `<button role="tab" aria-selected="${i === 0}" id="${container.id}-${i}" ${it.c ? `style="--c:${it.c}"` : ''}>${it.c ? '<i></i>' : ''}${esc(label(it, i))}</button>`).join('');
  const btns = $$('button', container);
  btns.forEach((b, i) => {
    b.addEventListener('click', () => onPick(i, true));
    b.addEventListener('keydown', e => {
      const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (k) { e.preventDefault(); const n = (i + k + btns.length) % btns.length; btns[n].focus(); onPick(n, true); }
    });
  });
  return i => btns.forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; });
}

/* ---------- 03 Cosmic Orbit ---------- */
const cos = $('#cosmos');
const cosItems = ['cosmic-drive', 'cosmic-orbit-tee', 'geometric-mineral', 'aurora-tee'].map(id => byId[id]);
let cosSel = -1;
const cosShort = ['Cosmic Drive', 'Cosmic Orbit', 'Geometric Mineral', 'Aurora'];
const cosTabs = tabs($('#orbitNav'), cosItems.map(p => ({ ...p, c: collections[p.collection].palette[p.collection === 'aurora' ? 1 : 2] })), (p, i) => cosShort[i],
  (i, user) => user && !isStatic() ? scrollToProgress(cos, progressOfStep(i, cosItems.length)) : setCos(i));
function setCos(i) {
  if (i === cosSel) return; cosSel = i; cosTabs(i);
  const p = cosItems[i], img = $('#cosImg');
  img.classList.add('swap');
  setTimeout(() => {
    img.src = p.back || p.front; img.alt = p.alt; img.classList.toggle('art', !!p.artOnly);
    $('#cosName').textContent = p.name; $('#cosColl').textContent = `${collections[p.collection].no} / ${collections[p.collection].name}`;
    $('#cosStatus').textContent = p.artOnly ? 'Artwork in development' : statusLabel[p.status];
    img.onload = () => img.classList.remove('swap'); if (img.complete) img.classList.remove('swap');
  }, isStatic() ? 0 : 220);
}
setCos(0);

/* ---------- 04 Grooming Lab ---------- */
const lab = $('#grooming');
const labItems = ['beard-wash', 'beard-oil', 'beard-balm', 'beard-softener', 'styling-wax', 'complete-ritual'].map(id => byId[id]);
$('#labItems').innerHTML = labItems.map((p, i) => `<div class="lab-item${p.scene ? ' scene' : ''}" data-i="${i}"><img src="${p.front}" alt="${esc(p.alt)}" ${i > 1 ? 'loading="lazy"' : ''}></div>`).join('');
const labEls = $$('.lab-item');
let labSel = -1;
const labTabs = tabs($('#labTabs'), labItems, p => p.type === 'Kit' ? 'Ritual Kit' : p.type, (i, user) => user && !isStatic() ? scrollToProgress(lab, progressOfStep(i, labItems.length)) : setLab(i));
function layoutLab() {
  const box = $('#labItems'); const W = box.clientWidth, H = box.clientHeight;
  labEls.forEach((el, i) => {
    const p = labItems[i], d = i - labSel, ad = Math.abs(d);
    const sel = d === 0;
    if (!p.scene) el.style.height = (H * (p.h || .6) * .92) + 'px';
    const x = d * Math.min(W * .26, 230) + (d > 0 ? 40 : d < 0 ? -40 : 0);
    const s = sel ? 1 : p.scene ? .32 : .46;
    el.style.transform = `translateX(-50%) translateX(${x}px) scale(${s})`;
    el.style.opacity = sel ? 1 : ad === 1 ? .38 : ad === 2 ? .14 : 0;
    el.style.filter = sel ? 'none' : 'saturate(.5) brightness(.6)';
    el.style.zIndex = 10 - ad;
  });
}
function setLab(i) {
  if (i === labSel) return; labSel = i; labTabs(i); layoutLab();
  const p = labItems[i];
  $('#labNo').textContent = `${String(i + 1).padStart(2, '0')} / ${String(labItems.length).padStart(2, '0')}`;
  $('#labName').textContent = p.name; $('#labLine').textContent = p.copy;
  $('#labSize').innerHTML = p.size ? `${esc(p.size)} <small>(concept, to be confirmed)</small>` : 'Contents confirmed at launch';
  $('#labStatus').textContent = statusLabel[p.status];
}
setLab(0); addEventListener('resize', layoutLab);

/* ---------- 05 The Elements: 2D terrain renderer ---------- */
const el = $('#elements');
const BIOMES = [
  { key: 'forest', label: 'Forest', title: 'Nature Abstract', prod: 'nature-abstract', line: 'Deep greens, sunlight through trees, organic forms.',
    sky: ['#0e2219', '#3d5a3c'], sun: '#f2c48a', sunY: .36, layers: ['#5d7a5a', '#3f5e45', '#2b4634', '#1b3024', '#0f1d15'], shape: 'forest' },
  { key: 'desert', label: 'Desert', title: 'Desert Nomad', prod: 'desert-nomad', line: 'Warm sand, sculptural dunes, heat on the horizon.',
    sky: ['#3a1d12', '#d7905a'], sun: '#ffd8a0', sunY: .42, layers: ['#d9a774', '#c08452', '#a2623a', '#7c4527', '#4a2716'], shape: 'dune' },
  { key: 'mountain', label: 'Mountain', title: 'Elemental Terrain', prod: 'elemental-terrain', line: 'Rock formations, contour lines, mineral textures.',
    sky: ['#121514', '#57605a'], sun: '#e9e1d2', sunY: .3, layers: ['#7d847e', '#5c635e', '#434944', '#2c312d', '#181b19'], shape: 'peak' },
  { key: 'snow', label: 'Snow', title: 'Arctic Expedition', prod: 'arctic-expedition', line: 'Ice textures, high ridges, cold clear light.',
    sky: ['#0b1730', '#7fa3c2'], sun: '#f4fbff', sunY: .26, layers: ['#dfe9f1', '#b9cddd', '#8eaac2', '#5d7c99', '#2a3f5a'], shape: 'snow' },
];
$('#biomes').innerHTML = BIOMES.map((b, i) => {
  const p = byId[b.prod];
  const ready = p.colourways.filter(c => c.ready);
  return `<div class="biome${i === 0 ? ' on' : ''}" data-i="${i}" role="tabpanel" aria-labelledby="elNav-${i}">
    <div class="b-info"><span class="mono">${String(i + 1).padStart(2, '0')} / ${b.label}</span><h3>${esc(b.title)}</h3><p>${esc(b.line)}</p>
      <p style="margin-top:10px;color:var(--paper)">${esc(p.name)} <span class="badge soon" style="margin-left:6px">${statusLabel[p.status]}</span></p>
      ${ready.length > 1 ? `<ul class="swatches" role="radiogroup" aria-label="${esc(p.name)} colourway">${ready.map((c, k) => `<li><button class="sw" role="radio" aria-checked="${k === 0}" style="--c:${c.hex}" data-img="${c.img}" aria-label="${esc(c.name)}" title="${esc(c.name)}"></button></li>`).join('')}</ul>` : ''}
      <div class="b-cta"><button class="btn btn-ghost" data-qv="${p.id}">Quick view ${ARROW}</button></div></div>
    <div class="b-img"><img src="${p.front}" alt="${esc(p.alt)}" loading="lazy"></div></div>`;
}).join('');
$$('.biome .sw').forEach(b => b.addEventListener('click', () => {
  const ul = b.closest('ul'); $$('.sw', ul).forEach(x => x.setAttribute('aria-checked', x === b));
  const img = $('.b-img img', b.closest('.biome')); img.style.opacity = 0; setTimeout(() => { img.src = b.dataset.img; img.onload = () => img.style.opacity = 1; }, 180);
}));
let elSel = 0;
const elTabs = tabs($('#elNav'), BIOMES, b => b.label, (i, user) => user && !isStatic() ? scrollToProgress(el, .14 + (i + .5) * (.82 / 4)) : setEl(i, i));
function setEl(i) { if (i === elSel) return; elSel = i; elTabs(i); $$('.biome').forEach((b, j) => b.classList.toggle('on', j === i)); $('#elCoord').textContent = `${String(i + 1).padStart(2, '0')} / 04  ${BIOMES[i].label}`; }
$('#elCoord').textContent = '01 / 04  Forest';

const tc = $('#terrain'), tx = tc.getContext('2d');
let TW = 0, TH = 0;
function sizeTerrain() { const d = Math.min(devicePixelRatio, 1.5); TW = tc.clientWidth; TH = tc.clientHeight; tc.width = TW * d; tc.height = TH * d; tx.setTransform(d, 0, 0, d, 0, 0); }
// deterministic layered noise
const N = (x, s) => Math.sin(x * .9 + s) * .5 + Math.sin(x * 2.1 + s * 1.7) * .25 + Math.sin(x * 4.7 + s * 2.3) * .12 + Math.sin(x * 9.3 + s * .7) * .06;
function ridge(shape, x, L, s) {
  if (shape === 'dune') { const u = x * .55 + s; const w = (u % (Math.PI * 2)) / (Math.PI * 2); return (Math.pow(Math.sin(w * Math.PI), 1.6) * .8 + N(x * .4, s) * .25); }
  if (shape === 'forest') return N(x * .45, s) * .6;
  const r = 1 - Math.abs(N(x * .7, s)) * 1.6; return Math.pow(Math.max(r, 0), 1.7) * 1.25 + N(x * 2.3, s * 3) * .07; // peaks / snow
}
function hexA(h, a) { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; }
function drawBiome(b, alpha, scroll, time) {
  if (alpha <= .001) return;
  tx.globalAlpha = alpha;
  const g = tx.createLinearGradient(0, 0, 0, TH * .75); g.addColorStop(0, b.sky[0]); g.addColorStop(1, b.sky[1]);
  tx.fillStyle = g; tx.fillRect(0, 0, TW, TH);
  // sun / moon
  const sx = TW * (.68 - scroll * .05), sy = TH * b.sunY, sr = Math.min(TW, TH) * .07;
  const sg = tx.createRadialGradient(sx, sy, 0, sx, sy, sr * 5); sg.addColorStop(0, hexA(b.sun.length === 7 ? b.sun : '#ffffff', .55)); sg.addColorStop(1, hexA(b.sun, 0));
  tx.fillStyle = sg; tx.fillRect(0, 0, TW, TH); tx.fillStyle = b.sun; tx.beginPath(); tx.arc(sx, sy, sr, 0, 7); tx.fill();
  const nL = b.layers.length;
  for (let L = 0; L < nL; L++) {
    const depth = (L + 1) / nL; const base = TH * (.42 + depth * .1 + L * .06); const amp = TH * (.2 - L * .02) * (b.shape === 'forest' ? .55 : 1);
    const off = scroll * 6 * (.3 + depth * 1.6) + time * .02 * depth; const seed = L * 3.1 + b.key.length;
    const step = Math.max(6, TW / 180);
    tx.beginPath(); tx.moveTo(0, TH);
    const pts = [];
    for (let x = 0; x <= TW + step; x += step) { const y = base - ridge(b.shape, x / TW * 6 + off, L, seed) * amp; pts.push([x, y]); tx.lineTo(x, y); }
    tx.lineTo(TW, TH); tx.closePath();
    if (b.shape === 'snow' && L < 3) { const sgL = tx.createLinearGradient(0, base - amp * 1.1, 0, base + amp * .3); sgL.addColorStop(0, '#ffffff'); sgL.addColorStop(.45, b.layers[L]); sgL.addColorStop(1, b.layers[Math.min(L + 2, nL - 1)]); tx.fillStyle = sgL; }
    else tx.fillStyle = b.layers[L];
    tx.fill();
    if (b.shape === 'forest' && L >= 1) { // pines along the ridge
      tx.fillStyle = b.layers[L]; const every = Math.max(3, 9 - L * 2);
      for (let k = 0; k < pts.length; k += every) {
        const [x, y] = pts[k]; const hh = (TH * .05 + (Math.sin(k * 12.9 + L) * .5 + .5) * TH * .05) * (.6 + depth); const w = hh * .32;
        tx.beginPath(); tx.moveTo(x, y - hh); tx.lineTo(x + w, y + 2); tx.lineTo(x - w, y + 2); tx.closePath(); tx.fill();
      }
    }
    if (b.shape === 'peak' && L < 3) { // strata / contour lines on rock
      tx.strokeStyle = 'rgba(244,240,230,.08)'; tx.lineWidth = 1;
      for (let c = 1; c < 5; c++) { tx.beginPath(); pts.forEach(([x, y], k) => { const yy = y + c * amp * .12 + Math.sin(x * .02 + c) * 3; k ? tx.lineTo(x, yy) : tx.moveTo(x, yy); }); tx.stroke(); }
    }
  }
  // haze
  const hz = tx.createLinearGradient(0, TH * .4, 0, TH); hz.addColorStop(0, hexA(b.sky[1], 0)); hz.addColorStop(1, hexA(b.sky[0], .35)); tx.fillStyle = hz; tx.fillRect(0, 0, TW, TH);
  tx.globalAlpha = 1;
}
function drawContours(alpha, flow, time) { // the poured liquid becoming terrain lines
  if (alpha <= .001) return;
  tx.globalAlpha = alpha; tx.fillStyle = '#0b0b0a'; tx.fillRect(0, 0, TW, TH);
  const lines = 26; tx.lineWidth = 1.25;
  for (let i = 0; i < lines; i++) {
    const v = i / lines; tx.strokeStyle = i % 5 === 0 ? 'rgba(244,119,33,.9)' : 'rgba(244,119,33,.42)';
    tx.beginPath();
    for (let x = 0; x <= TW + 8; x += 8) {
      const u = x / TW; const lift = flow * (1 - Math.abs(N(u * 4 + 1, 2.2))) * TH * .28 * (1 - v * .6);
      const y = TH * (.18 + v * .78) + Math.sin(u * 7 + v * 9 + time * .4) * 10 * (1 - flow) + N(u * 3 + v * 2 + time * .05, v * 5) * 34 - lift;
      x ? tx.lineTo(x, y) : tx.moveTo(x, y);
    }
    tx.stroke();
  }
  tx.globalAlpha = 1;
}
let elTime = 0;
function renderTerrain(p, dt) {
  elTime += dt;
  const intro = smooth(.02, .14, p);          // contours flow, then lift into ridges
  const bpos = clamp((p - .14) / .82) * 3;     // 0..3 across four biomes
  const a = Math.min(3, Math.floor(bpos)), f = smooth(.62, 1, bpos - a);
  tx.clearRect(0, 0, TW, TH);
  if (intro > 0) { drawBiome(BIOMES[a], intro, bpos, elTime); if (a < 3 && f > 0) drawBiome(BIOMES[a + 1], f * intro, bpos, elTime); }
  drawContours(1 - intro, smooth(0, .12, p), elTime);
  if (!isStatic()) { setEl(f > .5 ? a + 1 : a); $('.el-copy').style.opacity = 1 - smooth(.16, .24, p); $('#biomes').style.opacity = smooth(.13, .18, p); $('.el-nav').style.opacity = smooth(.1, .16, p); $$('.biome').forEach((b, j) => b.style.setProperty('--rise', j === elSel ? (bpos - j) * .6 : 0)); }
}
function renderTerrainStatic() { tx.clearRect(0, 0, TW, TH); drawBiome(BIOMES[elSel], 1, elSel, 0); }

/* ---------- 06 Velocity / Open Road ---------- */
const ve = $('#velocity');
const veItems = [
  { id: 'speedometer', label: 'Speedometer', ed: 'Motion Edition', v: 40 },
  { id: 'handlebar', label: 'Handlebar', ed: 'Rider Edition', v: 85 },
  { id: 'bangalore-to-ladakh', label: 'Bangalore to Ladakh', ed: 'Expedition Edition', v: 130, route: true },
  { id: 'south-india-circuit', label: 'South India Circuit', ed: 'Explorer Edition', v: 175 },
];
const VMAX = 200, A0 = -225, A1 = 45; // dial sweep in degrees (0 = 3 o'clock)
const ang = v => A0 + (A1 - A0) * v / VMAX;
const pol = (r, a) => [r * Math.cos(a * Math.PI / 180), r * Math.sin(a * Math.PI / 180)];
(function buildDial() {
  const R = 210; let s = '';
  const [x0, y0] = pol(R, A0), [x1, y1] = pol(R, A1);
  s += `<circle r="246" fill="none" stroke="rgba(244,240,230,.08)"/><circle r="232" fill="#0f1211" stroke="rgba(244,240,230,.12)"/>`;
  s += `<path d="M${x0} ${y0}A${R} ${R} 0 1 1 ${x1} ${y1}" fill="none" stroke="rgba(244,240,230,.16)" stroke-width="6"/>`;
  s += `<path id="dialArc" d="M${x0} ${y0}A${R} ${R} 0 1 1 ${x1} ${y1}" fill="none" stroke="#F47721" stroke-width="6" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`;
  for (let v = 0; v <= VMAX; v += 5) {
    const a = ang(v), major = v % 20 === 0; const [ax, ay] = pol(R - 14, a), [bx, by] = pol(R - (major ? 34 : 22), a);
    s += `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="${major ? '#F4F0E6' : 'rgba(244,240,230,.4)'}" stroke-width="${major ? 2.5 : 1.2}"/>`;
    if (major) { const [lx, ly] = pol(R - 58, a); s += `<text class="dn" x="${lx}" y="${ly + 6}" text-anchor="middle" fill="rgba(244,240,230,.75)" font-family="JetBrains Mono, monospace" font-size="17">${v}</text>`; }
  }
  s += `<text y="88" text-anchor="middle" fill="rgba(244,240,230,.45)" font-family="JetBrains Mono, monospace" font-size="14" letter-spacing="3">KM/H</text>`;
  // schematic route: straight lines between real city coordinates (lat, lon)
  const cities = [['Bengaluru', 12.97, 77.59], ['Hyderabad', 17.39, 78.49], ['Nagpur', 21.15, 79.09], ['Delhi', 28.61, 77.21], ['Manali', 32.24, 77.19], ['Leh', 34.15, 77.58]];
  const k = 6.6, P = ([, la, lo]) => [(lo - 78.1) * k * 1.6 - 34, -(la - 23.5) * k + 6];
  const pts = cities.map(P);
  s += `<g id="routeG" opacity="0"><polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="#F47721" stroke-width="3" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1" id="routeLine"/>`;
  cities.forEach((c, i) => { const [x, y] = pts[i]; s += `<circle cx="${x}" cy="${y}" r="4" fill="#F4F0E6"/><text x="${x + 12}" y="${y + 5}" fill="#F4F0E6" font-family="JetBrains Mono, monospace" font-size="13">${c[0]}</text>`; });
  s += `</g>`;
  s += `<g id="needle"><polygon points="-6,0 0,-188 6,0" fill="#F47721"/><circle r="16" fill="#1a1d1b" stroke="#F47721" stroke-width="3"/></g>`;
  $('#dial').innerHTML = s;
  // nav buttons around the rim
  $('#dialNav').innerHTML = veItems.map((it, i) => { const [x, y] = pol(1, ang(it.v)); return `<button role="tab" aria-selected="${i === 0}" id="dialNav-${i}" style="left:${50 + x * 60}%;top:${50 + y * 60}%">${esc(it.label)}</button>`; }).join('');
})();
let veSel = -1, needleV = 0;
const veBtns = $$('#dialNav button');
veBtns.forEach((b, i) => b.addEventListener('click', () => isStatic() ? setVe(i) : scrollToProgress(ve, progressOfStep(i, 4, .22))));
function setVe(i) {
  if (i === veSel) return; veSel = i; veBtns.forEach((b, j) => b.setAttribute('aria-selected', j === i));
  const it = veItems[i], p = byId[it.id], img = $('#veImg');
  img.classList.add('swap');
  setTimeout(() => {
    if (p.front) { img.hidden = false; img.src = p.back || p.front; img.alt = p.alt; } else { img.hidden = true; }
    img.classList.remove('swap');
  }, isStatic() ? 0 : 200);
  $('#veEd').textContent = it.ed; $('#veName').textContent = it.label;
  $('#veNote').textContent = !p.front ? 'Artwork in development. Coming soon.' : it.route ? 'Dial shows a schematic: straight lines between real city coordinates, not a road route.' : statusLabel[p.status];
  $('#routeG').setAttribute('opacity', it.route ? 1 : 0); $('#dial').classList.toggle('routing', !!it.route);
  if (isStatic()) { needleV = it.v; drawNeedle(it.v, it.route ? 1 : 0); }
}
function drawNeedle(v, route) {
  $('#needle').setAttribute('transform', `rotate(${ang(v) + 90})`);
  $('#dialArc').setAttribute('stroke-dashoffset', 1 - v / VMAX);
  $('#routeLine').setAttribute('stroke-dashoffset', 1 - route);
}
setVe(0);

/* ---------- shop: cards, filters, quick view, wishlist ---------- */
let wish = new Set(); try { wish = new Set(JSON.parse(localStorage.getItem('bmc-wish') || '[]')); } catch {}
const saveWish = () => { try { localStorage.setItem('bmc-wish', JSON.stringify([...wish])); } catch {} renderWish(); };
const HEART = '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/></svg>';
function card(p, lazy = true) {
  const cw = (p.colourways || []).slice(0, 5);
  return `<li class="card"><div class="ph${p.scene ? ' scene' : ''}${p.pair ? ' pair' : ''}">
    <img class="main${p.back ? ' has-alt' : ''}" src="${p.front}" alt="${esc(p.alt)}" ${lazy ? 'loading="lazy"' : ''}>
    ${p.back ? `<img class="alt" src="${p.back}" alt="" loading="lazy" aria-hidden="true">` : ''}
    <span class="tag">${esc(collections[p.collection].name)}</span>
    <button class="heart" data-wish="${p.id}" aria-pressed="${wish.has(p.id)}" aria-label="Save ${esc(p.name)} to wishlist">${HEART}</button>
    <button class="qvb" data-qv="${p.id}">Quick view</button></div>
    <h3>${esc(p.name)}</h3><p class="meta"><span>${esc(p.size || p.type)}</span><span class="soon">${canBuy(p) ? '' : statusLabel[p.status]}</span></p>
    ${cw.length > 1 ? `<p class="dots" aria-label="${cw.length} colourways">${cw.map(c => `<i style="--c:${c.hex}" title="${esc(c.name)}"></i>`).join('')}</p>` : ''}</li>`;
}
const shoppable = p => p.front && !p.artOnly;
const FILTERS = [
  ['featured', 'Featured', p => p.featured],
  ['streetwear', 'Streetwear', p => p.category === 'streetwear'],
  ['beard-care', 'Beard Care', p => p.category === 'beard-care'],
  ['accessories', 'Accessories', p => p.category === 'accessories'],
  ['cosmic', 'Cosmic Orbit', p => ['cosmic-orbit', 'geometric-mineral', 'aurora'].includes(p.collection)],
];
let filt = 'featured';
$('#chips').innerHTML = FILTERS.filter(f => f[0] !== 'cosmic').map(([k, l]) => `<button aria-pressed="${k === filt}" data-f="${k}">${l}</button>`).join('');
function renderGrid() {
  const f = FILTERS.find(x => x[0] === filt);
  $('#dropsGrid').innerHTML = products.filter(p => shoppable(p) && f[2](p)).map(p => card(p)).join('');
  $$('#chips button').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === filt));
}
$('#chips').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { filt = b.dataset.f; renderGrid(); } });
$$('[data-filter]').forEach(a => a.addEventListener('click', () => { filt = a.dataset.filter; renderGrid(); }));
renderGrid();
$('#carryRail').innerHTML = products.filter(p => p.category === 'accessories').map(p => card(p)).join('');
$$('.rail-ctrl button').forEach(b => b.addEventListener('click', () => $('#carryRail').scrollBy({ left: +b.dataset.dir * $('#carryRail').clientWidth * .8, behavior: reduce ? 'auto' : 'smooth' })));
$('#ritKits').innerHTML = ['complete-ritual', 'everyday-travel-kit', 'road-kit'].map(id => { const p = byId[id]; return `<li><img src="${p.front}" alt="" loading="lazy"><div><b>${esc(p.name)}</b><span>${esc(p.copy)}</span></div><button data-qv="${p.id}">View</button></li>`; }).join('');
$('#jGrid').innerHTML = journal.map(j => `<li class="jcard"><div class="jimg"><img src="${j.img}" alt="" loading="lazy"></div><span class="mono">${esc(j.cat)}</span><h3>${esc(j.title)}</h3><p>${esc(j.dek)}</p><span class="soon">Coming with the Journal</span></li>`).join('');

document.addEventListener('click', e => {
  const h = e.target.closest('[data-wish]');
  if (h) { const id = h.dataset.wish; wish.has(id) ? wish.delete(id) : wish.add(id); $$(`[data-wish="${id}"]`).forEach(x => x.setAttribute('aria-pressed', wish.has(id))); saveWish(); return; }
  const q = e.target.closest('[data-qv]'); if (q) openQV(q.dataset.qv);
});
function renderWish() {
  const n = wish.size, c = $('#wishCount'); c.textContent = n; c.hidden = !n; $('#wishBtn').setAttribute('aria-label', `Wishlist, ${n} saved`);
  $('#wishList').innerHTML = [...wish].map(id => byId[id]).filter(Boolean).map(p => `<li><img src="${p.front}" alt=""><div><b>${esc(p.name)}</b><span>${statusLabel[p.status]}</span></div><button data-wish="${p.id}" aria-pressed="true">Remove</button></li>`).join('');
  $('#wishEmpty').hidden = !!n;
}
renderWish();
$('#wishBtn').addEventListener('click', () => { const d = $('#wish'); d.classList.add('open'); document.body.style.overflow = 'hidden'; setTimeout(() => $('[data-close]', $('.sheet', d))?.focus(), 50); });

// quick view
const qv = $('#qv'); let qvP = null, qvFace = 'front', qvImgSrc = null;
function openQV(id) {
  const p = byId[id]; if (!p) return; qvP = p; qvFace = 'front';
  const c = collections[p.collection];
  $('#qvColl').textContent = `${c.no} / ${c.name} / ${p.type}${p.pair ? ' / Front and back' : ''}`; $('#qvName').textContent = p.name; $('#qvStatus').textContent = statusLabel[p.status];
  qvImgSrc = p.front; setQVImg();
  const cw = p.colourways || [];
  $('#qvSwField').hidden = !cw.length;
  $('#qvSw').innerHTML = cw.map((w, i) => `<li><button class="sw${w.ready ? '' : ' pending'}" role="radio" aria-checked="${i === 0}" style="--c:${w.hex}" data-i="${i}" aria-label="${esc(w.name)}${w.ready ? '' : ', artwork in development'}" title="${esc(w.name)}"></button></li>`).join('');
  $('#qvSwName').textContent = cw[0]?.name || ''; $('#qvNote').textContent = '';
  const rows = [['Collection', c.line], ['Type', p.type], p.size && ['Size', `${p.size} (concept, to be confirmed)`],
    p.category === 'streetwear' && ['Fabric', 'To be confirmed with the manufacturer'], p.category === 'streetwear' && ['Sizes', 'Announced at launch, with a full size guide'],
    p.category === 'beard-care' && p.type !== 'Kit' && ['Ingredients', 'Published with the final formulation'], p.type === 'Kit' && ['Contents', 'Confirmed at launch'],
    p.routeNote && ['Route', p.routeNote], ['Shipping', 'Across India. Charges and timelines published before launch.'], ['SKU', `${p.sku} (draft)`]].filter(Boolean);
  $('#qvDl').innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('');
  $('#qvMsg').textContent = ''; $('#qvEmail').removeAttribute('aria-invalid');
  qv.showModal ? qv.showModal() : qv.setAttribute('open', '');
}
function setQVImg() { const hasBack = !!qvP.back && qvImgSrc === qvP.front; $('#qvSeg').hidden = !hasBack; if (!hasBack) qvFace = 'front'; const img = $('#qvImg'); img.src = qvFace === 'back' && hasBack ? qvP.back : qvImgSrc; img.alt = qvP.alt; $$('#qvSeg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.face === qvFace)); }
$('#qvSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { qvFace = b.dataset.face; setQVImg(); } });
$('#qvSw').addEventListener('click', e => {
  const b = e.target.closest('.sw'); if (!b) return; const w = qvP.colourways[+b.dataset.i];
  if (!w.ready) { $('#qvNote').textContent = `${w.name}: artwork in development.`; return; }
  $$('#qvSw .sw').forEach(x => x.setAttribute('aria-checked', x === b)); $('#qvSwName').textContent = w.name; $('#qvNote').textContent = '';
  qvImgSrc = w.img; qvFace = 'front'; setQVImg();
});
$('#qvClose').addEventListener('click', () => qv.close());
qv.addEventListener('click', e => { if (e.target === qv) qv.close(); });
function emailForm(form, input, msg, source) {
  form.addEventListener('submit', async e => {
    e.preventDefault(); const v = input.value.trim(); const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
    input.setAttribute('aria-invalid', !ok);
    if (!ok) { msg.textContent = SIGNUP_MSG.invalid; input.focus(); return; }
    const hp = form.querySelector('[name=website]'); if (hp && hp.value) return; // bot trap
    msg.textContent = 'Sending…';
    const r = await signup(v, source());
    msg.textContent = r.ok ? SIGNUP_MSG.ok : r.closed ? SIGNUP_MSG.closed : SIGNUP_MSG.fail;
    if (r.ok) form.reset();
  });
}
emailForm($('#qvForm'), $('#qvEmail'), $('#qvMsg'), () => 'notify:' + qvP.id);
emailForm($('#cmForm'), $('#cmEmail'), $('#cmMsg'), () => 'newsletter');

/* ---------- chapter rail, progress, light/dark ---------- */
const rail = $('#rail'), railA = $$('#rail a'), prog = $('.prog');
const order = [['film', 0], ['liquid-metal', 1], ['cosmos', 2], ['grooming', 3], ['elements', 4], ['velocity', 5], ['drops', 6]];
railA.forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href').slice(1);
  if (['cosmos', 'grooming', 'elements', 'velocity', 'drops'].includes(id)) { e.preventDefault(); $('#' + id).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); }
}));
function updateRail() {
  const mid = innerHeight * .5; let ch = 0;
  for (const [id, n] of order) { const r = document.getElementById(id).getBoundingClientRect(); if (r.top <= mid) ch = n; }
  if (ch === 0 && rawProgress($('#film')) > .6) ch = 1;
  railA.forEach((a, i) => a.classList.toggle('on', i === ch));
  const light = $('#drops').getBoundingClientRect().top < mid && $('#community').getBoundingClientRect().top > mid;
  rail.style.color = light ? 'var(--night)' : ''; railA.forEach(a => a.querySelector('i').style.borderColor = light ? 'var(--night)' : '');
  prog.style.width = (scrollY / (document.documentElement.scrollHeight - innerHeight) * 100) + '%';
}

/* ---------- frame loop for the DOM chapters ---------- */
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, .05); last = now;
  updateRail();
  if (isStatic()) return;
  if (inView(cos)) setCos(stepOf(rawProgress(cos), cosItems.length));
  if (inView(lab)) {
    const rp = rawProgress(lab); setLab(stepOf(rp, labItems.length));
    // the moon from chapter 03 arrives as a black disc and settles on the selected cap
    const d = $('.lab-disc'), item = labEls[labSel].getBoundingClientRect(), st = $('.lab-stage').getBoundingClientRect();
    const t = smooth(-.08, .1, rp);
    d.style.left = (item.left + item.width / 2 - st.left) + 'px'; d.style.top = (item.top - st.top + 30) + 'px';
    d.style.setProperty('--d', lerp(Math.hypot(innerWidth, innerHeight) / 60, .25, t)); d.style.setProperty('--do', 1 - smooth(.08, .12, rp));
  }
  if (inView(el)) { if (!TW) sizeTerrain(); renderTerrain(clamp(rawProgress(el)), dt); }
  if (inView(ve)) {
    const p = clamp(rawProgress(ve)); const i = stepOf(p, 4, .22); setVe(i);
    const target = p < .22 ? smooth(.02, .2, p) * 180 : veItems[i].v;
    needleV += (target - needleV) * Math.min(1, dt * 6);
    drawNeedle(needleV, veItems[i].route ? smooth(0, 1, (p - progressOfStep(i, 4, .22) + .08) / .14) : 0);
    $('.ve-lines').style.setProperty('--road', `${-(p * 2400) % 120}px`);
  }
}
addEventListener('resize', () => { TW = 0; if (isStatic()) { sizeTerrain(); renderTerrainStatic(); } });
requestAnimationFrame(frame);
// static mode: tabs drive everything; draw terrain once per change
const mo = new MutationObserver(() => { if (isStatic()) { sizeTerrain(); renderTerrainStatic(); } });
mo.observe(root, { attributes: true, attributeFilter: ['class'] });
if (isStatic()) { requestAnimationFrame(() => { sizeTerrain(); renderTerrainStatic(); }); }
$('#elNav').addEventListener('click', () => { if (isStatic()) setTimeout(renderTerrainStatic, 0); });
