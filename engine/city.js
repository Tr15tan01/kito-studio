// Tbilisi at night: a wide avenue with a zebra crossing, old-town houses with wooden balconies,
// Georgian neon, hills full of lights with the TV tower, Narikala and Sameba, plus moving traffic,
// a taxi with an interior, tyre smoke and a crowd of bystanders who film everything.
//
// Shots drive it with a `city` key:  city: { sig, count, near, far, taxi, smoke, tw, crowd, flash, brake }
//   sig   'ped' (walk), 'pedEnd' (walk + countdown from `count`), 'car' (cars green)
//   near/far   'flow' | 'queue'   traffic in the lanes going +x (near the south sidewalk) / -x
//   taxi  false | x | [x0, x1, dur, ease]     the taxi's centre on its lane (z = 1.75)
//   smoke { at, freeze }   tyre smoke that starts `at` s into the shot (freeze = fixed age)
//   tw    world time for the traffic (freeze a moment: tw: 12)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as T from './textures.js';
import { car } from './sets.js';
import { Toon, POSES2D } from './toon.js';
import { DEFAULTS, EXPR } from './character.js';

const KA = "'Noto Sans Georgian', Montserrat, sans-serif";
const std = o => new THREE.MeshStandardMaterial(o);
const basic = o => new THREE.MeshBasicMaterial({ toneMapped: false, ...o });
const add = (S, m, x, y, z, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; S.add(m); return m; };
const box = (w, h, d, mat) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
export const LANE = { taxi: 1.75 };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ease = (x, k = 'inout') => k === 'linear' ? x : k === 'out' ? 1 - Math.pow(1 - x, 3) : k === 'in' ? x * x * x : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

