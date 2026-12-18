// Environments and props, built from primitives + procedural textures.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import * as T from './textures.js';

const M = (o) => new THREE.MeshPhysicalMaterial(o);
const sh = (m, c = true, r = true) => { m.castShadow = c; m.receiveShadow = r; return m; };
const box = (w, h, d, mat, r = 0) => sh(new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d), mat));
const at = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; return o; };

function sunLight(color, intensity, pos, target, size = 8, res = 2048) {
  const l = new THREE.DirectionalLight(color, intensity); l.position.copy(pos); l.target.position.copy(target);
  l.castShadow = true; l.shadow.mapSize.set(res, res); const c = l.shadow.camera; c.left = -size; c.right = size; c.top = size; c.bottom = -size; c.near = 0.5; c.far = 80;
  l.shadow.bias = -0.0004; l.shadow.normalBias = 0.02; l.shadow.radius = 4;
  return l;
}

// ---------------------------------------------------------------- props
export function plant(scale = 1, seed = 1) {
  const g = new THREE.Group(), r = T.rng(seed);
  const pot = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.32, 24), M({ color: '#d8d2c8', roughness: 0.5, clearcoat: 0.4 }))); pot.position.y = 0.16; g.add(pot);
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.02, 20), M({ color: '#3b2a1c', roughness: 1 })); soil.position.y = 0.31; g.add(soil);
  const leaf = M({ color: '#3f7d3a', roughness: 0.45, sheen: 0.5, sheenColor: new THREE.Color('#bfe8a0'), side: THREE.DoubleSide, clearcoat: 0.3 });
  for (let i = 0; i < 26; i++) {
    const a = r() * Math.PI * 2, h = 0.3 + r() * 0.7, tilt = 0.25 + r() * 0.6;
    const lg = new THREE.SphereGeometry(0.11, 12, 8); lg.scale(0.45, 1.6, 0.08); lg.translate(0, 0.16, 0);
    const l = sh(new THREE.Mesh(lg, leaf)); l.position.set(Math.cos(a) * 0.05, 0.3 + h * 0.5, Math.sin(a) * 0.05); l.rotation.set(tilt * Math.cos(a), -a, tilt * Math.sin(a) * -1); l.rotation.order = 'YXZ'; l.rotation.y = -a + Math.PI / 2; l.rotation.x = tilt; g.add(l);
  }
  g.scale.setScalar(scale); return g;
}

export function chair(color = '#2b2b2e', high = false) {
  const g = new THREE.Group(); const lea = T.leather(color, 5); const mat = M({ map: lea.map, normalMap: lea.normalMap, roughness: 0.45, clearcoat: 0.3 });
  const metal = M({ color: '#9aa0a6', metalness: 1, roughness: 0.25 });
  g.add(at(box(0.52, 0.1, 0.5, mat, 0.04), 0, 0.42, 0));
  g.add(at(box(0.5, high ? 0.85 : 0.55, 0.09, mat, 0.04), 0, high ? 0.95 : 0.82, -0.24));
  const post = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.35, 12), metal)); post.position.y = 0.25; g.add(post);
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const leg = box(0.3, 0.03, 0.04, metal); leg.position.set(Math.cos(a) * 0.15, 0.06, Math.sin(a) * 0.15); leg.rotation.y = -a; g.add(leg); }
  for (const sx of [-1, 1]) { g.add(at(box(0.06, 0.04, 0.34, mat, 0.015), sx * 0.28, 0.68, 0)); g.add(at(box(0.03, 0.2, 0.03, metal), sx * 0.28, 0.58, 0)); }
  return g;
}

export function phone() {
  const g = new THREE.Group();
  const body = sh(new THREE.Mesh(new RoundedBoxGeometry(0.072, 0.15, 0.009, 4, 0.004), M({ color: '#16171a', roughness: 0.25, metalness: 0.6, clearcoat: 1 })));
  g.add(body);
  const scr = T.label(360, 760, () => { });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.142), new THREE.MeshBasicMaterial({ map: scr.texture, toneMapped: false }));
  screen.position.z = 0.0048; g.add(screen);
  g.userData.screen = scr; g.userData.state = '';
  return g;
}

// draws the phone UI for a given state
export function drawPhone(ph, state, t = 0) {
  if (ph.userData.state === state + (state === 'calling' ? Math.floor(t * 4) : '')) return;
  ph.userData.state = state + (state === 'calling' ? Math.floor(t * 4) : '');
  const { canvas, texture } = ph.userData.screen, x = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
  const g = x.createLinearGradient(0, 0, 0, H);
  if (state === 'calling' || state === 'call') { g.addColorStop(0, '#1e2a3a'); g.addColorStop(1, '#0b1018'); }
  else if (state === 'loan') { g.addColorStop(0, '#2a1616'); g.addColorStop(1, '#100808'); }
  else { g.addColorStop(0, '#20304a'); g.addColorStop(1, '#101828'); }
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.fillStyle = '#fff'; x.font = '600 26px Montserrat, sans-serif'; x.textAlign = 'center'; x.fillText('14:37', W / 2, 46);
  if (state === 'calling' || state === 'call') {
    const pulse = state === 'calling' ? (Math.floor(t * 4) % 2) : 0;
    x.fillStyle = '#3b4c63'; x.beginPath(); x.arc(W / 2, 230, 82 + pulse * 6, 0, 7); x.fill();
    x.fillStyle = '#dfe6ee'; x.font = '800 84px Montserrat, sans-serif'; x.fillText('B', W / 2, 260);
    x.font = '800 56px Montserrat, sans-serif'; x.fillText('BOSS', W / 2, 400);
    x.font = '500 26px Montserrat, sans-serif'; x.fillStyle = '#9fb0c4'; x.fillText(state === 'calling' ? 'incoming call…' : '00:4' + Math.min(9, Math.floor(t % 10)), W / 2, 445);
    if (state === 'calling') { x.fillStyle = '#e5484d'; x.beginPath(); x.arc(W * 0.28, 640, 44, 0, 7); x.fill(); x.fillStyle = '#30a46c'; x.beginPath(); x.arc(W * 0.72, 640, 44, 0, 7); x.fill(); }
    else { x.fillStyle = '#e5484d'; x.beginPath(); x.arc(W / 2, 650, 44, 0, 7); x.fill(); }
  } else if (state === 'loan') {
    x.fillStyle = 'rgba(255,255,255,.95)'; roundRect(x, 24, 170, W - 48, 330, 28); x.fill();
    x.fillStyle = '#c62828'; x.font = '800 28px Montserrat, sans-serif'; x.textAlign = 'left'; x.fillText('AUTO LOAN', 52, 222);
    x.fillStyle = '#222'; x.font = '600 26px Montserrat, sans-serif'; x.fillText('Monthly payment', 52, 280);
    x.font = '900 64px Montserrat, sans-serif'; x.fillText('1,480 ₾', 52, 352);
    x.font = '600 24px Montserrat, sans-serif'; x.fillStyle = '#666'; x.fillText('Payment 1 of 72', 52, 400);
    x.fillStyle = '#c62828'; x.fillText('Due tomorrow', 52, 446); x.textAlign = 'center';
  } else {
    x.font = '800 110px Montserrat, sans-serif'; x.fillText('14:37', W / 2, 300);
  }
  texture.needsUpdate = true;
}
function roundRect(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }

