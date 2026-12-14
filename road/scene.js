import * as THREE from 'three';

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
try { await Promise.race([Promise.all(['600 40px "Geist"', '400 40px "Libre Caslon Display"', '500 20px "Geist Mono"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 1500))]); } catch (e) {}

// ---------- story data ----------
// look: beard + hair John has once he has finished this stop
const ICON = {
  hammer: '<path d="M10 14h18v8H10zM22 22l14 16" />',
  square: '<path d="M12 8v30h28M12 30h6M12 22h4M12 14h6M20 38v-6M28 38v-4" />',
  headlamp: '<path d="M8 22h8M32 22h8M16 16h16v12H16zM36 10l6-4M36 34l6 4M24 16v12" />',
  map: '<path d="M6 12l12-4 12 4 12-4v28l-12 4-12-4-12 4zM18 8v28M30 12v28" />',
  drill: '<path d="M8 14h22v10H8zM30 17h12M14 24l-2 16h8l2-16" />',
  hardhat: '<path d="M6 32h36M10 32V24l6-8h16l6 8v8M24 16v-4M20 12h8" />',
  toolbox: '<path d="M6 18h36v20H6zM18 18v-6h12v6M6 26h36M22 26v4h4v-4" />',
  lantern: '<path d="M16 14h16v24H16zM20 10h8v4h-8zM24 6v4M20 20h8v12h-8z" />',
  torch: '<path d="M6 30l20-12M26 18l6-4 4 6-6 4zM36 14l6-6M38 20h6M32 8V2" />',
  wrench: '<path d="M14 40l16-22M30 18l-4-8 6-4v8h8l-4 6z" />',
  crane: '<path d="M6 42h36M12 42V14h24v28M12 24h24M12 33h24M24 14v28M12 14l12 10" />',
};
const STOPS = [
  { x: 0, hero: true, place: 'Start', look: ['clean', 'short'] },
  { x: 16, place: 'Neovinci', meta: '2020 · Neovinci', title: 'Dropped out of physics for Neovinci',
    body: "At 18 I started a platform for university entrance exam material, because there wasn't a decent one. I taught myself full stack and left physics to go all in. The simplest shelter there is, and it still keeps the rain out.",
    result: '→ Still live, still monetized by ads', tool: 'hammer', toolName: 'Hammer', toolWhy: 'the first thing you need to build anything', look: ['stubble', 'short'] },
  { x: 30, place: 'Mechanical engineering', meta: '2022 · Mechanical engineering', title: 'Top of the class',
    body: 'Two years at the top of my mechanical engineering class, building on the side the whole time. A workbench, some theory, and things that have to hold weight.',
    result: '→ Top of the class, first two years', tool: 'square', toolName: 'Square', toolWhy: 'measure twice, cut once', look: ['goatee', 'long'] },
  { x: 44, place: 'Boom Tickets', meta: '2022 – 2024 · Boom Tickets', title: 'Ticketing software for nightclubs',
    body: 'I co-founded Boom Tickets and built the first version myself. Then I went club by club, sold it in person and let their answers decide what got built next. When it needed all of me, I left the degree.',
    result: '→ Validated in southern Spain and Portugal', tool: 'headlamp', toolName: 'Headlamp', toolWhy: 'for the nights spent inside clubs', look: ['beard', 'short'] },
  { x: 54, place: 'Porto', meta: 'Milestone · Boom Tickets', title: 'A month in Porto',
    body: 'Moved to Porto for a month with my co-founder to open the Portuguese market, door by door.',
    tool: 'map', toolName: 'Map', toolWhy: 'a new market, on foot', sign: 'PORTO', look: ['beard', 'short'] },
  { x: 63, place: 'Impulse III', meta: 'Program · Boom Tickets', title: 'Impulse III accelerator',
    body: 'Boom Tickets was accelerated by espacio_RES in its Impulse III program.',
    tool: 'drill', toolName: 'Power drill', toolWhy: 'same job, faster', sign: 'IMPULSE III', look: ['beard', 'short'] },
  { x: 72, place: 'EIA', meta: 'Award · 2023', title: 'Winner, European Innovation Academy',
    body: 'First place among 100+ startups.',
    tool: 'hardhat', toolName: 'Hard hat', toolWhy: 'bigger builds ahead', look: ['beard', 'short'] },
  { x: 82, place: 'Santander X', meta: 'Award · 2023', title: 'Winner, Santander X Explorer',
    body: 'Among entrepreneurs from 12 countries.',
    tool: 'toolbox', toolName: 'Toolbox', toolWhy: 'everything so far, in one hand', sign: '12 COUNTRIES', look: ['beard', 'short'] },
  { x: 96, place: 'Germany', meta: 'Germany', title: 'A cabin where I knew nobody',
    body: 'New country, new language, nobody I knew. I learned German and kept building, more than once until 3 AM in a local library.',
    result: '→ Starting from zero, somewhere new', tool: 'lantern', toolName: 'Lantern', toolWhy: 'for 3 AM in the library', look: ['beard', 'short'] },
  { x: 112, place: 'CoverManager', meta: '2024 – now · CoverManager', title: 'Strip it, weld it, wire it',
    body: 'Boom Tickets came in through CoverExperiences, which was losing €100k a month. I audited billing, support, product and tech, found the work that repeated in each, and rebuilt every team around the process and tooling that absorbs it.',
    result: '→ €1M+ ARR in year one, EBITDA positive', tool: 'torch', toolName: 'Welding torch', toolWhy: 'for rebuilding what already runs', look: ['goatee', 'short'] },
  { x: 128, place: 'Services → products', meta: 'Turning services into products', title: 'Systems that run without me',
    body: "Chickens taught me routines. The garden taught me that watering by hand doesn't scale. Same at work: spot what repeats in custom client work and turn it into product and process.",
    result: '→ Billing 15 h/week to 2.5 h · CoverAI 5,000+ restaurants · 30,000 restaurants on my products', tool: 'wrench', toolName: 'Wrench', toolWhy: 'fix what repeats once, for good', look: ['clean', 'short'] },
  { x: 144, place: 'Next build', meta: 'Next build', title: 'Zero to a hundred',
    body: 'Hammer to welding torch, tipi to a homestead that runs itself. Each build bigger than the last. Got something that needs building?',
    links: true, icon: 'crane', look: ['clean', 'mid'] },
];

// What you see when you click a build: John walks over and steps in, gets behind it or climbs it.
const DETAILS = {
  1: { verb: 'Step inside the tipi', at: [3, 0, -3.0], path: [[3, 0, -1.3], [3, 0, -2.0]], room: 'tipi', focus: [3.8, 1.4, -3], dist: 0.9,
    title: 'Inside Neovinci',
    paras: ["At 18 there wasn't a decent place to find university entrance exam material, so I built one.", 'That became <a href="https://neovinci.es" target="_blank" rel="noopener">Neovinci</a>. I taught myself full stack to do it. Once it worked, I left my physics degree to go all in. It runs on ads and still pays for itself today.'],
    list: ['Started at 18, in 2020', 'Self-taught full stack', 'Monetized with ads, still live'] },
  2: { verb: 'Get behind the bench', at: [3.6, 0, -4.3], path: [[6.2, 0, -1.6], [6.2, 0, -4.3]], focus: [3.6, 1.2, -3], dist: 0.8,
    title: 'At the workbench',
    paras: ['Two years at the top of my mechanical engineering class, with Boom Tickets growing on the side.', 'I also taught at my university. When Boom needed all of me, I left the degree.'],
    photo: ['../linkedin.jpg', 'Teaching at my university'],
    list: ['Top of the class, years one and two', 'Taught at the university', 'Left to build Boom Tickets full time'] },
  3: { verb: 'Get behind the counter', at: [6.6, 0, -3.25], path: [[8.6, 0, -1.6], [8.6, 0, -3.25]], photo: ['../radio.jpeg', 'On Canal Sur Radio with Boom Tickets'], focus: [5.2, 1.2, -3], dist: 1,
    title: 'Behind the Boom Tickets counter',
    paras: ['Ticketing software for nightclubs. I built the first version myself and sold it to clubs in Porto in person.'],
    lessons: [
      ['I built for months before I sold anything.', 'Early on I polished features nobody had asked for, because building felt like progress.', 'With Boom Tickets I went to clubs in Porto myself and let their answers decide what got built.'],
      ['I tried to be the whole team.', 'Product, code, sales and support all went through me. I became the bottleneck of my own company.', 'Now the first thing I build is the process, so the work runs without me in the middle.'],
    ],
    list: ['Validated in southern Spain and Portugal', 'A month in Porto with my co-founder', 'Impulse III accelerator, espacio_RES', 'Winner, EIA and Santander X Explorer', 'Merged into CoverManager'] },
  6: { verb: 'Climb the podium', at: [3.3, 0.95, -2.85], path: [[1.4, 0, -1.6], [1.4, 0, -2.85], [2.5, 0.6, -2.85]], focus: [3.6, 1.3, -3], dist: 0.8,
    title: 'On the podium',
    paras: ['<a href="https://www.inacademy.eu/" target="_blank" rel="noopener">European Innovation Academy</a> 2023: first place among 100+ startups.', 'The same year, winner of <a href="https://explorerbyx.org/" target="_blank" rel="noopener">Santander X Explorer</a> among entrepreneurs from 12 countries, and a Telefónica Hackathon finalist.'],
    photo: ['../winners.jpeg', 'EIA 2023, winner among 100+ startups'] },
  8: { verb: 'Go into the cabin', at: [2.1, 0, -3.6], path: [[2.1, 0, -1.4], [2.1, 0, -2.2]], room: 'cabin', focus: [3.2, 1.6, -4], dist: 1,
    title: 'A year in Germany',
    paras: ['A new country, a new language and nobody I knew. I learned German and kept building, more than once until 3 AM in a local library.', 'It taught me to start from zero somewhere new.'],
    photo: ['../library.jpg', 'Late night, a library in Germany'],
    list: ['Spanish and English, native', 'French, professional', 'German and Arabic, conversational'] },
  9: { verb: 'Get in the van', at: [3.35, 0.5, -3.0], path: [[3.35, 0, -1.2], [3.35, 0, -1.9]], room: 'van', focus: [3.4, 1.3, -3], dist: 1,
    title: 'Under the hood at CoverManager',
    paras: ['CoverExperiences was losing €100k a month after the merger. A lot of the value was in service work: setups, billing and support, done slightly differently for every client.', 'I audited billing, support, product and tech, found the work that repeated in each, and rebuilt every team around the process and tooling that absorbs it. €1M+ ARR in year one, EBITDA positive.'],
    list: ['Billing at PremiumGuest: 15 h/week to 2.5 h in 2 months', 'Plug-and-play module: one product, two parent platforms', 'Data platform on BigQuery behind 30,000+ restaurants', 'GTM for a restaurant data platform: 20% monthly retention, all organic'],
    lessons: [['My first weld held for about a day.', 'I learned welding on the camper build. The first joints looked fine and cracked on the first bumpy road.', 'Ground it out, redid it, and learned to test things on the bumpy road before calling them done.']] },
  10: { verb: 'Walk into the coop run', at: [1.9, 0, -2.4], focus: [3.9, 0.8, -3.6], dist: 1,
    title: 'Systems that run without me',
    paras: ['I kept chickens. They taught me more about routines than any productivity book. Then I automated my vegetable garden, because watering by hand doesn’t scale.', 'Work is the same: spot what repeats in custom client work and turn it into product and process, so the service scales without scaling the team.'],
    lessons: [['I automated a mess.', 'I once wrote software around a broken workflow. It just made the broken part faster.', 'Process first, code second. That order is why billing at PremiumGuest went from 15 hours a week to 2.5.']],
    list: ['CoverAI: first users within a month, then weekly discovery cycles', 'CoverAI: 5,000+ restaurants', '30,000 restaurants on products I’ve built'] },
  11: { verb: 'Walk up to the tower', at: [4.4, 0, -3.15], focus: [4.4, 3.4, -3.4], dist: 1.25,
    title: 'The next build',
    paras: ['Every tool on the belt, and a bigger build each time.', 'Got something that needs building? Say hi.'],
    links: true },
};
const XS = STOPS.map(s => s.x);
const KS = STOPS.map((s, i) => i === 1 ? 1.4 : 1); // the tipi is drawn a bit bigger than the rest
const KR = 1.4; // and the rooms inside them
const N = STOPS.length - 1;
const svg = k => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square" stroke-linejoin="miter">${ICON[k]}</svg>`;

// cards + belt (rendered before WebGL so the no-WebGL fallback still reads)
const panelsEl = document.getElementById('panels');
panelsEl.innerHTML = STOPS.map((s, i) => s.hero ? `
  <article class="card hero" data-i="0"><div>
    <p class="meta">John Leon</p>
    <h1>I build products that take companies from zero to a hundred.</h1>
    <p>This is the long way through my story: every stop on this road is something I built, and each one left me a tool I still carry.</p>
    <p class="hint">Scroll to walk. Scroll fast to skip ahead.</p>
  </div></article>` : `
  <article class="card" data-i="${i}">
    <div class="icon">${svg(s.tool || s.icon)}</div>
    <div>
      <p class="meta">${String(i).padStart(2, '0')} / ${N} · ${s.meta}</p>
      <h2>${s.title}</h2>
      <p>${s.body}</p>
      ${s.result ? `<p class="result">${s.result}</p>` : ''}
      ${s.tool ? `<p class="tool">+ Tool: <b>${s.toolName}</b> · ${s.toolWhy}</p>` : ''}
      ${DETAILS[i] ? `<button class="enter" data-i="${i}">${DETAILS[i].verb}</button>` : ''}
      ${s.links ? `<div class="links"><a href="https://www.linkedin.com/in/john-nicolas-leon-kabarity/" rel="me">LinkedIn</a><a href="https://x.com/johnnleon02" rel="me">X</a><a href="https://github.com/johnleonkab" rel="me">GitHub</a></div>` : ''}
    </div>
  </article>`).join('');
const beltEl = document.getElementById('belt');
beltEl.innerHTML = '<span class="lbl">Tools</span>' + STOPS.filter(s => s.tool).map(s => `<span class="slot" data-tool="${s.tool}" title="${s.toolName}">${svg(s.tool)}</span>`).join('');

// ---------- renderer / scene ----------
const canvas = document.getElementById('scene');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
} catch (e) {
  document.body.classList.add('nogl');
  throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf6f5f1);
const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 600);

// Flat, stepped shading: three hard tones, no smooth falloff.
const ramp = new THREE.DataTexture(new Uint8Array([95, 95, 95, 255, 175, 175, 175, 255, 255, 255, 255, 255]), 3, 1);
ramp.minFilter = ramp.magFilter = THREE.NearestFilter;
ramp.needsUpdate = true;
const toon = (c, extra = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: ramp, ...extra });
const M = {
  white: toon(0xf4f4f4),
  whiteDS: toon(0xf4f4f4, { side: THREE.DoubleSide }),
  light: toon(0xd2d2d2),
  grey: toon(0x7a7a7a),
  stubble: toon(0x9a9a9a),
  beard: toon(0x4d4d4d),
  black: toon(0x1c1c1c),
  accent: toon(0xd6402a),
  glow: new THREE.MeshBasicMaterial({ color: 0xd6402a }),
  ground: toon(0xfdfcf9),
};

scene.add(new THREE.AmbientLight(0xffffff, 0.9));
const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 80 });
sun.shadow.bias = -0.0008;
scene.add(sun, sun.target);

