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

// ---------------------------------------------------------------- night street (English After Dark)
// Narrow street along z (x in [-3, 3], sidewalks to ±4.4), wet asphalt, shopfronts, neon signs, street lamps.
// The action happens around z ∈ [-4, 6]. userData.setMood(k): 0 = real night, 1 = the fantasy (dark, red rim light).
// userData.update(t) moves the distant traffic at the far end of the street.
const NEON = ['#ff3d8b', '#3df2ff', '#b06bff', '#ffa53d', '#5dff9b', '#ff4b4b'];
function neonTex(text, color, w = 512, h = 160, opts = {}) {
  return T.label(w, h, (x, W, H) => {
    x.fillStyle = opts.bg ?? 'rgba(10,8,20,.92)'; x.fillRect(0, 0, W, H);
    x.strokeStyle = color; x.lineWidth = 6; x.shadowColor = color; x.shadowBlur = 18; x.strokeRect(10, 10, W - 20, H - 20);
    const fs = opts.vertical ? W * 0.7 : Math.min(H * 0.62, W * 1.6 / Math.max(3, text.length));
    x.font = `900 ${fs}px Montserrat, Arial Black, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.shadowBlur = 26; x.fillStyle = color;
    if (opts.vertical) { const ch = [...text]; ch.forEach((c, i) => x.fillText(c, W / 2, H * (i + 0.5) / ch.length)); }
    else x.fillText(text, W / 2, H / 2 + 4);
    x.shadowBlur = 6; x.fillStyle = 'rgba(255,255,255,.85)';
    if (opts.vertical) [...text].forEach((c, i, a) => x.fillText(c, W / 2, H * (i + 0.5) / a.length)); else x.fillText(text, W / 2, H / 2 + 4);
  }).texture;
}
function nightFacade(seed, wall, floors, cols) {
  return T.label(512, 1024, (x, W, H) => {
    const r = T.rng(seed);
    x.fillStyle = wall; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 2500; i++) { x.fillStyle = `rgba(${r() < 0.5 ? '0,0,0' : '255,255,255'},${r() * 0.05})`; x.fillRect(r() * W, r() * H, 2 + r() * 6, 1 + r() * 3); }
    const fh = (H * 0.78) / floors, cw = W / cols;
    for (let f = 0; f < floors; f++) for (let c = 0; c < cols; c++) {
      const wx = c * cw + cw * 0.2, wy = f * fh + fh * 0.22, ww = cw * 0.6, wh = fh * 0.55, lit = r();
      x.fillStyle = '#0c0d1a'; x.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
      if (lit < 0.38) {
        const col = lit < 0.2 ? '#ffc98a' : lit < 0.3 ? '#9fd0ff' : '#ff9ad5';
        const g = x.createLinearGradient(0, wy, 0, wy + wh); g.addColorStop(0, col); g.addColorStop(1, '#6a4a5a'); x.fillStyle = g; x.fillRect(wx, wy, ww, wh);
        x.fillStyle = 'rgba(0,0,0,.25)'; for (let k = 0; k < 6; k++) x.fillRect(wx, wy + k * wh / 6, ww, 2);
      } else { x.fillStyle = '#161a33'; x.fillRect(wx, wy, ww, wh); x.fillStyle = 'rgba(120,140,255,.12)'; x.beginPath(); x.moveTo(wx, wy + wh); x.lineTo(wx + ww * 0.5, wy); x.lineTo(wx + ww * 0.8, wy); x.lineTo(wx + ww * 0.3, wy + wh); x.fill(); }
      x.fillStyle = 'rgba(255,255,255,.08)'; x.fillRect(wx - 6, wy + wh + 4, ww + 12, 5);
    }
    x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(0, H * 0.8, W, H * 0.2); // ground floor (shop meshes sit in front)
  }).texture;
}
function shopTex(seed, kind, color) {
  return T.label(512, 256, (x, W, H) => {
    const r = T.rng(seed);
    if (kind === 'shutter') {
      x.fillStyle = '#3a3d4a'; x.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 10) { x.fillStyle = y % 20 ? '#2c2e3a' : '#454857'; x.fillRect(0, y, W, 5); }
      x.strokeStyle = color; x.globalAlpha = 0.5; x.lineWidth = 9; x.beginPath(); x.moveTo(60, 170); x.bezierCurveTo(140, 60, 220, 220, 300, 110); x.bezierCurveTo(340, 70, 400, 160, 450, 100); x.stroke(); x.globalAlpha = 1;
    } else {
      const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#fff1d6'); g.addColorStop(1, color); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = 'rgba(40,20,40,.55)'; for (let k = 0; k < 3; k++) x.fillRect(0, 60 + k * 62, W, 8);
      for (let i = 0; i < 26; i++) { x.fillStyle = `hsl(${r() * 360},60%,${40 + r() * 30}%)`; x.fillRect(r() * W, 22 + Math.floor(r() * 3) * 62, 14 + r() * 20, 36); }
      x.fillStyle = 'rgba(20,10,30,.6)'; x.fillRect(W * 0.42, 0, 10, H); x.fillRect(0, 0, W, 10);
      x.fillStyle = 'rgba(255,255,255,.18)'; x.beginPath(); x.moveTo(30, H); x.lineTo(150, 0); x.lineTo(210, 0); x.lineTo(90, H); x.fill();
    }
  }).texture;
}
function glowTex(color) {
  return T.label(128, 256, (x, W, H) => { const g = x.createRadialGradient(W / 2, H / 2, 2, W / 2, H / 2, W / 2); g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)'); x.save(); x.scale(1, 2); x.fillStyle = g; x.fillRect(0, 0, W, H / 2); x.restore(); }).texture;
}
function citySky() {
  return T.label(2048, 768, (x, W, H) => {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#07061a'); g.addColorStop(0.5, '#1b1446'); g.addColorStop(0.85, '#4b2463'); g.addColorStop(1, '#7a2f6a');
    x.fillStyle = g; x.fillRect(0, 0, W, H); const r = T.rng(77);
    for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(255,255,255,${r() * 0.6})`; x.fillRect(r() * W, r() * H * 0.5, 2, 2); }
    for (let layer = 0; layer < 2; layer++) {
      let bx = 0; while (bx < W) {
        const bw = 60 + r() * 140, bh = H * (0.25 + r() * 0.5) * (layer ? 0.7 : 1); x.fillStyle = layer ? '#130f2a' : '#1d1638'; x.fillRect(bx, H - bh, bw, bh);
        for (let wy = H - bh + 12; wy < H - 8; wy += 16) for (let wx = bx + 8; wx < bx + bw - 8; wx += 14) if (r() < 0.22) { x.fillStyle = r() < 0.7 ? 'rgba(255,200,140,.8)' : 'rgba(140,220,255,.8)'; x.fillRect(wx, wy, 6, 8); }
        if (r() < 0.3) { x.fillStyle = '#ff3355'; x.fillRect(bx + bw / 2 - 2, H - bh - 18, 4, 18); }
        bx += bw + 4;
      }
    }
  }).texture;
}
export function buildNight() {
  const S = new THREE.Scene(); S.name = 'night'; const U = S.userData; const r = T.rng(303);
  const Z0 = 28, Z1 = -72, LEN = Z0 - Z1, ZM = (Z0 + Z1) / 2;
  // wet road + sidewalks
  const road = new THREE.Mesh(new THREE.PlaneGeometry(6.2, LEN), M({ map: T.asphalt(9, [2, 30]), color: '#3b3a4a', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.4 }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0, ZM); S.add(road);
  const swM = M({ map: T.tiles('#4a4658', '#2a2735', 6, 33, [2, 40]), roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  for (const sd of [-1, 1]) { const sw = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, LEN), swM); sw.position.set(sd * 3.8, 0.06, ZM); S.add(sw); const cb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.13, LEN), M({ color: '#6b677a', roughness: 0.5 })); cb.position.set(sd * 3.1, 0.065, ZM); S.add(cb); }
  // puddles
  const pudM = M({ color: '#141320', roughness: 0.02, clearcoat: 1, clearcoatRoughness: 0, envMapIntensity: 2.2 });
  for (const [px, pz, sx, sz] of [[-1.2, 3.5, 1.6, 0.9], [1.4, -1.5, 1.2, 0.7], [0.3, -8, 2, 1], [-1.8, -14, 1.4, 0.8], [1.6, 9, 1.5, 0.8], [-0.6, 0.6, 0.8, 0.5]]) {
    const pd = new THREE.Mesh(new THREE.CircleGeometry(0.5, 28), pudM); pd.rotation.x = -Math.PI / 2; pd.scale.set(sx, sz, 1); pd.position.set(px, 0.004, pz); S.add(pd);
  }
  // manhole + grate
  const mh = new THREE.Mesh(new THREE.CircleGeometry(0.38, 24), M({ color: '#2a2a33', metalness: 0.7, roughness: 0.4 })); mh.rotation.x = -Math.PI / 2; mh.position.set(0.9, 0.006, 5.5); S.add(mh);
  // buildings + shops + signs
  const walls = ['#2b2539', '#312a3f', '#26283c', '#3a2c38', '#2c3040', '#352c2c'];
  const words = ['RAMEN', 'OPEN 24', 'KARAOKE', 'BAR', 'LAUNDRY', 'NOODLES', 'HOTEL', 'PIZZA', 'GAMES', 'TATTOO', 'LIQUOR', 'DINER', 'ARCADE', 'MOTEL'];
  const neonMats = []; let wi = 0;
  for (const sd of [-1, 1]) {
    let z = Z0;
    while (z > Z1 + 2) {
      const w = 4.5 + r() * 3, h = 8 + r() * 9, fl = Math.round((h - 3.2) / 2.6), cols = Math.max(2, Math.round(w / 1.6)), wall = walls[Math.floor(r() * walls.length)];
      const ft = nightFacade(Math.floor(r() * 9999), wall, fl, cols); const wm = M({ color: wall, roughness: 0.9 }), fm = new THREE.MeshStandardMaterial({ map: ft, roughness: 0.85, emissive: '#ffffff', emissiveMap: ft, emissiveIntensity: 0.55 });
      const mats = [wm, wm, wm, wm, wm, wm]; mats[sd < 0 ? 0 : 1] = fm;
      const b = new THREE.Mesh(new THREE.BoxGeometry(3, h, w), mats); b.position.set(sd * 5.9, h / 2, z - w / 2); S.add(b);
      // ground-floor shopfront
      const fx = sd * 4.42, cz = z - w / 2, col = NEON[Math.floor(r() * NEON.length)], kind = r() < 0.28 ? 'shutter' : 'shop';
      const shop = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.8, 2.4), new THREE.MeshBasicMaterial({ map: shopTex(Math.floor(r() * 999), kind, kind === 'shop' ? (r() < 0.5 ? '#ffb070' : '#8fd8ff') : col), toneMapped: kind !== 'shop', color: kind === 'shop' ? '#d8c6c0' : '#8a8aa0' }));
      shop.position.set(fx - sd * 0.01, 1.32, cz); shop.rotation.y = -sd * Math.PI / 2; S.add(shop);
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.6, w - 0.6), M({ color: '#15141c', roughness: 0.5 })); frame.position.set(fx + sd * 0.03, 1.32, cz); S.add(frame); frame.scale.set(1, 1, 1); frame.material.transparent = false;
      shop.position.x = fx - sd * 0.04;
      if (kind === 'shop') { const aw = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, w - 0.5), M({ color: NEON[Math.floor(r() * 4)], roughness: 0.6 })); aw.position.set(fx - sd * 0.45, 2.75, cz); aw.rotation.z = sd * 0.28; S.add(aw); }
      // flat sign over the shop
      const word = words[wi++ % words.length], nm = new THREE.MeshBasicMaterial({ map: neonTex(word, col), toneMapped: false }); nm.userData.base = new THREE.Color('#ffffff'); nm.userData.col = col; neonMats.push(nm);
      const sg = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w - 1.2, 3.4), 0.8), nm); sg.position.set(fx - sd * 0.06, 3.35, cz); sg.rotation.y = -sd * Math.PI / 2; S.add(sg);
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 4.8), new THREE.MeshBasicMaterial({ map: glowTex(col), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0.55 }));
      gl.rotation.x = -Math.PI / 2; gl.position.set(sd * 2.2, 0.012, cz); S.add(gl); gl.material.userData.col = col; neonMats.push(gl.material);
      // vertical hanging sign on some buildings
      if (r() < 0.55) {
        const vw = words[wi++ % words.length].replace(' ', ''), vc = NEON[Math.floor(r() * NEON.length)];
        const vm = new THREE.MeshBasicMaterial({ map: neonTex(vw, vc, 160, 160 * Math.min(6, vw.length), { vertical: true }), toneMapped: false }); vm.userData.col = vc; neonMats.push(vm);
        const vh = 0.5 * Math.min(6, vw.length), vs = new THREE.Mesh(new THREE.BoxGeometry(0.7, vh, 0.1), vm); vs.position.set(fx - sd * 0.5, 4.6 + vh / 2, cz + w * 0.3); vs.rotation.y = Math.PI / 2; S.add(vs);
        const vg = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 3.6), new THREE.MeshBasicMaterial({ map: glowTex(vc), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0.35 })); vg.rotation.x = -Math.PI / 2; vg.position.set(sd * 1.6, 0.014, cz + w * 0.3); S.add(vg); vg.material.userData.col = vc; neonMats.push(vg.material);
      }
      // AC unit / pipes
      if (r() < 0.6) { const ac = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, 0.8), M({ color: '#8d8f9a', roughness: 0.5 })); ac.position.set(fx - sd * 0.25, 4 + r() * 4, cz - w * 0.25); S.add(ac); }
      z -= w + 0.05;
    }
  }
  U.neon = neonMats;
  // street lamps (warm) on the sidewalks, a few real point lights near the action
  U.lamps = [];
  for (const [lx, lz, live] of [[-3.5, 1.5, 1], [3.5, -6.5, 1], [-3.5, -16, 1], [3.5, 9.5, 1], [3.5, -28, 0], [-3.5, -40, 0], [3.5, 20, 0], [-3.5, -55, 0]]) {
    const g = new THREE.Group(); g.position.set(lx, 0.12, lz); S.add(g);
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 4.6, 10), M({ color: '#1b1c22', metalness: 0.6, roughness: 0.4 })), 0, 2.3, 0));
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.05), M({ color: '#1b1c22' })); arm.position.set(-Math.sign(lx) * 0.42, 4.55, 0); g.add(arm);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 10), new THREE.MeshBasicMaterial({ color: '#ffd59a', toneMapped: false })); head.position.set(-Math.sign(lx) * 0.82, 4.45, 0); g.add(head);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 4.5), new THREE.MeshBasicMaterial({ map: glowTex('#ffb36b'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0.5 }));
    pool.rotation.x = -Math.PI / 2; pool.scale.set(1, 0.5, 1); pool.position.set(lx - Math.sign(lx) * 0.9, 0.016, lz); S.add(pool);
    if (live) { const pl = new THREE.PointLight('#ffb36b', 9, 13, 1.6); pl.position.set(lx - Math.sign(lx) * 0.82, 4.3, lz); S.add(pl); U.lamps.push(pl); }
    U.lamps.push(head.material, pool.material);
  }
  // neon fill lights near the action (pink left, cyan right)
  const pink = new THREE.PointLight('#ff3d8b', 6, 10, 1.6); pink.position.set(-3.6, 3.2, -1.5); S.add(pink);
  const cyan = new THREE.PointLight('#3df2ff', 5, 10, 1.6); cyan.position.set(3.6, 3.0, 3.5); S.add(cyan);
  U.fill = [pink, cyan];
  // vending machine, trash bags, crates, bollards
  const vm = new THREE.Group(); vm.position.set(3.95, 0.12, -2.4); S.add(vm);
  vm.add(at(box(0.8, 1.85, 0.75, M({ color: '#d8dce6', roughness: 0.4 }), 0.03), 0, 0.93, 0));
  const vf = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 1.2), new THREE.MeshBasicMaterial({ map: T.label(128, 256, (x, W, H) => { x.fillStyle = '#e9f6ff'; x.fillRect(0, 0, W, H); for (let rr2 = 0; rr2 < 4; rr2++) for (let c = 0; c < 4; c++) { x.fillStyle = ['#e0403a', '#3a7be0', '#f2c230', '#30b070'][(rr2 + c) % 4]; x.fillRect(10 + c * 29, 14 + rr2 * 50, 20, 34); } }).texture, toneMapped: false }));
  vf.position.set(-0.41, 1.15, 0); vf.rotation.y = -Math.PI / 2; vm.add(vf);
  const vgl = new THREE.Mesh(new THREE.PlaneGeometry(2, 2.4), new THREE.MeshBasicMaterial({ map: glowTex('#bfe6ff'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0.4 })); vgl.rotation.x = -Math.PI / 2; vgl.position.set(2.9, 0.018, -2.4); S.add(vgl);
  const bagM = M({ color: '#111116', roughness: 0.25, clearcoat: 0.8 });
  for (const [bx, bz, s2] of [[-3.95, 4.6, 0.38], [-3.7, 4.2, 0.3], [-4.0, 3.8, 0.33], [4.0, 6.5, 0.35], [3.8, 6.9, 0.28]]) { const bg = new THREE.Mesh(new THREE.SphereGeometry(s2, 12, 10), bagM); bg.scale.set(1, 0.8, 1); bg.position.set(bx, 0.12 + s2 * 0.7, bz); S.add(bg); }
  for (const [cx, cz] of [[-3.9, -5.5], [-3.9, -6.2]]) S.add(at(box(0.6, 0.5, 0.6, M({ color: '#6b4a32', roughness: 0.8 })), cx, 0.37, cz));
  S.add(at(box(0.6, 0.5, 0.6, M({ color: '#5d402c', roughness: 0.8 })), -3.9, 0.87, -5.8, 0.3));
  // overhead cables
  const cabM = new THREE.MeshBasicMaterial({ color: '#07060c' });
  for (let k = 0; k < 7; k++) { const z = 14 - k * 9 + r() * 3, y = 6 + r() * 3; const c = new THREE.CatmullRomCurve3([new THREE.Vector3(-4.4, y, z), new THREE.Vector3(0, y - 0.9 - r(), z + (r() - 0.5) * 2), new THREE.Vector3(4.4, y + (r() - 0.5), z + (r() - 0.5) * 3)]); S.add(new THREE.Mesh(new THREE.TubeGeometry(c, 20, 0.015, 4), cabM)); }
  // far end: cross street, skyline, traffic
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(160, 60), new THREE.MeshBasicMaterial({ map: citySky(), fog: false, toneMapped: false })); sky.position.set(0, 22, Z1 - 30); S.add(sky);
  const skyT = new THREE.Mesh(new THREE.PlaneGeometry(14, LEN + 40), new THREE.MeshBasicMaterial({ color: '#0a0818', fog: false })); skyT.rotation.x = Math.PI / 2; skyT.position.set(0, 18, ZM); S.add(skyT);
  const cross = new THREE.Mesh(new THREE.BoxGeometry(40, 14, 2), [wm0(), wm0(), wm0(), wm0(), new THREE.MeshStandardMaterial({ map: nightFacade(55, '#2a2440', 4, 12), emissive: '#fff', emissiveMap: nightFacade(55, '#2a2440', 4, 12), emissiveIntensity: 0.6 }), wm0()]);
  cross.position.set(0, 7, Z1 - 14); S.add(cross);
  const crossRoad = new THREE.Mesh(new THREE.PlaneGeometry(60, 12), M({ color: '#2a2936', roughness: 0.3, clearcoat: 1 })); crossRoad.rotation.x = -Math.PI / 2; crossRoad.position.set(0, 0.001, Z1 - 6); S.add(crossRoad);
  // parked cars along both curbs (the standoff zone z in [-5, 6] stays clear for the fight cameras)
  const pcol = ['#1d2230', '#8a1424', '#d9dde3', '#2a4a7a', '#3b3b40', '#6b6f78', '#14161b', '#7a5a2a', '#f0f1f2', '#0f3b33'];
  const ptype = ['sedan', 'suv', 'hatch', 'sedan', 'suv', 'sedan', 'hatch'];
  const plate = () => { const L = 'ABCEHKMOPTXZ', c = () => L[Math.floor(r() * L.length)]; return c() + c() + '-' + String(100 + Math.floor(r() * 899)) + '-' + c() + c(); };
  // night paint: neon and lamps must show up in the clear coat (the set's environment is dim)
  const nightCar = (col, o) => { const c = car(col, { plate: plate(), ...o }); c.traverse(m => { const mm = m.material; for (const q of Array.isArray(mm) ? mm : mm ? [mm] : []) if (q.clearcoat !== undefined) q.envMapIntensity = (q.envMapIntensity ?? 1) * 4.5; }); return c; };
  let ci = 0;
  for (const [side, zs] of [[1, [9.5, 15.2, 21, -24, -31, -40, -48]], [-1, [12.5, 18.4, -11.2, -19, -29.5, -38, -52]]]) {
    for (const z of zs) {
      const c = nightCar(pcol[ci % pcol.length], { lightsOn: false, type: ptype[ci % ptype.length] }); ci++; c.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2; c.position.set(side * 2.15, 0, z); S.add(c);
    }
  }
  // skyline towers above the rooftops, a starry strip of sky between the buildings
  for (const sd of [-1, 1]) for (let k = 0; k < 7; k++) {
    const h = 26 + r() * 30, w = 8 + r() * 6, z = 20 - k * 15 - r() * 4, tex = nightFacade(Math.floor(r() * 9999), '#1c1830', Math.round(h / 3.5), 6);
    const tm = new THREE.MeshStandardMaterial({ color: '#2a2440', map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.7, roughness: 0.8 });
    const tw = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), tm); tw.position.set(sd * (14 + r() * 6), h / 2, z); S.add(tw);
    if (r() < 0.5) { const bl = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), new THREE.MeshBasicMaterial({ color: '#ff2a40', toneMapped: false })); bl.position.set(tw.position.x, h + 0.4, z); S.add(bl); }
  }
  skyT.material = new THREE.MeshBasicMaterial({ map: T.label(256, 2048, (x, W, H) => { const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#241a4a'); g.addColorStop(0.5, '#0b0a22'); g.addColorStop(1, '#241a4a'); x.fillStyle = g; x.fillRect(0, 0, W, H); const rr = T.rng(5); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(255,255,240,${rr() * 0.8})`; x.fillRect(rr() * W, rr() * H, 1.5, 1.5); } }).texture, fog: false, side: THREE.DoubleSide });
  skyT.scale.set(9, 1, 1); skyT.position.y = 62;
  // moving cars: headlight beams + glow, tail-light glow and long wet-road reflections of both
  const glowM = (col, op) => new THREE.MeshBasicMaterial({ map: glowTex(col), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: op });
  const lit = (col, type) => {
    const g = nightCar(col, { lightsOn: true, type });
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(8, 2.6), glowM('#fff1c8', 0.42)); beam.rotation.set(-Math.PI / 2, 0, Math.PI / 2); beam.position.set(6, 0.02, 0); g.add(beam);
    for (const sz of [-1, 1]) {
      const hl = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), glowM('#fff6e0', 0.9)); hl.position.set(2.36, 0.68, sz * 0.62); hl.rotation.y = Math.PI / 2; g.add(hl);
      const tl = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.5), glowM('#ff2030', 0.8)); tl.position.set(-2.36, 0.86, sz * 0.62); tl.rotation.y = -Math.PI / 2; g.add(tl);
      const rf = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 3.2), glowM('#fff1c8', 0.28)); rf.rotation.x = -Math.PI / 2; rf.rotation.z = Math.PI / 2; rf.position.set(3.6, 0.015, sz * 0.62); g.add(rf);
      const rr2 = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 2.4), glowM('#ff2030', 0.3)); rr2.rotation.x = -Math.PI / 2; rr2.rotation.z = Math.PI / 2; rr2.position.set(-3.4, 0.015, sz * 0.62); g.add(rr2);
    }
    return g;
  };
  const cars = [], tcol = ['#c9ccd4', '#8a1424', '#1d2230', '#e0b020', '#f2f2f2', '#2a4a7a', '#14161b', '#6b6f78'], ttyp = ['sedan', 'suv', 'hatch', 'sedan', 'suv', 'sedan', 'hatch', 'suv'];
  for (let i = 0; i < 8; i++) {
    const dir = i % 2 ? 1 : -1, g = lit(tcol[i], ttyp[i]); g.rotation.y = dir > 0 ? 0 : Math.PI;
    g.position.set(0, 0, Z1 - (dir > 0 ? 8.5 : 3.8)); S.add(g); cars.push({ g, dir, ph: i * 4.9 + (i % 3) * 1.7, speed: 8 + (i % 4) * 2.2 });
  }
  // a car that drives down the street itself (shot key driveBy: { x, z0, speed, dir }), parked out of sight otherwise
  const dv = lit('#d9dde3', 'sedan'); dv.visible = false; S.add(dv);
  // light: dark blue night + mood lights
  const hemi = new THREE.HemisphereLight('#5560b0', '#1a1020', 0.9); S.add(hemi);
  const moon = new THREE.DirectionalLight('#8090ff', 0.6); moon.position.set(-6, 14, 8); S.add(moon);
  const red = new THREE.DirectionalLight('#ff2440', 0); red.position.set(0, 3, -12); S.add(red);
  S.fog = new THREE.Fog('#1a1430', 14, 75);
  U.bg = '#0d0a1c'; U.exposure = 1.0; U.toonTint = '#d9d4f2';
  U.update = (t, shot, lt) => {
    for (const c of cars) { const u = ((t * c.speed + c.ph * 10) % 80) - 40; c.g.position.x = c.dir * u; }
    const d = shot?.driveBy;
    if (d) { const dir = d.dir ?? 1; dv.position.set(d.x ?? -1.6, 0, (d.z0 ?? -40) + dir * (d.speed ?? 11) * lt); dv.rotation.y = dir > 0 ? -Math.PI / 2 : Math.PI / 2; dv.visible = true; } else dv.visible = false;
  };
  U.setMood = k => {
    if (U._mood === k) return; U._mood = k;
    for (const l of U.lamps) { if (l.isLight) l.intensity = 9 * (1 - 0.8 * k); else if (l.opacity !== undefined && l.transparent) l.opacity = 0.5 * (1 - 0.7 * k); else l.color?.set(k > 0.5 ? '#ff9a6a' : '#ffd59a'); }
    for (const m of U.neon) { const keep = m.userData.col === '#ff4b4b' || m.userData.col === '#ff3d8b'; const v = keep ? 1 : 1 - 0.75 * k; if (m.transparent) m.opacity = (m.userData.op0 ??= m.opacity) * v; else m.color.setScalar(v); }
    pink.intensity = 6 * (1 + 0.6 * k); cyan.intensity = 5 * (1 - 0.8 * k);
    hemi.intensity = 0.9 * (1 - 0.6 * k); hemi.color.set(k > 0.5 ? '#6a2a50' : '#5560b0'); moon.intensity = 0.6 * (1 - k);
    red.intensity = 2.6 * k; S.fog.color.set(k > 0.5 ? '#1c0612' : '#1a1430'); S.fog.near = 14 - 8 * k; S.fog.far = 75 - 40 * k;
    S.background.set(k > 0.5 ? '#0c0308' : '#0d0a1c');
  };
  function wm0() { return M({ color: '#241f33', roughness: 0.9 }); }
  return S;
}