// financing contract with a live signature
export function contract(w = 0.3, h = 0.4) {
  const lab = T.label(600, 800, () => { });
  const mesh = sh(new THREE.Mesh(new THREE.PlaneGeometry(w, h), M({ map: lab.texture, roughness: 0.9, side: THREE.DoubleSide })), false, true);
  mesh.userData.lab = lab; mesh.userData.sig = -1; drawContract(mesh, 0);
  return mesh;
}
const SIG = (() => { // signature path (normalized), a confident flourish "Kito"
  const p = []; const add = (x, y) => p.push([x, y]);
  for (let i = 0; i <= 12; i++) add(0.05, 0.2 + i * 0.05); // K stem
  for (let i = 0; i <= 8; i++) add(0.05 + i * 0.03, 0.5 - i * 0.04);
  for (let i = 0; i <= 8; i++) add(0.29 - i * 0.03, 0.18 + i * 0.04);
  for (let i = 0; i <= 10; i++) add(0.05 + i * 0.03, 0.5 + i * 0.03);
  for (let i = 0; i <= 10; i++) add(0.35 + i * 0.01, 0.8 - i * 0.04);
  for (let i = 0; i <= 14; i++) add(0.45 + i * 0.012, 0.4 + Math.sin(i / 14 * Math.PI) * -0.25 + i * 0.02);
  for (let i = 0; i <= 18; i++) { const a = i / 18 * Math.PI * 2; add(0.7 + Math.cos(a) * 0.07, 0.55 + Math.sin(a) * 0.12); }
  for (let i = 0; i <= 30; i++) add(0.78 - i * 0.025, 0.7 + Math.sin(i / 30 * Math.PI) * 0.18);
  return p;
})();
export function sigPoint(u) { const i = Math.min(SIG.length - 1, Math.max(0, u * (SIG.length - 1))); const a = SIG[Math.floor(i)], b = SIG[Math.ceil(i)], f = i % 1; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
export function drawContract(mesh, sig) {
  const q = Math.round(sig * 60) / 60; if (mesh.userData.sig === q) return; mesh.userData.sig = q;
  const { canvas, texture } = mesh.userData.lab, x = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
  x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#1d2a44'; x.font = '800 34px Montserrat, sans-serif'; x.fillText('AUTO LOAN AGREEMENT', 40, 70);
  x.fillStyle = '#e0a800'; x.fillRect(40, 88, 120, 6);
  x.fillStyle = '#555'; x.font = '500 18px Montserrat, sans-serif';
  const rows = [['Vehicle', 'New 2026 coupé, cherry red'], ['Term', '72 months'], ['Monthly payment', '1,480 ₾'], ['Interest', '17.9% APR'], ['Borrower', 'K. ________']];
  rows.forEach(([a, b], i) => { x.fillStyle = '#888'; x.fillText(a, 40, 150 + i * 46); x.fillStyle = '#222'; x.font = '700 20px Montserrat, sans-serif'; x.fillText(b, 260, 150 + i * 46); x.font = '500 18px Montserrat, sans-serif'; });
  x.fillStyle = '#ccc'; for (let i = 0; i < 9; i++) x.fillRect(40, 400 + i * 26, 520 - (i % 3) * 60, 7);
  x.strokeStyle = '#333'; x.lineWidth = 2; x.beginPath(); x.moveTo(60, 720); x.lineTo(540, 720); x.stroke();
  x.fillStyle = '#888'; x.font = '500 16px Montserrat, sans-serif'; x.fillText('Signature', 60, 745);
  if (sig > 0) {
    x.strokeStyle = '#1a3a9c'; x.lineWidth = 5; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath();
    const n = Math.floor(sig * (SIG.length - 1));
    for (let i = 0; i <= n; i++) { const [u, v] = SIG[i]; const px = 90 + u * 420, py = 600 + v * 120; i ? x.lineTo(px, py) : x.moveTo(px, py); }
    x.stroke();
  }
  texture.needsUpdate = true;
}

// ---------------------------------------------------------------- car
export function car(color = '#b3121f', opts = {}) {
  const g = new THREE.Group();
  const paint = M({ color, metalness: 0.5, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.0 });
  const glass = M({ color: '#0c1216', metalness: 0, roughness: 0.02, transparent: true, opacity: opts.interior ? 0.12 : 0.72, envMapIntensity: 2.5, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  const chrome = M({ color: '#dfe3e8', metalness: 1, roughness: 0.08 });
  const black = M({ color: '#141518', roughness: 0.5 });
  const L = 4.5, W = 1.84;
  // lower body side profile (x along length, y up), with wheel arches
  const s = new THREE.Shape();
  const wf = 1.35, wr = -1.35, r = 0.4;
  s.moveTo(-2.25, 0.32); s.lineTo(wr - r - 0.05, 0.32); s.absarc(wr, 0.32, r + 0.04, Math.PI, 0, true); s.lineTo(wf - r - 0.04, 0.32); s.absarc(wf, 0.32, r + 0.04, Math.PI, 0, true);
  s.lineTo(2.22, 0.32); s.quadraticCurveTo(2.32, 0.45, 2.27, 0.72); s.quadraticCurveTo(2.2, 0.86, 1.6, 0.92); s.lineTo(0.7, 1.0); s.lineTo(-1.6, 1.02); s.quadraticCurveTo(-2.25, 1.0, -2.3, 0.8); s.quadraticCurveTo(-2.34, 0.5, -2.25, 0.32);
  const lowerGeo = new THREE.ExtrudeGeometry(s, { depth: W - 0.24, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.1, bevelSegments: 8, curveSegments: 32 });
  lowerGeo.translate(0, 0, -(W - 0.24) / 2);
  const lower = sh(new THREE.Mesh(lowerGeo, paint)); g.add(lower); g.userData.lower = lower;
  // greenhouse
  const gs = new THREE.Shape(); gs.moveTo(1.05, 1.0); gs.quadraticCurveTo(0.42, 1.52, -0.05, 1.6); gs.lineTo(-0.9, 1.6); gs.quadraticCurveTo(-1.75, 1.52, -2.0, 1.04); gs.closePath();
  const glassGeo = new THREE.ExtrudeGeometry(gs, { depth: W - 0.42, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 4, curveSegments: 24 });
  glassGeo.translate(0, 0, -(W - 0.42) / 2);
  const gh = new THREE.Mesh(glassGeo, glass); gh.renderOrder = 2; g.add(gh); g.userData.glass = gh;
  // roof panel + pillars
  const roof = sh(new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.06, W - 0.34, 3, 0.03), paint)); roof.position.set(-0.47, 1.63, 0); g.add(roof); g.userData.roof = roof;
  for (const sz of [-1, 1]) {
    const ap = sh(new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.07, 0.06), black)); ap.position.set(0.52, 1.3, sz * (W / 2 - 0.2)); ap.rotation.z = 1.0; g.add(ap);
    const bp = sh(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.6, 0.06), black)); bp.position.set(-0.55, 1.31, sz * (W / 2 - 0.19)); g.add(bp);
    const cp = sh(new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.06), paint)); cp.position.set(-1.45, 1.32, sz * (W / 2 - 0.2)); cp.rotation.z = -1.05; g.add(cp);
    const mirror = sh(new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.1, 0.1, 2, 0.03), paint)); mirror.position.set(0.55, 1.08, sz * (W / 2 + 0.06)); g.add(mirror);
    const handle = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.025, 0.03, 2, 0.01), chrome); handle.position.set(-0.2, 0.9, sz * (W / 2 + 0.005)); g.add(handle);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.015, 0.02), chrome); sill.position.set(-0.45, 1.0, sz * (W / 2 - 0.08)); g.add(sill);
  }
  // wheels
  const tire = M({ color: '#1b1b1d', roughness: 0.85 });
  const rim = M({ color: '#c9ced4', metalness: 1, roughness: 0.18 });
  g.userData.wheels = [];
  for (const x of [wf, wr]) for (const sz of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(x, 0.36, sz * (W / 2 - 0.13)); g.add(w);
    const t = sh(new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.1, 16, 40), tire)); w.add(t);
    const rd = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.16, 32), rim)); rd.rotation.x = Math.PI / 2; w.add(rd);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.18, 16), chrome); hub.rotation.x = Math.PI / 2; w.add(hub);
    for (let k = 0; k < 5; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.04), M({ color: '#2a2c30', metalness: 0.6, roughness: 0.3 })); sp.rotation.z = k / 5 * Math.PI * 2; sp.position.z = sz * 0.085; w.add(sp); }
    g.userData.wheels.push(w);
  }
  // lights, grille, badge
  const head = M({ color: '#ffffff', emissive: '#fff6e0', emissiveIntensity: opts.lightsOn ? 3 : 0.6, roughness: 0.1 });
  const tail = M({ color: '#7a0b0b', emissive: '#ff1a1a', emissiveIntensity: opts.lightsOn ? 2.5 : 0.4, roughness: 0.2 });
  for (const sz of [-1, 1]) {
    const hl = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.07, 0.42, 2, 0.03), head); hl.position.set(2.27, 0.74, sz * 0.58); hl.rotation.z = -0.25; g.add(hl);
    const tl = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.08, 0.5, 2, 0.03), tail); tl.position.set(-2.3, 0.85, sz * 0.55); g.add(tl);
  }
  const grille = new THREE.Mesh(new RoundedBoxGeometry(0.06, 0.18, 0.9, 2, 0.04), black); grille.position.set(2.29, 0.52, 0); g.add(grille);
  const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 24), chrome); badge.rotation.z = Math.PI / 2; badge.position.set(2.32, 0.62, 0); g.add(badge);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.12), new THREE.MeshStandardMaterial({ map: T.label(260, 60, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d4ed8'; x.fillRect(0, 0, 26, h); x.fillStyle = '#fff'; x.font = '700 14px sans-serif'; x.fillText('GE', 3, 38); x.fillStyle = '#111'; x.font = '800 40px Montserrat, sans-serif'; x.fillText(opts.plate ?? 'KI-702-TO', 36, 45); }).texture, roughness: 0.4 }));
  plate.position.set(2.33, 0.4, 0); plate.rotation.y = Math.PI / 2; g.add(plate);
  if (opts.interior) addInterior(g, W);
  return g;
}

export function addInterior(g, W, o = {}) {
  const I = new THREE.Group(); g.add(I); g.userData.interior = I;
  const lea = T.leather('#2b2623', 9); const seatM = M({ map: lea.map, normalMap: lea.normalMap, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4, sheen: 0.4 });
  const dashM = M({ color: '#1d1e21', roughness: 0.55, clearcoat: 0.2 });
  const trim = M({ color: '#3a3330', roughness: 0.5, sheen: 0.4 });
  const chrome = M({ color: '#cfd4da', metalness: 1, roughness: 0.15 });
  // floor & inner door panels (seen from inside)
  I.add(at(box(3.2, 0.05, W - 0.2, M({ color: '#25231f', roughness: 1 })), -0.4, 0.3, 0));
  for (const sz of [-1, 1]) {
    const door = box(2.5, 0.55, 0.06, trim, 0.02); door.position.set(-0.4, 0.72, sz * (W / 2 - 0.1)); I.add(door); g.userData['door' + sz] = door;
    const ledge = box(2.5, 0.05, 0.14, dashM, 0.02); ledge.position.set(-0.4, 0.99, sz * (W / 2 - 0.15)); I.add(ledge);
  }
  // dashboard
  const dash = box(0.55, 0.26, W - 0.22, dashM, 0.08); dash.position.set(0.8, 0.95, 0); I.add(dash);
  const dtop = box(0.45, 0.06, W - 0.22, M({ color: '#2b2723', roughness: 0.6, sheen: 0.5 }), 0.03); dtop.position.set(0.72, 1.08, 0); dtop.rotation.z = -0.12; I.add(dtop);
  const cluster = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.12), new THREE.MeshBasicMaterial({ map: T.label(320, 120, (x, w, h) => { x.fillStyle = '#05070a'; x.fillRect(0, 0, w, h); for (const cx of [70, 250]) { x.strokeStyle = '#3ad1ff'; x.lineWidth = 5; x.beginPath(); x.arc(cx, 70, 44, Math.PI * 0.8, Math.PI * 2.2); x.stroke(); } x.fillStyle = '#e8f6ff'; x.font = '800 30px Montserrat'; x.textAlign = 'center'; x.fillText('0', 70, 80); x.fillText('P', 250, 80); x.font = '600 14px Montserrat'; x.fillText('ODO 12 km', 160, 110); }).texture, toneMapped: false }));
  cluster.position.set(0.53, 1.06, -0.38); cluster.rotation.y = -Math.PI / 2; cluster.rotation.x = 0; I.add(cluster);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.15), new THREE.MeshBasicMaterial({ map: T.label(260, 150, (x, w, h) => { const gg = x.createLinearGradient(0, 0, w, h); gg.addColorStop(0, '#1c3b5a'); gg.addColorStop(1, '#0d1726'); x.fillStyle = gg; x.fillRect(0, 0, w, h); x.fillStyle = '#7fd3ff'; x.font = '700 20px Montserrat'; x.fillText('WELCOME, KITO', 30, 60); x.fillStyle = '#cde'; x.font = '500 14px Montserrat'; x.fillText('Enjoy your new car', 30, 90); }).texture, toneMapped: false }));
  screen.position.set(0.56, 1.0, 0.0); screen.rotation.y = -Math.PI / 2 + 0.0; screen.rotation.x = 0; screen.rotateX(-0.2); I.add(screen);
  // steering wheel (driver on -z side)
  const sw = new THREE.Group(); sw.position.set(0.3, 0.98, -0.38); sw.rotation.z = 0.0; I.add(sw); g.userData.wheel = sw;
  const swInner = new THREE.Group(); swInner.rotation.y = -Math.PI / 2; swInner.rotation.x = -0.0; sw.add(swInner); sw.rotation.z = 0.42;
  const rimM = M({ map: lea.map, color: '#3a3532', roughness: 0.45, clearcoat: 0.2 });
  swInner.add(sh(new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.022, 14, 48), rimM)));
  const hub = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.05, 24), dashM)); hub.rotation.x = Math.PI / 2; swInner.add(hub);
  const logo = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.06, 24), chrome); logo.rotation.x = Math.PI / 2; swInner.add(logo);
  for (const a of [0, Math.PI, -Math.PI / 2]) { const sp = box(0.16, 0.03, 0.02, dashM); sp.position.set(Math.cos(a) * 0.09, Math.sin(a) * 0.09, 0); sp.rotation.z = a; swInner.add(sp); }
  const col = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.3, 12), dashM)); col.rotation.z = Math.PI / 2 + 0.42; col.position.set(0.45, 0.93, -0.38); I.add(col);
  // seats
  for (const sz of [-1, 1]) {
    const seat = new THREE.Group(); seat.position.set(-0.35, 0, sz * 0.4); I.add(seat);
    seat.add(at(box(0.55, 0.14, 0.52, seatM, 0.06), 0, 0.42, 0));
    const back = box(0.13, 0.72, 0.52, seatM, 0.06); back.position.set(-0.3, 0.82, 0); back.rotation.z = -0.22; seat.add(back);
    const hr = box(0.1, 0.18, 0.28, seatM, 0.05); hr.position.set(-0.4, 1.3, 0); hr.rotation.z = -0.15; seat.add(hr);
    for (let k = -1; k <= 1; k++) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.7, 0.006), M({ color: '#8a6a3a', roughness: 0.8 })); st.position.set(-0.235, 0.82, k * 0.12); st.rotation.z = -0.22; seat.add(st); }
  }
  // console & gear
  I.add(at(box(0.9, 0.2, 0.22, dashM, 0.05), 0.15, 0.48, 0));
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 12), chrome); knob.position.set(0.25, 0.65, 0); I.add(knob);
  // rear-view mirror
  const rv = new THREE.Group(); rv.position.set(0.3, 1.45, 0); I.add(rv); g.userData.rearview = rv;
  rv.add(at(box(0.04, 0.07, 0.26, dashM, 0.02), 0, -0.03, 0));
  const mir = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.055), M({ color: '#aab4bd', metalness: 1, roughness: 0.04 })); mir.position.set(-0.021, -0.03, 0); mir.rotation.y = -Math.PI / 2; rv.add(mir);
  // air freshener: little yellow tree hanging from mirror
  const fr = new THREE.Group(); fr.position.set(0.0, -0.075, 0.06); rv.add(fr); g.userData.freshener = fr;
  const str = new THREE.Mesh(new THREE.CylinderGeometry(0.0015, 0.0015, 0.1), M({ color: '#ddd' })); str.position.y = -0.05; fr.add(str);
  const ts = new THREE.Shape(); ts.moveTo(0, 0); ts.lineTo(0.03, -0.035); ts.lineTo(0.015, -0.035); ts.lineTo(0.04, -0.07); ts.lineTo(0.008, -0.07); ts.lineTo(0.008, -0.085); ts.lineTo(-0.008, -0.085); ts.lineTo(-0.008, -0.07); ts.lineTo(-0.04, -0.07); ts.lineTo(-0.015, -0.035); ts.lineTo(-0.03, -0.035); ts.closePath();
  const tree = new THREE.Mesh(new THREE.ShapeGeometry(ts), M({ color: '#f5c518', roughness: 0.8, side: THREE.DoubleSide })); tree.position.y = -0.1; tree.rotation.y = Math.PI / 2; fr.add(tree);
  // phone mount on dash with phone
  const mount = new THREE.Group(); mount.position.set(0.52, 1.13, -0.08); I.add(mount); g.userData.mount = mount;
  mount.add(at(box(0.03, 0.05, 0.03, dashM), 0, -0.04, 0));
  // contract on passenger seat
  const c = contract(0.3, 0.4); c.rotation.x = -Math.PI / 2; c.rotation.z = Math.PI / 2 + 0.25; c.position.set(-0.32, 0.5, 0.4); I.add(c); g.userData.contract = c;
  // roof liner
  const liner = box(o.linerL ?? 1.4, 0.03, o.linerW ?? W - 0.4, M({ color: '#cfc8bd', roughness: 0.95 })); liner.position.set(o.linerX ?? -0.45, o.linerY ?? 1.59, 0); I.add(liner);
  I.visible = true;
}