// ---------- helpers ----------
let CUR = null; // collects meshes while a build step / tool / look is being created
const TICK = [];
function add(parent, geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  if (CUR) CUR.push(m);
  return m;
}
const box = (p, w, h, d, mat, x, y, z) => add(p, new THREE.BoxGeometry(w, h, d), mat, x, y, z);
function rod(p, a, b, r, mat, seg = 6) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const m = add(p, new THREE.CylinderGeometry(r, r, A.distanceTo(B), seg), mat);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return m;
}
function prism(p, w, h, d, mat, x, y, z) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  g.translate(0, 0, -d / 2);
  return add(p, g, mat, x, y, z);
}
function label(p, text, w, h, x, y, z, { bg = '#fdfcf9', fg = '#1b1a17' } = {}) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = Math.round(512 * h / w);
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = c.height * 0.66;
  const font = () => `600 ${size}px "Geist", system-ui, sans-serif`;
  g.font = font();
  while (g.measureText(text).width > c.width * 0.86) { size *= 0.92; g.font = font(); }
  g.fillText(text, c.width / 2, c.height / 2 + size * 0.04);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t }));
  m.position.set(x, y, z);
  p.add(m);
  if (CUR) CUR.push(m);
  return m;
}
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const backOut = t => { const s = 1.70158; t -= 1; return t * t * ((s + 1) * t + s) + 1; };
let seed = 7;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function collect(fn) { CUR = []; fn(); const out = CUR; CUR = null; for (const m of out) m.userData.s = m.scale.clone(); return out; }
function setPop(meshes, v) {
  for (const m of meshes) {
    m.visible = v > 0.001;
    m.scale.copy(m.userData.s).multiplyScalar(Math.max(v, 0.0001));
  }
}

// ---------- world ----------
const ground = add(scene, new THREE.PlaneGeometry(800, 340), M.ground, 70, 0, 70);
ground.rotation.x = -Math.PI / 2;
ground.castShadow = false;
box(scene, 215, 0.02, 0.06, M.black, 92, 0.01, 0.15).castShadow = false;
for (let x = -14; x < 200; x += 2.4) box(scene, 1.1, 0.02, 0.12, M.black, x, 0.01, 2.6).castShadow = false;
for (let i = 0; i < 170; i++) {
  const x = -20 + rand() * 235;
  const z = rand() < 0.5 ? -9 - rand() * 18 : 3.6 + rand() * 2.5;
  const r = 0.08 + rand() * 0.22;
  const m = add(scene, new THREE.DodecahedronGeometry(r, 0), rand() < 0.5 ? M.grey : M.black, x, r * 0.5, z);
  m.rotation.set(rand() * 3, rand() * 3, 0);
}
function sign(p, text, x, z, w = 1.1) {
  rod(p, [x, 0, z], [x, 1.5, z], 0.05, M.black);
  box(p, w + 0.06, 0.66, 0.04, M.black, x, 1.55, z + 0.02);
  label(p, text, w, 0.6, x, 1.55, z + 0.06);
}

// Each build stop is a group of steps John assembles himself the first time he arrives.
const SITES = [];
function site(i, footprint) {
  const g = new THREE.Group();
  g.position.x = XS[i];
  g.scale.setScalar(KS[i]);
  scene.add(g);
  const s = { g, steps: [], prog: 0 };
  s.step = fn => { const ms = collect(() => fn(g)); setPop(ms, 0); s.steps.push(ms); return s; };
  if (footprint) { // staked-out plot, visible until it's built
    const [x0, z0, x1, z1] = footprint;
    s.plot = new THREE.Group(); g.add(s.plot);
    const ln = (w, d, x, z) => { const m = box(s.plot, w, 0.02, d, M.black, x, 0.012, z); m.castShadow = false; };
    ln(x1 - x0, 0.04, (x0 + x1) / 2, z0); ln(x1 - x0, 0.04, (x0 + x1) / 2, z1);
    ln(0.04, z1 - z0, x0, (z0 + z1) / 2); ln(0.04, z1 - z0, x1, (z0 + z1) / 2);
    for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) box(s.plot, 0.06, 0.3, 0.06, M.accent, x, 0.15, z);
  }
  g.userData.site = i;
  STOPS[i].site = s;
  SITES.push(s);
  return s;
}
// Milestone stops: a crate John opens to get his tool.
function crate(i, text) {
  const g = new THREE.Group();
  g.position.x = XS[i];
  scene.add(g);
  box(g, 0.8, 0.6, 0.6, M.black, 1.3, 0.3, -0.7);
  box(g, 0.82, 0.1, 0.62, M.accent, 1.3, 0.42, -0.7);
  const lid = new THREE.Group(); lid.position.set(1.3, 0.6, -1.0); g.add(lid);
  box(lid, 0.84, 0.08, 0.64, M.white, 0, 0.04, 0.3);
  if (text) sign(g, text, 3.4, -1.6, text.length > 6 ? 1.9 : 1.2);
  STOPS[i].lid = lid;
}

// 00 start
sign(scene, '0', 3.2, -0.8);

// 01 Neovinci: tipi + fire
const flames = [];
site(1, [1.3, -5.2, 6.6, -0.8])
  .step(g => {
    const top = new THREE.Vector3(3, 4.0, -3.5);
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * Math.PI * 2 + 0.9425;
      const base = new THREE.Vector3(3 + 1.55 * Math.cos(a), 0, -3.5 + 1.55 * Math.sin(a));
      rod(g, base.toArray(), top.clone().add(top.clone().sub(base).multiplyScalar(0.14)).toArray(), 0.05, M.black);
    }
  })
  .step(g => {
    add(g, new THREE.CylinderGeometry(0.32, 1.45, 3.15, 5, 1, true), M.whiteDS, 3, 1.58, -3.5).rotation.y = -0.628;
    // doorway sits flat on the front face of the cone, leaning with it
    const dw = new THREE.Group(); dw.position.set(3, 0, -2.3); dw.rotation.x = -0.2826; g.add(dw);
    prism(dw, 1.5, 2.5, 0.02, M.black, 0, 0, 0);
    const flap = new THREE.Group(); flap.position.set(-0.75, 0, 0.03); dw.add(flap);
    prism(flap, 1.5, 2.5, 0.03, M.white, 0.75, 0, 0);
    STOPS[1].door = v => { flap.rotation.y = -1.9 * v; };
  })
  .step(g => { for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; add(g, new THREE.DodecahedronGeometry(0.17, 0), M.grey, 5.6 + 0.5 * Math.cos(a), 0.08, -1.5 + 0.5 * Math.sin(a)); } })
  .step(g => { for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; rod(g, [5.6 + 0.4 * Math.cos(a), 0, -1.5 + 0.4 * Math.sin(a)], [5.6, 0.55, -1.5], 0.04, M.black); } })
  .step(g => {
    flames.push(add(g, new THREE.ConeGeometry(0.22, 0.7, 5), M.glow, 5.6, 0.35, -1.5));
    flames.push(add(g, new THREE.ConeGeometry(0.13, 0.45, 5), M.glow, 5.75, 0.25, -1.35));
  });
