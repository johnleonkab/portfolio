import * as THREE from 'three';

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
scene.background = new THREE.Color(0x0a0a0a);
const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 500);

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
  black: toon(0x1c1c1c),
  accent: toon(0xff3b1f),
  glow: new THREE.MeshBasicMaterial({ color: 0xff3b1f }),
  ground: toon(0xe6e6e6),
};

scene.add(new THREE.AmbientLight(0xffffff, 0.9));
const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 80 });
sun.shadow.bias = -0.0008;
scene.add(sun, sun.target);

// ---------- helpers ----------
let CUR = null; // collects meshes of the build step being created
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
function prism(p, w, h, d, mat, x, y, z) { // triangle facing the camera, extruded into the scene
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  g.translate(0, 0, -d / 2);
  return add(p, g, mat, x, y, z);
}
function label(p, text, w, h, x, y, z, { bg = '#0a0a0a', fg = '#fafafa', weight = 800 } = {}) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = Math.round(512 * h / w);
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  let size = c.height * 0.66;
  g.font = `${weight} ${size}px Archivo, system-ui, sans-serif`;
  while (g.measureText(text).width > c.width * 0.86) { size *= 0.92; g.font = `${weight} ${size}px Archivo, system-ui, sans-serif`; }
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

// ---------- stations: each one assembles step by step as John arrives ----------
const XS = [0, 20, 40, 60, 80, 100, 120];
const NAMES = ['Start', 'Neovinci', 'Boom Tickets', 'Germany', 'CoverManager', 'Services → products', 'Next build'];
const STATIONS = [];
function station(x) {
  const g = new THREE.Group();
  g.position.x = x;
  scene.add(g);
  const s = { g, x, steps: [] };
  s.step = fn => { CUR = []; fn(g); for (const m of CUR) m.userData.s = m.scale.clone(); s.steps.push(CUR); CUR = null; return s; };
  STATIONS.push(s);
  return s;
}

// ground, trail, scattered rocks
const ground = add(scene, new THREE.PlaneGeometry(700, 320), M.ground, 60, 0, 70);
ground.rotation.x = -Math.PI / 2;
ground.castShadow = false;
box(scene, 150, 0.02, 0.06, M.black, 60, 0.01, 0.15).castShadow = false;
for (let x = -14; x < 136; x += 2.4) box(scene, 1.1, 0.02, 0.12, M.black, x, 0.01, 2.6).castShadow = false;
for (let i = 0; i < 140; i++) {
  const x = -20 + rand() * 170;
  const z = rand() < 0.5 ? -9 - rand() * 18 : 3.6 + rand() * 2.5;
  const r = 0.08 + rand() * 0.22;
  const m = add(scene, new THREE.DodecahedronGeometry(r, 0), rand() < 0.5 ? M.grey : M.black, x, r * 0.5, z);
  m.rotation.set(rand() * 3, rand() * 3, 0);
}
function sign(p, text, x, z) {
  rod(p, [x, 0, z], [x, 1.5, z], 0.05, M.black);
  label(p, text, 1.1, 0.6, x, 1.55, z + 0.06);
  box(p, 1.16, 0.66, 0.04, M.black, x, 1.55, z + 0.02);
}

// 00 start
station(0).step(g => sign(g, '0', 3.2, -0.8));

// 01 Neovinci: tipi
const flames = [];
station(20)
  .step(g => {
    const top = new THREE.Vector3(3, 4.0, -3.5);
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * Math.PI * 2 + 0.3;
      const base = new THREE.Vector3(3 + 1.55 * Math.cos(a), 0, -3.5 + 1.55 * Math.sin(a));
      const tip = top.clone().add(top.clone().sub(base).multiplyScalar(0.14));
      rod(g, base.toArray(), tip.toArray(), 0.05, M.black);
    }
  })
  .step(g => { add(g, new THREE.CylinderGeometry(0.32, 1.45, 3.15, 5, 1, true), M.whiteDS, 3, 1.58, -3.5).rotation.y = 0.3; })
  .step(g => { for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; add(g, new THREE.DodecahedronGeometry(0.17, 0), M.grey, 5.9 + 0.5 * Math.cos(a), 0.08, -1.4 + 0.5 * Math.sin(a)); } })
  .step(g => { for (let k = 0; k < 3; k++) { const a = k / 3 * Math.PI * 2; rod(g, [5.9 + 0.4 * Math.cos(a), 0, -1.4 + 0.4 * Math.sin(a)], [5.9, 0.55, -1.4], 0.04, M.black); } })
  .step(g => {
    flames.push(add(g, new THREE.ConeGeometry(0.22, 0.7, 5), M.glow, 5.9, 0.35, -1.4));
    flames.push(add(g, new THREE.ConeGeometry(0.13, 0.45, 5), M.glow, 6.05, 0.25, -1.25));
  });