export function setInterior(c, inside) {
  // hide outer shell pieces that block interior cameras
  c.userData.lower.visible = !inside; c.userData.roof.visible = true;
  c.userData.glass.material.opacity = inside ? 0.06 : 0.72;
}

// ---------------------------------------------------------------- sets
export function buildOffice() {
  const S = new THREE.Scene(); S.name = 'office';
  const wallM = M({ map: T.plaster('#e8dfcf', 3), roughness: 0.9 });
  const floorM = M({ map: T.wood('#8a5a36', '#5e3a20', 4, [3, 3]), roughness: 0.35, clearcoat: 0.5, clearcoatRoughness: 0.25 });
  const floor = sh(new THREE.Mesh(new THREE.PlaneGeometry(9, 8), floorM), false, true); floor.rotation.x = -Math.PI / 2; S.add(floor);
  const rug = sh(new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.8), M({ map: T.carpet('#6d4a3d', 7, [3, 3]), roughness: 1 })), false, true); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.005, -0.6); S.add(rug);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(9, 8), M({ color: '#f4f1ea', roughness: 1 })); ceil.rotation.x = Math.PI / 2; ceil.position.y = 3.1; S.add(ceil);
  // back wall with big window (behind the boss)
  const z = -2.6;
  S.add(at(box(9, 0.9, 0.2, wallM), 0, 0.45, z)); S.add(at(box(9, 0.5, 0.2, wallM), 0, 2.85, z));
  S.add(at(box(2.3, 1.7, 0.2, wallM), -3.35, 1.75, z)); S.add(at(box(2.3, 1.7, 0.2, wallM), 3.35, 1.75, z));
  const frameM = M({ color: '#2a2a2c', roughness: 0.4, metalness: 0.5 });
  for (const x of [-2.2, -0.73, 0.73, 2.2]) S.add(at(box(0.06, 1.7, 0.08, frameM), x, 1.75, z + 0.05));
  S.add(at(box(4.4, 0.06, 0.08, frameM), 0, 0.92, z + 0.05)); S.add(at(box(4.4, 0.06, 0.08, frameM), 0, 2.58, z + 0.05));
  const sill = box(4.6, 0.05, 0.3, M({ color: '#f0ece4', roughness: 0.4 })); sill.position.set(0, 0.9, z + 0.15); S.add(sill);
  const view = new THREE.Mesh(new THREE.PlaneGeometry(26, 13), new THREE.MeshBasicMaterial({ map: T.backdrop({ top: '#8fbbe0', mid: '#f3dcb5', bottom: '#e9c79a', sun: [0.3, 0.35] }), toneMapped: true, fog: false }));
  view.material.color.setScalar(1.6); view.position.set(0, 2.2, -10); S.add(view);
  // blinds (half)
  const blindM = M({ color: '#efe9de', roughness: 0.7, side: THREE.DoubleSide });
  for (let i = 0; i < 9; i++) { const sl = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.012, 0.06), blindM); sl.position.set(-1.47, 2.52 - i * 0.07, z + 0.14); sl.rotation.x = 0.6; S.add(sl); sl.castShadow = true; }
  // side walls
  const lw = box(0.2, 3.1, 8, wallM); lw.position.set(-4.5, 1.55, 1.4); S.add(lw);
  const rw = box(0.2, 3.1, 8, wallM); rw.position.set(4.5, 1.55, 1.4); S.add(rw);
  // front wall with a door (x = 0) that leads to a small corridor
  S.add(at(box(4.0, 3.1, 0.2, wallM), -2.5, 1.55, 5)); S.add(at(box(4.0, 3.1, 0.2, wallM), 2.5, 1.55, 5)); S.add(at(box(1.0, 0.85, 0.2, wallM), 0, 2.675, 5));
  const trimM = M({ color: '#f7f3ea', roughness: 0.5 });
  for (const zz of [4.88, 5.12]) { S.add(at(box(0.08, 2.3, 0.04, trimM), -0.54, 1.13, zz)); S.add(at(box(0.08, 2.3, 0.04, trimM), 0.54, 1.13, zz)); S.add(at(box(1.16, 0.08, 0.04, trimM), 0, 2.29, zz)); }
  const door = new THREE.Group(); door.position.set(-0.5, 0, 5); S.add(door);
  const doorM = M({ map: T.wood('#7a4b2a', '#5a361c', 6, [1, 2]), roughness: 0.4, clearcoat: 0.4 });
  door.add(at(box(1.0, 2.24, 0.05, doorM), 0.5, 1.12, 0));
  for (const zz of [-0.04, 0.04]) door.add(at(box(0.06, 0.03, 0.05, M({ color: '#d8c27a', metalness: 1, roughness: 0.25 })), 0.88, 1.02, zz));
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.1), new THREE.MeshStandardMaterial({ map: T.label(360, 100, (x, w, h) => { x.fillStyle = '#20232a'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8c36a'; x.font = '800 40px Montserrat, sans-serif'; x.textAlign = 'center'; x.fillText('DIRECTOR', w / 2, 66); }).texture, roughness: 0.4 }));
  sign.position.set(0.5, 1.62, 0.03); door.add(sign);
  S.userData.door = door;
  // corridor
  const cfl = sh(new THREE.Mesh(new THREE.PlaneGeometry(9, 3.2), M({ map: T.tiles('#e4ded2', '#c4bcae', 4, 61, [6, 2]), roughness: 0.35, clearcoat: 0.3 })), false, true); cfl.rotation.x = -Math.PI / 2; cfl.position.set(0, 0, 6.7); S.add(cfl);
  const cwM = M({ map: T.plaster('#cfe3e0', 9), roughness: 0.9 });
  S.add(at(box(9, 3.1, 0.2, cwM), 0, 1.55, 8.3)); S.add(at(box(9, 0.1, 3.2, M({ color: '#f4f1ea' })), 0, 3.05, 6.7));
  for (const x of [-1.8, 1.9]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.55), M({ map: T.backdrop({ top: '#5f8fc0', mid: '#f2cf98', bottom: '#d08a5a', city: true, hills: true, seed: 9 + x * 3, sun: [0.5, 0.45] }), roughness: 0.6 })); f.position.set(x, 1.65, 8.19); f.rotation.y = Math.PI; S.add(f); S.add(at(box(0.9, 0.65, 0.03, M({ color: '#222' })), x, 1.65, 8.21)); }
  const cp = plant(1.2, 11); cp.position.set(-3.2, 0, 7.7); S.add(cp);
  const cl = new THREE.PointLight('#fff4e2', 9, 7, 1.4); cl.position.set(0.5, 2.8, 6.6); S.add(cl);
  const cpanel = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.4), new THREE.MeshBasicMaterial({ color: '#fffaf0' })); cpanel.rotation.x = Math.PI / 2; cpanel.position.set(0.5, 3.0, 6.6); S.add(cpanel);
  // skirting
  S.add(at(box(9, 0.1, 0.03, M({ color: '#f5f2ec' })), 0, 0.05, z + 0.12));
  // desk
  const deskM = M({ map: T.wood('#5b3a22', '#3b2414', 8, [1, 1]), roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.15 });
  const desk = new THREE.Group(); desk.position.set(0, 0, -0.95); S.add(desk);
  desk.add(at(box(1.9, 0.06, 0.9, deskM, 0.015), 0, 0.76, 0));
  desk.add(at(box(0.06, 0.73, 0.8, deskM), -0.9, 0.37, 0)); desk.add(at(box(0.06, 0.73, 0.8, deskM), 0.9, 0.37, 0));
  desk.add(at(box(1.75, 0.5, 0.04, deskM), 0, 0.5, 0.36));
  // monitor (seen from back by Kito)
  const mon = new THREE.Group(); mon.position.set(-0.45, 0.79, -0.15); mon.rotation.y = 0.25; desk.add(mon);
  mon.add(at(box(0.62, 0.38, 0.03, M({ color: '#1a1b1e', roughness: 0.35 }), 0.01), 0, 0.33, 0));
  mon.add(at(box(0.05, 0.16, 0.04, M({ color: '#2a2b2e' })), 0, 0.1, -0.03)); mon.add(at(box(0.22, 0.015, 0.16, M({ color: '#2a2b2e' })), 0, 0.01, -0.02));
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.34), new THREE.MeshBasicMaterial({ color: '#9fc4ff' })); scr.position.set(0, 0.33, -0.017); scr.rotation.y = Math.PI; mon.add(scr);
  // desk props
  const paperM = M({ color: '#faf8f2', roughness: 0.9 });
  for (let i = 0; i < 3; i++) { const p = box(0.21, 0.004, 0.297, paperM); p.position.set(0.35 + i * 0.01, 0.795 + i * 0.004, 0.1 + i * 0.01); p.rotation.y = 0.2 - i * 0.12; desk.add(p); }
  const mug = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 20), M({ color: '#c9382f', roughness: 0.3, clearcoat: 0.8 }))); mug.position.set(0.68, 0.84, -0.18); desk.add(mug);
  const ph = new THREE.Group(); desk.add(ph); ph.position.set(0.1, 0.8, -0.2);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.07), new THREE.MeshStandardMaterial({ map: T.label(300, 70, (x, w, h) => { x.fillStyle = '#20232a'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8c36a'; x.font = '800 30px Montserrat, sans-serif'; x.textAlign = 'center'; x.fillText('DIRECTOR', w / 2, 47); }).texture, metalness: 0.3, roughness: 0.4 }));
  plate.position.set(0.15, 0.835, 0.3); plate.rotation.x = -0.3; desk.add(plate);
  const plBase = box(0.31, 0.06, 0.05, M({ color: '#20232a', roughness: 0.3 })); plBase.position.set(0.15, 0.81, 0.28); desk.add(plBase);
  // tiny Georgian desk flag
  const flag = new THREE.Group(); flag.position.set(-0.8, 0.79, 0.25); desk.add(flag);
  flag.add(at(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.32), M({ color: '#ccc', metalness: 1, roughness: 0.2 }))), 0, 0.16, 0));
  const ft = T.label(150, 100, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8112d'; x.fillRect(w / 2 - 8, 0, 16, h); x.fillRect(0, h / 2 - 8, w, 16); const cr = (cx, cy) => { x.fillRect(cx - 3, cy - 11, 6, 22); x.fillRect(cx - 11, cy - 3, 22, 6); }; cr(w / 4 - 2, h / 4 - 1); cr(w * 3 / 4 + 2, h / 4 - 1); cr(w / 4 - 2, h * 3 / 4 + 1); cr(w * 3 / 4 + 2, h * 3 / 4 + 1); });
  const fm = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.1, 8, 1), M({ map: ft.texture, roughness: 0.8, side: THREE.DoubleSide })); fm.position.set(0.077, 0.27, 0); flag.add(fm);
  flag.add(at(box(0.06, 0.015, 0.06, M({ color: '#333' })), 0, 0.007, 0));
  // chairs
  const bc = chair('#2a2522', true); bc.position.set(0, 0, -1.72); S.add(bc);
  const kc = chair('#3b3f46', false); kc.position.set(0, 0, 0.25); kc.rotation.y = Math.PI; S.add(kc);
  // bookshelf on left wall
  const shelf = new THREE.Group(); shelf.position.set(-4.2, 0, -1.4); shelf.rotation.y = Math.PI / 2; S.add(shelf);
  const sm = M({ map: T.wood('#6b4529', '#4a2d18', 12), roughness: 0.5 });
  shelf.add(at(box(1.6, 2.2, 0.35, sm), 0, 1.1, -0.05));
  const r = T.rng(77);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 12; i++) { const bh = 0.2 + r() * 0.12; if (r() < 0.15) continue; const b = box(0.04 + r() * 0.04, bh, 0.24, M({ color: ['#7a2e2e', '#2e4a7a', '#d9c7a0', '#3d6b4a', '#a07030', '#444'][Math.floor(r() * 6)], roughness: 0.7 })); b.position.set(-0.7 + i * 0.12, 0.25 + row * 0.5 + bh / 2, 0.15); shelf.add(b); }
  for (let row = 0; row < 5; row++) { const p = box(1.55, 0.03, 0.3, sm); p.position.set(0, 0.22 + row * 0.5, 0.12); shelf.add(p); }
  // plant + wall art + clock
  const pl = plant(1.5, 3); pl.position.set(2.9, 0, -2.0); S.add(pl);
  const pl2 = plant(1.1, 8); pl2.position.set(-3.2, 0, 2.6); S.add(pl2);
  const art = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.8), M({ map: T.backdrop({ top: '#3d5a80', mid: '#e0b77e', bottom: '#b5654a', city: true, hills: true, seed: 5, sun: [0.6, 0.5] }), roughness: 0.6 }));
  art.position.set(4.39, 1.75, -0.2); art.rotation.y = -Math.PI / 2; S.add(art);
  S.add(at(box(0.05, 0.9, 1.3, M({ color: '#1a1a1a', roughness: 0.4 })), 4.42, 1.75, -0.2));
  const clock = new THREE.Group(); clock.position.set(-4.38, 2.35, 0.9); clock.rotation.y = Math.PI / 2; S.add(clock);
  clock.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 40).rotateX(Math.PI / 2), M({ color: '#f5f5f5', roughness: 0.3 })));
  clock.add(new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.015, 8, 40), M({ color: '#222' })));
  // lights
  S.add(new THREE.HemisphereLight('#fff3e0', '#6b5040', 0.55));
  const sun = sunLight('#ffdcae', 4.2, new THREE.Vector3(-3, 6, -9), new THREE.Vector3(0, 0.8, 0), 5); S.add(sun, sun.target);
  const key = new THREE.SpotLight('#fff0dc', 30, 12, 0.7, 0.8, 1.6); key.position.set(2.6, 2.9, 2.2); key.target.position.set(0, 1.1, -0.6); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0005; S.add(key, key.target);
  const fill = new THREE.PointLight('#cfe0ff', 3, 8, 1.5); fill.position.set(-2.5, 2.2, 1.5); S.add(fill);
  const panelM = new THREE.MeshBasicMaterial({ color: '#fffaf0' });
  for (const x of [-1.5, 1.5]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), panelM); p.rotation.x = Math.PI / 2; p.position.set(x, 3.09, 0.4); S.add(p); }
  S.fog = new THREE.Fog('#e9dcc6', 14, 40);
  S.userData = { ...S.userData, bg: '#e9dcc6', exposure: 1.0 };
  return S;
}