TICK.push(t => flames.forEach((f, i) => { if (f.visible) f.scale.y = f.userData.s.y * f.scale.x / f.userData.s.x * (1 + 0.25 * Math.sin(t * 11 + i * 2)); }));

// 02 Mechanical engineering: workbench with a truss bridge model
site(2, [1.4, -4.4, 6.0, -1.6])
  .step(g => { for (const x of [2.0, 5.2]) for (const z of [-3.6, -2.4]) rod(g, [x, 0, z], [x, 0.9, z], 0.05, M.black, 4); })
  .step(g => { box(g, 3.6, 0.12, 1.4, M.white, 3.6, 0.95, -3.0); box(g, 3.2, 0.06, 1.1, M.black, 3.6, 0.3, -3.0); })
  .step(g => { box(g, 0.3, 0.25, 0.3, M.black, 1.95, 1.13, -2.6); box(g, 0.06, 0.06, 0.4, M.grey, 1.95, 1.13, -2.3); })
  .step(g => { rod(g, [2.7, 1.05, -3.1], [4.9, 1.05, -3.1], 0.025, M.black, 4); rod(g, [2.9, 1.5, -3.1], [4.7, 1.5, -3.1], 0.025, M.black, 4); })
  .step(g => { for (let k = 0; k < 4; k++) { const x = 2.9 + k * 0.6; rod(g, [x, 1.05, -3.1], [x, 1.5, -3.1], 0.018, M.black, 4); if (k < 3) rod(g, [x, 1.05, -3.1], [x + 0.6, 1.5, -3.1], 0.015, M.accent, 4); } })
  .step(g => { box(g, 0.6, 0.08, 0.45, M.white, 5.0, 1.05, -2.7); box(g, 0.55, 0.08, 0.42, M.light, 5.0, 1.13, -2.72); box(g, 0.5, 0.08, 0.4, M.white, 5.0, 1.21, -2.7); })
  .step(g => { rod(g, [5.3, 1.0, -3.5], [5.3, 1.9, -3.5], 0.02, M.black); box(g, 0.25, 0.12, 0.2, M.glow, 5.15, 1.88, -3.4); });

// 03 Boom Tickets: ridge tent + market stall
site(3, [0.9, -6.4, 8.2, -0.8])
  .step(g => prism(g, 2.6, 1.7, 3.2, M.white, 2.4, 0, -3.6))
  .step(g => {
    rod(g, [1.1, 0, -1.98], [2.4, 1.75, -1.98], 0.035, M.black);
    rod(g, [3.7, 0, -1.98], [2.4, 1.75, -1.98], 0.035, M.black);
    prism(g, 0.9, 1.05, 0.02, M.black, 2.4, 0, -1.99);
  })
  .step(g => {
    rod(g, [2.4, 1.7, -2.0], [2.4, 0, -0.9], 0.012, M.black);
    rod(g, [2.4, 1.7, -5.2], [2.4, 0, -6.3], 0.012, M.black);
  })
  .step(g => { for (const x of [5.4, 7.8]) for (const z of [-3.7, -2.1]) rod(g, [x, 0, z], [x, 2.35, z], 0.05, M.black); })
  .step(g => box(g, 2.6, 1.0, 0.8, M.white, 6.6, 0.5, -2.4))
  .step(g => { box(g, 2.9, 0.06, 1.9, M.accent, 6.6, 2.4, -2.9).rotation.x = 0.22; })
  .step(g => label(g, 'TICKETS', 2.0, 0.42, 6.6, 1.72, -2.06))
  .step(g => box(g, 0.18, 0.26, 0.18, M.glow, 5.4, 1.85, -1.95));

// 04–07 Boom milestones
crate(4, 'PORTO');
crate(5, 'IMPULSE III');
// 06 EIA: podium + trophy
site(6, [1.6, -4.0, 5.6, -2.0])
  .step(g => box(g, 1.0, 0.6, 1.0, M.white, 2.5, 0.3, -3.0))
  .step(g => box(g, 1.0, 0.95, 1.0, M.white, 3.55, 0.475, -3.0))
  .step(g => box(g, 1.0, 0.4, 1.0, M.white, 4.6, 0.2, -3.0))
  .step(g => { label(g, '2', 0.4, 0.4, 2.5, 0.3, -2.49); label(g, '1', 0.4, 0.4, 3.55, 0.5, -2.49); label(g, '3', 0.4, 0.4, 4.6, 0.2, -2.49); })
  .step(g => { box(g, 0.3, 0.08, 0.3, M.black, 3.85, 0.99, -3.25); rod(g, [3.85, 1.0, -3.25], [3.85, 1.25, -3.25], 0.04, M.black); box(g, 0.36, 0.34, 0.36, M.accent, 3.85, 1.42, -3.25); })
  .step(g => { rod(g, [5.3, 0, -3.4], [5.3, 2.6, -3.4], 0.03, M.black); box(g, 0.7, 0.42, 0.03, M.accent, 5.66, 2.36, -3.4); });
crate(7, '12 COUNTRIES');

// 08 Germany: cabin in the pines
const cab = site(8, [1.2, -5.5, 4.8, -2.4])
  .step(g => box(g, 3.2, 2.4, 2.6, M.white, 3, 1.2, -4))
  .step(g => prism(g, 3.8, 1.4, 3.0, M.black, 3, 2.4, -4))
  .step(g => {
    box(g, 0.95, 2.0, 0.02, M.black, 2.1, 1.0, -2.69);
    const door = new THREE.Group(); door.position.set(1.625, 0, -2.66); g.add(door);
    box(door, 0.95, 2.0, 0.05, M.grey, 0.475, 1.0, 0);
    STOPS[8].door = v => { door.rotation.y = -1.7 * v; };
    box(g, 0.35, 0.9, 0.35, M.grey, 4.0, 3.3, -4.4);
  })
  .step(g => box(g, 0.66, 0.6, 0.04, M.glow, 3.9, 1.4, -2.69))
  .step(g => { box(g, 1.2, 0.12, 0.5, M.black, 3.9, 0.45, -2.2); box(g, 0.08, 0.45, 0.4, M.black, 3.4, 0.22, -2.2); box(g, 0.08, 0.45, 0.4, M.black, 4.4, 0.22, -2.2); });
function pine(g, x, z, s = 1) {
  rod(g, [x, 0, z], [x, 0.7 * s, z], 0.08 * s, M.black);
  add(g, new THREE.ConeGeometry(1.0 * s, 1.5 * s, 6), M.black, x, 1.3 * s, z);
  add(g, new THREE.ConeGeometry(0.78 * s, 1.25 * s, 6), M.black, x, 2.1 * s, z);
  add(g, new THREE.ConeGeometry(0.52 * s, 1.0 * s, 6), M.black, x, 2.8 * s, z);
}
for (const [x, z, s] of [[-0.6, -6, 1.2], [0.4, -8.5, 1.4], [6.6, -6.4, 1.3], [7.8, -3.6, 1], [5.6, -8.8, 1.5], [9.4, -7.5, 1.2]]) cab.step(g => pine(g, x, z, s));

// 09 CoverManager: camper van
const vanWin = [];
site(9, [0.6, -4.6, 7.4, -1.0])
  .step(g => { for (const x of [1.7, 4.8]) for (const z of [-4.15, -2.25]) add(g, new THREE.CylinderGeometry(0.42, 0.42, 0.3, 10), M.black, x, 0.42, z).rotation.x = Math.PI / 2; })
  .step(g => { box(g, 4.4, 1.9, 1.9, M.white, 3.1, 1.45, -3.2); box(g, 0.8, 0.9, 1.86, M.white, 5.7, 0.95, -3.2); })
  .step(g => {
    vanWin.push(box(g, 0.05, 0.75, 1.6, M.black, 5.31, 1.95, -3.2));
    vanWin.push(box(g, 0.9, 0.55, 0.02, M.black, 4.6, 1.9, -2.24));
    vanWin.push(box(g, 1.3, 0.5, 0.02, M.black, 2.0, 1.9, -2.24));
    box(g, 1.3, 1.82, 0.02, M.black, 3.35, 1.435, -2.245);
    const door = new THREE.Group(); door.position.set(3.35, 1.435, -2.2); g.add(door);
    box(door, 1.3, 1.82, 0.04, M.white, 0, 0, 0);
    box(door, 1.3, 0.12, 0.01, M.accent, 0, -0.25, 0.025);
    box(door, 0.04, 0.3, 0.03, M.grey, -0.55, 0.05, 0.03);
    STOPS[9].door = v => { door.position.x = 3.35 + 1.3 * v; door.position.z = -2.2 + 0.08 * Math.min(1, v * 4); };
  })
  .step(g => { box(g, 1.8, 0.12, 0.02, M.accent, 1.8, 1.15, -2.235); box(g, 1.3, 0.12, 0.02, M.accent, 4.65, 1.15, -2.235); })
  .step(g => {
    for (const x of [1.7, 3.9]) box(g, 0.06, 0.12, 1.5, M.black, x, 2.46, -3.2);
    box(g, 2.6, 0.05, 1.5, M.black, 2.8, 2.55, -3.2);
    for (let i = 1; i < 4; i++) box(g, 0.02, 0.06, 1.5, M.grey, 1.5 + i * 0.65, 2.58, -3.2);
  })
  .step(g => { for (let i = 0; i < 6; i++) box(g, 0.04, 0.04, 0.5, M.black, 0.86, 0.8 + i * 0.3, -3.2); })
  .step(g => { box(g, 0.9, 0.06, 0.6, M.black, 6.9, 0.7, -1.4); rod(g, [6.9, 0, -1.4], [6.9, 0.7, -1.4], 0.03, M.black); box(g, 0.4, 0.5, 0.25, M.accent, 7.7, 0.25, -1.7); });