TICK.push(t => flames.forEach((f, i) => { f.scale.y = f.userData.s.y * (f.scale.x > 0.01 ? 1 + 0.25 * Math.sin(t * 11 + i * 2) : 0); }));

// 02 Boom Tickets: ridge tent + market stall
let lantern;
station(40)
  .step(g => prism(g, 2.6, 1.7, 3.2, M.white, 2.4, 0, -3.6))
  .step(g => {
    rod(g, [1.1, 0, -1.98], [2.4, 1.75, -1.98], 0.035, M.black);
    rod(g, [3.7, 0, -1.98], [2.4, 1.75, -1.98], 0.035, M.black);
    prism(g, 0.9, 1.05, 0.02, M.black, 2.4, 0, -1.99);
  })
  .step(g => {
    rod(g, [2.4, 1.7, -2.0], [2.4, 0, -0.9], 0.012, M.black);
    rod(g, [2.4, 1.7, -5.2], [2.4, 0, -6.3], 0.012, M.black);
    box(g, 0.06, 0.2, 0.06, M.black, 2.4, 0.1, -0.9);
    box(g, 0.06, 0.2, 0.06, M.black, 2.4, 0.1, -6.3);
  })
  .step(g => { for (const x of [5.4, 7.8]) for (const z of [-3.7, -2.1]) rod(g, [x, 0, z], [x, 2.35, z], 0.05, M.black); })
  .step(g => box(g, 2.6, 1.0, 0.8, M.white, 6.6, 0.5, -2.4))
  .step(g => {
    box(g, 2.9, 0.06, 1.9, M.accent, 6.6, 2.4, -2.9).rotation.x = 0.22;
    label(g, 'TICKETS', 2.0, 0.42, 6.6, 1.72, -2.06);
  })
  .step(g => { lantern = box(g, 0.18, 0.26, 0.18, M.glow, 5.4, 1.85, -1.95); });

// 03 Germany: cabin in the pines
station(60)
  .step(g => box(g, 3.2, 2.0, 2.6, M.white, 3, 1.0, -4))
  .step(g => prism(g, 3.8, 1.4, 3.0, M.black, 3, 2.0, -4))
  .step(g => {
    box(g, 0.7, 1.4, 0.04, M.black, 2.1, 0.7, -2.69);
    box(g, 0.66, 0.6, 0.04, M.glow, 3.9, 1.2, -2.69);
    box(g, 0.35, 0.9, 0.35, M.grey, 4.0, 2.9, -4.4);
  })
  .step(g => { box(g, 1.2, 0.12, 0.5, M.black, 3.9, 0.45, -2.2); box(g, 0.08, 0.45, 0.4, M.black, 3.4, 0.22, -2.2); box(g, 0.08, 0.45, 0.4, M.black, 4.4, 0.22, -2.2); });
function pine(g, x, z, s = 1) {
  rod(g, [x, 0, z], [x, 0.7 * s, z], 0.08 * s, M.black);
  add(g, new THREE.ConeGeometry(1.0 * s, 1.5 * s, 6), M.black, x, 1.3 * s, z);
  add(g, new THREE.ConeGeometry(0.78 * s, 1.25 * s, 6), M.black, x, 2.1 * s, z);
  add(g, new THREE.ConeGeometry(0.52 * s, 1.0 * s, 6), M.black, x, 2.8 * s, z);
}
for (const [x, z, s] of [[-0.6, -6, 1.2], [0.4, -8.5, 1.4], [6.6, -6.4, 1.3], [7.8, -3.6, 1], [5.6, -8.8, 1.5], [9.4, -7.5, 1.2]]) STATIONS[3].step(g => pine(g, x, z, s));

