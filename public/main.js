/* Beard Man Company | Beyond the Ordinary | 01 Ignition to 03 Cosmic Orbit (WebGL)
   One persistent WebGL scene. Scroll drives a single wheel through rubber, chrome and liquid. */
import * as THREE from 'three';
import { signup, SIGNUP_MSG } from './config.js';

const root = document.documentElement;
const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
const isMobile = matchMedia('(max-width: 760px)').matches;
const STILL = typeof window.BMC_STILL === 'number' ? window.BMC_STILL : null; // poster capture hook
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

function webglOK() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
const FORCE = !!window.BMC_FORCE_GL; // test hook
const lowPower = !FORCE && !!(navigator.connection && navigator.connection.saveData);
const useGL = webglOK() && !reduceMQ.matches && !lowPower;
root.classList.add(useGL ? 'gl' : 'static');

/* ---------------- UI (works with or without WebGL) ---------------- */
const hdr = $('#hdr');
const rail = $('#rail');
const railLinks = $$('#rail a');
const prog = $('.prog');
let lastFocus = null;
function openDrawer(d) { lastFocus = document.activeElement; d.classList.add('open'); document.body.style.overflow = 'hidden'; setTimeout(() => $('[data-close]', $('.sheet', d)) ?.focus(), 50); }
function closeDrawer(d) { d.classList.remove('open'); document.body.style.overflow = ''; lastFocus?.focus(); }
for (const d of $$('.drawer')) {
  d.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeDrawer(d); });
  d.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeDrawer(d);
    if (e.key === 'Tab') { // focus trap
      const f = $$('a,button,input', d).filter(x => x.offsetParent);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
    }
  });
}
$('#cartBtn').addEventListener('click', () => openDrawer($('#cart')));
$('#menuBtn').addEventListener('click', () => openDrawer($('#menu')));

// Colourways: only Chrome Black has artwork; others are honest placeholders.
const note = $('#cwNote');
for (const b of $$('.sw')) b.addEventListener('click', () => {
  if (!b.dataset.ready) { note.textContent = `${b.dataset.name}: artwork in development. Showing Chrome Black.`; return; }
  $$('.sw').forEach(x => x.setAttribute('aria-checked', x === b));
  $('#cwName').textContent = b.dataset.name; note.textContent = 'Front and back artwork shown.';
});

// Front / back
const slot = $('#slot');
const segBtns = $$('.seg button');
let face = 0; // 0 front, 1 back
const faceListeners = [];
function setFace(f, how = 'liquid') {
  face = f; segBtns.forEach(b => b.setAttribute('aria-pressed', +b.dataset.face === f));
  slot.classList.toggle('back', f === 1);
  faceListeners.forEach(fn => fn(f, how));
}
segBtns.forEach(b => b.addEventListener('click', () => setFace(+b.dataset.face)));

// Notify me for the Liquid Metal tee
const nBtn = $('#notifyBtn'), nForm = $('#notifyForm'), nMsg = $('#nmsg'), em = $('#em');
nBtn.addEventListener('click', () => { const o = !nForm.classList.contains('open'); nForm.classList.toggle('open', o); nBtn.setAttribute('aria-expanded', o); if (o) em.focus(); });
nForm.addEventListener('submit', async e => {
  e.preventDefault();
  const v = em.value.trim(), ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  em.setAttribute('aria-invalid', !ok);
  if (!ok) { nMsg.textContent = SIGNUP_MSG.invalid; em.focus(); return; }
  nMsg.textContent = 'Sending…';
  const r = await signup(v, 'notify:liquid-metal-tee');
  nMsg.textContent = r.ok ? SIGNUP_MSG.ok : r.closed ? SIGNUP_MSG.closed : SIGNUP_MSG.fail;
});

// Detail lightbox
const lb = $('#lightbox');
for (const b of $$('[data-detail]')) b.addEventListener('click', () => {
  $('#lbimg').src = b.dataset.detail; $('#lbimg').alt = b.dataset.cap; $('#lbcap').textContent = b.dataset.cap;
  lb.showModal?.() ?? lb.setAttribute('open', '');
});
$('#lbclose').addEventListener('click', () => lb.close?.());
lb.addEventListener('click', e => { if (e.target === lb) lb.close(); });

// Drag to turn (both modes)
let dragAngle = 0, dragging = false, dragStartX = 0, dragStartAngle = 0, flipTarget = 0;
slot.addEventListener('pointerdown', e => { dragging = true; dragStartX = e.clientX; dragStartAngle = dragAngle; slot.setPointerCapture(e.pointerId); });
slot.addEventListener('pointermove', e => { if (!dragging) return; dragAngle = dragStartAngle + (e.clientX - dragStartX) / slot.clientWidth * Math.PI * 1.2; });
const endDrag = () => {
  if (!dragging) return; dragging = false;
  const turns = Math.round(dragAngle / Math.PI); flipTarget = turns * Math.PI;
  const f = Math.abs(turns) % 2; if (f !== face) setFace(f, 'flip');
  if (!useGL) dragAngle = flipTarget;
};
slot.addEventListener('pointerup', endDrag); slot.addEventListener('pointercancel', endDrag);
slot.tabIndex = 0;
slot.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); setFace(face ? 0 : 1); } });

// Explore CTA: glide to the start of chapter 02
function scrollToFilm(p) {
  const film = $('#film'); const top = film.offsetTop + p * (film.offsetHeight - innerHeight);
  scrollTo({ top, behavior: reduceMQ.matches ? 'auto' : 'smooth' });
}
if (useGL) {
  $('#exploreBtn').addEventListener('click', e => { e.preventDefault(); scrollToFilm(0.76); });
  railLinks[0].addEventListener('click', e => { e.preventDefault(); scrollToFilm(0); });
  railLinks[1].addEventListener('click', e => { e.preventDefault(); scrollToFilm(0.76); });
}