// 10 Homestead: coop, chickens, automated garden
const chickens = [];
let led;
site(10, [0, -6.6, 7.8, -1.2])
  .step(g => { for (const x of [1.0, 2.6]) for (const z of [-5.0, -4.0]) rod(g, [x, 0, z], [x, 0.55, z], 0.05, M.black); box(g, 1.8, 1.1, 1.4, M.black, 1.8, 1.05, -4.5); })
  .step(g => { prism(g, 2.1, 0.8, 1.6, M.white, 1.8, 1.6, -4.5); box(g, 0.4, 0.5, 0.02, M.white, 1.8, 0.9, -3.79); rod(g, [1.8, 0.62, -3.8], [1.8, 0, -2.9], 0.1, M.white, 4); })
  .step(g => {
    for (const x of [0.2, 1.05, 1.9, 2.75, 3.6]) rod(g, [x, 0, -3.5], [x, 0.7, -3.5], 0.03, M.white);
    for (const x of [0.2, 1.05, 1.45, 2.35, 2.75, 3.6]) rod(g, [x, 0, -1.4], [x, 0.7, -1.4], 0.03, M.white);
    for (const y of [0.35, 0.7]) {
      rod(g, [0.2, y, -3.5], [3.6, y, -3.5], 0.018, M.white);
      rod(g, [0.2, y, -1.4], [1.45, y, -1.4], 0.018, M.white); rod(g, [2.35, y, -1.4], [3.6, y, -1.4], 0.018, M.white);
      for (const x of [0.2, 3.6]) rod(g, [x, y, -3.5], [x, y, -1.4], 0.018, M.white);
    }
    const gate = new THREE.Group(); gate.position.set(1.45, 0, -1.4); g.add(gate);
    for (const y of [0.35, 0.7]) rod(gate, [0, y, 0], [0.9, y, 0], 0.018, M.white);
    rod(gate, [0.9, 0.05, 0], [0.9, 0.7, 0], 0.025, M.white); rod(gate, [0, 0.35, 0], [0.9, 0.7, 0], 0.015, M.white);
    STOPS[10].door = v => { gate.rotation.y = 1.6 * v; };
  })
  .step(g => {
    for (let i = 0; i < 4; i++) {
      const c = new THREE.Group();
      const body = add(c, new THREE.DodecahedronGeometry(0.2, 0), M.white, 0, 0.24, 0); body.scale.set(1.25, 0.95, 0.9);
      add(c, new THREE.BoxGeometry(0.13, 0.14, 0.13), M.white, 0.2, 0.42, 0);
      add(c, new THREE.BoxGeometry(0.04, 0.07, 0.07), M.accent, 0.2, 0.52, 0);
      add(c, new THREE.BoxGeometry(0.06, 0.03, 0.04), M.black, 0.29, 0.41, 0);
      g.add(c);
      chickens.push({ c, ph: i * 1.7, r: 0.5 + i * 0.12 });
    }
  })
  .step(g => { for (const z of [-5.0, -3.9, -2.8]) box(g, 2.7, 0.35, 0.8, M.black, 6.3, 0.18, z); })
  .step(g => {
    for (const z of [-5.0, -3.9, -2.8]) for (let i = 0; i < 5; i++) {
      const x = 5.25 + i * 0.52;
      if (i % 2) add(g, new THREE.ConeGeometry(0.15, 0.42, 5), M.white, x, 0.56, z - 0.1);
      else add(g, new THREE.IcosahedronGeometry(0.16, 0), M.white, x, 0.5, z - 0.1);
    }
  })
  .step(g => {
    for (const z of [-5.0, -3.9, -2.8]) rod(g, [4.85, 0.4, z + 0.28], [7.65, 0.4, z + 0.28], 0.03, M.accent);
    rod(g, [4.85, 0.4, -2.3], [4.85, 0.4, -5.6], 0.035, M.accent);
    add(g, new THREE.CylinderGeometry(0.42, 0.42, 1.2, 8), M.white, 4.3, 0.6, -6.0);
  })
  .step(g => {
    rod(g, [4.85, 0, -2.1], [4.85, 1.0, -2.1], 0.04, M.black);
    box(g, 0.28, 0.32, 0.12, M.white, 4.85, 1.12, -2.05);
    led = box(g, 0.06, 0.06, 0.02, M.glow, 4.85, 1.2, -1.98);
  });
TICK.push(t => {
  for (const { c, ph, r } of chickens) {
    const a = t * 0.35 + ph;
    c.rotation.y = Math.atan2(-(Math.cos(a * 1.3) * 1.3 * r * 0.75), -Math.sin(a) * r * 1.6);
    c.position.set(1.9 + Math.cos(a) * r * 1.6, Math.max(0, Math.sin(t * 3 + ph)) * 0.03, -2.45 + Math.sin(a * 1.3) * r * 0.75);
    const wx = c.position.x - (john.position.x - XS[10]) / KS[10], wz = c.position.z - john.position.z / KS[10], wd = Math.hypot(wx, wz), r0 = 0.45 / KS[10];
    if (wd < r0) { c.position.x += wx / (wd || 1) * (r0 - wd); c.position.z += wz / (wd || 1) * (r0 - wd); }
  }
  if (led && led.scale.x > 0.5) led.visible = Math.sin(t * 4) > -0.3;
});

// 11 Next build: frame + crane
let jib;
const s11 = site(11, [-0.2, -7.2, 7.0, -3.8]);
s11.step(g => sign(g, '100', 9.2, -0.8));
for (let lvl = 0; lvl < 3; lvl++) {
  s11.step(g => {
    const y0 = lvl * 2, y1 = y0 + 2;
    for (const x of [2.4, 4.4, 6.4]) for (const z of [-6.2, -4.4]) rod(g, [x, y0, z], [x, y1, z], 0.06, M.black, 4);
    for (const z of [-6.2, -4.4]) rod(g, [2.4, y1, z], [6.4, y1, z], 0.05, M.black, 4);
    for (const x of [2.4, 4.4, 6.4]) rod(g, [x, y1, -6.2], [x, y1, -4.4], 0.05, M.black, 4);
    rod(g, [2.4, y0, -4.4], [4.4, y1, -4.4], 0.025, M.black, 4);
    if (lvl < 2) box(g, 4.2, 0.12, 2.0, M.white, 4.4, y1, -5.3);
  });
}
const scaffold = s11.steps.slice(1).flat();
s11.step(g => box(g, 0.35, 21, 0.35, M.white, 0.6, 10.5, -6.6))
  .step(g => {
    jib = new THREE.Group();
    jib.position.set(0.6, 21, -6.6);
    g.add(jib);
    box(jib, 7.4, 0.28, 0.28, M.accent, 1.6, 0, 0);
    box(jib, 0.9, 0.6, 0.5, M.black, -1.8, -0.15, 0);
    rod(jib, [4.2, 0, 0], [4.2, -3.6, 0], 0.012, M.black);
    box(jib, 0.25, 0.25, 0.25, M.accent, 4.2, -3.7, 0);
  });