// ---------------------------------------------------------------- textures
function glowTex(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)', size = 128) {
  const c = T.canvas(size, size), x = c.getContext('2d'), g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner); g.addColorStop(0.25, inner.replace(/[\d.]+\)$/, '0.45)')); g.addColorStop(1, outer); x.fillStyle = g; x.fillRect(0, 0, size, size);
  return T.tex(c);
}
function neon(text, color, { w = 1024, h = 256, font = `900 150px ${KA}`, tube = 9, frame = false, icon = null } = {}) {
  const c = T.canvas(w, h), x = c.getContext('2d');
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = font; x.lineJoin = 'round';
  if (text) { const room = w * 0.86 - (icon ? h * 0.64 : 0), tw = x.measureText(text).width; if (tw > room) { const px = parseFloat(/(\d+)px/.exec(font)[1]) * room / tw; x.font = font.replace(/\d+px/, Math.floor(px) + 'px'); } }
  const draw = (fn) => { if (icon) icon(x, w, h, fn); if (text) fn(text); };
  const pass = (blur, col, lw, alpha) => { x.save(); x.shadowColor = color; x.shadowBlur = blur; x.globalAlpha = alpha; x.strokeStyle = col; x.lineWidth = lw; draw(t => x.strokeText(t, w / 2 + (icon ? h * 0.32 : 0), h / 2 + 6)); x.restore(); };
  if (frame) { x.save(); x.shadowColor = color; x.shadowBlur = 30; x.strokeStyle = color; x.lineWidth = 8; x.strokeRect(14, 14, w - 28, h - 28); x.restore(); }
  pass(48, color, tube * 2.2, 0.9); pass(18, color, tube * 1.3, 1); pass(4, '#ffffff', tube * 0.45, 0.95);
  return T.tex(c);
}
// a night facade: dark walls, warm lit windows (emissive), shutters
function nightFacade(seed, wall, floors, cols) {
  const W = 512, H = 512, c = T.canvas(W, H), e = T.canvas(W, H), x = c.getContext('2d'), y = e.getContext('2d'), r = T.rng(seed);
  x.fillStyle = wall; x.fillRect(0, 0, W, H); y.fillStyle = '#000'; y.fillRect(0, 0, W, H);
  for (let i = 0; i < 1400; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.05})`; x.fillRect(r() * W, r() * H, 3 + r() * 8, 3 + r() * 8); }
  const fh = H / floors, cw = W / cols;
  for (let f = 0; f < floors; f++) for (let k = 0; k < cols; k++) {
    const wx = k * cw + cw * 0.24, wy = f * fh + fh * 0.16, ww = cw * 0.52, wh = fh * 0.6;
    x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(wx - 5, wy - 5, ww + 10, wh + 10);
    x.fillStyle = '#f2ead8'; x.fillRect(wx - 6, wy + wh, ww + 12, 6);
    const lit = r() < 0.45, warm = r() < 0.8;
    if (lit) {
      const g = x.createLinearGradient(0, wy, 0, wy + wh); g.addColorStop(0, warm ? '#ffd88a' : '#bfe3ff'); g.addColorStop(1, warm ? '#f09a48' : '#7fb0e0');
      x.fillStyle = g; x.fillRect(wx, wy, ww, wh); y.fillStyle = warm ? '#ffbe6a' : '#9cc8ff'; y.fillRect(wx, wy, ww, wh);
      if (r() < 0.5) { x.fillStyle = 'rgba(120,50,40,.55)'; x.fillRect(wx, wy, ww * 0.28, wh); x.fillRect(wx + ww * 0.72, wy, ww * 0.28, wh); y.fillStyle = '#3a1a10'; y.fillRect(wx, wy, ww * 0.28, wh); y.fillRect(wx + ww * 0.72, wy, ww * 0.28, wh); }
    } else { x.fillStyle = '#1b2436'; x.fillRect(wx, wy, ww, wh); }
    x.fillStyle = 'rgba(40,30,25,.9)'; x.fillRect(wx + ww / 2 - 2, wy, 4, wh); x.fillRect(wx, wy + wh * 0.38, ww, 4);
    y.fillStyle = '#000'; y.fillRect(wx + ww / 2 - 2, wy, 4, wh); y.fillRect(wx, wy + wh * 0.38, ww, 4);
    if (r() < 0.5) { x.fillStyle = wall; x.beginPath(); x.moveTo(wx - 5, wy - 5); x.lineTo(wx + ww + 5, wy - 5); x.lineTo(wx + ww + 5, wy + 12); x.quadraticCurveTo(wx + ww / 2, wy - 20, wx - 5, wy + 12); x.fill(); }
  }
  return { map: T.tex(c), emissiveMap: T.tex(e) };
}
// carved wooden balcony railing (Old Tbilisi)
function railTex(seed, col) {
  const c = T.canvas(512, 128), x = c.getContext('2d'), r = T.rng(seed);
  x.fillStyle = col; x.fillRect(0, 0, 512, 128);
  x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 4;
  for (let i = 0; i < 16; i++) { const cx = 16 + i * 32; x.beginPath(); x.moveTo(cx, 16); x.lineTo(cx, 112); x.stroke(); x.beginPath(); x.ellipse(cx + 16, 64, 9, 26, 0, 0, 7); x.stroke(); x.beginPath(); x.arc(cx + 16, 64, 4, 0, 7); x.stroke(); }
  x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(0, 0, 512, 12); x.fillRect(0, 116, 512, 12);
  x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(0, 12, 512, 4);
  const t = T.tex(c); t.wrapS = THREE.RepeatWrapping; return t;
}
function shopTex(seed, hue) {
  const c = T.canvas(512, 256), x = c.getContext('2d'), r = T.rng(seed);
  const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#fff1d0'); g.addColorStop(1, hue); x.fillStyle = g; x.fillRect(0, 0, 512, 256);
  x.fillStyle = 'rgba(60,40,30,.35)'; for (let i = 0; i < 6; i++) x.fillRect(20 + i * 80, 150 + r() * 40, 50, 120);
  x.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 8; i++) x.fillRect(10 + i * 64, 40 + r() * 30, 40, 8);
  x.strokeStyle = '#2a211c'; x.lineWidth = 14; x.strokeRect(0, 0, 512, 256); x.beginPath(); x.moveTo(256, 0); x.lineTo(256, 256); x.stroke();
  return T.tex(c);
}
function nightEnv() { // equirect for reflections: dark sky, warm lamps, neon blobs
  const c = T.canvas(1024, 512), x = c.getContext('2d'), r = T.rng(5);
  const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#05070f'); g.addColorStop(0.45, '#1a1f3a'); g.addColorStop(0.55, '#2a2440'); g.addColorStop(1, '#0a0a10'); x.fillStyle = g; x.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 40; i++) { const cx = r() * 1024, cy = 210 + r() * 80, rad = 6 + r() * 22, col = ['255,190,110', '255,90,170', '90,230,255', '200,255,90'][i % 4]; const gg = x.createRadialGradient(cx, cy, 0, cx, cy, rad); gg.addColorStop(0, `rgba(${col},1)`); gg.addColorStop(1, `rgba(${col},0)`); x.fillStyle = gg; x.fillRect(cx - rad, cy - rad, rad * 2, rad * 2); }
  const t = new THREE.CanvasTexture(c); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; return t;
}

// ---------------------------------------------------------------- props
function lamp() {
  const g = new THREE.Group(), m = std({ color: '#23262c', metalness: 0.6, roughness: 0.4 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 5.2, 10), m); pole.position.y = 2.6; g.add(pole);
  const arm = box(0.06, 0.06, 1.1, m); arm.position.set(0, 5.1, -0.5); g.add(arm);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.18, 14), m); head.position.set(0, 5.0, -1.0); g.add(head);
  const bulb = new THREE.Mesh(new THREE.CircleGeometry(0.26, 16), basic({ color: '#ffe2ad' })); bulb.rotation.x = Math.PI / 2; bulb.position.set(0, 4.9, -1.0); g.add(bulb);
  return g;
}
function trafficLight(face = 0) { // a pole with a car signal head; returns { g, red, amber, green }
  const g = new THREE.Group(), m = std({ color: '#2a2d33', metalness: 0.5, roughness: 0.5 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 3.6, 10), m); pole.position.y = 1.8; g.add(pole);
  const head = box(0.34, 0.95, 0.3, m); head.position.set(0, 3.2, 0); g.add(head);
  const back = box(0.5, 1.1, 0.04, std({ color: '#f2f2f2', roughness: 0.6 })); back.position.set(0, 3.2, -0.17); g.add(back);
  const L = {};
  for (const [k, y, col] of [['red', 3.48, '#ff2a2a'], ['amber', 3.2, '#ffb020'], ['green', 2.92, '#29ff7a']]) {
    const mat = basic({ color: col }); const d = new THREE.Mesh(new THREE.CircleGeometry(0.1, 20), mat); d.position.set(0, y, 0.152); g.add(d);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); glow.scale.setScalar(0.9); glow.position.set(0, y, 0.2); g.add(glow);
    L[k] = { mat, glow, col: new THREE.Color(col) };
  }
  g.rotation.y = face; return { g, L };
}
function pedSignal(face = 0) { // box with a walking man / standing man and a countdown, drawn on a canvas
  const g = new THREE.Group(), m = std({ color: '#2a2d33', metalness: 0.5, roughness: 0.5 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.9, 10), m); pole.position.y = 1.45; g.add(pole);
  const hb = box(0.62, 0.5, 0.2, m); hb.position.set(0, 2.55, 0); g.add(hb);
  const lab = T.label(256, 200, () => { }); const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.44), basic({ map: lab.texture })); scr.position.set(0, 2.55, 0.105); g.add(scr);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: '#ff3030', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.6 })); glow.scale.setScalar(1.6); glow.position.set(0, 2.55, 0.2); g.add(glow);
  g.rotation.y = face; g.userData = { lab, glow, state: '' };
  return g;
}
function drawPed(ps, walk, n) {
  const key = (walk ? 'w' : 'r') + (n ?? ''); if (ps.userData.state === key) return; ps.userData.state = key;
  const { canvas, texture } = ps.userData.lab, x = canvas.getContext('2d');
  x.fillStyle = '#07080a'; x.fillRect(0, 0, 256, 200);
  const col = walk ? '#3dff8a' : '#ff3434'; x.fillStyle = col; x.strokeStyle = col; x.lineCap = 'round'; x.lineWidth = 13;
  const cx = n != null ? 70 : 128;
  x.beginPath(); x.arc(cx, 42, 15, 0, 7); x.fill();
  if (walk) { x.beginPath(); x.moveTo(cx, 62); x.lineTo(cx - 4, 112); x.lineTo(cx - 26, 160); x.moveTo(cx - 4, 112); x.lineTo(cx + 22, 158); x.moveTo(cx - 2, 72); x.lineTo(cx - 28, 104); x.moveTo(cx - 2, 72); x.lineTo(cx + 24, 98); x.stroke(); }
  else { x.beginPath(); x.moveTo(cx, 62); x.lineTo(cx, 120); x.moveTo(cx - 10, 120); x.lineTo(cx - 10, 168); x.moveTo(cx + 10, 120); x.lineTo(cx + 10, 168); x.moveTo(cx - 18, 70); x.lineTo(cx - 20, 118); x.moveTo(cx + 18, 70); x.lineTo(cx + 20, 118); x.stroke(); }
  if (n != null) { x.font = '900 96px Montserrat, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = walk ? '#3dff8a' : '#ff3434'; x.shadowColor = x.fillStyle; x.shadowBlur = 16; x.fillText(String(n), 180, 106); }
  texture.needsUpdate = true; ps.userData.glow.material.color.set(col);
}
function bench() {
  const g = new THREE.Group(), w = std({ color: '#8a5a34', roughness: 0.7 }), m = std({ color: '#22252b', metalness: 0.6, roughness: 0.4 });
  for (const y of [0.45, 0.55]) { const s = box(1.8, 0.05, 0.16, w); s.position.set(0, y - 0.03, y === 0.45 ? 0.1 : -0.08); g.add(s); }
  for (const y of [0.8, 0.95]) { const s = box(1.8, 0.1, 0.04, w); s.position.set(0, y, -0.2); s.rotation.x = -0.15; g.add(s); }
  for (const x of [-0.75, 0.75]) { const l = box(0.06, 0.95, 0.5, m); l.position.set(x, 0.47, -0.04); g.add(l); }
  return g;
}

// light-weight traffic car (the taxi uses the detailed model from sets.js)
const carGeo = (() => {
  const s = new THREE.Shape(); s.moveTo(-2.2, 0.32); s.lineTo(2.15, 0.32); s.quadraticCurveTo(2.3, 0.5, 2.22, 0.78); s.lineTo(1.4, 0.95); s.lineTo(-1.9, 1.0); s.quadraticCurveTo(-2.3, 0.95, -2.25, 0.6); s.closePath();
  const body = new THREE.ExtrudeGeometry(s, { depth: 1.6, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08, bevelSegments: 3 }); body.translate(0, 0, -0.8);
  const gs = new THREE.Shape(); gs.moveTo(1.15, 0.95); gs.quadraticCurveTo(0.5, 1.5, 0.0, 1.55); gs.lineTo(-1.0, 1.55); gs.quadraticCurveTo(-1.7, 1.45, -1.9, 1.0); gs.closePath();
  const cab = new THREE.ExtrudeGeometry(gs, { depth: 1.4, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2 }); cab.translate(0, 0, -0.7);
  const wheel = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 18); wheel.rotateX(Math.PI / 2);
  return { body, cab, wheel };
})();
const glassM = std({ color: '#0d1420', roughness: 0.1, metalness: 0.3, envMapIntensity: 1.5 }), tireM = std({ color: '#121214', roughness: 0.9 });
const headM = basic({ color: '#fff6dc' }), tailM = basic({ color: '#ff2a2a' });
function trafficCar(color, seed = 1) {
  const g = new THREE.Group(), paint = std({ color, metalness: 0.4, roughness: 0.32, envMapIntensity: 1.2 });
  const b = new THREE.Mesh(carGeo.body, paint); b.castShadow = true; g.add(b);
  g.add(new THREE.Mesh(carGeo.cab, glassM));
  for (const x of [1.35, -1.35]) for (const z of [-0.9, 0.9]) { const w = new THREE.Mesh(carGeo.wheel, tireM); w.position.set(x, 0.36, z); g.add(w); }
  for (const z of [-0.6, 0.6]) { const h = box(0.06, 0.1, 0.36, headM); h.position.set(2.27, 0.72, z); g.add(h); const tl = box(0.06, 0.1, 0.4, tailM); tl.position.set(-2.32, 0.82, z); g.add(tl); }
  addCarGlow(g, 2.3, 0.72, -2.36, 0.82);
  return g;
}
const headGlowT = glowTex('rgba(255,245,220,1)'), tailGlowT = glowTex('rgba(255,40,40,1)');
const beamT = (() => { const c = T.canvas(256, 256), x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, 'rgba(255,240,210,.55)'); g.addColorStop(1, 'rgba(255,240,210,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 100); x.lineTo(256, 0); x.lineTo(256, 256); x.lineTo(0, 156); x.fill(); return T.tex(c); })();
function addCarGlow(g, hx, hy, tx, ty, hw = 0.6) {
  const gl = [];
  for (const z of [-hw, hw]) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: headGlowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9 })); s.scale.setScalar(0.6); s.position.set(hx + 0.05, hy, z); g.add(s); gl.push(s);
    const t = new THREE.Sprite(new THREE.SpriteMaterial({ map: tailGlowT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.7 })); t.scale.setScalar(0.7); t.position.set(tx - 0.05, ty, z); g.add(t); gl.push(t);
  }
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(9, 3.6), new THREE.MeshBasicMaterial({ map: beamT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55, toneMapped: false }));
  beam.rotation.x = -Math.PI / 2; beam.position.set(hx + 4.4, 0.03, 0); g.add(beam);
  g.userData.glows = gl; g.userData.beam = beam;
}

// ---------------------------------------------------------------- landmarks (far away, lit)
function tvTower() {
  const g = new THREE.Group(), lit = basic({ color: '#9fb8ff' }), red = basic({ color: '#ff3b3b' });
  const H = 110, legs = [0, 2.094, 4.189];
  for (const a of legs) { const leg = box(0.9, H * 0.72, 0.9, lit); const bx = Math.cos(a) * 12, bz = Math.sin(a) * 12; leg.position.set(bx * 0.5, H * 0.36, bz * 0.5); leg.lookAt(0, H * 0.72, 0); leg.rotateX(Math.PI / 2); g.add(leg); }
  for (const [y, r] of [[22, 9], [44, 6.2], [62, 4.2], [78, 2.6]]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.45, 6, 24), lit); ring.rotation.x = Math.PI / 2; ring.position.y = y; g.add(ring); }
  const pod = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 3.5, 5, 12), basic({ color: '#ff5fb8' })); pod.position.y = 80; g.add(pod);
  const mast = box(0.7, 30, 0.7, lit); mast.position.y = 97; g.add(mast);
  for (const y of [84, 96, 110]) { const d = new THREE.Mesh(new THREE.SphereGeometry(1.2, 8, 6), red); d.position.y = y; g.add(d); }
  return g;
}
function narikala() {
  const g = new THREE.Group(), stone = basic({ color: '#e9b56f' }), dark = basic({ color: '#8a5a2e' });
  const wall = [[-40, 0], [-25, 8], [-8, 14], [10, 10], [28, 4], [42, -6]];
  for (let i = 0; i < wall.length - 1; i++) {
    const [x0, y0] = wall[i], [x1, y1] = wall[i + 1], len = Math.hypot(x1 - x0, y1 - y0);
    const w = box(len, 6, 2, stone); w.position.set((x0 + x1) / 2, (y0 + y1) / 2 + 3, 0); w.rotation.z = Math.atan2(y1 - y0, x1 - x0); g.add(w);
    const tw = new THREE.Mesh(new THREE.CylinderGeometry(3, 3.6, 12, 10), stone); tw.position.set(x1, y1 + 6, 0); g.add(tw);
    for (let k = 0; k < 4; k++) { const c = box(1.2, 1.4, 2.2, dark); c.position.set(x1 - 2.4 + k * 1.6, y1 + 12.6, 0); g.add(c); }
  }
  const church = box(8, 9, 6, stone); church.position.set(-30, 8, 4); g.add(church);
  const dome = new THREE.Mesh(new THREE.ConeGeometry(3.2, 5, 8), dark); dome.position.set(-30, 15, 4); g.add(dome);
  // Mother of Georgia on the ridge
  const st = basic({ color: '#e8eef8' }), s = new THREE.Group(); s.position.set(60, -4, 0); g.add(s);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 2.4, 16, 8), st); body.position.y = 14; s.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(1.2, 8, 6), st); head.position.y = 23.5; s.add(head);
  const arm = box(9, 0.6, 0.6, st); arm.position.set(0, 18, 0); arm.rotation.z = 0.35; s.add(arm);
  const ped = box(6, 6, 6, basic({ color: '#7a6a5a' })); ped.position.y = 3; s.add(ped);
  return g;
}
function sameba() {
  const g = new THREE.Group(), wall = basic({ color: '#f3e3c3' }), gold = basic({ color: '#ffc63d' }), shade = basic({ color: '#c9b08a' });
  const base = box(44, 22, 34, wall); base.position.y = 11; g.add(base);
  for (const sx of [-1, 1]) { const w = box(14, 30, 14, shade); w.position.set(sx * 14, 15, 0); g.add(w); }
  const mid = box(26, 16, 26, wall); mid.position.y = 30; g.add(mid);
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 16, 16), wall); drum.position.y = 46; g.add(drum);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(7.4, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), gold); dome.scale.y = 1.25; dome.position.y = 54; g.add(dome);
  const cross = box(0.8, 8, 0.8, gold); cross.position.y = 67; g.add(cross); const cb = box(4.2, 0.8, 0.8, gold); cb.position.y = 68.5; g.add(cb);
  for (const [x, z] of [[-14, -10], [14, -10], [-14, 10], [14, 10]]) { const d = new THREE.Mesh(new THREE.ConeGeometry(3, 6, 10), gold); d.position.set(x, 33, z); g.add(d); }
  return g;
}

// ---------------------------------------------------------------- the set
export function buildTbilisi(ep) {
  const S = new THREE.Scene(); S.name = 'tbilisi';
  const r = T.rng(2024);
  // sky dome + stars + moon
  const skyC = T.canvas(16, 512), sx = skyC.getContext('2d'), sg = sx.createLinearGradient(0, 0, 0, 512);
  sg.addColorStop(0, '#04050d'); sg.addColorStop(0.35, '#0b1030'); sg.addColorStop(0.47, '#24224f'); sg.addColorStop(0.5, '#4a2f5c'); sg.addColorStop(0.55, '#140f1c'); sg.addColorStop(1, '#050507');
  sx.fillStyle = sg; sx.fillRect(0, 0, 16, 512);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), new THREE.MeshBasicMaterial({ map: T.tex(skyC), side: THREE.BackSide, fog: false, depthWrite: false })); S.add(sky);
  const starG = new THREE.BufferGeometry(), sp = [];
  for (let i = 0; i < 700; i++) { const a = r() * Math.PI * 2, e = 0.12 + r() * 1.2; sp.push(Math.cos(a) * Math.cos(e) * 560, Math.sin(e) * 560, Math.sin(a) * Math.cos(e) * 560); }
  starG.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  S.add(new THREE.Points(starG, new THREE.PointsMaterial({ color: '#cfd8ff', size: 1.6, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.8 })));
  const moon = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex('rgba(255,250,235,1)'), fog: false, transparent: true, depthWrite: false })); moon.scale.setScalar(60); moon.position.set(-260, 260, -380); S.add(moon);
  const moonD = new THREE.Mesh(new THREE.CircleGeometry(9, 32), new THREE.MeshBasicMaterial({ color: '#fff8e8', fog: false })); moonD.position.copy(moon.position); moonD.lookAt(0, 0, 0); S.add(moonD);

  // hills all around (Tbilisi sits in a valley) with thousands of house lights
  const hillMat = std({ color: '#0d1220', roughness: 1 });
  const seg = 96, hp = [], hi = [], lights = [];
  const hgt = a => 38 + Math.sin(a * 3 + 1) * 22 + Math.sin(a * 7.3) * 9 + Math.max(0, Math.sin(a * 1.0 - 0.4)) * 40;
  for (let i = 0; i <= seg; i++) { const a = i / seg * Math.PI * 2, h = hgt(a); hp.push(Math.cos(a) * 190, -2, Math.sin(a) * 190, Math.cos(a) * 300, h, Math.sin(a) * 300); }
  for (let i = 0; i < seg; i++) { const a = i * 2; hi.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(hp, 3)); hg.setIndex(hi); hg.computeVertexNormals();
  hillMat.side = THREE.DoubleSide; const hills = new THREE.Mesh(hg, hillMat); S.add(hills);
  for (let i = 0; i < 4200; i++) { const a = r() * Math.PI * 2, u = Math.pow(r(), 0.7) * 0.85, rad = 190 + u * 110; lights.push(Math.cos(a) * rad, hgt(a) * u + 1.5, Math.sin(a) * rad); }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lights, 3));
  const lc = []; for (let i = 0; i < lights.length / 3; i++) { const c = new THREE.Color(r() < 0.75 ? '#ffc36e' : r() < 0.5 ? '#ffe8c2' : '#9ec8ff'); lc.push(c.r, c.g, c.b); }
  lg.setAttribute('color', new THREE.Float32BufferAttribute(lc, 3));
  S.add(new THREE.Points(lg, new THREE.PointsMaterial({ size: 2.2, sizeAttenuation: false, vertexColors: true, fog: false })));
  // landmarks
  const tv = tvTower(); tv.position.set(-120, hgt(Math.atan2(-235, -120)) * 0.95 - 4, -235); tv.scale.setScalar(0.9); S.add(tv);
  const nk = narikala(); { const a = Math.atan2(-170, 165); nk.position.set(165, hgt(a) * 0.55, -170); nk.rotation.y = -0.75; } S.add(nk);
  const sb = sameba(); sb.position.set(230, 18, 70); sb.rotation.y = -1.2; sb.scale.setScalar(1.1); S.add(sb);
  for (const L of [tv, nk, sb]) L.traverse(o => { if (o.material) o.material.fog = false; });

  // ---------------- ground
  const asph = T.asphalt(7, [50, 4]); const road = new THREE.Mesh(new THREE.PlaneGeometry(400, 14), std({ map: asph, color: '#4a4c58', roughness: 0.42, metalness: 0.15, envMapIntensity: 1.6 })); road.rotation.x = -Math.PI / 2; road.receiveShadow = true; S.add(road);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), std({ color: '#15161c', roughness: 1 })); ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; S.add(ground);
  const white = std({ color: '#e9e9e4', roughness: 0.6, emissive: '#30302c' }), yellow = std({ color: '#f2c230', roughness: 0.6, emissive: '#3a2c08' });
  const strip = (w, d, x, z, m = white) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); s.rotation.x = -Math.PI / 2; s.position.set(x, 0.012, z); s.receiveShadow = true; S.add(s); return s; };
  for (let x = -200; x < 200; x += 7) { if (Math.abs(x) < 6) continue; strip(3.2, 0.14, x, 3.5); strip(3.2, 0.14, x, -3.5); }
  for (const z of [-0.12, 0.12]) { strip(193, 0.12, -101.5, z, yellow); strip(193, 0.12, 101.5, z, yellow); }
  for (let z = -6.5; z <= 6.5; z += 1.0) strip(3.0, 0.55, 0, z);         // zebra
  strip(0.35, 7, -2.9, 3.5); strip(0.35, 7, 2.9, -3.5);                 // stop lines
  const swM = std({ map: T.tiles('#5e5a58', '#3a3836', 6, 5, [100, 2]), roughness: 0.7, envMapIntensity: 0.8 });
  for (const z of [9, -9]) { const sw = new THREE.Mesh(new THREE.BoxGeometry(400, 0.16, 4), swM); sw.position.set(0, 0.08, z); sw.receiveShadow = true; S.add(sw); const kerb = box(400, 0.17, 0.18, std({ color: '#8b8a86', roughness: 0.6 })); kerb.position.set(0, 0.085, z > 0 ? 7.05 : -7.05); S.add(kerb); }
  // light pools (fake wet reflections / lamp light on the ground)
  const poolT = glowTex('rgba(255,200,130,1)');
  const pool = (x, z, s, col = '#ffc890', o = 0.5, y = 0.17) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(s, s * 1.6), new THREE.MeshBasicMaterial({ map: poolT, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: o, toneMapped: false })); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); S.add(p); return p; };

  // ---------------- buildings: Old Tbilisi houses with wooden balconies and neon shopfronts
  const pal = ['#c98f6b', '#d7b48a', '#b9a58f', '#9fb0a4', '#c97f74', '#d3c2a0', '#a98fb0', '#87a3b8'];
  const signs = [['აფთიაქი 24/7', '#3dff8a', true], ['ხინკალი', '#ff4fa3'], ['ყავა', '#55e6ff'], ['ღვინის ბარი', '#c77dff'], ['ხაჭაპური', '#ffd23a'], ['OPEN 24/7', '#ff4fa3'], ['ლუდი', '#ffb04a'], ['ბარი', '#55e6ff'], ['მარკეტი', '#9dff4a'], ['ტაქსი', '#ffd23a']];
  let si = 0; const signMeshes = [];
  for (const side of [1, -1]) {
    let x = -96;
    while (x < 96) {
      const w = 8 + r() * 5, fl = 3 + Math.floor(r() * 3), fh = 3.4, h = 4.2 + fl * fh, col = pal[Math.floor(r() * pal.length)];
      const zf = side * 11.2, depth = 9, cz = zf + side * depth / 2;
      const ft = nightFacade(Math.floor(r() * 9999), col, fl, Math.max(2, Math.round(w / 2.6)));
      const facadeM = std({ map: ft.map, emissiveMap: ft.emissiveMap, emissive: '#ffffff', emissiveIntensity: 0.85, roughness: 0.9, color: '#8f8f9c' });
      const sideM = std({ color: new THREE.Color(col).multiplyScalar(0.35), roughness: 0.95 });
      const upper = new THREE.Mesh(new THREE.BoxGeometry(w, h - 4.2, depth), [sideM, sideM, sideM, sideM, side < 0 ? facadeM : sideM, side > 0 ? facadeM : sideM]);
      upper.position.set(x + w / 2, 4.2 + (h - 4.2) / 2, cz); S.add(upper);
      // ground floor: lit shopfront
      const gf = new THREE.Mesh(new THREE.BoxGeometry(w, 4.2, depth), [sideM, sideM, sideM, sideM, sideM, sideM]); gf.position.set(x + w / 2, 2.1, cz + side * 0.4); S.add(gf);
      const shop = new THREE.Mesh(new THREE.PlaneGeometry(w - 1.4, 3.0), new THREE.MeshBasicMaterial({ map: shopTex(Math.floor(r() * 999), ['#f0a24e', '#e8c07a', '#d98a6a', '#9fd0e8'][Math.floor(r() * 4)]), toneMapped: false, color: '#c9b8a8' }));
      shop.position.set(x + w / 2, 1.75, zf + side * 0.38 - side * 0.01); shop.rotation.y = side > 0 ? Math.PI : 0; S.add(shop);
      // roof: terracotta / tin
      const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, depth) * 0.72, 2.4, 4), std({ color: r() < 0.5 ? '#6e3a2c' : '#4f5660', roughness: 0.8 }));
      roof.rotation.y = Math.PI / 4; roof.scale.set(w / Math.max(w, depth), 1, depth / Math.max(w, depth)); roof.position.set(x + w / 2, h + 1.2, cz); S.add(roof);
      // carved wooden balconies on the upper floors
      if (r() < 0.75) {
        const wood = ['#6a4a8a', '#3f6e8a', '#7a4a2e', '#2f7a68', '#8a3a3a'][Math.floor(r() * 5)];
        const rt = railTex(Math.floor(r() * 99), wood); rt.repeat.set(w / 3, 1);
        const railM = std({ map: rt, roughness: 0.7 }), woodM = std({ color: wood, roughness: 0.7 });
        for (let f = 0; f < fl; f++) {
          if (r() < 0.35) continue;
          const by = 4.2 + f * fh + 0.2, bz = zf - side * 0.6;
          const slab = box(w - 0.6, 0.14, 1.2, woodM); slab.position.set(x + w / 2, by, bz); S.add(slab);
          const rail = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.6, 1.0), railM); rail.position.set(x + w / 2, by + 0.57, zf - side * 1.2); rail.rotation.y = side > 0 ? Math.PI : 0; S.add(rail);
          for (const px of [0.4, w / 2, w - 0.4]) { const post = box(0.1, fh - 0.2, 0.1, woodM); post.position.set(x + px, by + (fh - 0.2) / 2, zf - side * 1.15); S.add(post); }
          const ov = box(w - 0.4, 0.08, 1.35, woodM); ov.position.set(x + w / 2, by + fh - 0.12, bz - side * 0.05); S.add(ov);
        }
      }
      // neon sign over the shop
      if (r() < 0.8) {
        const [txt, ncol, cross] = signs[si++ % signs.length];
        const icon = cross ? (c, W, H) => { c.save(); c.shadowColor = ncol; c.shadowBlur = 30; c.fillStyle = ncol; const cx = H * 0.55, cy = H / 2, a = H * 0.13, b = H * 0.38; c.fillRect(cx - a, cy - b, a * 2, b * 2); c.fillRect(cx - b, cy - a, b * 2, a * 2); c.restore(); } : null;
        const sw2 = Math.min(w - 1.2, 2.2 + txt.length * 0.42);
        const sign = new THREE.Mesh(new THREE.PlaneGeometry(sw2, sw2 / 4), new THREE.MeshBasicMaterial({ map: neon(txt, ncol, { icon }), transparent: true, depthWrite: false, toneMapped: false }));
        sign.position.set(x + w / 2, 3.75, zf - side * 0.06); sign.rotation.y = side > 0 ? Math.PI : 0; S.add(sign); signMeshes.push(sign);
        pool(x + w / 2, zf - side * 1.8, 3.2, ncol, 0.35);
      }
      x += w + 0.15;
    }
  }
  // far city: instanced blocks with lit windows
  { const ft = nightFacade(77, '#6a6470', 5, 6); const m = std({ map: ft.map, emissiveMap: ft.emissiveMap, emissive: '#ffffff', emissiveIntensity: 0.9, color: '#777' });
    const n = 260, im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), m, n), d = new THREE.Object3D(); let k = 0;
    while (k < n) { const a = r() * Math.PI * 2, rad = 45 + r() * 130, px = Math.cos(a) * rad, pz = Math.sin(a) * rad; if (Math.abs(pz) < 24 && Math.abs(px) < 110) continue; const w = 8 + r() * 14, h = 8 + r() * 26; d.position.set(px, h / 2, pz); d.scale.set(w, h, 8 + r() * 10); d.rotation.y = r() * Math.PI; d.updateMatrix(); im.setMatrixAt(k++, d.matrix); }
    S.add(im); }

  // street furniture: lamps, trees, bus shelter, bench, bins
  const trunk = std({ color: '#3a2c22', roughness: 0.9 }), leaf = std({ color: '#2e5a34', roughness: 0.8, emissive: '#0c1a0e' });
  for (let x = -84; x <= 84; x += 14) for (const z of [7.6, -7.6]) {
    const L = lamp(); L.position.set(x + (z > 0 ? 0 : 7), 0.16, z); L.rotation.y = z > 0 ? 0 : Math.PI; S.add(L);
    pool(L.position.x, z > 0 ? 5.6 : -5.6, 6.5, '#ffc890', 0.4, 0.02);
    const tx = x + (z > 0 ? 6 : 13); if (Math.abs(tx) < 5) continue;
    const tg = new THREE.Group(); tg.position.set(tx, 0.16, z > 0 ? 8.4 : -8.4); S.add(tg);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 3.4, 8), trunk); tr.position.y = 1.7; tg.add(tr);
    for (let k = 0; k < 6; k++) { const lf = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1 + r() * 0.5, 0), leaf); lf.position.set((r() - 0.5) * 2, 3.8 + r() * 1.3, (r() - 0.5) * 2); tg.add(lf); }
  }
  const bn = bench(); bn.position.set(13, 0.16, 9.8); bn.rotation.y = Math.PI; S.add(bn); S.userData.bench = bn;
  { // bus shelter with a series poster
    const sh = new THREE.Group(); sh.position.set(-13, 0.16, 9.6); S.add(sh); const m = std({ color: '#2a2d33', metalness: 0.5, roughness: 0.4 });
    const roofB = box(4, 0.12, 1.6, m); roofB.position.y = 2.6; sh.add(roofB); for (const px of [-1.9, 1.9]) { const p = box(0.08, 2.6, 0.08, m); p.position.set(px, 1.3, 0.7); sh.add(p); }
    const ad = T.label(512, 900, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1a0f2e'); g.addColorStop(1, '#0a0a14'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.textAlign = 'center'; x.font = '900 86px Montserrat'; x.shadowBlur = 30; for (const [t, y, c] of [['ENGLISH', 330, '#ff4fa3'], ['AFTER', 440, '#c6ff3d'], ['DARK', 550, '#c6ff3d']]) { x.shadowColor = c; x.fillStyle = c; x.fillText(t, w / 2, y); } x.shadowBlur = 0; x.font = `800 40px ${KA}`; x.fillStyle = '#fff'; x.fillText('ღამის ინგლისური', w / 2, 660); });
    const adM = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.25), basic({ map: ad.texture })); adM.position.set(0.9, 1.35, -0.7); adM.rotation.y = Math.PI; sh.add(adM);
    const back = box(4, 2.3, 0.04, new THREE.MeshStandardMaterial({ color: '#9fc4dd', transparent: true, opacity: 0.25 })); back.position.set(0, 1.3, -0.72); sh.add(back);
  }
  { // street name sign
    const st = T.label(512, 180, (x, w, h) => { x.fillStyle = '#1f4fa8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#fff'; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = `800 54px ${KA}`; x.fillText('რუსთაველის გამზ.', w / 2, 82); x.font = '700 40px Montserrat'; x.fillText('Rustaveli Ave', w / 2, 140); });
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.2, 8), std({ color: '#2a2d33' })); p.position.set(4.2, 1.76, 7.6); S.add(p);
    const sgn = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.53), std({ map: st.texture, emissive: '#ffffff', emissiveMap: st.texture, emissiveIntensity: 0.35 })); sgn.position.set(4.2, 3.05, 7.62); sgn.rotation.y = Math.PI; S.add(sgn);
    const sg2 = sgn.clone(); sg2.rotation.y = 0; sg2.position.z = 7.58; S.add(sg2);
  }

  // ---------------- signals
  const tl1 = trafficLight(-Math.PI / 2); tl1.g.position.set(-2.6, 0.16, 7.5); S.add(tl1.g);     // seen by cars going +x
  const tl2 = trafficLight(Math.PI / 2); tl2.g.position.set(2.6, 0.16, -7.5); S.add(tl2.g);     // seen by cars going -x
  const tl3 = trafficLight(-Math.PI / 2); tl3.g.position.set(-2.6, 0.16, -7.5); S.add(tl3.g);
  const ped1 = pedSignal(0); ped1.position.set(1.9, 0.16, -7.6); S.add(ped1);                 // faces the south sidewalk
  const ped2 = pedSignal(Math.PI); ped2.position.set(-1.9, 0.16, 7.6); S.add(ped2);            // faces the north sidewalk
  const cars = [tl1, tl2, tl3];

  // ---------------- traffic
  const colors = ['#d9dde3', '#1d1f24', '#7d8796', '#2a4f8c', '#8c2a2a', '#c9c9c9', '#3d5c4a', '#e8e1d0', '#5a3f6e', '#1f6f8a'];
  const lanes = [{ z: 5.25, dir: 1, v: 9.5, n: 6, key: 'near' }, { z: 1.75, dir: 1, v: 8.2, n: 6, key: 'near', taxiLane: true }, { z: -1.75, dir: -1, v: 9, n: 6, key: 'far' }, { z: -5.25, dir: -1, v: 10.5, n: 6, key: 'far' }];
  let ci = 0;
  for (const L of lanes) { L.cars = []; for (let k = 0; k < L.n; k++) { const c = trafficCar(colors[ci++ % colors.length]); c.rotation.y = L.dir > 0 ? 0 : Math.PI; c.position.set(0, 0, L.z); S.add(c); L.cars.push({ obj: c, off: k * 34 + r() * 12 }); } }

  // ---------------- the taxi (detailed model with an interior)
  const taxi = car('#f6c400', { interior: true, lightsOn: true });
  taxi.position.set(-5.4, 0, LANE.taxi); S.add(taxi); S.userData.car = taxi;
  { const pm = taxi.userData.lower.material; pm.metalness = 0.1; pm.roughness = 0.35; pm.emissive = new THREE.Color('#4a3500'); }
  const I = taxi.userData.interior;
  if (taxi.userData.contract) { taxi.userData.contract.visible = false; delete taxi.userData.contract; }
  I.traverse(o => { if (o.isMesh && o.material?.map?.image && o.geometry?.parameters?.width === 0.26) o.material.map = T.label(260, 150, (x, w, h) => { x.fillStyle = '#081018'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23a'; x.font = '800 22px Montserrat'; x.fillText('TAXI  ₾ 4.20', 24, 56); x.fillStyle = '#7fd3ff'; x.font = '600 16px Montserrat'; x.fillText('→ ვაკე · 7 წთ', 24, 96); }).texture; });
  { // roof sign, checker band, plate
    const rs = T.label(256, 80, (x, w, h) => { x.fillStyle = '#ffd23a'; x.fillRect(0, 0, w, h); x.fillStyle = '#111'; x.font = '900 40px Montserrat'; x.textAlign = 'center'; x.fillText('TAXI', w / 2, 36); x.font = `800 26px ${KA}`; x.fillText('ტაქსი', w / 2, 70); });
    const sign = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.2, 0.26, 2, 0.04), [basic({ color: '#ffd23a' }), basic({ color: '#ffd23a' }), basic({ color: '#ffd23a' }), basic({ color: '#ffd23a' }), basic({ map: rs.texture }), basic({ map: rs.texture })]);
    sign.rotation.y = Math.PI / 2; sign.position.set(-0.45, 1.77, 0); taxi.add(sign);
    const chk = T.label(512, 32, (x, w, h) => { for (let i = 0; i < 32; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#111' : '#f6c400'; x.fillRect(i * 16, j * 16, 16, 16); } });
    for (const sz of [-1, 1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 0.12), std({ map: chk.texture, roughness: 0.5 })); b.position.set(-0.25, 0.82, sz * 1.035); b.rotation.y = sz > 0 ? 0 : Math.PI; taxi.add(b);
      const num = T.label(256, 128, (x, w, h) => { x.fillStyle = '#111'; x.font = '900 96px Montserrat'; x.textAlign = 'center'; x.fillText('777', w / 2, 100); }); const nm = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.21), std({ map: num.texture, transparent: true, roughness: 0.5 })); nm.position.set(0.55, 0.62, sz * 1.036); nm.rotation.y = sz > 0 ? 0 : Math.PI; taxi.add(nm); }
    const vis = T.label(256, 320, (x, w, h) => { // photo of mum taped to the sun visor
      x.fillStyle = '#fbf7ee'; x.fillRect(0, 0, w, h); x.fillStyle = '#8fb8d8'; x.fillRect(18, 18, w - 36, h - 96);
      x.fillStyle = '#b8324a'; x.beginPath(); x.arc(128, 128, 74, Math.PI, 0); x.lineTo(202, 150); x.lineTo(54, 150); x.fill();
      x.fillStyle = '#fbf8f2'; x.strokeStyle = '#2e2019'; x.lineWidth = 6; x.beginPath(); x.arc(128, 140, 52, 0, 7); x.fill(); x.stroke();
      x.fillStyle = '#2e2019'; for (const ex of [108, 148]) { x.beginPath(); x.arc(ex, 138, 5, Math.PI, 0); x.lineWidth = 5; x.stroke(); }
      x.beginPath(); x.arc(128, 158, 16, 0.2, Math.PI - 0.2); x.stroke();
      x.fillStyle = '#7a5a8c'; x.fillRect(60, 196, 136, 30);
      x.fillStyle = '#e0335e'; x.font = '900 40px Montserrat'; x.textAlign = 'center'; x.fillText('♥ დედა', 128, 285);
      x.fillStyle = 'rgba(255,255,220,.75)'; x.fillRect(90, -6, 76, 30); });
    const ph = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.14), basic({ map: vis.texture })); ph.position.set(0.312, 1.42, -0.42); ph.rotation.y = -Math.PI / 2; ph.rotation.z = 0.06; ph.material.polygonOffset = true; ph.material.polygonOffsetFactor = -2; I.add(ph); S.userData.photo = ph;
    const visor = box(0.04, 0.16, 0.42, std({ color: '#3a3532' })); visor.position.set(0.34, 1.47, -0.4); I.add(visor);
  }
  addCarGlow(taxi, 2.32, 0.74, -2.36, 0.85, 0.58);

  // ---------------- tyre smoke
  const smokeT = (() => { const c = T.canvas(128, 128), x = c.getContext('2d'), rr = T.rng(3); for (let i = 0; i < 26; i++) { const px = 30 + rr() * 68, py = 30 + rr() * 68, rad = 18 + rr() * 26, g = x.createRadialGradient(px, py, 0, px, py, rad); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } return T.tex(c); })();
  const puffs = [];
  for (let i = 0; i < 26; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeT, color: '#dfe4ee', transparent: true, depthWrite: false, opacity: 0 })); s.userData = { wx: [1.35, 1.35, -1.35, -1.35][i % 4], wz: [-0.85, 0.85, -0.85, 0.85][i % 4], d: r(), sx: (r() - 0.5), sz: (r() - 0.5), up: 0.4 + r() * 0.8 }; S.add(s); puffs.push(s); }

  // ---------------- the crowd: cheap cutouts that film everything
  const crowdSpecs = [
    { look: { style: 'toon', hair: 'short', hairColor: '#3a2a1f', top: 'jacket', jacketColor: '#d6455a', ribColor: '#7a1f2c', teeColor: '#eee', seed: 21 }, pose: 'film', expr: 'amazed', at: [2.2, 9.4] },
    { look: { style: 'toon', hair: 'side', hairColor: '#c9a24a', top: 'hoodie', hoodColor: '#3b6fd1', jacketColor: '#3b6fd1', seed: 22 }, pose: 'film', expr: 'stunned', at: [3.6, 10.1] },
    { look: { style: 'toon', hair: 'bald', hairColor: '#6a5a50', beard: '#6a5a50', top: 'jacket', jacketColor: '#4a4a52', ribColor: '#222', teeColor: '#ddd', belly: 1.3, seed: 23 }, pose: 'film', expr: 'amazed', at: [5.0, 9.3] },
    { look: { style: 'toon', hair: 'fringe', hairColor: '#1a1a1a', top: 'hoodie', hoodColor: '#f0e6d2', jacketColor: '#f0e6d2', seed: 24 }, pose: 'film', expr: 'stunned', at: [6.3, 10.0] },
  ];
  const crowd = crowdSpecs.map(c => {
    const A = new Toon({ name: 'extra', ...c.look, cheap: true });
    const v = { ...DEFAULTS, ...POSES2D[c.pose], ...EXPR[c.expr], px: c.at[0], py: 0.16, pz: c.at[1] };
    A.apply(v, 0, 0); A.group.visible = false; S.add(A.group); return A;
  });

  // ---------------- lights (few: software rendering)
  S.add(new THREE.HemisphereLight('#5a6aa8', '#1a1420', 1.1));
  const moonL = new THREE.DirectionalLight('#9fb0ff', 0.9); moonL.position.set(-30, 40, 25); moonL.target.position.set(0, 0, 0);
  moonL.castShadow = true; moonL.shadow.mapSize.set(2048, 2048); Object.assign(moonL.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 120 }); moonL.shadow.bias = -0.0005; S.add(moonL, moonL.target);
  for (const [x, z, col, i] of [[-4, 7, '#ffc890', 60], [6, -7, '#ffc890', 50], [0, 11, '#ff6fb5', 30], [-10, -10.5, '#55e6ff', 30]]) { const p = new THREE.PointLight(col, i, 22, 1.6); p.position.set(x, 4.6, z); S.add(p); }
  S.fog = new THREE.Fog('#141428', 80, 330);
  S.userData.bg = '#0b0d1c'; S.userData.far = 900; S.userData.env = nightEnv(); S.userData.envI = 0.6;

  // ---------------- animation
  const state = { sig: '' };
  const setSig = (carGreen, walk, n) => {
    const key = `${carGreen}${walk}${n}`; if (state.sig === key) return; state.sig = key;
    for (const tl of cars) for (const k of ['red', 'amber', 'green']) { const on = (k === 'green') === carGreen && k !== 'amber'; tl.L[k].mat.color.copy(tl.L[k].col).multiplyScalar(on ? 1 : 0.12); tl.L[k].glow.visible = on; }
    drawPed(ped1, walk, n); drawPed(ped2, walk, n);
  };
  let flashK = 0;
  S.userData.update = ({ t, lt, shot }) => {
    const c = shot.city ?? {};
    const tw = c.tw !== undefined ? c.tw + (c.twRate ?? 0) * lt : t;
    // signals
    let sig = c.sig ?? 'car'; if (Array.isArray(sig)) { let cur = sig[0][1]; for (const [at, v] of sig) if (lt >= at) cur = v; sig = cur; }
    if (sig === 'car') setSig(true, false, null);
    else if (sig === 'ped') setSig(false, true, null);
    else if (sig === 'pedEnd') { const n = Math.max(0, Math.ceil((c.count ?? 9) - lt * (c.rate ?? 1))); setSig(false, n > 0, n > 0 ? n : null); }
    else if (sig === 'pedRed') setSig(false, false, null);
    // traffic lanes
    for (const L of lanes) {
      const mode = c[L.key] ?? 'flow';
      L.cars.forEach((cc, k) => {
        const o = cc.obj;
        if (mode === 'flow') { const span = 240; let x = ((cc.off + L.dir * L.v * tw) % span + span) % span - 120; o.position.x = x; o.visible = !(L.taxiLane && c.taxi !== false && Math.abs(x - taxi.position.x) < 6); }
        else { const kk = k + (L.taxiLane && c.taxi !== false ? 1 : 0); o.position.x = L.dir > 0 ? -2.9 - 2.45 - kk * 5.9 : 2.9 + 2.45 + kk * 5.9; o.visible = true; }
        o.userData.beam.visible = c.beams !== false;
      });
    }
    // taxi
    taxi.visible = c.taxi !== false;
    if (c.taxi !== false) {
      const tx = c.taxi ?? -5.4;
      if (Array.isArray(tx)) { const [x0, x1, d = 1, e = 'out', at = 0] = tx; taxi.position.x = x0 + (x1 - x0) * ease(clamp((lt - at) / d, 0, 1), e); }
      else taxi.position.x = tx;
      if (c.taxiZ !== undefined) { const tz = c.taxiZ; if (Array.isArray(tz)) { const [z0, z1, d = 1, e = 'inout', at = 0] = tz; taxi.position.z = z0 + (z1 - z0) * ease(clamp((lt - at) / d, 0, 1), e); } else taxi.position.z = tz; } else taxi.position.z = LANE.taxi;
      const pitch = c.dip ? Math.sin(clamp((lt - c.dip) / 0.5, 0, 1) * Math.PI) * 0.035 : 0; taxi.rotation.z = -pitch;
      const fl = c.flash ? (lt > c.flash[0] && lt < c.flash[1] ? 1 : 0) : 0; flashK = fl;
      for (const gs of taxi.userData.glows) gs.scale.setScalar(gs.position.x > 0 ? 0.6 + fl * 1.8 : (c.brake ? 1.2 : 0.7));
      taxi.userData.beam.material.opacity = 0.55 + fl * 0.4;
      for (const w of taxi.userData.wheels) w.rotation.z = -taxi.position.x / 0.36;
    }
    // smoke
    const sm = c.smoke;
    for (const s of puffs) {
      if (!sm || c.taxi === false) { s.visible = false; continue; }
      const age = sm.freeze ?? (lt - (sm.at ?? 0)); const u = s.userData, a = age - u.d * 0.35;
      if (a <= 0) { s.visible = false; continue; }
      s.visible = true; const k = Math.min(a, 3);
      s.position.set(taxi.position.x + u.wx - k * 0.5 + u.sx * k * 1.6, 0.25 + k * u.up * 0.5, taxi.position.z + u.wz * (1 + k * 0.7) + u.sz * k * 1.4);
      s.scale.setScalar(0.6 + k * 1.3); s.material.opacity = Math.max(0, 0.75 * (1 - a / 3.2)) * (sm.k ?? 1);
    }
    // crowd
    for (const A of crowd) A.group.visible = !!c.crowd;
  };
  S.userData.afterCamera = (cam, t) => { for (const A of crowd) if (A.group.visible) { A.t = t; A.render(cam); } };
  S.userData.taxi = taxi;
  return S;
}