// 04 CoverManager: camper van
station(80)
  .step(g => { for (const x of [1.7, 4.8]) for (const z of [-4.15, -2.25]) add(g, new THREE.CylinderGeometry(0.42, 0.42, 0.3, 10), M.black, x, 0.42, z).rotation.x = Math.PI / 2; })
  .step(g => { box(g, 4.4, 1.9, 1.9, M.white, 3.1, 1.45, -3.2); box(g, 0.8, 0.9, 1.86, M.white, 5.7, 0.95, -3.2); })
  .step(g => {
    box(g, 0.05, 0.75, 1.6, M.black, 5.31, 1.95, -3.2);
    box(g, 0.9, 0.55, 0.02, M.black, 4.6, 1.9, -2.24);
    box(g, 1.3, 0.5, 0.02, M.black, 2.0, 1.9, -2.24);
    box(g, 0.02, 1.5, 0.02, M.grey, 3.4, 1.25, -2.24);
  })
  .step(g => box(g, 4.4, 0.12, 0.02, M.accent, 3.1, 1.15, -2.235))
  .step(g => {
    for (const x of [1.7, 3.9]) box(g, 0.06, 0.12, 1.5, M.black, x, 2.46, -3.2);
    box(g, 2.6, 0.05, 1.5, M.black, 2.8, 2.55, -3.2);
    for (let i = 1; i < 4; i++) box(g, 0.02, 0.06, 1.5, M.grey, 1.5 + i * 0.65, 2.58, -3.2);
  })
  .step(g => { for (let i = 0; i < 6; i++) box(g, 0.04, 0.04, 0.5, M.black, 0.86, 0.8 + i * 0.3, -3.2); rod(g, [0.86, 0.6, -3.45], [0.86, 2.4, -3.45], 0.025, M.black); rod(g, [0.86, 0.6, -2.95], [0.86, 2.4, -2.95], 0.025, M.black); })
  .step(g => {
    box(g, 0.9, 0.06, 0.6, M.black, 6.9, 0.7, -1.4);
    rod(g, [6.9, 0, -1.4], [6.9, 0.7, -1.4], 0.03, M.black);
    box(g, 0.4, 0.5, 0.25, M.accent, 7.7, 0.25, -1.7);
  });

