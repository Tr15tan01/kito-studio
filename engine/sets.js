// Environments and props, built from primitives + procedural textures.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import * as T from './textures.js';
import { buildCar, poseCar } from './car.js';
export { poseCar };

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

// ---------------------------------------------------------------- car (realistic body in car.js)
export function car(color = '#b3121f', opts = {}) {
  const g = buildCar(color, opts);
  if (opts.interior) addInterior(g, 1.84);
  return g;
}

function addInterior(g, W) {
  const I = new THREE.Group(); (g.userData.body ?? g).add(I); g.userData.interior = I;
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
  const dash = box(0.5, 0.26, W - 0.22, dashM, 0.08); dash.position.set(0.76, 0.93, 0); I.add(dash);
  const dtop = box(0.45, 0.06, W - 0.22, M({ color: '#2b2723', roughness: 0.6, sheen: 0.5 }), 0.03); dtop.position.set(0.7, 1.06, 0); dtop.rotation.z = -0.12; I.add(dtop);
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
  const liner = box(1.05, 0.03, 1.05, M({ color: '#cfc8bd', roughness: 0.95 })); liner.position.set(-0.62, 1.54, 0); I.add(liner);
  I.visible = true;
}

export function setInterior(c, inside, glass) {
  // hide the outer shell that blocks interior cameras
  c.userData.lower.visible = !inside;
  c.userData.glassMat.opacity = glass ?? (inside ? 0.06 : c.userData.glassOpacity);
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

// ---------------------------------------------------------------- home: Kito & Sophie's house at night
// Front wall at z = 0 facing the street (+z). Living-room window x ∈ [-3.2, -0.8]; front door at x = 2.2.
// Kito's car is parked at the curb, facing +x, driver side toward the house. Living room: z ∈ [-5.5, 0].
export const HOME = { car: [-1.6, 0, 4.25], window: [-2.0, 0, 0] };
function nightSky(w, h, seed = 3) {
  return T.label(w, h, (x, W, H) => {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1233'); g.addColorStop(0.55, '#1d2a5e'); g.addColorStop(0.85, '#3b3f78'); g.addColorStop(1, '#5a4f7d');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    const r = T.rng(seed); for (let i = 0; i < 420; i++) { const a = r(); x.fillStyle = `rgba(255,255,240,${0.25 + a * 0.7})`; x.beginPath(); x.arc(r() * W, r() * H * 0.7, 0.6 + a * 1.6, 0, 7); x.fill(); }
    const mx = W * 0.72, my = H * 0.2, mg = x.createRadialGradient(mx, my, 10, mx, my, 160); mg.addColorStop(0, 'rgba(255,248,220,.55)'); mg.addColorStop(1, 'rgba(255,248,220,0)'); x.fillStyle = mg; x.fillRect(mx - 170, my - 170, 340, 340);
    x.fillStyle = '#fff6da'; x.beginPath(); x.arc(mx, my, 46, 0, 7); x.fill(); x.fillStyle = 'rgba(210,200,170,.5)'; for (const [a, b, c] of [[-12, -8, 9], [14, 10, 7], [5, -20, 5]]) { x.beginPath(); x.arc(mx + a, my + b, c, 0, 7); x.fill(); }
    // distant hills
    x.fillStyle = '#141a3a'; x.beginPath(); x.moveTo(0, H); for (let i = 0; i <= 40; i++) x.lineTo(i / 40 * W, H * 0.86 - Math.sin(i * 0.7 + seed) * H * 0.03 - Math.sin(i * 0.23) * H * 0.04); x.lineTo(W, H); x.fill();
  }).texture;
}
export function buildHome() {
  const S = new THREE.Scene(); S.name = 'home';
  const U = S.userData;
  // ---------- ground: road, curb, sidewalk, front yard
  const road = sh(new THREE.Mesh(new THREE.PlaneGeometry(120, 12), M({ map: T.asphalt(5, [30, 3]), roughness: 0.7, color: '#8d8f99' })), false, true); road.rotation.x = -Math.PI / 2; road.position.set(0, 0, 9.0); S.add(road);
  const lineM = M({ color: '#e9e2c8', roughness: 0.6 });
  for (let x = -60; x < 60; x += 6) { const l = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.14), lineM); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.01, 9.0); l.receiveShadow = true; S.add(l); }
  const swM = M({ map: T.tiles('#c4bfb6', '#958f85', 6, 15, [40, 1]), roughness: 0.75 });
  const sw = sh(new THREE.Mesh(new THREE.BoxGeometry(120, 0.14, 1.9), swM), false, true); sw.position.set(0, 0.07, 2.1); S.add(sw);
  const curb = sh(new THREE.Mesh(new THREE.BoxGeometry(120, 0.16, 0.18), M({ color: '#b8b4ac', roughness: 0.7 })), false, true); curb.position.set(0, 0.08, 3.1); S.add(curb);
  const grass = sh(new THREE.Mesh(new THREE.BoxGeometry(120, 0.1, 1.15), M({ color: '#2f5a33', roughness: 0.95 })), false, true); grass.position.set(0, 0.05, 0.6); S.add(grass);
  const path = sh(new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.12, 1.2), M({ color: '#b9a991', roughness: 0.8 })), false, true); path.position.set(2.2, 0.06, 0.6); S.add(path);
  // ---------- house facade (two floors, gable roof)
  const wallM = M({ map: T.plaster('#e9d8bf', 7, [4, 2]), roughness: 0.92 });
  const trimM = M({ color: '#f6f1e7', roughness: 0.5 });
  const z = 0, X0 = -7, X1 = 5.5;
  const seg = (x0, x1, y0, y1) => S.add(at(box(x1 - x0, y1 - y0, 0.25, wallM), (x0 + x1) / 2, (y0 + y1) / 2, z - 0.125));
  // ground floor with the living-room window (-3.2..-0.8, 0.75..2.35) and front door (1.7..2.7, 0..2.25)
  seg(X0, -3.2, 0, 3.0); seg(-3.2, -0.8, 0, 0.75); seg(-3.2, -0.8, 2.35, 3.0); seg(-0.8, 1.7, 0, 3.0); seg(1.7, 2.7, 2.25, 3.0); seg(2.7, X1, 0, 3.0);
  // upper floor with two windows
  seg(X0, -4.0, 3.0, 6.0); seg(-4.0, -2.6, 3.0, 3.7); seg(-4.0, -2.6, 5.0, 6.0); seg(-2.6, 0.4, 3.0, 6.0); seg(0.4, 1.8, 3.0, 3.7); seg(0.4, 1.8, 5.0, 6.0); seg(1.8, X1, 3.0, 6.0);
  S.add(at(box(X1 - X0 + 0.3, 0.12, 0.34, trimM), (X0 + X1) / 2, 3.0, 0.02));
  // roof
  const roofM = M({ color: '#7a3b2e', roughness: 0.75 });
  for (const sd of [-1, 1]) { const rp = sh(new THREE.Mesh(new THREE.BoxGeometry(X1 - X0 + 0.8, 0.12, 3.6), roofM)); rp.position.set((X0 + X1) / 2, 6.8, sd * 1.6 - 2.6); rp.rotation.x = sd * 0.5; S.add(rp); }
  S.add(at(box(X1 - X0 + 0.6, 0.16, 0.3, M({ color: '#5c2c22' })), (X0 + X1) / 2, 6.05, 0.15));
  // window frames, glass and warm glow (living room is real: see below)
  const frameM = M({ color: '#f3efe6', roughness: 0.45 });
  const winFrame = (x0, x1, y0, y1, bars) => {
    for (const [a, b, c, d] of [[x0, y0, x1, y0], [x0, y1, x1, y1]]) S.add(at(box(c - a + 0.12, 0.09, 0.14), (a + c) / 2, b, 0.02));
    for (const xx of [x0, x1, ...bars]) S.add(at(box(0.08, y1 - y0, 0.12), xx, (y0 + y1) / 2, 0.02));
    S.add(at(box(x1 - x0 + 0.3, 0.06, 0.28), (x0 + x1) / 2, y0 - 0.06, 0.1));
  };
  winFrame(-3.2, -0.8, 0.75, 2.35, [-2.0]);
  const glassM = M({ color: '#cfe0ff', transparent: true, opacity: 0.1, roughness: 0.03, clearcoat: 1, depthWrite: false, envMapIntensity: 1.5 });
  const lg = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), glassM); lg.position.set(-2.0, 1.55, -0.02); lg.renderOrder = 3; S.add(lg);
  for (const [x0, x1] of [[-4.0, -2.6], [0.4, 1.8]]) {
    winFrame(x0, x1, 3.7, 5.0, [(x0 + x1) / 2]);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 1.3), new THREE.MeshBasicMaterial({ map: T.label(256, 256, (x, w, h) => { const g = x.createRadialGradient(w / 2, h * 0.4, 10, w / 2, h / 2, w * 0.7); g.addColorStop(0, x0 < 0 ? '#ffd9a0' : '#3a4060'); g.addColorStop(1, x0 < 0 ? '#c98a4a' : '#1a1e33'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(80,40,20,.35)'; x.fillRect(0, 0, w * 0.22, h); x.fillRect(w * 0.78, 0, w * 0.22, h); }).texture }));
    gl.position.set((x0 + x1) / 2, 4.35, -0.05); S.add(gl);
  }
  // front door + porch light + house number
  const doorM = M({ map: T.wood('#2f5d62', '#244a4e', 8, [1, 2]), roughness: 0.4, clearcoat: 0.5 });
  const door = new THREE.Group(); door.position.set(1.7, 0, -0.06); S.add(door); U.door = door;
  door.add(at(box(1.0, 2.24, 0.06, doorM), 0.5, 1.12, 0));
  for (const yy of [0.55, 1.45]) door.add(at(box(0.7, 0.6, 0.02, M({ color: '#26494d', roughness: 0.45 })), 0.5, yy, 0.035));
  door.add(at(sh(new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), M({ color: '#d8c27a', metalness: 1, roughness: 0.25 }))), 0.85, 1.05, 0.06));
  for (const xx of [1.66, 2.74]) S.add(at(box(0.08, 2.3, 0.14), xx, 1.15, 0.02)); S.add(at(box(1.2, 0.09, 0.14), 2.2, 2.3, 0.02));
  const lampM = M({ color: '#fff4cf', emissive: '#ffcf7a', emissiveIntensity: 2.2 });
  S.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.22, 16), lampM), 3.05, 2.2, 0.12));
  const porch = new THREE.PointLight('#ffc77a', 7, 6, 1.6); porch.position.set(3.05, 2.15, 0.45); S.add(porch);
  const num = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.2), new THREE.MeshBasicMaterial({ map: T.label(150, 100, (x, w, h) => { x.fillStyle = '#20232a'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8c36a'; x.font = '800 64px Montserrat, sans-serif'; x.textAlign = 'center'; x.fillText('14', w / 2, 74); }).texture })); num.position.set(3.05, 1.75, 0.01); S.add(num);
  // hedge, mailbox, bin, small tree
  const hedgeM = M({ color: '#2e5a2e', roughness: 0.9, sheen: 0.4, sheenColor: new THREE.Color('#9fd48a') });
  for (const [x0, x1] of [[-6.5, -3.5], [-0.5, 1.3], [3.2, 5.2]]) { const hd = sh(new THREE.Mesh(new RoundedBoxGeometry(x1 - x0, 0.55, 0.55, 3, 0.2), hedgeM)); hd.position.set((x0 + x1) / 2, 0.37, 0.75); S.add(hd); }
  const mb = new THREE.Group(); mb.position.set(3.6, 0.14, 2.75); S.add(mb);
  mb.add(at(box(0.06, 1.0, 0.06, M({ color: '#333' })), 0, 0.5, 0)); mb.add(at(box(0.25, 0.22, 0.42, M({ color: '#2b4c7e', roughness: 0.4, clearcoat: 0.6 }), 0.05), 0, 1.05, 0));
  const tg = new THREE.Group(); tg.position.set(-5.2, 0.1, 1.9); S.add(tg);
  const trunkM = M({ color: '#4a3527', roughness: 0.9 }), leafM = M({ color: '#2f5d36', roughness: 0.8, sheen: 0.5, sheenColor: new THREE.Color('#a0d890') });
  tg.add(at(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 3.0, 10), trunkM)), 0, 1.5, 0));
  { const r = T.rng(9); for (let k = 0; k < 8; k++) { const lf = sh(new THREE.Mesh(new THREE.IcosahedronGeometry(0.9 + r() * 0.5, 1), leafM)); lf.position.set((r() - 0.5) * 1.8, 3.3 + r() * 1.3, (r() - 0.5) * 1.6); tg.add(lf); } }
  // street lamp over the car
  const lamp = new THREE.Group(); lamp.position.set(1.2, 0.14, 3.0); S.add(lamp);
  const poleM = M({ color: '#2b2e33', metalness: 0.6, roughness: 0.4 });
  lamp.add(at(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.6, 12), poleM)), 0, 2.3, 0));
  lamp.add(at(sh(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.0), poleM)), 0, 4.55, 0.45));
  lamp.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.14, 20), M({ color: '#fff1c8', emissive: '#ffd38a', emissiveIntensity: 3 })), 0, 4.48, 0.9));
  const sl = new THREE.SpotLight('#ffd49a', 70, 16, 0.75, 0.6, 1.3); sl.position.set(1.2, 4.5, 3.9); sl.target.position.set(-1.2, 0, 4.0); sl.castShadow = true; sl.shadow.mapSize.set(1024, 1024); sl.shadow.bias = -0.0005; S.add(sl, sl.target);
  // other houses across the street + parked car
  const r = T.rng(23), pal = ['#c9b79c', '#b6a48d', '#d2c0a4', '#a9b3a7'];
  for (let x = -40; x < 40;) { const w = 7 + r() * 4, h = 6 + r() * 3, col = pal[Math.floor(r() * pal.length)]; const ft = T.facade(Math.floor(r() * 999), col, 2, Math.round(w / 2.3), { lit: 0.55, balcony: r() < 0.4 });
    const b = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, 6), [M({ color: col }), M({ color: col }), M({ color: '#6a3a2c' }), M({ color: col }), M({ map: ft, roughness: 0.85 }), M({ map: ft })])); b.position.set(x + w / 2, h / 2, 19); b.rotation.y = Math.PI; S.add(b); x += w + 1.2; }
  const oc = car('#d9dde2'); oc.position.set(9.5, 0, 4.25); S.add(oc);
  const oc2 = car('#2a2d33'); oc2.position.set(-10, 0, 13.8); oc2.rotation.y = Math.PI; S.add(oc2);
  // Kito's car
  const kc = car('#b3121f', { interior: true, beams: true }); kc.position.set(...HOME.car); S.add(kc); U.car = kc; U.carBase = [...HOME.car];
  // ---------- living room (behind the facade)
  const floorM = M({ map: T.wood('#9a6a44', '#6e472b', 14, [4, 3]), roughness: 0.4, clearcoat: 0.4, clearcoatRoughness: 0.3 });
  const fl = sh(new THREE.Mesh(new THREE.PlaneGeometry(8, 5.6), floorM), false, true); fl.rotation.x = -Math.PI / 2; fl.position.set(-2.5, 0.002, -2.8); S.add(fl);
  const inWall = M({ map: T.plaster('#efe2cc', 13, [3, 2]), roughness: 0.9 });
  S.add(at(box(8, 3, 0.2, inWall), -2.5, 1.5, -5.6)); S.add(at(box(0.2, 3, 5.6, inWall), -6.5, 1.5, -2.8)); S.add(at(box(0.2, 3, 5.6, inWall), 1.5, 1.5, -2.8));
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(8, 5.6), M({ color: '#f6f1e8', roughness: 1 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(-2.5, 2.98, -2.8); S.add(ceil);
  S.add(at(box(8, 0.1, 0.03, trimM), -2.5, 0.05, -5.48));
  // inner side of the front wall is the facade itself (plaster both sides); curtains on the window
  const curM = M({ color: '#c8553d', roughness: 0.85, sheen: 0.6, sheenColor: new THREE.Color('#ffb199'), side: THREE.DoubleSide });
  const mkCurtain = () => { const geo = new THREE.PlaneGeometry(1.25, 2.0, 24, 1); const P = geo.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, Math.sin(P.getX(i) * 22) * 0.035); geo.computeVertexNormals(); return sh(new THREE.Mesh(geo, curM)); };
  const cL = mkCurtain(), cR = mkCurtain(); S.add(cL, cR); U.curtains = [cL, cR];
  U.setCurtain = k => { // 0 open (bunched at the sides), 1 closed
    const w = 0.35 + 0.88 * k; for (const [c, sd] of [[cL, -1], [cR, 1]]) { c.scale.x = w / 1.25; c.position.set(-2.0 + sd * (1.42 - w / 2), 1.62, -0.34); }
  };
  U.setCurtain(0);
  S.add(at(box(3.2, 0.04, 0.04, M({ color: '#8a6a3a', metalness: 0.6, roughness: 0.3 })), -2.0, 2.62, -0.34));
  // sofa, coffee table, lamp, rug, shelf, TV, plant, art, photo
  const sofaM = M({ map: T.fabric('#6c7fa8', 5).map, normalMap: T.fabric('#6c7fa8', 5).normalMap, roughness: 0.85, sheen: 0.6, sheenColor: new THREE.Color('#c9d6ff') });
  const sofa = new THREE.Group(); sofa.position.set(-3.0, 0, -4.9); S.add(sofa);
  sofa.add(at(box(2.4, 0.42, 0.9, sofaM, 0.08), 0, 0.3, 0)); sofa.add(at(box(2.4, 0.6, 0.22, sofaM, 0.08), 0, 0.75, -0.36));
  for (const sx of [-1, 1]) sofa.add(at(box(0.22, 0.6, 0.9, sofaM, 0.08), sx * 1.2, 0.45, 0));
  for (const sx of [-0.55, 0.55]) sofa.add(at(box(1.05, 0.14, 0.75, sofaM, 0.06), sx, 0.57, 0.05));
  sofa.add(at(box(0.45, 0.4, 0.14, M({ color: '#f4d35e', roughness: 0.9 }), 0.06), -0.85, 0.82, -0.18));
  const rug = sh(new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.4), M({ map: T.carpet('#b98b5e', 3, [3, 2]), roughness: 1 })), false, true); rug.rotation.x = -Math.PI / 2; rug.position.set(-2.8, 0.008, -3.4); S.add(rug);
  const tableM = M({ map: T.wood('#6b4529', '#4a2d18', 4), roughness: 0.35, clearcoat: 0.6 });
  const tb = new THREE.Group(); tb.position.set(-2.9, 0, -3.5); S.add(tb); U.table = tb;
  tb.add(at(box(1.3, 0.06, 0.7, tableM, 0.02), 0, 0.42, 0)); for (const [a, b] of [[-0.58, -0.28], [0.58, -0.28], [-0.58, 0.28], [0.58, 0.28]]) tb.add(at(box(0.05, 0.4, 0.05, tableM), a, 0.2, b));
  const c1 = contract(0.3, 0.4); c1.rotation.x = -Math.PI / 2; c1.rotation.z = 0.25; c1.position.set(-0.25, 0.456, 0.02); tb.add(c1); U.contract = c1; drawContract(c1, 1);
  const p2 = contract(0.3, 0.4); p2.userData.page = 2; drawPage(p2, 2); p2.rotation.x = -Math.PI / 2; p2.rotation.z = -0.15; p2.position.set(0.22, 0.455, 0.05); tb.add(p2); U.page2 = p2;
  const mug = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 20), M({ color: '#f2f0ea', roughness: 0.3, clearcoat: 0.8 }))); mug.position.set(0.5, 0.5, -0.15); tb.add(mug);
  const fl2 = new THREE.Group(); fl2.position.set(-5.6, 0, -4.9); S.add(fl2);
  fl2.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.6, 10), M({ color: '#2a2a2a', metalness: 0.7, roughness: 0.3 })), 0, 0.8, 0));
  fl2.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.26, 0.32, 24, 1, true), M({ color: '#fff1d6', emissive: '#ffcf8a', emissiveIntensity: 1.2, side: THREE.DoubleSide })), 0, 1.7, 0));
  const fll = new THREE.PointLight('#ffcf8a', 9, 7, 1.5); fll.position.set(-5.5, 1.7, -4.6); S.add(fll);
  const shelf = new THREE.Group(); shelf.position.set(-6.3, 0, -2.3); shelf.rotation.y = Math.PI / 2; S.add(shelf);
  const smM = M({ map: T.wood('#7a5233', '#563620', 12), roughness: 0.5 });
  shelf.add(at(box(1.8, 2.0, 0.35, smM), 0, 1.0, -0.05));
  for (let row = 0; row < 4; row++) for (let i = 0; i < 11; i++) { const bh = 0.2 + r() * 0.12; if (r() < 0.2) continue; shelf.add(at(box(0.05 + r() * 0.04, bh, 0.24, M({ color: ['#7a2e2e', '#2e4a7a', '#d9c7a0', '#3d6b4a', '#a07030', '#444'][Math.floor(r() * 6)], roughness: 0.7 })), -0.75 + i * 0.14, 0.2 + row * 0.48 + bh / 2, 0.15)); }
  for (let row = 0; row < 5; row++) shelf.add(at(box(1.75, 0.03, 0.3, smM), 0, 0.17 + row * 0.48, 0.12));
  const tv = new THREE.Group(); tv.position.set(1.38, 0, -2.6); tv.rotation.y = -Math.PI / 2; S.add(tv);
  tv.add(at(box(1.6, 0.5, 0.4, tableM, 0.02), 0, 0.25, 0)); tv.add(at(box(1.3, 0.75, 0.04, M({ color: '#0d0e10', roughness: 0.2, clearcoat: 1 })), 0, 1.25, -0.1));
  const pl = plant(1.3, 6); pl.position.set(0.9, 0, -5.1); S.add(pl);
  const art = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.9), M({ map: T.backdrop({ top: '#3d5a80', mid: '#e0b77e', bottom: '#b5654a', city: true, hills: true, seed: 8, sun: [0.4, 0.5] }), roughness: 0.6 }));
  art.position.set(-3.0, 1.9, -5.48); S.add(art); S.add(at(box(1.5, 1.0, 0.03, M({ color: '#1a1a1a' })), -3.0, 1.9, -5.5));
  // wedding photo (two little cutouts) on the wall
  const ph = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.32), M({ map: T.label(210, 160, (x, w, h) => { x.fillStyle = '#f3e7d2'; x.fillRect(0, 0, w, h); x.fillStyle = '#fbf8f2'; x.strokeStyle = '#2e2019'; x.lineWidth = 3; for (const [cx, hc] of [[80, '#1b1410'], [135, '#3a2418']]) { x.beginPath(); x.arc(cx, 70, 24, 0, 7); x.fill(); x.stroke(); x.fillStyle = hc; x.fillRect(cx - 22, 44, 44, 10); x.fillStyle = '#fbf8f2'; } x.fillStyle = '#21160f'; x.fillRect(70, 80, 20, 5); x.fillStyle = '#ffc61a'; x.fillRect(58, 98, 44, 50); x.fillStyle = '#2f8f8a'; x.fillRect(113, 98, 44, 50); x.fillStyle = '#e66a6a'; x.beginPath(); x.arc(107, 30, 10, 0, 7); x.fill(); }).texture, roughness: 0.5 }));
  ph.position.set(-0.6, 1.6, -5.48); S.add(ph); S.add(at(box(0.48, 0.38, 0.03, M({ color: '#8a6a3a' })), -0.6, 1.6, -5.5));
  // interior light
  S.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 24), M({ color: '#fff6e6', emissive: '#ffe2b0', emissiveIntensity: 1.5 })), -2.6, 2.94, -2.8));
  const room = new THREE.PointLight('#ffe0b0', 16, 11, 1.2); room.position.set(-2.6, 2.6, -2.6); room.castShadow = true; room.shadow.mapSize.set(1024, 1024); room.shadow.bias = -0.002; S.add(room);
  const glow = new THREE.PointLight('#ffc98a', 4, 6, 1.6); glow.position.set(-2.0, 1.6, 0.8); S.add(glow);
  const fillIn = new THREE.PointLight('#fff0dc', 5, 8, 1.4); fillIn.position.set(-1.0, 1.8, -0.8); S.add(fillIn);
  // ---------- night sky + moonlight
  const skyT = nightSky(2048, 1024);
  for (const [zz, ry] of [[-40, 0], [45, Math.PI]]) { const sk = new THREE.Mesh(new THREE.PlaneGeometry(220, 110), new THREE.MeshBasicMaterial({ map: skyT, fog: false })); sk.position.set(0, 30, zz); sk.rotation.y = ry; S.add(sk); }
  for (const xx of [-80, 80]) { const sk = new THREE.Mesh(new THREE.PlaneGeometry(220, 110), new THREE.MeshBasicMaterial({ map: skyT, fog: false })); sk.position.set(xx, 30, 0); sk.rotation.y = -Math.sign(xx) * Math.PI / 2; S.add(sk); }
  S.add(new THREE.HemisphereLight('#7083c4', '#2a2630', 1.35));
  const moon = sunLight('#a9bdff', 1.7, new THREE.Vector3(-9, 14, 14), new THREE.Vector3(-1, 0, 2), 10, 2048); S.add(moon, moon.target);
  const cabin = new THREE.PointLight('#9fc4ff', 1.2, 2.2, 1.5); cabin.position.set(HOME.car[0] + 0.3, 1.25, HOME.car[2]); S.add(cabin);
  S.fog = new THREE.Fog('#1a2350', 25, 70);
  U.bg = '#121a40'; U.toonTint = '#c9d1ee';
  return S;
}