// the tower: squircle plan that tapers and rounds off, facade of vertical fins, open lattice crown
const TW = [4.4, -5.3], TOP = 15, CROWN = 18.2;
const towerW = y => y <= TOP ? 1.7 - 0.35 * Math.pow(y / TOP, 1.5) : 1.35 * Math.sqrt(Math.max(0, 1 - ((y - TOP) / 3.7) ** 2));
const towerN = y => 5 - 2 * clamp(y / CROWN); // corners get rounder toward the top
function towerPt(t, y, grow = 0) {
  const c = Math.cos(t), sn = Math.sin(t), e = 2 / towerN(y), w = towerW(y) + grow;
  return [TW[0] + w * Math.sign(c) * Math.abs(c) ** e, y, TW[1] + w * Math.sign(sn) * Math.abs(sn) ** e];
}
function towerShell(y0, y1, uRep, vH, grow = 0) {
  const nU = 112, rows = Math.max(2, Math.ceil((y1 - y0) / 0.25) + 1), pos = [], uv = [], idx = [];
  for (let j = 0; j < rows; j++) {
    const y = y0 + (y1 - y0) * j / (rows - 1);
    const row = []; for (let i = 0; i <= nU; i++) row.push(towerPt(i / nU * Math.PI * 2, y, grow));
    const cum = [0]; for (let i = 1; i <= nU; i++) cum.push(cum[i - 1] + Math.hypot(row[i][0] - row[i - 1][0], row[i][2] - row[i - 1][2]));
    row.forEach((pt, i) => { pos.push(...pt); uv.push(cum[i] / cum[nU] * uRep, y / vH); }); // fins evenly spaced along the outline
  }
  for (let j = 0; j < rows - 1; j++) for (let i = 0; i < nU; i++) { const a = j * (nU + 1) + i, b = a + nU + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
function tileTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}
// facade: pale glass between white vertical sunshades, a thin line at every floor
const facadeTex = tileTex(32, 64, (g, w, h) => { g.fillStyle = '#b9b9b9'; g.fillRect(0, 0, w, h); g.fillStyle = '#d6d6d6'; g.fillRect(0, 0, w, h * 0.45); g.fillStyle = '#fafafa'; g.fillRect(0, 0, 9, h); g.fillRect(0, h - 5, w, 5); });
// crown: the same fins with nothing behind them
const crownTex = tileTex(32, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#fafafa'; g.fillRect(0, 0, 10, h); g.fillRect(0, h - 6, w, 6); });
const M_facade = toon(0xffffff, { map: facadeTex });
const M_crown = toon(0xffffff, { map: crownTex, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide });
const FINS = 56;
const lobby = () => towerShell(0, 0.95, FINS / 2, 0.95);
s11.step(g => {
  add(g, lobby(), M.light).receiveShadow = false;
  add(g, towerShell(0.95, 4, FINS, 0.32), M_facade).receiveShadow = false;
  add(g, towerShell(0.93, 0.99, 1, 1, 0.03), M.white);
  box(g, 0.9, 0.8, 0.06, M.black, TW[0], 0.4, TW[1] + 1.71);
});
for (const [a, b] of [[4, 8], [8, 12], [12, TOP]]) s11.step(g => { add(g, towerShell(a, b, FINS, 0.32), M_facade).receiveShadow = false; });
s11.step(g => {
  const roof = new THREE.Shape();
  for (let i = 0; i <= 64; i++) { const [x, , z] = towerPt(i / 64 * Math.PI * 2, TOP); i ? roof.lineTo(x - TW[0], -(z - TW[1])) : roof.moveTo(x - TW[0], -(z - TW[1])); }
  const r = add(g, new THREE.ShapeGeometry(roof), M.light, TW[0], TOP + 0.01, TW[1]); r.rotation.x = -Math.PI / 2;
  const cr = add(g, towerShell(TOP, CROWN, FINS, 0.85), M_crown); cr.castShadow = false; cr.receiveShadow = false;
  add(g, towerShell(CROWN - 0.06, CROWN, 1, 1, 0.02), M.white);
});
const morphStep = s11.steps.length;
s11.step(() => {}); // the scaffold folds away once the tower stands
let scaffoldGone = false;
TICK.push(t => {
  if (jib) jib.rotation.y = Math.sin(t * 0.25) * 0.5 - 0.15;
  const f = clamp(s11.prog - morphStep);
  if (f > 0 && !scaffoldGone) { for (let k = 1; k <= 3; k++) s11.steps[k] = []; setPop(scaffold, 1 - f); if (f >= 1) scaffoldGone = true; }
});

// ---------- John ----------
const john = new THREE.Group();
const JS = 0.8; // John's size against the builds
const JS_IN = 0.5; // and inside the tipi, cabin and van, so the room feels big
const body = new THREE.Group();
john.add(body);
const limb = (x, y) => { const p = new THREE.Group(); p.position.set(x, y, 0); body.add(p); return p; };
const legL = limb(0.12, 0.95), legR = limb(-0.12, 0.95);
for (const l of [legL, legR]) { box(l, 0.17, 0.88, 0.19, M.black, 0, -0.44, 0); box(l, 0.19, 0.1, 0.3, M.black, 0, -0.9, 0.05); }
box(body, 0.5, 0.64, 0.28, M.white, 0, 1.27, 0);
const armL = limb(0.33, 1.55), armR = limb(-0.33, 1.55);
for (const a of [armL, armR]) { box(a, 0.13, 0.3, 0.15, M.white, 0, -0.13, 0); box(a, 0.11, 0.32, 0.12, M.light, 0, -0.43, 0); }
box(body, 0.14, 0.08, 0.14, M.light, 0, 1.62, 0);
box(body, 0.32, 0.36, 0.32, M.light, 0, 1.84, 0);
box(body, 0.42, 0.56, 0.22, M.accent, 0, 1.25, -0.26);
add(body, new THREE.CylinderGeometry(0.09, 0.09, 0.5, 8), M.white, 0, 1.6, -0.27).rotation.z = Math.PI / 2;
// eyes
box(body, 0.05, 0.05, 0.02, M.black, 0.07, 1.88, 0.165);
box(body, 0.05, 0.05, 0.02, M.black, -0.07, 1.88, 0.165);

// Looks: hair and beard change with each phase of his life
const LOOK = {
  short: collect(() => { box(body, 0.35, 0.12, 0.35, M.black, 0, 2.05, -0.01); box(body, 0.33, 0.05, 0.05, M.black, 0, 1.98, 0.15); }),
  long: collect(() => {
    box(body, 0.35, 0.11, 0.35, M.black, 0, 2.05, -0.01);
    box(body, 0.36, 0.56, 0.08, M.black, 0, 1.78, -0.17);
    box(body, 0.04, 0.4, 0.26, M.black, 0.175, 1.84, -0.04);
    box(body, 0.04, 0.4, 0.26, M.black, -0.175, 1.84, -0.04);
  }),
  mid: collect(() => { box(body, 0.36, 0.15, 0.36, M.black, 0, 2.06, -0.01); box(body, 0.34, 0.06, 0.05, M.black, 0, 1.98, 0.155); }), // top only, a bit fuller
  clean: [],
  stubble: collect(() => { box(body, 0.33, 0.14, 0.33, M.stubble, 0, 1.73, 0.0); }),
  goatee: collect(() => {
    box(body, 0.15, 0.03, 0.03, M.black, 0, 1.775, 0.168); // moustache
    for (const x of [-0.075, 0.075]) box(body, 0.03, 0.08, 0.03, M.black, x, 1.735, 0.168);
    box(body, 0.13, 0.04, 0.03, M.black, 0, 1.7, 0.168);
    box(body, 0.08, 0.03, 0.03, M.black, 0, 1.675, 0.162);
  }),
  beard: collect(() => { box(body, 0.335, 0.16, 0.335, M.beard, 0, 1.74, 0.0); box(body, 0.2, 0.05, 0.25, M.beard, 0, 1.655, 0.03); for (const x of [-0.17, 0.17]) box(body, 0.03, 0.2, 0.1, M.beard, x, 1.88, 0.02); }),
};
for (const k in LOOK) setPop(LOOK[k], 0);
const smile = [box(body, 0.08, 0.022, 0.02, M.black, 0, 1.745, 0.168), box(body, 0.022, 0.03, 0.02, M.black, 0.05, 1.765, 0.168), box(body, 0.022, 0.03, 0.02, M.black, -0.05, 1.765, 0.168)];
smile.forEach(m => { m.visible = false; });
let look = [], lookT = 1;
function setLook(l) {
  if (l.join() === look.join()) return;
  for (const k in LOOK) if (!l.includes(k)) setPop(LOOK[k], 0);
  look = l; lookT = 0;
}

// Tools: each milestone hangs a new one on him, and they stay
const TOOLS = {
  hammer: collect(() => { box(body, 0.54, 0.07, 0.32, M.black, 0, 0.98, 0); box(armR, 0.05, 0.05, 0.42, M.light, 0, -0.6, 0.14); box(armR, 0.22, 0.1, 0.1, M.black, 0, -0.6, 0.36); }),
  square: collect(() => { box(body, 0.04, 0.5, 0.02, M.white, 0.13, 1.27, -0.38); box(body, 0.3, 0.04, 0.02, M.white, 0.0, 1.04, -0.38); }),
  headlamp: collect(() => { box(body, 0.345, 0.06, 0.345, M.black, 0, 1.97, 0); box(body, 0.1, 0.08, 0.05, M.glow, 0, 1.97, 0.18); }),
  map: collect(() => add(body, new THREE.CylinderGeometry(0.05, 0.05, 0.62, 8), M.white, 0.25, 1.32, -0.3)),
  drill: collect(() => { box(body, 0.1, 0.12, 0.28, M.black, -0.32, 0.98, 0.04); box(body, 0.08, 0.2, 0.08, M.black, -0.32, 0.86, -0.04); box(body, 0.1, 0.06, 0.12, M.accent, -0.32, 0.74, -0.04); box(body, 0.02, 0.02, 0.14, M.light, -0.32, 0.98, 0.24); }),
  hardhat: collect(() => { box(body, 0.4, 0.14, 0.4, M.white, 0, 2.15, 0); box(body, 0.46, 0.03, 0.5, M.white, 0, 2.08, 0.03); box(body, 0.07, 0.04, 0.41, M.accent, 0, 2.23, 0); }),
  toolbox: collect(() => { box(armL, 0.4, 0.22, 0.16, M.accent, 0, -0.8, 0); box(armL, 0.2, 0.04, 0.04, M.black, 0, -0.66, 0); }),
  lantern: collect(() => { box(body, 0.12, 0.16, 0.12, M.glow, 0.3, 1.02, -0.26); box(body, 0.14, 0.04, 0.14, M.black, 0.3, 1.12, -0.26); }),
  torch: collect(() => { box(body, 0.05, 0.05, 0.34, M.black, 0.31, 0.95, 0.05); box(body, 0.07, 0.07, 0.07, M.accent, 0.31, 0.95, 0.24); }),
  wrench: collect(() => { box(body, 0.04, 0.42, 0.04, M.grey, -0.26, 1.32, -0.28); box(body, 0.12, 0.06, 0.04, M.grey, -0.26, 1.55, -0.28); }),
};
const toolT = {};
for (const k in TOOLS) { setPop(TOOLS[k], 0); toolT[k] = -1; }
john.position.set(0, 0, 1.2);
scene.add(john);
setLook(STOPS[0].look);

// dust puffs when a part lands
const dust = [];
const dustGeo = new THREE.BoxGeometry(0.08, 0.08, 0.08);
function puff(pos) {
  for (let i = 0; i < 7; i++) {
    const m = new THREE.Mesh(dustGeo, i % 3 ? M.white : M.grey);
    m.position.copy(pos);
    scene.add(m);
    dust.push({ m, v: new THREE.Vector3((rand() - 0.5) * 3, 1.5 + rand() * 2, (rand() - 0.5) * 3), life: 0.6 });
  }
}

// ---------- scroll → walk → build ----------
const cards = [...document.querySelectorAll('.card')];
const slots = Object.fromEntries([...document.querySelectorAll('.slot')].map(s => [s.dataset.tool, s]));
const countEl = document.getElementById('count'), placeEl = document.getElementById('place'), progEl = document.getElementById('progress');
let cx = 0, facing = Math.PI / 2, phase = 0, active = -1, hold = null, jumpT = 1;
let last = performance.now();
STOPS[0].done = true;
const BUILD_RATE = 3.2; // parts per second

function targetX() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const p = max > 0 ? clamp(scrollY / max) : 0;
  progEl.style.width = (p * 100).toFixed(2) + '%';
  const t = p * N;
  const i = Math.min(Math.floor(t), N - 1);
  const e = smooth(0.3, 0.85, t - i); // dwell at each stop, then walk
  return XS[i] + (XS[i + 1] - XS[i]) * e;
}

let canvasH = innerHeight;
function resize() {
  const w = innerWidth, h = innerHeight;
  canvasH = h; canvas.style.height = '';
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  if (w <= 760) camera.setViewOffset(w, h, 0, h * 0.18, w, h);
  else camera.setViewOffset(w, h, 0, -h * 0.1, w, h);
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

// the tool rises out of the crate or the finished build and flies onto John
const toolTex = {};
for (const k in ICON) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; toolTex[k] = t;
  const img = new Image();
  img.onload = () => { const g = c.getContext('2d'); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#1b1a17'; g.lineWidth = 6; g.strokeRect(3, 3, 122, 122); g.drawImage(img, 20, 20, 88, 88); t.needsUpdate = true; };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(k).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" ').replace('currentColor', '#d6402a'));
}
const flyers = [];
const toastEl = document.createElement('div');
toastEl.className = 'toast'; toastEl.setAttribute('role', 'status');
document.body.appendChild(toastEl);
let toastTimer;
function toast(s) {
  toastEl.innerHTML = `<div class="ticon">${svg(s.tool)}</div><div><p class="tk">Tool unlocked</p><p class="tn">${s.toolName}</p><p class="tw">${s.toolWhy}</p></div><i></i>`;
  toastEl.classList.remove('on'); void toastEl.offsetWidth; toastEl.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('on'), 3200);
}
function finishStop(s) {
  const i = STOPS.indexOf(s);
  if (!s.tool) return grant(s);
  let from;
  if (s.lid) from = new THREE.Vector3(XS[i] + 1.3, 0.7, -0.7);
  else { const bb = new THREE.Box3().setFromObject(s.site.g); from = new THREE.Vector3((bb.min.x + bb.max.x) / 2, Math.min(bb.max.y, 4), Math.max(bb.max.z - 1.5, (bb.min.z + bb.max.z) / 2)); }
  const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: toolTex[s.tool], depthTest: false }));
  m.renderOrder = 10; m.scale.setScalar(0.01); m.position.copy(from); scene.add(m);
  flyers.push({ s, m, from, t: 0 });
}
function grant(s) {
  if (s.tool) {
    toolT[s.tool] = 0;
    const el = slots[s.tool];
    el.classList.add('got', 'new');
    setTimeout(() => el.classList.remove('new'), 1400);
    toast(s);
  }
  setLook(s.look);
  jumpT = 0;
  const card = cards.find(c => +c.dataset.i === STOPS.indexOf(s));
  if (card) card.classList.add('built');
}
function updateFlyers(dt) {
  for (let k = flyers.length - 1; k >= 0; k--) {
    const f = flyers[k]; f.t += dt;
    const up = f.from.clone().add(new THREE.Vector3(0, 1.4, 0));
    if (f.t < 0.55) { const e = backOut(clamp(f.t / 0.55)); f.m.position.lerpVectors(f.from, up, e); f.m.scale.setScalar(0.9 * e); }
    else {
      const e = smooth(0, 1, (f.t - 0.55) / 0.6), to = john.position.clone().add(new THREE.Vector3(0, 1.3, 0));
      f.m.position.lerpVectors(up, to, e); f.m.position.y += Math.sin(e * Math.PI) * 0.8; f.m.scale.setScalar(0.9 - 0.6 * e);
      if (e >= 1) { scene.remove(f.m); flyers.splice(k, 1); grant(f.s); }
    }
  }
}