/* ---------------- Static mode ---------------- */
function setupStatic() {
  const ph = $('#ph'), pl = $('#plm');
  ph.style.setProperty('--poster-hero', 'url(assets/poster-hero.webp)');
  ph.style.setProperty('--poster-hero-m', 'url(assets/poster-hero-m.webp)');
  pl.style.setProperty('--poster-lm', 'url(assets/poster-lm.webp)');
  $('.cos-stage').style.setProperty('--poster-cos', 'url(assets/poster-cos.webp)');
  const onScroll = () => {
    hdr.classList.toggle('solid', scrollY > 40);
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
}
if (!useGL) setupStatic(); else initGL();

/* ---------------- WebGL ---------------- */
function initGL() {
  const canvas = $('#gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  let dprCap = isMobile ? 1.5 : 1.75;
  renderer.setPixelRatio(Math.min(devicePixelRatio, dprCap));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.autoClear = false;

  const scene = new THREE.Scene();
  const FOG_FOREST = new THREE.Color('#132219'), FOG_STUDIO = new THREE.Color('#0b0e0c');
  scene.fog = new THREE.FogExp2(FOG_FOREST.clone(), 0.06);
  const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.03, 200);

  const rnd = (seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; })(7);

  /* --- noise (shared by melt + dissolve) --- */
  const NOISE = /* glsl */`
  vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;} vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
  vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);} vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
  float snoise(vec3 v){const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
    vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
    vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;i=mod289(i);
    vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
    float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
    vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
    vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
    vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
    vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
    vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
    return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}`;

  /* --- studio environment for chrome: softboxes + one orange strip --- */
  function studioEnv() {
    const s = new THREE.Scene(); s.background = new THREE.Color('#050605');
    const box = (w, h, color, intensity, pos, look) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide }));
      m.position.set(...pos); m.lookAt(...look); s.add(m);
    };
    box(10, 3, '#ffffff', 2.2, [0, 6, 0], [0, 0, 0]);
    box(1.2, 8, '#ffffff', 3.0, [-5, 1, 2], [0, 0, 0]);
    box(0.8, 8, '#e8eef7', 2.0, [5, 0.5, -1], [0, 0, 0]);
    box(6, 0.35, '#F47721', 3.5, [0, -1.6, 5], [0, 0, 0]);
    box(0.5, 6, '#7aa7ff', 0.9, [3, 1, 5], [0, 0, 0]);
    box(8, 1.5, '#ffffff', 0.6, [0, -4, -4], [0, 0, 0]);
    const pm = new THREE.PMREMGenerator(renderer);
    const rt = pm.fromScene(s, 0.02); pm.dispose(); return rt.texture;
  }
  const envTex = studioEnv();

  /* --- textures from canvas --- */
  function canvasTex(w, h, draw, srgb = true) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  const glowTex = canvasTex(128, 128, (g, w) => {
    const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.18, 'rgba(255,240,220,.7)'); r.addColorStop(.5, 'rgba(255,190,130,.15)'); r.addColorStop(1, 'rgba(255,160,90,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, w);
  });
  function treeline(seed, density, minH, maxH) {
    let s = seed; const R = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    return canvasTex(2048, 512, (g, w, h) => {
      g.fillStyle = '#fff';
      for (let i = 0; i < density; i++) {
        const x = R() * w, th = lerp(minH, maxH, Math.pow(R(), 1.4)) * h, base = h, tw = th * lerp(.22, .34, R());
        g.beginPath();
        const tiers = 9 + (R() * 6 | 0);
        g.moveTo(x, base - th);
        for (let k = 1; k <= tiers; k++) { const y = base - th + th * k / tiers; const ww = tw * (k / tiers) * lerp(.85, 1.15, R()); g.lineTo(x + ww / 2, y); g.lineTo(x + ww / 2 * .55, y - th / tiers * .25); }
        for (let k = tiers; k >= 1; k--) { const y = base - th + th * k / tiers; const ww = tw * (k / tiers) * lerp(.85, 1.15, R()); g.lineTo(x - ww / 2 * .55, y - th / tiers * .25); g.lineTo(x - ww / 2, y); }
        g.closePath(); g.fill();
      }
      g.fillRect(0, h - 6, w, 6);
    });
  }
  const mistTex = canvasTex(512, 256, (g, w, h) => {
    for (let i = 0; i < 70; i++) {
      const x = rnd() * w, y = h * (.35 + rnd() * .4), r = 40 + rnd() * 110;
      const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
  });
  mistTex.wrapS = THREE.RepeatWrapping;

  /* --- sky dome --- */
  const sky = new THREE.Mesh(new THREE.SphereGeometry(90, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uDark: { value: 0 }, uSpace: { value: 0 }, uSun: { value: new THREE.Vector3(-0.78, 0.04, -0.62).normalize() } },
    vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform float uDark; uniform float uSpace; uniform vec3 uSun; varying vec3 vDir;
      void main(){ float y = vDir.y;
        vec3 zen = vec3(.020,.040,.032), mid = vec3(.060,.110,.082), hor = vec3(.085,.135,.100);
        vec3 c = mix(hor, mid, smoothstep(.0,.18,y)); c = mix(c, zen, smoothstep(.18,.7,y));
        float s = max(dot(normalize(vDir*vec3(1.,3.,1.)), uSun), 0.);
        c += vec3(.957,.467,.129) * pow(s, 9.) * .32 * (1.-smoothstep(.0,.25,y));
        c += vec3(.95,.62,.35) * pow(s, 40.) * .18;
        vec3 studio = mix(vec3(.043,.055,.047), vec3(.016,.02,.018), smoothstep(-.2,.6,y));
        vec3 space = mix(vec3(.010,.016,.034), vec3(.004,.006,.012), smoothstep(-.3,.7,y)) + vec3(.05,.03,.09)*pow(max(dot(vDir, normalize(vec3(.6,.25,-.75))),0.),6.)*.6;
        gl_FragColor = vec4(mix(mix(c, studio, uDark), space, uSpace), 1.); }`
  }));
  scene.add(sky);

  /* --- forest world (fades into fog) --- */
  const world = new THREE.Group(); scene.add(world);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: '#0a120d', roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.01; world.add(ground);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(160, 4.4), new THREE.MeshPhysicalMaterial({ color: '#0b0d0d', roughness: 0.32, metalness: 0.1, clearcoat: 0.6, clearcoatRoughness: 0.25, envMap: envTex, envMapIntensity: 0.06 }));
  road.rotation.x = -Math.PI / 2; road.position.set(-40, 0, -0.6); world.add(road);
  const dashMat = new THREE.MeshBasicMaterial({ color: '#c9c2b0' });
  for (let i = 0; i < 26; i++) { const d = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.08), dashMat); d.rotation.x = -Math.PI / 2; d.position.set(6 - i * 3.6, 0.003, -1.25); world.add(d); }
  const edgeMat = new THREE.MeshBasicMaterial({ color: '#8a8576' });
  for (const z of [1.5, -2.7]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(160, 0.05), edgeMat); e.rotation.x = -Math.PI / 2; e.position.set(-40, 0.003, z); world.add(e); }
  // tree layers: [z, x, rotY, width, height, colour, seed]
  const layers = [
    [-4.4, 0, 0, 34, 7.5, '#050806', 11, 120, .55, 1],
    [-8.5, -2, 0, 52, 11, '#08100b', 23, 160, .45, 1],
    [-15, -4, 0, 80, 15, '#0c1610', 37, 200, .4, 1],
    [-24, 0, 0, 120, 22, '#0f1a13', 53, 220, .35, .95],
    [4.6, -9, 0, 40, 9, '#050806', 71, 120, .5, 1],
  ];
  for (const [z, x, ry, w, h, col, seed, dens, mn, mx] of layers) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: treeline(seed, dens, mn, mx), color: col, transparent: true, alphaTest: 0.4, depthWrite: true }));
    m.material.map.colorSpace = THREE.NoColorSpace;
    m.position.set(x, h / 2 - 0.05, z); m.rotation.y = ry; world.add(m);
  }
  // left corridor (behind bike, the road disappears into trees)
  for (const [x, w, h, col, seed] of [[-14, 30, 10, '#0a130e', 91], [-26, 46, 16, '#0e1812', 97]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: treeline(seed, 140, .4, 1), color: col, transparent: true, alphaTest: .4 }));
    m.position.set(x, h / 2, -0.6); m.rotation.y = Math.PI / 2; world.add(m);
  }
  const mists = [];
  for (let i = 0; i < 7; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.2), new THREE.MeshBasicMaterial({ map: mistTex, transparent: true, opacity: .32, depthWrite: false, color: '#9fb2a4', fog: true }));
    m.position.set(-6 + rnd() * 10, 0.5 + rnd() * 0.9, -2.5 - rnd() * 7); m.rotation.y = 0.5 - rnd() * 0.3; m.userData.v = 0.08 + rnd() * 0.1; m.userData.o = m.material.opacity;
    world.add(m); mists.push(m);
  }

  /* --- the motorcycle (front half; mostly silhouette) --- */
  const bike = new THREE.Group(); scene.add(bike);
  const paint = new THREE.MeshPhysicalMaterial({ color: '#0d0f0e', metalness: .3, roughness: .38, clearcoat: 1, clearcoatRoughness: .12, envMap: envTex, envMapIntensity: .1, transparent: true });
  const chromeLite = new THREE.MeshStandardMaterial({ color: '#d8d8d8', metalness: 1, roughness: .18, envMap: envTex, envMapIntensity: .55 });
  const chromeBike = chromeLite.clone(); chromeBike.transparent = true;
  const blackMetal = new THREE.MeshStandardMaterial({ color: '#141515', metalness: .7, roughness: .45, envMap: envTex, envMapIntensity: .2, transparent: true });
  const bikeMats = [paint, chromeBike, blackMetal];
  const WHEEL = new THREE.Vector3(0, 0.62, 0);
  const tube = (a, b, r, mat) => { const d = new THREE.Vector3().subVectors(b, a); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 20), mat); m.position.copy(a).addScaledVector(d, .5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return m; };
  // forks (raked)
  const rake = new THREE.Vector3(-0.42, 1, 0).normalize();
  for (const z of [-0.13, 0.13]) {
    const a = WHEEL.clone().add(new THREE.Vector3(0, 0, z)); const b = a.clone().addScaledVector(rake, 0.95);
    bike.add(tube(a, a.clone().addScaledVector(rake, .55), 0.032, blackMetal));
    bike.add(tube(a.clone().addScaledVector(rake, .5), b, 0.026, chromeBike));
  }
  const top = WHEEL.clone().addScaledVector(rake, 0.95);
  const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.36), blackMetal); yoke.position.copy(top); bike.add(yoke);
  // handlebar
  const barC = top.clone().add(new THREE.Vector3(-0.08, 0.12, 0));
  bike.add(tube(barC.clone().add(new THREE.Vector3(.02, 0, -.38)), barC.clone().add(new THREE.Vector3(.02, 0, .38)), 0.016, chromeBike));
  for (const z of [-.42, .42]) bike.add(tube(barC.clone().add(new THREE.Vector3(.02, 0, z * .86)), barC.clone().add(new THREE.Vector3(-0.02, -.01, z * 1.12)), 0.022, blackMetal));
  // headlight
  const hlPos = top.clone().add(new THREE.Vector3(0.17, -0.12, 0));
  const housing = new THREE.Mesh(new THREE.SphereGeometry(0.115, 32, 16, 0, Math.PI * 2, 0, Math.PI * .62), paint); housing.position.copy(hlPos); housing.rotation.z = -Math.PI / 2; bike.add(housing);
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 12, 48), chromeBike); bezel.position.copy(hlPos).add(new THREE.Vector3(0.06, 0, 0)); bezel.rotation.y = Math.PI / 2; bike.add(bezel);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.098, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff1dc').multiplyScalar(3.2) })); lens.position.copy(bezel.position).add(new THREE.Vector3(0.004, 0, 0)); lens.rotation.y = Math.PI / 2; bike.add(lens);
  // fender
  const fender = new THREE.Mesh(new THREE.TorusGeometry(0.69, 0.07, 10, 64, Math.PI * .62), paint); fender.position.copy(WHEEL); fender.rotation.z = Math.PI * .2; fender.scale.z = 1.7; bike.add(fender);
  // tank, engine, seat, rear wheel (deep in shadow)
  const tank = new THREE.Mesh(new THREE.SphereGeometry(0.5, 40, 24), paint); tank.scale.set(1.15, .52, .58); tank.position.set(-0.95, 1.28, 0); tank.rotation.z = -0.08; bike.add(tank);
  
  bike.add(tube(new THREE.Vector3(-.4, 1.05, 0), new THREE.Vector3(-1.4, .55, 0), .045, blackMetal));

  /* --- the hero object: front wheel, which becomes chrome, then liquid --- */
  const wheel = new THREE.Group(); wheel.position.copy(WHEEL); scene.add(wheel);
  const meltU = { uMelt: { value: 0 }, uTime: { value: 0 }, uFreq: { value: 2.2 } };
  function meltable(mat, U = meltU) {
    mat.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', `#include <common>\nuniform float uMelt; uniform float uTime; uniform float uFreq;\n${NOISE}\nfloat meltD(vec3 p){ return snoise(p*uFreq + vec3(0., uTime*.32, uTime*.21)) + .35*snoise(p*uFreq*2.3 - vec3(uTime*.27)); }`)
        .replace('#include <beginnormal_vertex>', `vec3 objectNormal = vec3( normal );
          #ifdef USE_TANGENT
          vec3 objectTangent = vec3( tangent.xyz );
          #endif
          vec3 _p = position;
          vec3 _t = normalize(cross(objectNormal, abs(objectNormal.y) < .99 ? vec3(0.,1.,0.) : vec3(1.,0.,0.)));
          vec3 _b = normalize(cross(objectNormal, _t));
          float _e = .012;
          vec3 _p0 = _p + objectNormal * meltD(_p) * uMelt;
          vec3 _q1 = _p + _t*_e; vec3 _p1 = _q1 + objectNormal * meltD(_q1) * uMelt;
          vec3 _q2 = _p + _b*_e; vec3 _p2 = _q2 + objectNormal * meltD(_q2) * uMelt;
          vec3 _n = normalize(cross(_p1 - _p0, _p2 - _p0));
          objectNormal = dot(_n, normal) < 0. ? -_n : _n;`)
        .replace('#include <begin_vertex>', 'vec3 transformed = _p0;');
    };
    return mat;
  }
  const tireMat = meltable(new THREE.MeshPhysicalMaterial({ color: '#111111', roughness: .82, metalness: 0, envMap: envTex, envMapIntensity: .12, clearcoat: 0, iridescence: 0, iridescenceIOR: 1.6, iridescenceThicknessRange: [180, 620], fog: false }));
  const tire = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.1, 96, 320), tireMat); wheel.add(tire);
  const spokesG = new THREE.Group(); wheel.add(spokesG);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.415, 0.022, 16, 160), chromeLite); spokesG.add(rim);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.2, 32), chromeLite); hub.rotation.x = Math.PI / 2; spokesG.add(hub);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.012, 48), new THREE.MeshStandardMaterial({ color: '#9a9a9a', metalness: 1, roughness: .35, envMap: envTex, envMapIntensity: .35 })); disc.rotation.x = Math.PI / 2; disc.position.z = 0.07; spokesG.add(disc);
  const spokeMat = new THREE.MeshStandardMaterial({ color: '#cfcfcf', metalness: 1, roughness: .22, envMap: envTex, envMapIntensity: .5 });
  for (let i = 0; i < 32; i++) {
    const a = i / 32 * Math.PI * 2, side = i % 2 ? 0.07 : -0.07, a2 = a + 0.35 * (i % 4 < 2 ? 1 : -1);
    spokesG.add(tube(new THREE.Vector3(Math.cos(a) * .07, Math.sin(a) * .07, side), new THREE.Vector3(Math.cos(a2) * .405, Math.sin(a2) * .405, 0), 0.0045, spokeMat));
  }

  /* --- the liquid sculpture that waits beyond the ring --- */
  const knotU = { uMelt: { value: 0.075 }, uTime: meltU.uTime, uFreq: { value: 1.05 } };
  const knotMat = meltable(new THREE.MeshPhysicalMaterial({ color: '#e9eaee', metalness: 1, roughness: .06, envMap: envTex, envMapIntensity: 1.25, iridescence: .55, iridescenceIOR: 1.7, iridescenceThicknessRange: [200, 700], fog: false }), knotU);
  const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.85, 0.11, isMobile ? 360 : 640, isMobile ? 40 : 64, 2, 3), knotMat);
  const knotHome = new THREE.Vector3(0, 0.62, -6.6); knot.position.copy(knotHome); knot.scale.setScalar(0.0001); scene.add(knot);


  /* --- 03 Cosmic Orbit: the chrome ring hardens into an orbit --- */
  const cosmos = new THREE.Group(); cosmos.visible = false; scene.add(cosmos);
  const lunar = canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = '#8d8f92'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const x = rnd() * w, y = rnd() * h, r = rnd() * 3 + .5; g.fillStyle = `rgba(${rnd() > .5 ? 255 : 0},${rnd() > .5 ? 255 : 0},${rnd() > .5 ? 255 : 0},0)`; g.fillStyle = rnd() > .5 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.08)'; g.fillRect(x, y, r, r); }
    for (let i = 0; i < 9; i++) { const x = rnd() * w, y = h * (.2 + rnd() * .6), r = 40 + rnd() * 120; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(40,42,46,.55)'); gr.addColorStop(1, 'rgba(40,42,46,0)'); g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r * 1.6, r, 0, 0, 7); g.fill(); }
    for (let i = 0; i < 160; i++) { const x = rnd() * w, y = rnd() * h, r = Math.pow(rnd(), 3) * 22 + 2;
      g.strokeStyle = 'rgba(235,235,238,.16)'; g.lineWidth = Math.max(1, r * .12); g.beginPath(); g.ellipse(x, y, r * 1.5, r, 0, 0, 7); g.stroke();
      g.fillStyle = 'rgba(30,30,34,.18)'; g.beginPath(); g.ellipse(x + r * .15, y + r * .1, r * 1.3, r * .85, 0, 0, 7); g.fill(); }
  });
  const planetMat = new THREE.MeshStandardMaterial({ map: lunar, bumpMap: lunar, bumpScale: 2.2, roughness: .95, metalness: 0, fog: false });
  const planet = new THREE.Mesh(new THREE.SphereGeometry(1.55, isMobile ? 64 : 128, isMobile ? 32 : 64), planetMat); cosmos.add(planet);
  const ringU = { uMelt: { value: .12 }, uTime: meltU.uTime, uFreq: { value: 1.3 } };
  const ringMat = meltable(new THREE.MeshPhysicalMaterial({ color: '#e9eaee', metalness: 1, roughness: .07, envMap: envTex, envMapIntensity: 1.3, iridescence: .45, iridescenceIOR: 1.7, iridescenceThicknessRange: [200, 700], fog: false }), ringU);
  const orbitRing = new THREE.Mesh(new THREE.TorusGeometry(2.45, 0.028, 24, 400), ringMat); cosmos.add(orbitRing);
  const orbitLines = [];
  for (const [r, o] of [[3.3, .22], [4.4, .12], [5.6, .07]]) {
    const pts = new THREE.EllipseCurve(0, 0, r, r).getPoints(240).map(v => new THREE.Vector3(v.x, v.y, 0));
    const l = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#d8d2c4', transparent: true, opacity: o, fog: false }));
    l.userData.o = o; cosmos.add(l); orbitLines.push(l);
  }
  const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(.26, 48, 24), new THREE.MeshStandardMaterial({ map: lunar, bumpMap: lunar, bumpScale: 1.2, color: '#9a9a9c', roughness: 1, fog: false }));
  scene.add(moonMesh); moonMesh.visible = false;
  const STARS = isMobile ? 1100 : 2200, sp = new Float32Array(STARS * 3), sc = new Float32Array(STARS * 3);
  for (let i = 0; i < STARS; i++) {
    const u = rnd() * 2 - 1, a = rnd() * 6.283, r = 26 + rnd() * 10, s = Math.sqrt(1 - u * u);
    sp[i * 3] = r * s * Math.cos(a); sp[i * 3 + 1] = r * u; sp[i * 3 + 2] = r * s * Math.sin(a) - 2.5;
    const w = rnd(); const c = w > .92 ? [1, .78, .55] : w > .84 ? [.7, .8, 1] : [1, 1, 1]; const b = .45 + rnd() * .55;
    sc.set(c.map(x => x * b), i * 3);
  }
  const starGeo = new THREE.BufferGeometry(); starGeo.setAttribute('position', new THREE.BufferAttribute(sp, 3)); starGeo.setAttribute('color', new THREE.BufferAttribute(sc, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ size: isMobile ? 2.2 : 1.8, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, fog: false, map: glowTex, blending: THREE.AdditiveBlending }));
  scene.add(stars);
  const sunCos = new THREE.DirectionalLight('#f3efe6', 0); sunCos.position.set(-6, 3, 2); scene.add(sunCos);
  const rimCos = new THREE.DirectionalLight('#F47721', 0); rimCos.position.set(6, -1, -14); scene.add(rimCos);
  const planetHome = new THREE.Vector3(2.35, 0.75, -11.8);
  /* --- light --- */
  const hemi = new THREE.HemisphereLight('#3b5a48', '#050705', 0.32); scene.add(hemi);
  const rimLight = new THREE.DirectionalLight('#F47721', 1.6); rimLight.position.set(-6, 2.2, -5); scene.add(rimLight);
  const moon = new THREE.DirectionalLight('#9fb6c8', 0.35); moon.position.set(3, 6, 4); scene.add(moon);
  const head = new THREE.SpotLight('#ffe6c4', 90, 26, 0.42, 0.65, 1.6); head.position.copy(hlPos).add(new THREE.Vector3(0.08, 0, 0));
  head.target.position.set(7, 0, 0.5); scene.add(head, head.target);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#fff0d8', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  glow.position.copy(lens.position).add(new THREE.Vector3(0.02, 0, 0)); glow.scale.setScalar(1.3); scene.add(glow);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: '#F47721', transparent: true, opacity: .35, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
  halo.position.copy(glow.position); halo.scale.setScalar(4); scene.add(halo);
  // volumetric beam
  const beamLen = 9;
  const beamGeo = new THREE.CylinderGeometry(0.07, 2.3, beamLen, 64, 1, true); beamGeo.translate(0, -beamLen / 2, 0);
  const beam = new THREE.Mesh(beamGeo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uStr: { value: 1 }, uTime: meltU.uTime },
    vertexShader: `varying float vY; varying vec3 vN; varying vec3 vV; varying vec3 vW;
      void main(){ vY = uv.y; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix)*normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `uniform float uStr; uniform float uTime; varying float vY; varying vec3 vN; varying vec3 vV; varying vec3 vW;
      ${NOISE}
      void main(){ float f = pow(abs(dot(vN, vV)), 2.2); float along = pow(vY, 2.4);
        float n = .75 + .25*snoise(vW*.7 + vec3(uTime*.15, 0., 0.));
        float a = f*along*n*uStr*.16; gl_FragColor = vec4(vec3(1.,.9,.76)*a, a); }`
  }));
  beam.position.copy(lens.position);
  beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3().subVectors(head.target.position, lens.position).normalize());
  scene.add(beam);
  // dust in the beam
  const DUST = isMobile ? 160 : 360; const dpos = new Float32Array(DUST * 3);
  const dir = new THREE.Vector3().subVectors(head.target.position, lens.position).normalize();
  function seedDust(i) { const t = Math.pow(rnd(), .7) * 6.5; const r = (0.08 + t * 0.23) * Math.sqrt(rnd()); const a = rnd() * 6.283; const p = lens.position.clone().addScaledVector(dir, t); dpos[i * 3] = p.x; dpos[i * 3 + 1] = p.y + Math.cos(a) * r; dpos[i * 3 + 2] = p.z + Math.sin(a) * r; }
  for (let i = 0; i < DUST; i++) seedDust(i);
  const dustGeo = new THREE.BufferGeometry(); dustGeo.setAttribute('position', new THREE.BufferAttribute(dpos, 3));
  const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ map: glowTex, size: 0.035, color: '#ffe2bd', transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false }));
  scene.add(dust);
  // wet-road reflection of the headlight
  const streak = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 0.9), new THREE.MeshBasicMaterial({ map: canvasTex(256, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(255,230,200,.9)'); gr.addColorStop(1, 'rgba(255,230,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(.5, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = v; g.fillRect(0, 0, w, h); }), transparent: true, opacity: .32, blending: THREE.AdditiveBlending, depthWrite: false }));
  streak.rotation.x = -Math.PI / 2; streak.position.set(3.2, 0.004, 0.15); scene.add(streak);

  /* --- product overlay (orthographic, synced to the DOM slot) --- */
  const ui = new THREE.Scene();
  const ortho = new THREE.OrthographicCamera(0, 1, 0, -1, -10, 10);
  const loader = new THREE.TextureLoader();
  const texF = loader.load('assets/hq/lm-front.webp'), texB = loader.load('assets/hq/lm-back.webp');
  for (const t of [texF, texB]) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; }
  const teeU = { uTex: { value: texF }, uReveal: { value: 0 }, uTime: meltU.uTime, uFromLeft: { value: 1 } };
  const tee = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    transparent: true, depthTest: false, uniforms: teeU,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform sampler2D uTex; uniform float uReveal; uniform float uTime; uniform float uFromLeft; varying vec2 vUv;
      ${NOISE}
      void main(){ vec4 c = texture2D(uTex, vUv);
        float n = snoise(vec3(vUv*vec2(2.3,2.9), uTime*.09))*.5+.5; n = n*.72 + mix(vUv.x, 1.-vUv.y, .4)*.28*uFromLeft + (1.-uFromLeft)*.14;
        float th = uReveal*1.3 - .15; float d = th - n;
        float a = smoothstep(-.004, .012, d);
        float rim = (1. - smoothstep(0., .03, d)) * a;
        float k = fract(n*3.1 + uTime*.04);
        vec3 chrome = mix(vec3(.93,.94,.97), mix(vec3(1.,.62,.32), vec3(.55,.68,1.), step(.5,k)), .22*smoothstep(.25,.0,abs(k-.5)-.2));
        vec3 col = mix(c.rgb, chrome, rim*.92);
        gl_FragColor = vec4(col, c.a*a); }`
  }));
  ui.add(tee);

  /* --- camera path --- */
  const K = [ // p, position, target
    [0.00, [4.7, 1.28, 4.5], [-0.7, 0.96, -0.25]],
    [0.12, [4.25, 1.2, 4.05], [-0.55, 0.92, -0.2]],
    [0.27, [1.9, 0.78, 2.75], [0.12, 0.66, 0]],
    [0.40, [0, 0.62, 2.35], [0, 0.62, 0]],
    [0.50, [0, 0.62, 2.1], [0, 0.62, -1]],
    [0.64, [0, 0.62, -0.85], [0, 0.62, -6.6]],
    [0.78, [0, 0.66, -2.35], [0, 0.62, -6.6]],
    [1.00, [0, 0.7, -2.55], [0, 0.62, -6.6]],
  ];
  const posC = new THREE.CatmullRomCurve3(K.map(k => new THREE.Vector3(...k[1])), false, 'centripetal');
  const tgtC = new THREE.CatmullRomCurve3(K.map(k => new THREE.Vector3(...k[2])), false, 'centripetal');
  function camAt(p, outP, outT) {
    let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++;
    const f = clamp((p - K[i][0]) / (K[i + 1][0] - K[i][0]));
    const e = f < .5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2; // ease in-out cubic per segment
    const u = (i + e) / (K.length - 1);
    posC.getPoint(u, outP); tgtC.getPoint(u, outT);
  }

  /* --- scroll state --- */
  const film = $('#film'), lmSec = $('#liquid-metal'), cosSec = $('#cosmos'), ph = $('#ph'), plm = $('#plm');
  let pTarget = 0, p = 0, q = 0, qT = 0, mouseX = 0, mouseY = 0, mx = 0, my = 0;
  function readScroll() {
    const r = film.getBoundingClientRect(); pTarget = clamp(-r.top / (r.height - innerHeight));
    const lr = lmSec.getBoundingClientRect(); qT = clamp((innerHeight - lr.top) / (innerHeight * 0.9));
  }
  if (window.ScrollTrigger && window.gsap) { gsap.registerPlugin(ScrollTrigger); ScrollTrigger.create({ trigger: film, start: 'top top', end: 'bottom bottom', onUpdate: readScroll }); }
  addEventListener('scroll', readScroll, { passive: true });
  addEventListener('pointermove', e => { mouseX = e.clientX / innerWidth - .5; mouseY = e.clientY / innerHeight - .5; }, { passive: true });

  // flip/swap animation state
  let reveal = 0, swapPhase = 0, pendingFace = null, flipAngle = 0;
  faceListeners.push((f, how) => {
    if (how === 'flip') return; // drag handles itself
    pendingFace = f; swapPhase = 1; flipTarget = dragAngle = Math.round(dragAngle / Math.PI) * Math.PI; // keep angle aligned
  });

  /* --- resize --- */
  function resize() {
    const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // keep horizontal framing on portrait screens
    camera.fov = w >= h ? 38 : THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(19)) * Math.min(1.9, 0.92 * h / w)));
    camera.updateProjectionMatrix();
    ortho.left = 0; ortho.right = w; ortho.top = 0; ortho.bottom = -h; ortho.updateProjectionMatrix();
    readScroll();
  }
  addEventListener('resize', resize); resize();

  /* --- loop --- */
  const clock = new THREE.Clock();
  const cp = new THREE.Vector3(), ct = new THREE.Vector3();
  const ndc = new THREE.Vector2(), ray = new THREE.Raycaster(), knotPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 6.6), slotWorld = new THREE.Vector3();
  let spin = 0, running = true, frames = 0, slowFrames = 0, shown = false, t = 0;
  document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) { clock.getDelta(); loop(); } });

  function loop() {
    if (!running) return;
    requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), 0.05);
    // stop drawing when the ivory section fully covers the screen
    const cr = cosSec.getBoundingClientRect();
    if (cr.bottom <= 0) return; // chapters 04+ are drawn by the page, not WebGL
    const kin = clamp((innerHeight - cr.top) / innerHeight), kp = clamp(-cr.top / (cr.height - innerHeight));
    t += dt;
    // adaptive quality
    frames++; if (frames > 30 && frames < 150) { if (dt > 1 / 32) slowFrames++; if (frames === 149 && slowFrames > 60 && dprCap > 1) { dprCap = 1; renderer.setPixelRatio(1); resize(); slowFrames = 0; frames = 0; dprCap = 0.99; }
      else if (frames === 149 && slowFrames > 100 && dprCap < 1 && !FORCE) { // still too slow: fall back to composed stills
        running = false; root.classList.replace('gl', 'static'); ph.style.cssText = ''; plm.style.cssText = ''; setupStatic(); return; } }

    if (STILL !== null) { p = pTarget = STILL; t = 3.0; }
    else p += (pTarget - p) * Math.min(1, dt * 6);
    q += (qT - q) * Math.min(1, dt * 5);
    mx += (mouseX - mx) * dt * 2; my += (mouseY - my) * dt * 2;
    meltU.uTime.value = t;

    // stage blend: forest -> studio
    const s = smooth(0.3, 0.47, p);
    scene.fog.color.copy(FOG_FOREST).lerp(FOG_STUDIO, s);
    scene.fog.density = lerp(0.055, 2.6, Math.pow(s, 2.2));
    renderer.setClearColor(scene.fog.color);
    sky.material.uniforms.uDark.value = s;
    const forestVis = 1 - smooth(0.36, 0.48, p);
    world.visible = forestVis > 0.001;
    const hl = (1 - smooth(0.26, 0.4, p)) * (0.92 + 0.08 * Math.sin(t * 1.7) + 0.04 * Math.sin(t * 7.3));
    head.intensity = 90 * hl; glow.material.opacity = hl; halo.material.opacity = .35 * hl * (1 + .25 * (1 - smooth(0, .12, p))); beam.material.uniforms.uStr.value = hl;
    beam.visible = dust.visible = streak.visible = glow.visible = halo.visible = hl > 0.002;
    streak.material.opacity = .2 * hl;
    rimLight.intensity = 1.6 * forestVis; hemi.intensity = .32 * forestVis + .1;
    const bikeO = 1 - smooth(0.25, 0.33, p); for (const m of bikeMats) m.opacity = bikeO; bike.visible = bikeO > .001;
    for (const m of mists) { m.position.x += m.userData.v * dt; if (m.position.x > 6) m.position.x = -8; m.material.opacity = m.userData.o * forestVis; }
    for (let i = 0; i < DUST; i++) { dpos[i * 3] += dt * .05; dpos[i * 3 + 1] += Math.sin(t * .6 + i) * dt * .01; if (dpos[i * 3] > lens.position.x + 6.5) seedDust(i); }
    dustGeo.attributes.position.needsUpdate = true;

    // wheel: rubber -> chrome -> liquid ring
    const chrome = smooth(0.3, 0.46, p);
    const melt = smooth(0.46, 0.6, p);
    spin += dt * lerp(0.6, 7.5, smooth(0.1, 0.42, p)) * (1 - melt * .7);
    wheel.rotation.z = -spin;
    tireMat.color.setRGB(lerp(.07, .92, chrome), lerp(.07, .93, chrome), lerp(.07, .95, chrome));
    tireMat.metalness = chrome; tireMat.roughness = lerp(.82, .05, chrome); tireMat.envMapIntensity = lerp(.12, 1.25, chrome);
    tireMat.iridescence = .55 * chrome;
    meltU.uMelt.value = 0.11 * melt;
    meltU.uFreq.value = 1.35;
    const spk = 1 - smooth(0.33, 0.44, p); spokesG.scale.setScalar(Math.max(spk, 0.0001)); spokesG.visible = spk > 0.001;
    wheel.scale.setScalar(1 + melt * 0.18);
    wheel.rotation.x = Math.sin(t * .5) * .05 * melt; // liquid wobble

    // sculpture forms beyond the ring, then drifts aside for the product
    const form = smooth(0.48, 0.66, p);
    const portrait = innerWidth < innerHeight;
    const right = smooth(0.66, 0.8, p) * (portrait ? 0 : 1);
    const into = smooth(0.05, 0.75, q);
    // world point behind the product slot, at the sculpture's depth
    const sr = slot.getBoundingClientRect();
    ndc.set(((sr.left + sr.width / 2) / innerWidth) * 2 - 1, -(((sr.top + sr.height / 2) / innerHeight) * 2 - 1));
    ray.setFromCamera(ndc, camera); ray.ray.intersectPlane(knotPlane, slotWorld);
    const base = new THREE.Vector3(knotHome.x + 0.95 * right, knotHome.y + (portrait ? 0.95 * smooth(0.66, 0.8, p) : 0), knotHome.z);
    if (!isFinite(slotWorld.x)) slotWorld.copy(base);
    knot.position.copy(base).lerp(slotWorld, into);
    knot.scale.setScalar(Math.max(form * (portrait ? lerp(1, .5, smooth(0.66, 0.8, p)) : 1) * (1 - into * .92), .0001));
    knot.rotation.set(t * .11 + p * 2.2, t * .17, t * .05);
    knot.visible = form > 0.001 && into < 0.995;
    wheel.visible = p < 0.7;


    // 03 cosmos
    cosmos.visible = stars.visible = kin > 0.001; moonMesh.visible = kin > 0.001;
    if (kin > 0.001) {
      const portraitC = innerWidth < innerHeight;
      sky.material.uniforms.uSpace.value = kin;
      stars.material.opacity = kin; stars.rotation.y = t * .004 + kp * .25;
      sunCos.intensity = 2.6 * kin; rimCos.intensity = 1.4 * kin;
      const ph0 = portraitC ? new THREE.Vector3(0, 1.25, -11.5) : planetHome;
      cosmos.position.copy(ph0); cosmos.position.y -= (1 - smooth(0, 1, kin)) * 3.2; cosmos.position.x -= kp * .35;
      cosmos.scale.setScalar(lerp(.7, 1, kin) * (portraitC ? .7 : .86));
      planet.rotation.y = t * .03 + kp * 1.2; planet.rotation.x = .25;
      orbitRing.rotation.set(1.18 + kp * .1, .12, .35 - kp * .2);
      orbitLines.forEach((l, i) => { l.rotation.copy(orbitRing.rotation); l.rotation.z += i * .02; l.material.opacity = l.userData.o * kin; });
      ringU.uMelt.value = .14 * (1 - smooth(.25, 1, kin));
      orbitRing.scale.setScalar(lerp(.35, 1, smooth(0, .9, kin)));
      // moon on the orbit, then toward the viewer: it becomes the bottle cap in chapter 04
      const ma = t * .12 + kp * 3.2; const mo = new THREE.Vector3(Math.cos(ma) * 3.3, Math.sin(ma) * 3.3, 0).applyEuler(orbitRing.rotation).multiplyScalar(cosmos.scale.x).add(cosmos.position);
      const fly = smooth(.8, 1, kp);
      const front = new THREE.Vector3(); camera.getWorldDirection(front); const near = camera.position.clone().addScaledVector(front, .32);
      moonMesh.position.copy(mo).lerp(near, fly); moonMesh.material.color.setScalar(lerp(.6, .05, fly)); moonMesh.rotation.y = t * .1;
      knot.visible = false;
    } else sky.material.uniforms.uSpace.value = 0;
    // camera
    camAt(p, cp, ct);
    const par = (1 - smooth(0.1, 0.25, p)) * (isMobile ? 0 : 1);
    cp.x += mx * .35 * par; cp.y -= my * .18 * par;
    if (innerWidth < innerHeight) ct.y -= 0.42 * (1 - smooth(0.22, 0.4, p)); // portrait: lift the bike above the headline
    if (kin > 0.001) { const tgt = (innerWidth < innerHeight ? new THREE.Vector3(0, 1.25, -11.5) : planetHome); ct.lerp(new THREE.Vector3(tgt.x * .45, tgt.y * .6, tgt.z), smooth(0, 1, kin) * .5); cp.y += kp * .2; cp.x -= kp * .25; }
    camera.position.copy(cp); camera.lookAt(ct);

    // overlays
    const heroO = 1 - smooth(0.08, 0.17, p);
    ph.style.opacity = heroO; ph.style.transform = `translateY(${-p * 120}px)`; ph.style.pointerEvents = heroO > .5 ? 'auto' : 'none';
    const lmO = smooth(0.72, 0.8, p) * (1 - smooth(0.0, 0.5, q));
    plm.style.opacity = lmO; plm.style.pointerEvents = lmO > .5 ? 'auto' : 'none';
    plm.style.transform = `translateY(${(1 - smooth(0.72, 0.84, p)) * 30}px)`;
    hdr.classList.toggle('solid', p > 0.995 || q > 0.05);

    // product: dissolve in, liquid swaps, drag flips
    const rect = slot.getBoundingClientRect();
    const target = smooth(0.12, 0.8, q);
    if (swapPhase === 1) { reveal = Math.max(0, reveal - dt * 2.4); if (reveal <= 0.001) { teeU.uTex.value = pendingFace ? texB : texF; swapPhase = 2; } }
    else if (swapPhase === 2) { reveal = Math.min(target, reveal + dt * 1.6); if (reveal >= target - .001) swapPhase = 0; }
    else reveal += (target - reveal) * Math.min(1, dt * 4);
    teeU.uReveal.value = reveal; teeU.uFromLeft.value = swapPhase ? 0 : 1;
    if (!dragging) dragAngle += (flipTarget - dragAngle) * Math.min(1, dt * 8);
    flipAngle = dragAngle;
    const cosA = Math.cos(flipAngle);
    if (!swapPhase) teeU.uTex.value = (Math.abs(Math.round(flipAngle / Math.PI)) % 2) ? texB : texF;
    const img = teeU.uTex.value.image; const ar = img ? img.width / img.height : 723 / 890;
    let w = rect.width, h = rect.width / ar; if (h > rect.height) { h = rect.height; w = h * ar; }
    tee.scale.set(w * Math.max(Math.abs(cosA), 0.02), h, 1);
    tee.position.set(rect.left + rect.width / 2, -(rect.top + rect.height / 2), 0);
    tee.visible = rect.bottom > 0 && rect.top < innerHeight && reveal > 0.001;

    renderer.clear();
    renderer.render(scene, camera);
    if (tee.visible) { renderer.clearDepth(); renderer.render(ui, ortho); }
    if (!shown) { shown = true; canvas.classList.add('on'); }
  }
  loop();
  window.__bmc = { renderer, setP: v => { pTarget = p = v; } };
}