export function buildShowroom() {
  const S = new THREE.Scene(); S.name = 'showroom';
  // reflective floor: a mirror under a semi-transparent polished tile layer
  const refl = new Reflector(new THREE.PlaneGeometry(60, 60), { textureWidth: 1024, textureHeight: 1024, color: 0x777777 });
  refl.rotation.x = -Math.PI / 2; refl.position.y = -0.002; S.add(refl);
  const floor = sh(new THREE.Mesh(new THREE.PlaneGeometry(60, 60), M({ map: T.tiles('#e9e7e3', '#cfcac2', 2, 9, [30, 30]), roughness: 0.2, transparent: true, opacity: 0.8, clearcoat: 1, clearcoatRoughness: 0.05 })), false, true);
  floor.rotation.x = -Math.PI / 2; S.add(floor);
  // turntable under hero car
  const tt = sh(new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.1, 0.06, 64), M({ color: '#2a2b2f', metalness: 0.6, roughness: 0.25, clearcoat: 1 })), false, true); tt.position.y = 0.03; S.add(tt);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.02, 8, 96), new THREE.MeshBasicMaterial({ color: '#ffffff' })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.06; S.add(ring);
  const hero = car('#b3121f', { interior: true }); hero.position.y = 0.06; S.add(hero); S.userData.car = hero;
  // walls / glass / columns
  const wallM = M({ color: '#f3f2ef', roughness: 0.6 });
  const back = box(40, 7, 0.3, wallM); back.position.set(0, 3.5, -9); S.add(back);
  const logoT = T.label(1200, 300, (x, w, h) => { x.fillStyle = 'rgba(0,0,0,0)'; x.clearRect(0, 0, w, h); x.fillStyle = '#1b2233'; x.font = '900 150px Montserrat, sans-serif'; x.textAlign = 'center'; x.fillText('AUTO·LUXE', w / 2, 190); x.fillStyle = '#c8102e'; x.fillRect(w / 2 - 240, 225, 480, 12); });
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.5), new THREE.MeshBasicMaterial({ map: logoT.texture, transparent: true })); logo.position.set(0, 4.6, -8.8); S.add(logo);
  const out = new THREE.Mesh(new THREE.PlaneGeometry(60, 20), new THREE.MeshBasicMaterial({ map: T.backdrop({ top: '#9cc6ec', mid: '#e8f1f7', bottom: '#cdd9df', seed: 12, tower: false }), fog: false }));
  out.material.color.setScalar(1.5); out.position.set(-20, 6, 0); out.rotation.y = Math.PI / 2; S.add(out);
  const out2 = out.clone(); out2.position.set(0, 6, 22); out2.rotation.y = Math.PI; S.add(out2);
  const glassM = M({ color: '#cfe3ee', transparent: true, opacity: 0.12, roughness: 0.02, clearcoat: 1, depthWrite: false });
  const gw = new THREE.Mesh(new THREE.PlaneGeometry(30, 7), glassM); gw.position.set(-12, 3.5, 2); gw.rotation.y = Math.PI / 2; S.add(gw);
  for (let i = -4; i <= 4; i++) { S.add(at(box(0.12, 7, 0.12, M({ color: '#2f3237', metalness: 0.7, roughness: 0.3 })), -12, 3.5, 2 + i * 3)); }
  for (const x of [-6, 6]) { const c = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 7, 32), wallM)); c.position.set(x, 3.5, -5); S.add(c); }
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), M({ color: '#ffffff', roughness: 0.9 })); ceil.rotation.x = Math.PI / 2; ceil.position.y = 7; S.add(ceil);
  const stripM = new THREE.MeshBasicMaterial({ color: '#ffffff' }); stripM.color.setScalar(3);
  for (let i = -3; i <= 3; i++) { const st = new THREE.Mesh(new THREE.BoxGeometry(14, 0.05, 0.12), stripM); st.position.set(0, 6.95, i * 2.2); S.add(st); }
  // other cars & props
  const c2 = car('#1f4e8c'); c2.position.set(-7.5, 0, -4.5); c2.rotation.y = 0.6; S.add(c2);
  const c3 = car('#e9ecef'); c3.position.set(7.5, 0, -4.2); c3.rotation.y = -0.5; S.add(c3);
  const c4 = car('#2b2b2b'); c4.position.set(-9, 0, 5); c4.rotation.y = 2.2; S.add(c4);
  // sales desk for signing
  const deskM = M({ color: '#ffffff', roughness: 0.25, clearcoat: 1 });
  const desk = new THREE.Group(); desk.position.set(3.2, 0, 2.6); desk.rotation.y = -0.4; S.add(desk); S.userData.desk = desk;
  desk.add(at(box(1.4, 0.05, 0.7, deskM, 0.02), 0, 1.0, 0)); desk.add(at(box(1.3, 0.95, 0.06, M({ color: '#c8102e', roughness: 0.4, clearcoat: 0.8 })), 0, 0.5, 0.25));
  const sigPaper = contract(0.3, 0.4); sigPaper.rotation.x = -Math.PI / 2; sigPaper.position.set(0, 1.027, 0); desk.add(sigPaper); S.userData.sigPaper = sigPaper;
  const pen = new THREE.Group(); desk.add(pen); S.userData.pen = pen;
  const penM = M({ color: '#111', metalness: 0.5, roughness: 0.2, clearcoat: 1 });
  const pb = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0045, 0.14, 12), penM)); pb.position.y = 0.07; pen.add(pb);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.0045, 0.015, 12), M({ color: '#d8c27a', metalness: 1, roughness: 0.2 })); tip.rotation.x = Math.PI; tip.position.y = -0.007; pen.add(tip);
  const clip = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.05, 0.004), M({ color: '#d8c27a', metalness: 1, roughness: 0.2 })); clip.position.set(0.006, 0.11, 0); pen.add(clip);
  // a hand+sleeve rig for the signature close-up
  const handRig = new THREE.Group(); pen.add(handRig); S.userData.handRig = handRig;
  const sign = T.label(800, 400, (x, w, h) => { x.fillStyle = '#c8102e'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '900 150px Montserrat, sans-serif'; x.textAlign = 'center'; x.fillText('NEW', w / 2, 180); x.font = '700 60px Montserrat, sans-serif'; x.fillText('0% DOWN*', w / 2, 290); x.font = '500 26px Montserrat'; x.fillText('*terms and conditions apply', w / 2, 360); });
  const stand = new THREE.Group(); stand.position.set(-3.8, 0, 1.2); stand.rotation.y = 0.7; S.add(stand);
  stand.add(at(box(0.05, 1.2, 0.05, M({ color: '#bbb', metalness: 1, roughness: 0.2 })), 0, 0.6, 0));
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.5), new THREE.MeshStandardMaterial({ map: sign.texture, roughness: 0.4, side: THREE.DoubleSide })); sp.position.y = 1.4; stand.add(sp);
  const pl = plant(1.6, 4); pl.position.set(5.5, 0, 0.5); S.add(pl);
  const pl2 = plant(1.4, 9); pl2.position.set(-5.4, 0, -2.5); S.add(pl2);
  // lights
  S.add(new THREE.HemisphereLight('#ffffff', '#cfcac2', 0.9));
  const sun = sunLight('#fff4e4', 2.2, new THREE.Vector3(-14, 14, 6), new THREE.Vector3(0, 0, 0), 9); S.add(sun, sun.target);
  for (const [x, z] of [[-2, 2], [2, 2], [0, -2.5]]) { const s = new THREE.SpotLight('#ffffff', 140, 18, 0.45, 0.6, 1.4); s.position.set(x, 6.8, z); s.target.position.set(x * 0.3, 0.5, z * 0.3); s.castShadow = x === 0; s.shadow.mapSize.set(1024, 1024); S.add(s, s.target); }
  S.fog = new THREE.Fog('#eef2f5', 18, 55);
  S.userData = { ...S.userData, bg: '#eef2f5' };
  return S;
}