// scroll doesn't pile up while John is busy building or going in and out
let lockY = null;
const busyScroll = () => lockY != null;
addEventListener('scroll', () => { if (lockY != null && Math.abs(scrollY - lockY) > 1) scrollTo(0, lockY); }, { passive: true });
addEventListener('wheel', e => { if (busyScroll() && !e.target.closest('.drawer')) e.preventDefault(); }, { passive: false });
addEventListener('touchmove', e => { if (busyScroll() && !e.target.closest('.drawer')) e.preventDefault(); }, { passive: false });
function updateLock() {
  // only stepping into a build holds the page still; the road itself never does
  const busy = detail;
  if (busy && lockY == null) {
    lockY = scrollY;
  } else if (!busy && lockY != null) lockY = null;
}

// ---------- step inside ----------
const drawer = document.createElement('aside');
drawer.className = 'drawer';
drawer.setAttribute('role', 'dialog');
drawer.setAttribute('aria-modal', 'false');
drawer.setAttribute('aria-label', 'Inside the build');
drawer.tabIndex = -1;
document.body.appendChild(drawer);
const fadeEl = document.createElement('div');
fadeEl.className = 'fade';
document.body.appendChild(fadeEl);
const LINKS = '<div class="links"><a href="https://www.linkedin.com/in/john-nicolas-leon-kabarity/" rel="me">LinkedIn</a><a href="https://x.com/johnnleon02" rel="me">X</a><a href="https://github.com/johnleonkab" rel="me">GitHub</a></div>';
const V = (i, v) => new THREE.Vector3(XS[i] + v[0] * KS[i], v[1] * KS[i], v[2] * KS[i]);

// ----- interiors: John in third person, facing a wall of pictures -----
const ROOM_Z = 700;
const ITEMS = {
  tipi: [
    { big: '18', title: 'Started at 18', body: "There wasn't a decent place to find university entrance exam material, so at 18 I built one." },
    { big: '</>', title: 'Self-taught full stack', body: 'I taught myself full stack to build Neovinci. No course, just the problem in front of me.' },
    { big: 'PHYSICS', title: 'Left physics to go all in', body: 'Once it worked, I left my physics degree to give it everything.' },
    { img: '../work.jpeg', title: 'Firepit, built from scratch', body: 'Off the clock I build too. Same instinct, different materials.' },
    { big: 'ADS', title: 'Still live, still monetized', body: 'Neovinci runs on ads and still pays for itself today.' },
  ],
  cabin: [
    { img: '../library.jpg', title: 'Late night, a library in Germany', body: 'More than once I kept building until 3 AM in a local library.' },
    { big: 'DE', title: 'Learned German', body: 'Spanish and English native, French professional, German and Arabic conversational. Lived in the US, Spain and Germany.' },
    { img: '../oktoberfest.jpg', title: 'Germany', body: 'A new country, a new language and nobody I knew when I arrived.' },
    { big: '0', title: 'Start from zero', body: 'Germany taught me to start from zero somewhere new.' },
  ],
  van: [
    { big: '€1M+', title: 'CoverExperiences turnaround', body: 'Losing €100k a month after the merger. I audited billing, support, product and tech and rebuilt every team around the process and tooling that absorbs the repeated work. €1M+ ARR in year one, EBITDA positive.' },
    { big: '2.5h', title: 'Billing at PremiumGuest', body: 'Billing was a manual job every week. I turned it into a defined process and then automated it: 15 h/week down to 2.5 h, in 2 months.' },
    { big: '1→2', title: 'Plug-and-play module', body: "A company's software needed custom integration work for each platform. I refactored it into one module that plugs into two parent platforms." },
    { big: '30K', title: 'Data platform', body: "CoverManager's data infrastructure on BigQuery, the layer behind reporting for 30,000+ restaurants." },
    { big: '20%', title: 'GTM for a data platform', body: 'Led go-to-market for a restaurant data platform. Every user came in organically: 20% monthly user retention.' },
    { big: 'WELD', title: 'My first weld held for about a day', body: 'I learned welding on the camper build. The first joints cracked on the first bumpy road. Ground it out, redid it, and learned to test things on the bumpy road before calling them done.' },
  ],
};
function greyCanvas(src, w, h, grey, cb) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const img = new Image();
  img.onload = () => {
    const g = c.getContext('2d');
    const r = Math.max(w / img.width, h / img.height);
    g.drawImage(img, (w - img.width * r) / 2, (h - img.height * r) / 2, img.width * r, img.height * r);
    if (grey) {
      const d = g.getImageData(0, 0, w, h), a = d.data;
      for (let i = 0; i < a.length; i += 4) { const y = a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11; a[i] = a[i + 1] = a[i + 2] = y; }
      g.putImageData(d, 0, 0);
    }
    cb();
  };
  img.src = src;
  return c;
}
function cardCanvas(big, title, inverted) {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = inverted ? '#1b1a17' : '#fdfcf9'; g.fillRect(0, 0, 512, 512);
  g.fillStyle = inverted ? '#f6f5f1' : '#1b1a17'; g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = 190;
  g.font = `400 ${size}px "Libre Caslon Display", Georgia, serif`;
  while (g.measureText(big).width > 430) { size *= 0.92; g.font = `400 ${size}px "Libre Caslon Display", Georgia, serif`; }
  g.fillText(big, 256, 230);
  g.fillStyle = '#d6402a'; g.fillRect(56, 360, 64, 4);
  g.fillStyle = inverted ? '#b9b5ad' : '#66635c'; g.textAlign = 'left';
  g.font = '500 22px "Geist Mono", ui-monospace, monospace';
  const words = title.toUpperCase().split(' '); let line = '', y = 410;
  for (const w of words) { if (g.measureText(line + w).width > 400) { g.fillText(line, 56, y); line = ''; y += 34; } line += w + ' '; }
  g.fillText(line, 56, y);
  return c;
}
function makeFrame(g, item, x, y, z) {
  const w = item.img ? 1.05 : 0.8, h = item.img ? 0.8 : 0.8;
  const fg = new THREE.Group(); fg.position.set(x, y, z); g.add(fg);
  const border = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, h + 0.1, 0.04), M.black); fg.add(border);
  let grey, color;
  if (item.img) {
    const tg = new THREE.CanvasTexture(greyCanvas(item.img, 512, 390, true, () => { tg.needsUpdate = true; }));
    const tc = new THREE.CanvasTexture(greyCanvas(item.img, 512, 390, false, () => { tc.needsUpdate = true; }));
    grey = tg; color = tc;
  } else { grey = new THREE.CanvasTexture(cardCanvas(item.big, item.title, false)); color = new THREE.CanvasTexture(cardCanvas(item.big, item.title, true)); }
  for (const t of [grey, color]) t.colorSpace = THREE.SRGBColorSpace;
  const pic = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: grey }));
  pic.position.z = 0.025; fg.add(pic);
  rod(g, [x, y + h / 2 + 0.35, z - 0.02], [x - w * 0.32, y + h / 2 + 0.05, z], 0.006, M.black, 4);
  rod(g, [x, y + h / 2 + 0.35, z - 0.02], [x + w * 0.32, y + h / 2 + 0.05, z], 0.006, M.black, 4);
  box(g, 0.05, 0.05, 0.05, M.black, x, y + h / 2 + 0.35, z - 0.02);
  return { fg, border, pic, grey, color, item, y, z0: z };
}
function makeRoom(key, x, cfg, build) {
  const g = new THREE.Group(); g.position.set(x, 0, ROOM_Z); scene.add(g);
  build(g);
  g.scale.setScalar(KR);
  for (const k of ['john', 'cam', 'look']) cfg[k] = cfg[k].map(v => v * KR);
  g.traverse(o => { if (o.isMesh) o.castShadow = false; });
  const items = ITEMS[key], wid = items.map(it => (it.img ? 1.05 : 0.8) + 0.1), xs = [0];
  for (let k = 1; k < items.length; k++) xs.push(xs[k - 1] + (wid[k - 1] + wid[k]) / 2 + (cfg.gap || 0.3));
  const mid = (xs[xs.length - 1]) / 2;
  const frames = items.map((it, k) => makeFrame(g, it, xs[k] - mid, cfg.fy + (k % 2 ? -0.12 : 0.12), cfg.wallZ));
  ROOMS[key] = { g, frames, ...cfg, wallZ: cfg.wallZ * KR, fy: cfg.fy * KR, x };
}
const ROOMS = {};
window.__poc = { ROOMS, camera, scene, STOPS, DETAILS, V };
// tipi: canvas cone seen from inside, poles, rug, small fire
makeRoom('tipi', 0, { wallZ: -2.5, fy: 1.75, john: [-0.8, 0, 0.5], cam: [0.6, 3.1, 7.6], look: [0.3, 1.5, -2.5] }, g => {
  const f = add(g, new THREE.CircleGeometry(30, 6), M.ground); f.rotation.x = -Math.PI / 2; f.castShadow = false;
  add(g, new THREE.CylinderGeometry(0.5, 5.2, 6.5, 7, 1, true), toon(0xf4f4f4, { side: THREE.BackSide }), 0, 3.25, -0.6);
  for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2 + 0.2; if (Math.cos(a) > 0.2) continue; rod(g, [Math.sin(a) * 5.1, 0, -0.6 + Math.cos(a) * 5.1], [0, 7.2, -0.6], 0.07, M.black); }
  add(g, new THREE.CylinderGeometry(2.6, 2.6, 0.02, 6), M.black, 0, 0.01, -0.4);
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; add(g, new THREE.DodecahedronGeometry(0.15, 0), M.grey, -2.6 + 0.4 * Math.cos(a), 0.08, 0.8 + 0.4 * Math.sin(a)); }
  add(g, new THREE.ConeGeometry(0.2, 0.6, 5), M.glow, -2.6, 0.3, 0.8);
  rod(g, [-3.6, 2.6, -2.45], [3.6, 2.6, -2.45], 0.01, M.black, 4);
});
// cabin: plank wall, desk with lamp, a lit window
makeRoom('cabin', 40, { wallZ: -2.85, fy: 1.8, john: [-0.8, 0, 0.4], cam: [0.6, 3.0, 7.2], look: [0.3, 1.5, -2.85] }, g => {
  const f = box(g, 12, 0.1, 12, M.grey, 0, -0.05, 0); f.castShadow = false;
  box(g, 9, 4.2, 0.2, M.white, 0, 2.1, -3.0);
  for (let y = 0.4; y < 4.2; y += 0.42) box(g, 9, 0.02, 0.01, M.light, 0, y, -2.89);
  box(g, 0.2, 4.2, 5, M.white, -4.5, 2.1, -0.5); box(g, 0.2, 4.2, 5, M.white, 4.5, 2.1, -0.5);
  box(g, 0.02, 1.0, 1.2, M.glow, 4.39, 2.0, -0.8);
  box(g, 1.6, 0.08, 0.7, M.black, -3.2, 0.85, -2.4); for (const x of [-3.9, -2.5]) box(g, 0.06, 0.85, 0.6, M.black, x, 0.42, -2.4);
  box(g, 0.25, 0.14, 0.2, M.glow, -2.7, 1.2, -2.5); rod(g, [-2.7, 0.89, -2.5], [-2.7, 1.15, -2.5], 0.02, M.black);
  for (let k = 0; k < 4; k++) box(g, 0.4, 0.06, 0.3, k % 2 ? M.white : M.light, -3.5, 0.92 + k * 0.06, -2.35);
});
// van: low ceiling, wall with a window, bed
makeRoom('van', 80, { wallZ: -1.55, fy: 1.45, gap: 0.2, john: [-0.9, 0, 0.3], cam: [-0.15, 2.6, 9.8], look: [-0.25, 1.4, -1.55] }, g => {
  const f = box(g, 10, 0.1, 6, M.grey, 0, -0.05, 0); f.castShadow = false;
  box(g, 8, 2.6, 0.15, M.white, 0, 1.3, -1.7);
  box(g, 8, 0.15, 1.6, M.white, 0, 2.6, -1.0);
  box(g, 0.15, 2.6, 3, M.white, -3.6, 1.3, -0.3); box(g, 0.15, 2.6, 3, M.white, 3.6, 1.3, -0.3);
  box(g, 2.2, 0.5, 1.2, M.black, 2.4, 0.25, -1.0); box(g, 2.1, 0.12, 1.1, M.white, 2.4, 0.56, -1.0);
  box(g, 8, 0.1, 0.02, M.accent, 0, 0.6, -1.6);
});