// contract page 2 / page 3: dense fine print
export function drawPage(mesh, n) {
  const { canvas, texture } = mesh.userData.lab, x = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
  mesh.userData.sig = -9;
  x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, W, H);
  x.fillStyle = '#1d2a44'; x.font = '800 30px Montserrat, sans-serif'; x.fillText(`PAGE ${n} — TERMS`, 40, 64);
  x.fillStyle = '#e0a800'; x.fillRect(40, 80, 120, 6);
  const r = T.rng(n * 7); x.fillStyle = '#9a9a9a';
  for (let i = 0; i < 26; i++) x.fillRect(40, 120 + i * 24, 520 - r() * 120, 7);
  x.fillStyle = '#c62828'; x.font = '800 22px Montserrat, sans-serif';
  x.fillText(n === 2 ? 'Late fee: 15% per month' : 'Balloon payment: 9,800 ₾', 40, 300);
  x.fillText(n === 2 ? 'Insurance: required, not included' : 'Early exit fee: 6 months', 40, 470);
  texture.needsUpdate = true;
}

// ================================================================ English After Dark sets
// shared: toon-outlined flat drawings on planes (posters, hoodies, signs) and a hand-held phone for inserts
const OLC = '#2e2019';
function flat(w, h, cw, ch, draw, opts = {}) {
  const lab = T.label(cw, ch, draw);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), opts.basic ? new THREE.MeshBasicMaterial({ map: lab.texture, transparent: true, toneMapped: false, side: THREE.DoubleSide, depthWrite: !opts.noDepth })
    : M({ map: lab.texture, transparent: true, alphaTest: 0.05, roughness: 0.8, side: THREE.DoubleSide }));
  m.userData.lab = lab; return m;
}
function hoodieFlat(color) { // a hoodie laid flat: body, hood, sleeves, pocket, drawstrings
  return flat(0.62, 0.62, 512, 512, (x, W, H) => {
    x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = OLC; x.lineWidth = 12; x.fillStyle = color;
    x.beginPath(); x.moveTo(150, 150); x.lineTo(60, 250); x.lineTo(40, 400); x.lineTo(95, 410); x.lineTo(130, 290); x.lineTo(140, 460); x.lineTo(372, 460); x.lineTo(382, 290); x.lineTo(417, 410); x.lineTo(472, 400); x.lineTo(452, 250); x.lineTo(362, 150); x.closePath(); x.fill(); x.stroke();
    x.beginPath(); x.ellipse(256, 150, 98, 80, 0, Math.PI * 0.95, Math.PI * 2.05); x.fill(); x.stroke();
    x.fillStyle = 'rgba(0,0,0,.25)'; x.beginPath(); x.ellipse(256, 160, 62, 44, 0, 0, 7); x.fill();
    x.fillStyle = 'rgba(0,0,0,.12)'; x.fillRect(140, 425, 232, 35);
    x.strokeStyle = 'rgba(20,40,20,.45)'; x.lineWidth = 8; x.beginPath(); x.moveTo(175, 425); x.lineTo(195, 340); x.lineTo(317, 340); x.lineTo(337, 425); x.stroke();
    x.strokeStyle = '#f7f7f2'; x.lineWidth = 8; for (const k of [-26, 26]) { x.beginPath(); x.moveTo(256 + k, 200); x.lineTo(256 + k * 1.2, 290); x.stroke(); }
  });
}
function nightCity(w, h, seed = 5) { // window view: night sky, skyline with lit windows
  return T.label(w, h, (x, W, H) => {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0b1030'); g.addColorStop(0.6, '#26285e'); g.addColorStop(1, '#5a3d7a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const r = T.rng(seed); for (let i = 0; i < 120; i++) { x.fillStyle = `rgba(255,255,240,${0.3 + r() * 0.6})`; x.fillRect(r() * W, r() * H * 0.5, 2, 2); }
    x.fillStyle = '#fff3d6'; x.beginPath(); x.arc(W * 0.78, H * 0.18, 26, 0, 7); x.fill(); x.fillStyle = '#26285e'; x.beginPath(); x.arc(W * 0.78 + 12, H * 0.18 - 6, 23, 0, 7); x.fill();
    let px = 0; while (px < W) { const bw = 40 + r() * 90, bh = H * (0.25 + r() * 0.45); x.fillStyle = ['#151838', '#1c1f45', '#121430'][Math.floor(r() * 3)]; x.fillRect(px, H - bh, bw, bh);
      for (let yy = H - bh + 10; yy < H - 8; yy += 16) for (let xx = px + 6; xx < px + bw - 8; xx += 14) if (r() < 0.35) { x.fillStyle = r() < 0.8 ? '#ffd58a' : '#ff7ad1'; x.fillRect(xx, yy, 7, 9); }
      px += bw + 2; }
  }).texture;
}
// Notes app screen. data: { title, sub, items: [..], mark: 'moon'|'shades', time }
const NOTES = {
  alto: { title: 'spontaneous things to say to Nina', sub: '(practised 40x)', mark: 'shades', time: '10:21', items: [
    'if she mentions the video → "allegedly"', '"khachapuri\'s on me"', 'if she likes something → "it\'s mid"', '"it is what it is"', 'slide her the phone. don\'t look',
    'sip. slowly.', 'never laugh first', '"bet"', '"say less"', 'hood up = mysterious', 'don\'t say "kind regards"', 'one-word answers', 'eye contact: 2 sec max', 'laugh, but quietly'] },
  nina: { title: 'things to say so Alto thinks I\'m chill', sub: '(practised 50x)', mark: 'moon', time: '1:12', items: [
    'say "bet" a lot', 'act unbothered', 'don\'t laugh at the hoodie', 'DON\'T mention the taxi video'] },
};
export function drawNotes(lab, who, scroll = 0, hl = -1) {
  const key = who + ':' + scroll.toFixed(3) + ':' + hl; if (lab.key === key) return; lab.key = key;
  const { canvas, texture } = lab, x = canvas.getContext('2d'), W = canvas.width, H = canvas.height, d = NOTES[who];
  x.fillStyle = '#141416'; x.fillRect(0, 0, W, H);
  x.save(); x.translate(0, -scroll * 900);
  let y = 250; x.textAlign = 'left';
  x.fillStyle = '#f5f5f7'; x.font = '800 58px Montserrat, sans-serif';
  const wrap = (text, maxW, lh, draw) => { const words = text.split(' '); let line = ''; for (const w of words) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { draw(line, y); y += lh; line = w; } else line = t; } if (line) { draw(line, y); y += lh; } };
  let last = '';
  wrap(d.title, W - 190, 68, (l, yy) => { x.fillText(l, 52, yy); last = l; });
  // the little mark after the title's last line
  const mx = 52 + Math.min(W - 160, x.measureText(last).width + 14), my = y - 88;
  if (d.mark === 'moon') { x.fillStyle = '#ffd86b'; x.beginPath(); x.arc(mx + 22, my, 26, 0, 7); x.fill(); x.fillStyle = '#141416'; x.beginPath(); x.arc(mx + 36, my - 10, 22, 0, 7); x.fill(); }
  else { x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(mx + 24, my, 28, 0, 7); x.fill(); x.fillStyle = '#1a1a1a'; x.fillRect(mx + 2, my - 12, 44, 12); x.beginPath(); x.ellipse(mx + 12, my - 4, 11, 9, 0, 0, 7); x.ellipse(mx + 36, my - 4, 11, 9, 0, 0, 7); x.fill(); x.strokeStyle = '#1a1a1a'; x.lineWidth = 4; x.beginPath(); x.arc(mx + 24, my + 8, 10, 0.3, Math.PI - 0.3); x.stroke(); }
  x.fillStyle = '#8e8e93'; x.font = '600 38px Montserrat, sans-serif'; x.fillText(d.sub, 52, y + 6); y += 92;
  x.font = '600 44px Montserrat, sans-serif';
  d.items.forEach((it, i) => {
    const y0 = y; const lines = []; { const words = it.split(' '); let line = ''; for (const w of words) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > W - 190 && line) { lines.push(line); line = w; } else line = t; } if (line) lines.push(line); }
    const hgt = lines.length * 54 + 26;
    if (i === hl) { x.fillStyle = 'rgba(255,214,60,.32)'; roundRect(x, 30, y0 - 50, W - 60, hgt, 16); x.fill(); }
    x.fillStyle = '#ffd23a'; x.font = '800 44px Montserrat, sans-serif'; x.fillText(`${i + 1}.`, 52, y0);
    x.fillStyle = '#f5f5f7'; x.font = '600 44px Montserrat, sans-serif'; lines.forEach((l, k) => x.fillText(l, 128, y0 + k * 54));
    y += hgt + 8;
  });
  x.restore();
  // status bar + nav (fixed)
  x.fillStyle = '#141416'; x.fillRect(0, 0, W, 170);
  x.fillStyle = '#f5f5f7'; x.font = '700 34px Montserrat, sans-serif'; x.textAlign = 'left'; x.fillText(d.time, 60, 64);
  x.textAlign = 'right'; x.fillText('▮▮▮ 72%', W - 50, 64); x.textAlign = 'left';
  x.fillStyle = '#ffd23a'; x.font = '600 40px Montserrat, sans-serif'; x.fillText('‹ Notes', 34, 140); x.textAlign = 'right'; x.fillText('Done', W - 40, 140); x.textAlign = 'left';
  texture.needsUpdate = true;
}
// a phone held in a flat cutout hand (for screen inserts); the sleeve takes the owner's color
export function handPhone(caseColor, sleeveColor, who) {
  const g = new THREE.Group();
  const body = sh(new THREE.Mesh(new RoundedBoxGeometry(0.076, 0.156, 0.011, 4, 0.006), M({ color: caseColor, roughness: 0.5, clearcoat: 0.6 }))); g.add(body);
  const bez = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.15), new THREE.MeshBasicMaterial({ color: '#050506' })); bez.position.z = 0.0056; g.add(bez);
  const lab = T.label(720, 1500, () => { }); drawNotes(lab, who, 0, -1);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.1375), new THREE.MeshBasicMaterial({ map: lab.texture, toneMapped: false })); scr.position.z = 0.0058; g.add(scr);
  g.userData.lab = lab; g.userData.who = who;
  const hand = flat(0.16, 0.2, 320, 400, (x) => { // palm under the phone, three fingertips on the left edge, sleeve at the bottom
    x.lineCap = 'round'; x.lineJoin = 'round';
    x.strokeStyle = OLC; x.lineWidth = 120; x.beginPath(); x.moveTo(175, 400); x.lineTo(172, 320); x.stroke(); x.strokeStyle = sleeveColor; x.lineWidth = 96; x.stroke();
    x.fillStyle = '#fbf8f2'; x.strokeStyle = OLC; x.lineWidth = 12;
    x.beginPath(); x.ellipse(170, 240, 92, 84, 0, 0, 7); x.fill(); x.stroke();
    for (const [fx, fy] of [[78, 110], [70, 160], [74, 210]]) { x.beginPath(); x.ellipse(fx, fy, 26, 20, 0, 0, 7); x.fill(); x.stroke(); }
  });
  hand.position.set(0.0, -0.07, -0.008); g.add(hand);
  const thumb = flat(0.04, 0.04, 100, 100, (x) => { x.fillStyle = '#fbf8f2'; x.strokeStyle = OLC; x.lineWidth = 10; x.beginPath(); x.ellipse(50, 55, 34, 25, -0.5, 0, 7); x.fill(); x.stroke(); });
  thumb.position.set(0.034, -0.058, 0.0085); g.add(thumb);
  g.visible = false; return g;
}
function tablePhone(caseColor) { // a phone lying on a table (screen side = +y when face up)
  const g = new THREE.Group();
  const body = sh(new THREE.Mesh(new RoundedBoxGeometry(0.076, 0.011, 0.156, 4, 0.005), M({ color: caseColor, roughness: 0.5, clearcoat: 0.6 }))); g.add(body);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.068, 0.145), new THREE.MeshBasicMaterial({ color: '#0d0e12' })); scr.rotation.x = -Math.PI / 2; scr.position.y = 0.0058; g.add(scr);
  return g;
}