// 05 Homestead: coop, chickens, automated garden
const chickens = [];
let led;
station(100)
  .step(g => { for (const x of [1.0, 2.6]) for (const z of [-5.0, -4.0]) rod(g, [x, 0, z], [x, 0.55, z], 0.05, M.black); box(g, 1.8, 1.1, 1.4, M.black, 1.8, 1.05, -4.5); })
  .step(g => { prism(g, 2.1, 0.8, 1.6, M.white, 1.8, 1.6, -4.5); box(g, 0.4, 0.5, 0.02, M.white, 1.8, 0.9, -3.79); })
  .step(g => rod(g, [1.8, 0.62, -3.8], [1.8, 0, -2.9], 0.1, M.white, 4))
  .step(g => {
    const xs = [0.2, 1.05, 1.9, 2.75, 3.6], zs = [-3.5, -1.4];
    for (const x of xs) for (const z of zs) rod(g, [x, 0, z], [x, 0.7, z], 0.03, M.white);
    for (const z of [-2.8, -2.1]) { rod(g, [0.2, 0, z], [0.2, 0.7, z], 0.03, M.white); rod(g, [3.6, 0, z], [3.6, 0.7, z], 0.03, M.white); }
    for (const y of [0.35, 0.7]) {
      for (const z of zs) rod(g, [0.2, y, z], [3.6, y, z], 0.018, M.white);
      for (const x of [0.2, 3.6]) rod(g, [x, y, -3.5], [x, y, -1.4], 0.018, M.white);
    }
  })
  .step(g => {
    for (let i = 0; i < 4; i++) {
      const c = new THREE.Group();
      const body = add(c, new THREE.DodecahedronGeometry(0.2, 0), M.white, 0, 0.24, 0); body.scale.set(1.25, 0.95, 0.9);
      add(c, new THREE.BoxGeometry(0.13, 0.14, 0.13), M.white, 0.2, 0.42, 0);
      add(c, new THREE.BoxGeometry(0.04, 0.07, 0.07), M.accent, 0.2, 0.52, 0);
      add(c, new THREE.BoxGeometry(0.06, 0.03, 0.04), M.black, 0.29, 0.41, 0);
      rod(c, [0.0, 0, 0], [0.0, 0.1, 0], 0.012, M.black);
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
    rod(g, [4.3, 0.2, -5.6], [4.85, 0.4, -5.6], 0.035, M.accent);
  })
  .step(g => {
    rod(g, [4.85, 0, -2.1], [4.85, 1.0, -2.1], 0.04, M.black);
    box(g, 0.28, 0.32, 0.12, M.white, 4.85, 1.12, -2.05);
    led = box(g, 0.06, 0.06, 0.02, M.glow, 4.85, 1.2, -1.98);
  });
TICK.push(t => {
  for (const { c, ph, r } of chickens) {
    const a = t * 0.35 + ph;
    const x = 1.9 + Math.cos(a) * r * 1.6, z = -2.45 + Math.sin(a * 1.3) * r * 0.75;
    c.rotation.y = Math.atan2(-(Math.cos(a * 1.3) * 1.3 * r * 0.75), -Math.sin(a) * r * 1.6);
    c.position.set(x, Math.max(0, Math.sin(t * 3 + ph)) * 0.03, z);
  }
  if (led && led.scale.x > 0.5) led.visible = Math.sin(t * 4) > -0.3;
});

// 06 Next build: frame + crane
let jib;
const s6 = station(120);
s6.step(g => sign(g, '100', 9.2, -0.8));
for (let lvl = 0; lvl < 3; lvl++) {
  s6.step(g => {
    const y0 = lvl * 2, y1 = y0 + 2;
    for (const x of [2.4, 4.4, 6.4]) for (const z of [-6.2, -4.4]) rod(g, [x, y0, z], [x, y1, z], 0.06, M.black, 4);
    for (const z of [-6.2, -4.4]) rod(g, [2.4, y1, z], [6.4, y1, z], 0.05, M.black, 4);
    for (const x of [2.4, 4.4, 6.4]) rod(g, [x, y1, -6.2], [x, y1, -4.4], 0.05, M.black, 4);
    rod(g, [2.4, y0, -4.4], [4.4, y1, -4.4], 0.025, M.black, 4);
    if (lvl < 2) box(g, 4.2, 0.12, 2.0, M.white, 4.4, y1, -5.3);
  });
}
s6.step(g => { box(g, 0.35, 8.5, 0.35, M.white, 0.6, 4.25, -6.6); })
  .step(g => {
    jib = new THREE.Group();
    jib.position.set(0.6, 8.5, -6.6);
    g.add(jib);
    box(jib, 7.4, 0.28, 0.28, M.accent, 1.6, 0, 0);
    box(jib, 0.9, 0.6, 0.5, M.black, -1.8, -0.15, 0);
    rod(jib, [4.2, 0, 0], [4.2, -3.6, 0], 0.012, M.black);
    box(jib, 0.25, 0.25, 0.25, M.accent, 4.2, -3.7, 0);
  });
TICK.push(t => { if (jib) jib.rotation.y = Math.sin(t * 0.25) * 0.5 - 0.15; });

// ---------- John ----------
const john = new THREE.Group();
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
box(body, 0.34, 0.1, 0.34, M.black, 0, 2.05, -0.01);
box(body, 0.34, 0.24, 0.06, M.black, 0, 1.92, -0.15);
box(body, 0.42, 0.56, 0.22, M.accent, 0, 1.25, -0.26);
add(body, new THREE.CylinderGeometry(0.09, 0.09, 0.5, 8), M.white, 0, 1.6, -0.27).rotation.z = Math.PI / 2;
john.position.set(0, 0, 1.2);
scene.add(john);

// ---------- scroll → walk ----------
const panels = [...document.querySelectorAll('.panel')];
const countEl = document.getElementById('count'), placeEl = document.getElementById('place'), progEl = document.getElementById('progress');
let cx = 0, facing = Math.PI / 2, phase = 0, active = -1;
let last = performance.now();

function targetX() {
  const max = document.documentElement.scrollHeight - innerHeight;
  const p = max > 0 ? clamp(scrollY / max) : 0;
  progEl.style.width = (p * 100).toFixed(2) + '%';
  const t = p * (XS.length - 1);
  const i = Math.min(Math.floor(t), XS.length - 2);
  const e = smooth(0.3, 0.85, t - i); // dwell at each stop, then walk
  return XS[i] + (XS[i + 1] - XS[i]) * e;
}

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  if (w <= 760) camera.setViewOffset(w, h, 0, h * 0.2, w, h);
  else camera.setViewOffset(w, h, -w * 0.17, 0, w, h);
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;

  const tx = targetX();
  const prev = cx;
  cx += (tx - cx) * Math.min(1, dt * 3);
  if (Math.abs(tx - cx) < 0.001) cx = tx;
  const dx = cx - prev;
  const speed = Math.abs(dx) / Math.max(dt, 1e-4);

  // walk cycle
  phase += Math.abs(dx) * 2.4;
  const amp = clamp(speed / 2.5) * 0.75;
  legL.rotation.x = Math.sin(phase) * amp;
  legR.rotation.x = -Math.sin(phase) * amp;
  armL.rotation.x = -Math.sin(phase) * amp * 0.8;
  armR.rotation.x = Math.sin(phase) * amp * 0.8;
  body.position.y = Math.abs(Math.sin(phase)) * 0.07 * clamp(speed / 2.5);
  const want = speed > 0.3 ? (dx > 0 ? Math.PI / 2 : -Math.PI / 2) : 0.55;
  facing += (want - facing) * Math.min(1, dt * 6);
  john.rotation.y = facing;
  john.position.x = cx;

  // builds assemble as John approaches, and stay built behind him
  for (const s of STATIONS) {
    const b = clamp((cx - (s.x - 13)) / 10);
    const n = s.steps.length;
    s.steps.forEach((meshes, k) => {
      const v = clamp(b * n - k * 0.8);
      const sc = v >= 1 ? 1 : backOut(v);
      for (const m of meshes) {
        m.visible = v > 0.001;
        m.scale.copy(m.userData.s).multiplyScalar(Math.max(sc, 0.0001));
      }
    });
  }
  TICK.forEach(f => f(t));

  // camera + light follow
  // at the last stop the camera pulls back to show the whole road, zero to a hundred
  const mobile = innerWidth <= 760;
  const f = smooth(110, 120, cx);
  const near = new THREE.Vector3(cx + 1.2, mobile ? 7 : 4.6, mobile ? 22 : 14);
  const far = mobile ? new THREE.Vector3(178, 95, 8) : new THREE.Vector3(144, 62, 108);
  camera.position.copy(near.lerp(far, f));
  const look = new THREE.Vector3(cx + (mobile ? 2.4 : 2.6), 1.3, -2.5).lerp(mobile ? new THREE.Vector3(98, 0, -4) : new THREE.Vector3(88, 0, -4), f);
  camera.lookAt(look);
  const sx = cx + 2 + (62 - cx - 2) * f, ext = 22 + 58 * f;
  sun.position.set(sx + 9, 16 + 30 * f, 12);
  sun.target.position.set(sx, 0, -3);
  const sc = sun.shadow.camera;
  if (Math.abs(sc.right - ext) > 0.01) { sc.left = sc.bottom = -ext; sc.right = sc.top = ext; sc.far = 80 + 60 * f; sc.updateProjectionMatrix(); }

  // story panel for the nearest stop
  let k = 0;
  XS.forEach((x, i) => { if (Math.abs(cx - x) < Math.abs(cx - XS[k])) k = i; });
  const on = Math.abs(cx - XS[k]) < 4 ? k : -1;
  if (on !== active) {
    panels.forEach(p => p.classList.toggle('on', +p.dataset.i === on));
    active = on;
  }
  countEl.textContent = String(k).padStart(2, '0') + ' / 06';
  placeEl.textContent = NAMES[k];

  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