// ----- detail state -----
let pendingDetail = null;
let detail = null, detF = 0, followF = 0, selected = -1, hovered = -1;
let jx = 0, jy = 0, jz = 1.2;
const armTarget = new THREE.Vector3();
let armHas = false;

function greyify() {
  drawer.querySelectorAll('img').forEach(img => {
    const c = greyCanvas(img.getAttribute('src'), 800, 600, true, () => {});
    c.className = 'photo'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', img.alt);
    img.replaceWith(c);
  });
}
function drawerGeneral(i) {
  const d = DETAILS[i];
  drawer.innerHTML = `<button class="back">← Back to the road</button>
    <p class="meta">${String(i).padStart(2, '0')} · ${STOPS[i].meta}</p><h2>${d.title}</h2>
    ${d.room ? '<p class="hint">Pick a picture on the wall, or use the list below.</p>' : ''}
    ${d.photo ? `<figure><img src="${d.photo[0]}" alt="${d.photo[1]}"><figcaption>${d.photo[1]}</figcaption></figure>` : ''}
    ${d.paras.map(p => `<p>${p}</p>`).join('')}
    ${d.list ? `<ul>${d.list.map(l => `<li>${l}</li>`).join('')}</ul>` : ''}
    ${(d.lessons || []).map(([h, b, f]) => `<div class="lesson"><h3>${h}</h3><p><span>Broke</span>${b}</p><p><span>Fixed</span>${f}</p></div>`).join('')}
    ${d.room ? `<ul class="items">${ITEMS[d.room].map((it, k) => `<li><button class="item" data-k="${k}">${it.title}</button></li>`).join('')}</ul>` : ''}
    ${d.links ? LINKS : ''}`;
  drawer.querySelector('.back').onclick = closeDetail;
  drawer.querySelectorAll('.item').forEach(b => { b.onclick = () => select(+b.dataset.k); });
  drawer.scrollTop = 0;
}
function drawerItem(i, k) {
  const it = ITEMS[DETAILS[i].room][k];
  drawer.innerHTML = `<button class="back">← Back to the road</button>
    <button class="all">↑ All of ${STOPS[i].place}</button>
    <p class="meta">${String(i).padStart(2, '0')} · ${STOPS[i].meta}</p><h2>${it.title}</h2>
    ${it.img ? `<figure><img src="${it.img}" alt="${it.title}"><figcaption>${it.title}</figcaption></figure>` : `<p class="big">${esc(it.big)}</p>`}
    <p>${it.body}</p>`;
  drawer.querySelector('.back').onclick = closeDetail;
  drawer.querySelector('.all').onclick = () => select(-1);
  drawer.scrollTop = 0;
}
function select(k) {
  selected = k;
  const room = ROOMS[DETAILS[detail.i].room];
  room.frames.forEach((f, j) => { f.border.material = j === k ? M.accent : M.black; f.fg.position.z = f.z0 + (j === k ? 0.08 : 0); });
  if (k < 0) drawerGeneral(detail.i); else drawerItem(detail.i, k);
}

function openDetail(i) {
  const d = DETAILS[i];
  if (hold && hold === STOPS[i] && hold.granted) { // tool already handed over: skip the rest of the pause
    hold.done = true; hold = null;
    if (STOPS[i].site && STOPS[i].site.plot) STOPS[i].site.plot.visible = false;
  }
  if (d && hold === STOPS[i]) { pendingDetail = i; return; } // still building: go in as soon as it's done
  if (!d || detail || hold || !STOPS[i].done) return;
  const pts = (d.path || []).map(v => V(i, v)).concat([V(i, d.at)]);
  const path = [new THREE.Vector3(pts[0].x, 0, 1.2), ...pts];
  detail = { i, d, phase: 'in', path, done: [], seg: null, ft: 0 };
  document.documentElement.style.overflow = 'hidden';
  drawerGeneral(i);
  drawer.classList.add('open');
  detail.opener = document.activeElement;
  requestAnimationFrame(() => { const b = drawer.querySelector('.back'); (b || drawer).focus({ preventScroll: true }); });
}
function closeDetail() {
  if (!detail || detail.phase === 'out' || detail.phase === 'fade-out') return;
  drawer.classList.remove('open');
  if (detail.opener && detail.opener.isConnected) detail.opener.focus({ preventScroll: true });
  if (detail.phase === 'room' || detail.phase === 'fade-in') { detail.phase = 'fade-out'; detail.ft = 0; fadeEl.classList.add('on'); return; }
  startWalkOut();
}
function startWalkOut() {
  detail.phase = 'out';
  detail.path = [...detail.done].reverse().concat([new THREE.Vector3(cx, 0, 1.2)]);
  detail.outLen = detail.path.length;
  detail.seg = null;
}
function walkPath(dt) {
  const p = detail.path;
  if (!p.length) return null;
  if (!detail.seg) {
    const hz = Math.hypot(p[0].x - jx, p[0].z - jz), dy = Math.abs(p[0].y - jy), climb = hz < 0.3 && dy > 0.3;
    detail.seg = { from: new THREE.Vector3(jx, jy, jz), to: p[0], len: Math.max(0.001, climb ? dy * 1.6 : hz), arc: climb || !dy ? 0 : Math.min(0.6, 0.1 + 0.6 * dy), u: 0 };
  }
  const g = detail.seg;
  g.u = Math.min(1, g.u + 3.4 * dt / g.len);
  jx = g.from.x + (g.to.x - g.from.x) * g.u;
  jz = g.from.z + (g.to.z - g.from.z) * g.u;
  jy = g.from.y + (g.to.y - g.from.y) * g.u + Math.sin(g.u * Math.PI) * g.arc;
  const dir = [g.to.x - g.from.x, g.to.z - g.from.z];
  if (g.u >= 1) { detail.done.push(g.from); p.shift(); detail.seg = null; }
  return Math.hypot(dir[0], dir[1]) > 0.01 ? dir : [0, -1];
}
const inRoom = () => detail && (detail.phase === 'room');

document.addEventListener('click', e => {
  const b = e.target.closest('.enter');
  if (b) openDetail(+b.dataset.i);
});
addEventListener('keydown', e => { if (e.key === 'Escape') closeDetail(); });
let wheelOut = 0, wheelT = 0;
addEventListener('wheel', e => {
  if (!detail || !(detail.phase === 'inside' || detail.phase === 'room') || drawer.matches(':hover')) return;
  const now = performance.now(); if (now - wheelT > 400) wheelOut = 0; wheelT = now;
  wheelOut += Math.abs(e.deltaY); if (wheelOut > 600) { wheelOut = 0; closeDetail(); }
}, { passive: true });