// ---------------------------------------------------------------- Alto's place: a small night room
// Sofa against the back wall (z = -2.6) with three identical hoodies; Gio's armchair front-left; wall clock; LED strip.
export function buildRoom() {
  const S = new THREE.Scene(); S.name = 'room'; const U = S.userData;
  const fl = sh(new THREE.Mesh(new THREE.PlaneGeometry(10, 8), M({ map: T.wood('#6a5040', '#4c382c', 19, [5, 4]), roughness: 0.45, clearcoat: 0.3 })), false, true); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, 0); S.add(fl);
  const wallM = M({ map: T.plaster('#3a3d78', 33, [3, 2]), roughness: 0.9 });
  S.add(at(box(10, 3.2, 0.2, wallM), 0, 1.6, -3.1)); S.add(at(box(0.2, 3.2, 8, wallM), -4.2, 1.6, 0)); S.add(at(box(0.2, 3.2, 8, wallM), 4.2, 1.6, 0));
  S.add(at(box(10, 0.1, 0.04, M({ color: '#262850' })), 0, 0.05, -2.99));
  // LED strips (purple at the ceiling line, pink behind the sofa)
  S.add(at(new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.035, 0.035), new THREE.MeshBasicMaterial({ color: '#c07bff' })), 0, 2.92, -2.98));
  S.add(at(new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.03, 0.03), new THREE.MeshBasicMaterial({ color: '#ff5fb7' })), 0, 1.02, -2.98));
  const led = new THREE.PointLight('#b46bff', 9, 9, 1.4); led.position.set(0, 2.6, -2.5); S.add(led);
  const led2 = new THREE.PointLight('#ff5fb7', 4, 4, 1.6); led2.position.set(0, 1.1, -2.75); S.add(led2);
  // window with the city at night
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.3), new THREE.MeshBasicMaterial({ map: nightCity(800, 650, 4), toneMapped: false })); win.position.set(2.5, 1.75, -2.99); S.add(win);
  const frM = M({ color: '#e9e6f2', roughness: 0.5 });
  for (const [w, h, xx, yy] of [[1.72, 0.07, 2.5, 2.42], [1.72, 0.07, 2.5, 1.08], [0.07, 1.36, 1.67, 1.75], [0.07, 1.36, 3.33, 1.75], [0.05, 1.3, 2.5, 1.75]]) S.add(at(box(w, h, 0.06, frM), xx, yy, -2.96));
  // sofa + three identical hoodies
  const sofaM = M({ map: T.fabric('#545a78', 6).map, normalMap: T.fabric('#545a78', 6).normalMap, roughness: 0.85, sheen: 0.5, sheenColor: new THREE.Color('#b9c2ff') });
  const sofa = new THREE.Group(); sofa.position.set(-0.2, 0, -2.45); S.add(sofa); U.sofa = sofa;
  sofa.add(at(box(2.2, 0.42, 0.9, sofaM, 0.08), 0, 0.3, 0)); sofa.add(at(box(2.2, 0.62, 0.24, sofaM, 0.08), 0, 0.78, -0.35));
  for (const sx of [-1, 1]) sofa.add(at(box(0.22, 0.62, 0.9, sofaM, 0.08), sx * 1.1, 0.42, 0));
  for (const sx of [-0.5, 0.5]) sofa.add(at(box(0.98, 0.13, 0.74, sofaM, 0.05), sx, 0.57, 0.05));
  U.named = {}; for (const k of [-0.62, 0, 0.62]) { const h = hoodieFlat('#8fb08a'); h.position.set(k, 0.86, -0.12); h.rotation.x = -0.42; sofa.add(h); if (k === 0) U.named.hoodieMid = h; }
  // Gio's armchair (front left), side table + lamp, rug, plant, posters
  const chM = M({ map: T.fabric('#d9a441', 8).map, roughness: 0.85, sheen: 0.4, sheenColor: new THREE.Color('#ffe2a0') });
  const ch = new THREE.Group(); ch.position.set(-0.78, 0, -0.88); ch.rotation.y = 0.3; S.add(ch); U.armchair = ch;
  ch.add(at(box(0.85, 0.42, 0.8, chM, 0.08), 0, 0.25, 0)); ch.add(at(box(0.85, 0.6, 0.2, chM, 0.08), 0, 0.72, -0.32));
  for (const sx of [-1, 1]) ch.add(at(box(0.16, 0.5, 0.8, chM, 0.06), sx * 0.42, 0.42, 0));
  const rug = sh(new THREE.Mesh(new THREE.CircleGeometry(1.5, 48), M({ color: '#a487d8', roughness: 1 })), false, true); rug.rotation.x = -Math.PI / 2; rug.position.set(-0.1, 0.006, -1.1); S.add(rug);
  const rug2 = sh(new THREE.Mesh(new THREE.RingGeometry(1.2, 1.32, 48), M({ color: '#ff8fcb', roughness: 1 })), false, true); rug2.rotation.x = -Math.PI / 2; rug2.position.set(-0.1, 0.008, -1.1); S.add(rug2);
  const st = new THREE.Group(); st.position.set(-1.75, 0, -2.6); S.add(st);
  st.add(at(box(0.45, 0.55, 0.45, M({ color: '#2b2d48', roughness: 0.6 }), 0.03), 0, 0.275, 0));
  st.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.24, 20, 1, true), M({ color: '#fff1d6', emissive: '#ffcf8a', emissiveIntensity: 1.4, side: THREE.DoubleSide })), 0, 0.9, 0));
  st.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.3, 8), M({ color: '#222' })), 0, 0.68, 0));
  const lamp = new THREE.PointLight('#ffc98a', 6, 6, 1.5); lamp.position.set(-1.75, 1.0, -2.3); S.add(lamp);
  const pl = plant(1.2, 4); pl.position.set(1.6, 0, -2.7); S.add(pl);
  const poster = (w, h, draw, xx, yy) => { const p = flat(w, h, 300, Math.round(300 * h / w), draw); p.position.set(xx, yy, -2.99); S.add(p); };
  poster(0.6, 0.85, (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#ff6fb5'); g.addColorStop(1, '#ffb347'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#fff3c4'; x.beginPath(); x.arc(W / 2, H * 0.55, 70, 0, 7); x.fill(); x.fillStyle = '#2b1d4a'; for (let i = 0; i < 6; i++) x.fillRect(0, H * 0.55 + i * 16, W, 6); x.fillStyle = '#2b1d4a'; x.font = '900 46px Montserrat'; x.textAlign = 'center'; x.fillText('LOFI', W / 2, 70); x.strokeStyle = '#2e2019'; x.lineWidth = 10; x.strokeRect(0, 0, W, H); }, -1.55, 1.95);
  poster(0.5, 0.5, (x, W, H) => { x.fillStyle = '#1b1d3a'; x.fillRect(0, 0, W, H); x.fillStyle = '#c8ff5a'; x.beginPath(); x.arc(W / 2, H / 2, 90, 0, 7); x.fill(); x.fillStyle = '#1b1d3a'; x.beginPath(); x.arc(W / 2 + 40, H / 2 - 20, 80, 0, 7); x.fill(); x.strokeStyle = '#2e2019'; x.lineWidth = 10; x.strokeRect(0, 0, W, H); }, -0.75, 2.1);
  // wall clock (hands set per shot)
  const clk = T.label(256, 256, () => { }); const cm = new THREE.Mesh(new THREE.CircleGeometry(0.24, 48), M({ map: clk.texture, roughness: 0.4 })); cm.position.set(1.0, 2.2, -2.98); S.add(cm);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.02, 10, 48), M({ color: '#1d1d22', roughness: 0.4 })); rim.position.copy(cm.position); S.add(rim);
  U.clock = cm; U.setClock = (h, m) => {
    const key = h * 60 + m; if (clk.key === key) return; clk.key = key; const x = clk.canvas.getContext('2d');
    x.fillStyle = '#f6f3ea'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#2e2019'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.beginPath(); x.arc(128 + Math.sin(a) * 104, 128 - Math.cos(a) * 104, i % 3 ? 4 : 8, 0, 7); x.fill(); }
    x.lineCap = 'round'; const hand = (a, len, wd) => { x.lineWidth = wd; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.sin(a) * len, 128 - Math.cos(a) * len); x.stroke(); };
    x.strokeStyle = '#2e2019'; hand(((h % 12) + m / 60) / 12 * Math.PI * 2, 58, 12); hand(m / 60 * Math.PI * 2, 88, 8); x.fillStyle = '#ff5fb7'; x.beginPath(); x.arc(128, 128, 9, 0, 7); x.fill();
    clk.texture.needsUpdate = true;
  };
  U.setClock(10, 4);
  // Alto's phone insert (his hand, his Notes)
  const hp = handPhone('#8fb08a', '#8fb08a', 'alto'); hp.position.set(0.55, 1.22, -0.9); hp.rotation.set(-0.12, -0.15, 0.06); S.add(hp); U.phoneA = hp; U.inserts = { phoneA: hp };
  // light: cool moonlight + lamp fill; cutouts get a soft lavender tint
  S.add(new THREE.HemisphereLight('#8a95e8', '#2a2238', 1.5));
  const key = sunLight('#c9c2ff', 1.2, new THREE.Vector3(3, 6, 6), new THREE.Vector3(0, 0, -1.5), 6, 1024); S.add(key, key.target);
  const fill = new THREE.PointLight('#ffe0c0', 6, 9, 1.3); fill.position.set(0.5, 2.6, 1.5); S.add(fill);
  U.bg = '#0d0f24'; U.toonTint = '#f1ecff';
  return S;
}