export function buildStreet() {
  const S = new THREE.Scene(); S.name = 'street';
  const road = sh(new THREE.Mesh(new THREE.PlaneGeometry(200, 14), M({ map: T.asphalt(3, [40, 3]), roughness: 0.85 })), false, true); road.rotation.x = -Math.PI / 2; road.position.z = -3; S.add(road);
  const lineM = new THREE.MeshStandardMaterial({ color: '#eee8d8', roughness: 0.7 });
  for (let x = -90; x < 90; x += 6) { const l = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.15), lineM); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.01, -3.5); l.receiveShadow = true; S.add(l); }
  const swM = M({ map: T.tiles('#c9c2b6', '#9c958a', 6, 5, [60, 2]), roughness: 0.8 });
  const sw = sh(new THREE.Mesh(new THREE.BoxGeometry(200, 0.15, 4), swM), false, true); sw.position.set(0, 0.075, 3.6); S.add(sw);
  const sw2 = sh(new THREE.Mesh(new THREE.BoxGeometry(200, 0.15, 4), swM), false, true); sw2.position.set(0, 0.075, -11.5); S.add(sw2);
  // facades both sides: pastel old-Tbilisi style with wooden balconies
  const pal = ['#d9b48f', '#e8d3b0', '#c9a27e', '#e3c7a6', '#b9c4b6', '#e6b8a2', '#d6c9b2'];
  const r = T.rng(17);
  for (const side of [1, -1]) {
    let x = -90;
    while (x < 90) {
      const w = 7 + r() * 5, h = 8 + r() * 8, fl = Math.round(h / 2.8), col = pal[Math.floor(r() * pal.length)];
      const ft = T.facade(Math.floor(r() * 1000), col, fl, Math.round(w / 2.2), { balcony: r() < 0.6, arch: r() < 0.5, lit: 0.3 });
      const b = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, 6), [M({ color: col, roughness: 0.9 }), M({ color: col, roughness: 0.9 }), M({ color: '#8a4a32', roughness: 0.8 }), M({ color: col }), M({ map: ft, roughness: 0.85 }), M({ map: ft, roughness: 0.85 })]));
      b.position.set(x + w / 2, h / 2, side > 0 ? 8.6 : -16.6); if (side > 0) b.rotation.y = Math.PI; S.add(b);
      const roofG = new THREE.ConeGeometry(Math.max(w, 6) * 0.72, 2.2, 4); const roof = sh(new THREE.Mesh(roofG, M({ color: '#9a4b33', roughness: 0.7 }))); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 6 / w); roof.position.set(x + w / 2, h + 1.1, b.position.z); S.add(roof);
      x += w + 0.2;
    }
  }
  // trees and lamps along the near sidewalk
  const trunkM = M({ color: '#5a4030', roughness: 0.9 }), leafM = M({ color: '#4f7f3a', roughness: 0.7, sheen: 0.5, sheenColor: new THREE.Color('#c8f0a0') });
  for (let x = -60; x < 80; x += 9) {
    for (const z of [2.6, -10.5]) {
      const tg = new THREE.Group(); tg.position.set(x + (z > 0 ? 0 : 4), 0.15, z); S.add(tg);
      const tr = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 3.2, 10), trunkM)); tr.position.y = 1.6; tg.add(tr);
      for (let k = 0; k < 7; k++) { const lf = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(1 + r() * 0.6, 1), leafM)); lf.position.set((r() - 0.5) * 2, 3.4 + r() * 1.4, (r() - 0.5) * 2); tg.add(lf); }
    }
    const lamp = new THREE.Group(); lamp.position.set(x + 4.5, 0.15, 2.0); S.add(lamp);
    lamp.add(at(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 4.5, 10), M({ color: '#2b2e33', metalness: 0.6, roughness: 0.4 }))), 0, 2.25, 0));
    lamp.add(at(sh(new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), M({ color: '#fff4d6', emissive: '#ffd590', emissiveIntensity: 0.6 }))), 0, 4.6, 0));
  }
  // parked cars
  const cols = ['#e9ecef', '#2b2b2b', '#6b7a8f', '#1f4e8c', '#7a5a3a', '#c9c9c9'];
  for (let i = 0; i < 12; i++) { const x = -48 + i * 8.5 + r() * 1.5; if (Math.abs(x) < 4) continue; const c = car(cols[i % cols.length]); c.position.set(x, 0, 0); S.add(c); }
  for (let i = 0; i < 8; i++) { const c = car(cols[(i + 2) % cols.length]); c.position.set(-40 + i * 11, 0, -8.2); c.rotation.y = Math.PI; S.add(c); }
  // Kito's new car (with interior), parked at origin facing +x
  const kc = car('#b3121f', { interior: true }); S.add(kc); S.userData.car = kc;
  // far backdrop: hills + TV tower + city in golden hour
  const bd = new THREE.Mesh(new THREE.PlaneGeometry(260, 110), new THREE.MeshBasicMaterial({ map: T.backdrop({ top: '#6f9fd8', mid: '#ffd9a0', bottom: '#f3a86a', sun: [0.42, 0.52], seed: 31 }), fog: false }));
  bd.material.color.setScalar(1.35); bd.position.set(110, 26, -4); bd.rotation.y = -Math.PI / 2; S.add(bd);
  const bd2 = bd.clone(); bd2.position.set(-110, 26, -4); bd2.rotation.y = Math.PI / 2; S.add(bd2);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(400, 120), new THREE.MeshBasicMaterial({ color: '#8fb6e6', fog: false })); sky.rotation.x = Math.PI / 2; sky.position.y = 60; S.add(sky);
  // golden-hour light: low warm sun ahead of the car (through the windshield onto Kito's face)
  S.add(new THREE.HemisphereLight('#bcd6ff', '#7a5a40', 0.75));
  const sun = sunLight('#ffcf9a', 4.2, new THREE.Vector3(30, 9, -12), new THREE.Vector3(0, 0, 0), 12, 2048); S.add(sun, sun.target); S.userData.sun = sun;
  const cabin = new THREE.PointLight('#ffd9b0', 1.4, 2.5, 1.5); cabin.position.set(0.1, 1.3, -0.1); S.add(cabin);
  S.fog = new THREE.Fog('#f0c99a', 30, 110);
  S.userData.bg = '#f0c99a';
  return S;
}