const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
function setRay(e) { const r = canvas.getBoundingClientRect(); ndc.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(ndc, camera); }
function siteUnder(e) {
  if (detail || active < 0 || !DETAILS[active] || !STOPS[active].done) return -1;
  setRay(e);
  return ray.intersectObject(STOPS[active].site.g, true).length ? active : -1;
}
function frameUnder(e) {
  setRay(e);
  const room = ROOMS[DETAILS[detail.i].room];
  const hits = ray.intersectObjects(room.frames.map(f => f.pic), false);
  // arm follows the pointer on the wall
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -(ROOM_Z + room.wallZ));
  if (ray.ray.intersectPlane(plane, armTarget)) armHas = true;
  return hits.length ? room.frames.findIndex(f => f.pic === hits[0].object) : -1;
}
function setHover(k) {
  if (k === hovered) return;
  const room = ROOMS[DETAILS[detail.i].room];
  if (hovered >= 0) room.frames[hovered].pic.material.map = room.frames[hovered].grey;
  hovered = k;
  if (k >= 0) room.frames[k].pic.material.map = room.frames[k].color;
}
canvas.addEventListener('click', e => {
  if (inRoom()) { const k = frameUnder(e); select(k); return; }
  const i = siteUnder(e); if (i >= 0) openDetail(i);
});
canvas.addEventListener('pointermove', e => {
  if (inRoom()) { const k = frameUnder(e); setHover(k); canvas.style.cursor = k >= 0 ? 'pointer' : ''; return; }
  canvas.style.cursor = siteUnder(e) >= 0 ? 'pointer' : '';
});
const turn = (from, to) => from + ((((to - from) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
const doorT = {};
const qArm = new THREE.Quaternion(), down = new THREE.Vector3(0, -1, 0);

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  const prev = cx;

  if (!hold && !detail) {
    const tx = targetX();
    cx += (tx - cx) * Math.min(1, dt * 3);
    if (Math.abs(tx - cx) < 0.001) cx = tx;
    // first time he reaches a stop, he stops and builds it
    for (const s of STOPS) {
      if (s.done || s.started) continue;
      if ((prev - s.x) * (cx - s.x) <= 0) { cx = s.x; hold = s; s.started = true; s.t = 0; break; }
    }
  }

  let building = false;
  if (hold) {
    const s = hold;
    // scrolled well past this stop (or reduced motion): finish it fast instead of holding the page
    const ahead = REDUCED || Math.abs(targetX() - s.x) > 1.2;
    s.t += dt * (ahead ? 10 : 1);
    const n = s.site ? s.site.steps.length : 0;
    const workDur = s.site ? n / BUILD_RATE + 0.2 : 0.6;
    if (s.site) {
      const before = Math.floor(s.site.prog);
      s.site.prog = Math.min(n + 1, s.t * BUILD_RATE);
      const after = Math.floor(s.site.prog);
      if (after > before && after <= n) {
        const ms = s.site.steps[after - 1];
        if (ms[0]) puff(ms[0].getWorldPosition(new THREE.Vector3()));
      }
      building = s.t < workDur;
    }
    if (s.lid) s.lid.rotation.x = -backOut(clamp(s.t / 0.5)) * 1.9;
    if (s.t >= workDur && !s.granted) { s.granted = true; finishStop(s); }
    if (s.t >= workDur + 1.6) {
      s.done = true; hold = null;
      if (s.site && s.site.plot) s.site.plot.visible = false;
      if (pendingDetail != null) { const i = pendingDetail; pendingDetail = null; openDetail(i); }
    }
  }

  updateFlyers(dt);
  updateLock();

  // John: on the road, walking into a build, or inside one
  const px = jx, py = jy, pz = jz;
  let want, moving = false;
  if (detail) {
    const d = detail.d, ph = detail.phase;
    if (ph === 'in' || ph === 'out') {
      const dir = walkPath(dt);
      if (dir) { want = Math.atan2(dir[0], dir[1]); moving = true; }
      else if (ph === 'in') {
        if (d.room) { detail.phase = 'fade-in'; detail.ft = 0; fadeEl.classList.add('on'); }
        else detail.phase = 'inside';
      } else { detail = null; document.documentElement.style.overflow = ''; }
    } else if (ph === 'inside') want = 0.15;
    else if (ph === 'fade-in') {
      want = Math.PI; detail.ft += dt;
      if (detail.ft > 0.45) {
        const room = ROOMS[d.room];
        detail.phase = 'room'; selected = -1; hovered = -1; armHas = false;
        jx = room.x + room.john[0]; jy = 0; jz = ROOM_Z + room.john[2];
        fadeEl.classList.remove('on');
      }
    } else if (ph === 'room') {
      want = Math.PI;
      const room = ROOMS[d.room]; jx = room.x + room.john[0]; jy = 0; jz = ROOM_Z + room.john[2];
    } else if (ph === 'fade-out') {
      want = Math.PI; detail.ft += dt;
      if (detail.ft > 0.45) {
        const room = ROOMS[d.room];
        room.frames.forEach(f => { f.border.material = M.black; f.fg.position.z = f.z0; f.pic.material.map = f.grey; });
        const last = V(detail.i, d.at); jx = last.x; jy = last.y; jz = last.z;
        armR.rotation.set(0, 0, 0);
        startWalkOut();
        fadeEl.classList.remove('on');
      }
    }
  } else { jx = cx; jy = 0; jz = 1.2; }
  const stepLen = moving ? Math.hypot(jx - px, jz - pz, jy - py) : 0;
  const dx = detail ? stepLen : cx - prev;
  const speed = Math.abs(dx) / Math.max(dt, 1e-4);
  john.scale.setScalar(detail && (detail.phase === 'room' || detail.phase === 'fade-out') ? JS_IN : JS);
  john.visible = true;

  // doors open while John goes in and out
  for (const i of [1, 8, 9, 10]) {
    const target = detail && detail.i === i ? 1 : 0;
    doorT[i] = (doorT[i] || 0) + (target - (doorT[i] || 0)) * Math.min(1, dt * 4);
    if (STOPS[i].door) STOPS[i].door(doorT[i]);
  }
  const glowVan = detail && detail.i === 9 && detail.phase !== 'in';
  for (const w of vanWin) w.material = glowVan ? M.glow : M.black;

  // site assembly
  for (const s of SITES) s.steps.forEach((ms, k) => {
    const v = clamp(s.prog - k);
    if (v > 0 && v < 1) setPop(ms, backOut(v)); else if (v >= 1 && ms[0] && ms[0].scale.x !== ms[0].userData.s.x) setPop(ms, 1);
  });
  // tools and looks pop in
  for (const k in toolT) if (toolT[k] >= 0 && toolT[k] < 1) { toolT[k] = Math.min(1, toolT[k] + dt * 2); setPop(TOOLS[k], backOut(toolT[k])); }
  if (lookT < 1) { lookT = Math.min(1, lookT + dt * 2.5); for (const k of look) setPop(LOOK[k], backOut(lookT)); }

  // walk cycle / hammering / jump / pointing
  phase += Math.abs(dx) * 2.4;
  const amp = clamp(speed / 2.5) * 0.75;
  legL.rotation.x = Math.sin(phase) * amp;
  legR.rotation.x = -Math.sin(phase) * amp;
  armL.rotation.x = -Math.sin(phase) * amp * 0.8;
  if (inRoom()) {
    const room = ROOMS[detail.d.room];
    const tgt = armHas ? armTarget.clone() : new THREE.Vector3(room.x, room.fy + ROOM_Z * 0 + 0, ROOM_Z + room.wallZ).setY(room.fy);
    john.updateMatrixWorld();
    const local = body.worldToLocal(tgt).sub(armR.position).normalize();
    qArm.setFromUnitVectors(down, local);
    armR.quaternion.slerp(qArm, Math.min(1, dt * 10));
  } else armR.rotation.set(building ? -1.5 + Math.sin(t * 16) * 0.6 : Math.sin(phase) * amp * 0.8, 0, 0);
  // the end: he turns to the camera, smiles and waves
  const waving = STOPS[N].done && !detail && !hold && !flyers.length && Math.abs(cx - XS[N]) < 0.6;
  smile.forEach(m => { m.visible = waving; });
  if (waving) { armR.rotation.set(0, 0, -2.6 + Math.sin(t * 9) * 0.35); want = Math.atan2(camera.position.x - jx, camera.position.z - jz); }
  jumpT = Math.min(1, jumpT + dt * 2.2);
  body.position.y = Math.abs(Math.sin(phase)) * 0.07 * clamp(speed / 2.5) + Math.sin(jumpT * Math.PI) * 0.35 * (jumpT < 1 ? 1 : 0);
  if (want === undefined) want = building ? Math.PI * 0.85 : hold && hold.lid && hold.t < 0.6 ? Math.PI * 0.8 : speed > 0.3 ? (dx > 0 ? Math.PI / 2 : -Math.PI / 2) : 0.4;
  if (detail && (detail.phase === 'room' && Math.abs(turn(0, want - facing)) > 0.01 && detail.ft > 0.4)) facing = want;
  facing += turn(0, want - facing) * Math.min(1, dt * 7);
  john.rotation.y = facing;
  john.position.set(jx, jy, jz);

  for (let i = dust.length - 1; i >= 0; i--) {
    const d = dust[i];
    d.life -= dt; d.v.y -= 9 * dt;
    d.m.position.addScaledVector(d.v, dt);
    if (d.life <= 0) { scene.remove(d.m); dust.splice(i, 1); }
  }
  TICK.forEach(f => f(t));

  // ----- camera -----
  const mobile = innerWidth <= 760;
  camF += ((STOPS[N].done ? smooth(XS[N] - 10, XS[N], cx) : 0) - camF) * Math.min(1, dt * 1.5);
  detF += ((detail && detail.phase !== 'out' ? 1 : 0) - detF) * Math.min(1, dt * 2.5);
  // pull back a bit more around the bigger builds
  let si = 0; while (si < N - 1 && XS[si + 1] <= cx) si++;
  const sf = clamp((cx - XS[si]) / (XS[si + 1] - XS[si])), kc = (KS[si] * (1 - smooth(0.2, 0.8, sf)) + KS[si + 1] * smooth(0.2, 0.8, sf)) / 1;
  const near = new THREE.Vector3(cx + 1.2 * kc, (mobile ? 7 : 4.6) * kc, (mobile ? 22 : 14) * kc);
  const far = mobile ? new THREE.Vector3(XS[N] + 2.6, 5.0, 44) : new THREE.Vector3(XS[N] - 3.6, 5.0, 31);
  const camPos = near.lerp(far, camF);
  const camLook = new THREE.Vector3(cx + (mobile ? 2.4 : 2.8) * kc, 1.3 * kc * kc, -2.5 * kc).lerp(mobile ? new THREE.Vector3(XS[N] + 2.6, 10.2, -5.3) : new THREE.Vector3(XS[N] - 1.4, 7.0, -5.3), camF);
  if (detF > 0.001 && (detail || lastDetail != null)) {
    const di = detail ? detail.i : lastDetail;
    const D = DETAILS[di], F = V(di, D.focus), k = D.dist;
    const e = smooth(0, 1, detF);
    camPos.lerp(F.clone().add(mobile ? new THREE.Vector3(1.5, 10 * k * KS[di], 26 * k * KS[di]) : new THREE.Vector3(2.5, 4.4 * k * KS[di], 13 * k * KS[di])), e);
    camLook.lerp(F, e);
  }
  // follow John through the door
  const followWant = detail && detail.d.room && ((detail.phase === 'in' && detail.path.length <= 2) || detail.phase === 'fade-in' || (detail.phase === 'out' && detail.path.length > detail.outLen - 2)) ? 1 : 0;
  followF += (followWant - followF) * Math.min(1, dt * 2.2);
  if (followF > 0.001) {
    const J = new THREE.Vector3(jx, jy, jz);
    camPos.lerp(J.clone().add(mobile ? new THREE.Vector3(0.8, 3.2, 6.5) : new THREE.Vector3(0.9, 2.3, 4.6)), smooth(0, 1, followF));
    camLook.lerp(J.clone().add(new THREE.Vector3(0, 1.1, -2.5)), smooth(0, 1, followF));
  }
  if (inRoom() || (detail && detail.phase === 'fade-out')) {
    const room = ROOMS[detail.d.room];
    const sway = armHas ? clamp((armTarget.x - room.x) / 6, -0.5, 0.5) : 0;
    camPos.set(room.x + room.cam[0] + sway * 0.6, room.cam[1] + (mobile ? 0.6 : 0), ROOM_Z + room.cam[2] + (mobile ? 2.5 : 0));
    camLook.set(room.x + room.look[0] + sway * 0.4, room.look[1], ROOM_Z + room.look[2]);
  }
  if (detail) lastDetail = detail.i;
  camera.position.copy(camPos);
  camera.lookAt(camLook);
  // phones: while a drawer is open the canvas shrinks to the space above it, so nothing overlaps the scene
  const W = innerWidth, H = mobile && detail && detail.phase !== 'out' ? Math.round(innerHeight * 0.4) : innerHeight;
  if (H !== canvasH) { canvasH = H; canvas.style.height = H + 'px'; renderer.setSize(W, H, false); camera.aspect = W / H; }
  if (mobile) camera.setViewOffset(W, H, 0, H === innerHeight ? H * 0.18 : -H * 0.08, W, H);
  else camera.setViewOffset(W, H, W * 0.17 * detF, -H * 0.1 * (1 - detF), W, H);
  camera.updateProjectionMatrix();
  const lx = inRoom() ? jx : cx;
  const sx = lx + 2, ext = 24;
  sun.position.set(sx + 9, 16 + 30 * camF, (inRoom() ? ROOM_Z : 0) + 12);
  sun.target.position.set(sx, 0, (inRoom() ? ROOM_Z : 0) - 3);
  const sc = sun.shadow.camera;
  if (Math.abs(sc.right - ext) > 0.01) { sc.left = sc.bottom = -ext; sc.right = sc.top = ext; sc.far = 90 + 90 * camF; sc.updateProjectionMatrix(); }

  // card for the nearest stop
  let k = 0;
  XS.forEach((x, i) => { if (Math.abs(cx - x) < Math.abs(cx - XS[k])) k = i; });
  const near3 = Math.abs(cx - XS[k]) < 3 ? k : -1;
  const on = detail ? -1 : near3;
  if (on !== shown) { cards.forEach(c => { const me = +c.dataset.i === on; c.classList.toggle('on', me); c.inert = !me; }); shown = on; }
  active = near3;
  countEl.textContent = String(k).padStart(2, '0') + ' / ' + N;
  placeEl.textContent = STOPS[k].place;

  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
let camF = 0, lastDetail = null, shown = -1;
requestAnimationFrame(frame);