// ---------------------------------------------------------------- 24/7 bakery at night
// Interior z ∈ [-3, 2.5], front window wall at z = 2.5 facing the street (+z). Tall table at TT; Gio's low table front-left.
export const BAKERY = { tt: [0.25, 0, -0.05], gio: [0.25, 0, -1.3] };
function khachapuri() {
  const g = new THREE.Group();
  const crust = sh(new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), M({ color: '#d99a4e', roughness: 0.6, clearcoat: 0.3 }))); crust.scale.set(0.2, 0.045, 0.085); g.add(crust);
  for (const sx of [-1, 1]) { const tip = sh(new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.09, 16), M({ color: '#c9863e', roughness: 0.6 }))); tip.rotation.z = sx * Math.PI / 2; tip.position.set(sx * 0.2, 0.012, 0); tip.scale.set(1, 1, 0.8); g.add(tip); }
  const cheese = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 12), M({ color: '#ffd84a', roughness: 0.35, clearcoat: 0.5 })); cheese.scale.set(0.13, 0.03, 0.052); cheese.position.y = 0.024; g.add(cheese);
  const yolk = new THREE.Mesh(new THREE.SphereGeometry(0.022, 20, 12), M({ color: '#ff9a1f', roughness: 0.2, clearcoat: 1 })); yolk.scale.y = 0.6; yolk.position.y = 0.05; g.add(yolk);
  const butter = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.014, 0.02), M({ color: '#fff1a8', roughness: 0.3 })); butter.position.set(0.05, 0.052, 0.01); butter.rotation.y = 0.4; g.add(butter);
  return g;
}
export function buildBakery() {
  const S = new THREE.Scene(); S.name = 'bakery'; const U = S.userData;
  // floor: warm checker tiles
  const ft = T.label(512, 512, (x, W, H) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#f1e3c8' : '#c86a4a'; x.fillRect(i * 64, j * 64, 64, 64); } x.strokeStyle = 'rgba(0,0,0,.12)'; x.lineWidth = 2; for (let i = 0; i <= 8; i++) { x.beginPath(); x.moveTo(i * 64, 0); x.lineTo(i * 64, H); x.moveTo(0, i * 64); x.lineTo(W, i * 64); x.stroke(); } }).texture;
  ft.wrapS = ft.wrapT = THREE.RepeatWrapping; ft.repeat.set(3.5, 2.75);
  const fl = sh(new THREE.Mesh(new THREE.PlaneGeometry(7, 5.5), M({ map: ft, roughness: 0.35, clearcoat: 0.4 })), false, true); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0.002, -0.25); S.add(fl);
  const wallM = M({ map: T.plaster('#ecc393', 43, [3, 2]), roughness: 0.9 });
  S.add(at(box(7.2, 3.2, 0.2, wallM), 0, 1.6, -3.1)); S.add(at(box(0.2, 3.2, 5.8, wallM), -3.5, 1.6, -0.3)); S.add(at(box(0.2, 3.2, 5.8, wallM), 3.5, 1.6, -0.3));
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 5.8), M({ color: '#3a2a22', roughness: 1 })); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.15, -0.3); S.add(ceil);
  // wainscot tiles on the back wall
  S.add(at(box(7, 1.0, 0.04, M({ map: T.tiles('#2f7d6d', '#235e52', 8, 52, [6, 2]), roughness: 0.3, clearcoat: 0.6 })), 0, 0.5, -2.98));
  // bread shelves with shoti (left of the back wall)
  const woodM = M({ map: T.wood('#8a5a34', '#5e3a20', 27), roughness: 0.55 });
  const breadM = M({ color: '#d9a05b', roughness: 0.6, clearcoat: 0.25 });
  for (let row = 0; row < 3; row++) {
    S.add(at(box(2.6, 0.05, 0.4, woodM), -1.8, 1.25 + row * 0.5, -2.82));
    for (let i = 0; i < 6; i++) { const b = sh(new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10), breadM)); b.scale.set(0.19, 0.05, 0.065); b.position.set(-2.9 + i * 0.44, 1.31 + row * 0.5, -2.78); b.rotation.z = (i % 2 ? 0.08 : -0.08); S.add(b); }
  }
  // the clay tone oven (back right) with a glowing mouth
  const ovM = M({ color: '#b86b45', roughness: 0.9 });
  const oven = new THREE.Group(); oven.position.set(2.35, 0, -2.25); S.add(oven);
  oven.add(at(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.92, 1.0, 40), ovM)), 0, 0.5, 0));
  const dome = sh(new THREE.Mesh(new THREE.SphereGeometry(0.85, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), ovM)); dome.position.y = 1.0; dome.scale.y = 0.75; oven.add(dome);
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.3, 32), new THREE.MeshBasicMaterial({ color: '#ff8a2a', toneMapped: false })); mouth.position.set(-0.35, 1.05, 0.72); mouth.rotation.y = -0.45; oven.add(mouth);
  const mouthIn = new THREE.Mesh(new THREE.CircleGeometry(0.2, 32), new THREE.MeshBasicMaterial({ color: '#ffd27a', toneMapped: false })); mouthIn.position.set(-0.345, 1.03, 0.73); mouthIn.rotation.y = -0.45; oven.add(mouthIn);
  const ovL = new THREE.PointLight('#ff8a3a', 10, 6, 1.4); ovL.position.set(2.0, 1.1, -1.4); S.add(ovL); U.ovenLight = ovL;
  // counter with a glass display (back centre)
  const ctr = new THREE.Group(); ctr.position.set(0.3, 0, -2.25); S.add(ctr);
  ctr.add(at(box(1.8, 0.95, 0.6, M({ color: '#2f7d6d', roughness: 0.5, clearcoat: 0.4 }), 0.02), 0, 0.475, 0));
  ctr.add(at(box(1.84, 0.05, 0.64, woodM), 0, 0.97, 0));
  const gl = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.35, 0.5), M({ color: '#dff3ff', transparent: true, opacity: 0.18, roughness: 0.05, clearcoat: 1, depthWrite: false })); gl.position.set(0, 1.17, 0); ctr.add(gl);
  for (let i = 0; i < 4; i++) { const k = khachapuri(); k.scale.setScalar(0.75); k.position.set(-0.6 + i * 0.4, 1.02, 0.02); ctr.add(k); }
  // menu board above the counter
  const menu = flat(1.4, 0.7, 560, 280, (x, W, H) => { x.fillStyle = '#1f2a26'; x.fillRect(0, 0, W, H); x.strokeStyle = '#c99a5a'; x.lineWidth = 14; x.strokeRect(0, 0, W, H); x.fillStyle = '#f6efe0'; x.font = '800 34px Montserrat'; x.textAlign = 'left';
    [['KHACHAPURI', '9 ₾'], ['SHOTI BREAD', '1 ₾'], ['LOBIANI', '5 ₾'], ['TEA / COFFEE', '3 ₾']].forEach(([a, b], i) => { x.fillText(a, 34, 64 + i * 58); x.textAlign = 'right'; x.fillText(b, W - 34, 64 + i * 58); x.textAlign = 'left'; }); });
  menu.position.set(0.3, 2.35, -2.99); S.add(menu);
  // tall table with a khachapuri (Alto + Nina), low table + stool (Gio)
  const TT = BAKERY.tt, metal = M({ color: '#26282e', metalness: 0.6, roughness: 0.35 });
  const tt = new THREE.Group(); tt.position.set(...TT); S.add(tt); U.table = tt;
  tt.add(at(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.05, 40), woodM)), 0, 1.05, 0));
  tt.add(at(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.03, 12), metal)), 0, 0.52, 0));
  tt.add(at(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.28, 0.03, 30), metal)), 0, 0.015, 0));
  const kh = khachapuri(); kh.position.set(0.02, 1.1, 0.05); kh.rotation.y = 0.15; tt.add(kh); U.khachapuri = kh;
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.012, 32), M({ color: '#f4efe6', roughness: 0.3, clearcoat: 0.6 })); plate.position.set(0.02, 1.08, 0.05); plate.scale.z = 0.6; tt.add(plate);
  const pA = tablePhone('#8fb08a'); tt.add(pA); U.phoneTA = pA;   // Alto's phone (starts face down on his side)
  const pN = tablePhone('#b7a2e6'); tt.add(pN); U.phoneTN = pN;   // Nina's phone (hidden until she takes it out)
  U.setTablePhones = (a, n) => { // a, n: 0..1 slide progress (and flip) of each phone; n < 0 hides Nina's
    const ease = v => v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
    const fa = Math.min(1, a * 3), sa = ease(Math.max(0, (a - 0.2) / 0.8));
    pA.position.set(-0.24 + 0.46 * sa, 1.083 + Math.sin(fa * Math.PI) * 0.06, 0.2 - 0.05 * sa); pA.rotation.set(0, 0.25 - 0.3 * sa, Math.PI * (1 - fa));
    pA.visible = a < 1.5;
    pN.visible = n >= 0; const sn = ease(Math.max(0, n));
    pN.position.set(0.24 - 0.46 * sn, 1.083, 0.16 + 0.04 * sn); pN.rotation.set(0, -0.3 + 0.4 * sn, 0);
  };
  U.setTablePhones(0, -1);
  const gt = new THREE.Group(); gt.position.set(BAKERY.gio[0] + 0.62, 0, BAKERY.gio[2] - 0.1); S.add(gt);
  gt.add(at(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 32), woodM)), 0, 0.74, 0));
  gt.add(at(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.72, 10), metal)), 0, 0.37, 0));
  gt.add(at(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.03, 24), metal)), 0, 0.015, 0));
  const stool = new THREE.Group(); stool.position.set(BAKERY.gio[0], 0, BAKERY.gio[2] - 0.12); S.add(stool);
  stool.add(at(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 24), M({ color: '#c8553d', roughness: 0.5 }))), 0, 0.48, 0));
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; const lg = sh(new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.48, 8), metal)); lg.position.set(Math.cos(a) * 0.13, 0.24, Math.sin(a) * 0.13); stool.add(lg); }
  // pendant lamps
  for (const [xx, zz] of [[0.25, -0.05], [-1.2, 0.4], [1.9, -1.2]]) {
    S.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.9, 6), metal), xx, 2.7, zz));
    S.add(at(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.2, 24, 1, true), M({ color: '#2f7d6d', roughness: 0.4, side: THREE.DoubleSide })), xx, 2.2, zz));
    S.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 10), new THREE.MeshBasicMaterial({ color: '#fff2c8' })), xx, 2.13, zz));
    const pl = new THREE.PointLight('#ffd49a', 7, 5, 1.4); pl.position.set(xx, 2.05, zz); S.add(pl);
  }
  // ---------- front wall with the big window + door, neon sign, the street outside
  const fw = (x0, x1, y0, y1) => S.add(at(box(x1 - x0, y1 - y0, 0.2, M({ color: '#2b3a5e', roughness: 0.7 })), (x0 + x1) / 2, (y0 + y1) / 2, 2.5));
  fw(-3.6, -2.4, 0, 3.2); fw(-2.4, 2.0, 0, 0.6); fw(-2.4, 2.0, 2.65, 3.2); fw(2.0, 2.45, 0, 3.2); fw(3.35, 3.6, 0, 3.2); fw(2.45, 3.35, 2.4, 3.2);
  const frame = M({ color: '#e9e2d0', roughness: 0.4 });
  for (const [w, h, xx, yy] of [[4.5, 0.08, -0.2, 0.62], [4.5, 0.08, -0.2, 2.63], [0.08, 2.05, -2.4, 1.62], [0.08, 2.05, 2.0, 1.62], [0.06, 2.0, -0.2, 1.62]]) S.add(at(box(w, h, 0.12, frame), xx, yy, 2.5));
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.0), M({ color: '#cfe0ff', transparent: true, opacity: 0.08, roughness: 0.02, clearcoat: 1, depthWrite: false })); glass.position.set(-0.2, 1.62, 2.5); glass.renderOrder = 3; S.add(glass);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.4), M({ color: '#cfe0ff', transparent: true, opacity: 0.12, roughness: 0.02, depthWrite: false })); door.position.set(2.9, 1.2, 2.5); S.add(door);
  S.add(at(box(0.92, 0.06, 0.1, frame), 2.9, 2.4, 2.5));
  const neon = flat(1.9, 0.48, 950, 240, (x, W, H) => {
    x.font = '900 120px Montserrat, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.shadowColor = '#ff3fa4'; x.shadowBlur = 30; x.strokeStyle = '#ff5fb7'; x.lineWidth = 16; x.strokeText('BAKERY', W * 0.36, H / 2);
    x.shadowBlur = 8; x.strokeStyle = '#ffd3ec'; x.lineWidth = 5; x.strokeText('BAKERY', W * 0.36, H / 2);
    x.shadowColor = '#b6ff3a'; x.shadowBlur = 30; x.strokeStyle = '#c8ff5a'; x.lineWidth = 14; x.strokeText('24/7', W * 0.83, H / 2); x.shadowBlur = 8; x.strokeStyle = '#f2ffd0'; x.lineWidth = 4; x.strokeText('24/7', W * 0.83, H / 2);
  }, { basic: true, noDepth: true });
  neon.position.set(-0.2, 2.25, 2.53); S.add(neon); U.neon = neon;
  const neonL = new THREE.PointLight('#ff5fb7', 3, 4, 1.6); neonL.position.set(-0.2, 2.2, 2.0); S.add(neonL);
  // street: sidewalk, wet road, opposite buildings, lamp, sky
  const swM = M({ map: T.tiles('#5d6070', '#3e404c', 6, 15, [20, 2]), roughness: 0.6 });
  const sw = sh(new THREE.Mesh(new THREE.BoxGeometry(40, 0.12, 3.2), swM), false, true); sw.position.set(0, 0.06, 4.2); S.add(sw);
  const road = sh(new THREE.Mesh(new THREE.PlaneGeometry(60, 9), M({ map: T.asphalt(9, [20, 3]), roughness: 0.25, clearcoat: 0.8, color: '#5a5f78' })), false, true); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.001, 10.3); S.add(road);
  const lineM = M({ color: '#d8d4c4', roughness: 0.5 });
  for (let xx = -24; xx < 24; xx += 5) { const l = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.14), lineM); l.rotation.x = -Math.PI / 2; l.position.set(xx, 0.01, 10.3); S.add(l); }
  const r = T.rng(77);
  for (let xx = -20; xx < 20;) { const w = 5 + r() * 4, h = 7 + r() * 8, col = ['#3a3f6e', '#4a3f6a', '#2f4a66'][Math.floor(r() * 3)]; const ftx = T.facade(Math.floor(r() * 999), col, Math.round(h / 3), Math.round(w / 2), { lit: 0.5 });
    const b = sh(new THREE.Mesh(new THREE.BoxGeometry(w, h, 5), [M({ color: col }), M({ color: col }), M({ color: '#222' }), M({ color: col }), M({ map: ftx, roughness: 0.8, emissive: '#ffffff', emissiveMap: ftx, emissiveIntensity: 0.35 }), M({ map: ftx })])); b.position.set(xx + w / 2, h / 2, 17.5); b.rotation.y = Math.PI; S.add(b); xx += w + 0.6; }
  const lampG = new THREE.Group(); lampG.position.set(-2.8, 0.12, 5.4); S.add(lampG);
  lampG.add(at(sh(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 4.2, 10), metal)), 0, 2.1, 0));
  lampG.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), new THREE.MeshBasicMaterial({ color: '#fff0c8' })), 0, 4.3, 0));
  const sl = new THREE.PointLight('#ffd49a', 14, 10, 1.3); sl.position.set(-2.8, 4.1, 5.4); S.add(sl);
  const skyT = nightCity(1600, 800, 9);
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(120, 60), new THREE.MeshBasicMaterial({ map: skyT, fog: false, toneMapped: false })); sky.position.set(0, 22, 40); sky.rotation.y = Math.PI; S.add(sky);
  // Nina's phone insert (her hand holds Alto's phone first, then hers)
  const hpA = handPhone('#8fb08a', '#b7a2e6', 'alto'); hpA.position.set(0.62, 1.3, 0.25); hpA.rotation.set(-0.25, -0.35, 0.05); S.add(hpA);
  const hpN = handPhone('#b7a2e6', '#8fb08a', 'nina'); hpN.position.set(-0.12, 1.3, 0.25); hpN.rotation.set(-0.25, 0.3, -0.05); S.add(hpN);
  U.phoneNA = hpA; U.phoneNN = hpN; U.inserts = { phoneNA: hpA, phoneNN: hpN };
  // light: warm inside, cold blue street
  S.add(new THREE.HemisphereLight('#ffe2c0', '#4a3040', 1.1));
  const key = sunLight('#ffe7c8', 1.0, new THREE.Vector3(-2, 6, 5), new THREE.Vector3(0, 0, -0.5), 6, 1024); S.add(key, key.target);
  const street = new THREE.PointLight('#7a8cff', 10, 14, 1.2); street.position.set(1.5, 3, 7); S.add(street);
  U.bg = '#0b0d22'; U.toonTint = '#fff5ea';
  return S;
}
