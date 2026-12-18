// A modern sedan for the night city (taxi + traffic), closer to a game-engine car than a toy:
// a lofted, sculpted body (rounded plan view, tumblehome, shoulder line, real wheel arches),
// a separate greenhouse (glass, pillars, roof), LED light strips, alloy wheels with brakes,
// door seams / rocker / taxi livery painted into a body texture, and a soft contact shadow.
// Same size and userData as sets.js car() so the taxi interior, cameras and setInterior keep working.
import * as THREE from 'three';
import * as T from './textures.js';
import { addInterior } from './sets.js';

const M = o => new THREE.MeshPhysicalMaterial(o);
const HL = 2.36, W2 = 0.92, XW = 1.38, RW = 0.35, ARCH = 0.43, ZW = 0.8;
const XG0 = -1.92, XG1 = 1.06;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

function spline(pts) { // Catmull-Rom over x-sorted points
  return x => {
    if (x <= pts[0][0]) return pts[0][1]; if (x >= pts[pts.length - 1][0]) return pts[pts.length - 1][1];
    let i = 0; while (x > pts[i + 1][0]) i++;
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], t = (x - x0) / (x1 - x0), h = x1 - x0;
    const m = k => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); };
    const m0 = m(i) * h, m1 = m(i + 1) * h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * m1;
  };
}
const topY = spline([[-2.36, 0.62], [-2.3, 0.84], [-2.16, 0.97], [-1.9, 1.01], [-0.5, 1.0], [1.06, 0.975], [1.6, 0.925], [2.12, 0.855], [2.3, 0.74], [2.36, 0.56]]);
const botBase = spline([[-2.36, 0.45], [-2.2, 0.31], [2.2, 0.29], [2.36, 0.45]]);
const roofY = spline([[-1.98, 0.99], [-1.72, 1.15], [-1.25, 1.45], [-0.9, 1.55], [-0.2, 1.575], [0.15, 1.56], [0.55, 1.37], [1.1, 0.96]]);
const botY = x => { let y = botBase(x); for (const xw of [XW, -XW]) { const d = Math.abs(x - xw); if (d < ARCH) y = Math.max(y, RW + 0.005 + Math.sqrt(ARCH * ARCH - d * d)); } return y; };
const halfW = x => W2 * Math.pow(1 - Math.pow(Math.min(1, Math.abs(x) / 2.42), 6), 1 / 6);

// right half of a body cross-section: rounded rectangle (bottom center -> side -> shoulder -> top center), resampled by arc length
function bodyRing(x, K) {
  const yb = botY(x), yt = topY(x), w = halfW(x), H = yt - yb;
  const rb = Math.min(0.09, H * 0.3), rty = Math.min(0.2, H * 0.55), rtz = 0.3;
  const P = [];
  P.push([0, yb]); P.push([w - rb, yb]);
  for (let k = 1; k <= 6; k++) { const a = -Math.PI / 2 + k / 6 * Math.PI / 2; P.push([w - rb + Math.cos(a) * rb, yb + rb + Math.sin(a) * rb]); }
  P.push([w, yt - rty]);
  for (let k = 1; k <= 10; k++) { const a = k / 10 * Math.PI / 2; P.push([w - rtz + Math.cos(a) * rtz, yt - rty + Math.sin(a) * rty]); }
  P.push([0, yt + 0.025]);
  const out = resample(P, K);
  // tumblehome above the waist, a crisp shoulder line that catches the light
  const ym = yb + H * 0.45;
  return out.map(([z, y]) => [z * (1 - 0.055 * clamp((y - ym) / (yt - ym), 0, 1)) * (1 + 0.012 * Math.exp(-Math.pow((y - 0.8) / 0.035, 2))), y]);
}
function resample(P, K) {
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const tot = L[L.length - 1], out = [];
  for (let k = 0; k < K; k++) { const s = k / (K - 1) * tot; let i = 1; while (i < L.length - 1 && L[i] < s) i++; const f = (s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]); out.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * f, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * f]); }
  return out;
}
// z of the body side at height y for station x (for placing lights, handles, mirrors on the surface)
export function surfaceZ(x, y) { const r = bodyRing(x, 60); let best = r[0], d = 9; for (const p of r) { if (Math.abs(p[1] - y) < d && p[0] > 0.05) { d = Math.abs(p[1] - y); best = p; } } return best[0]; }

// loft helper: rings[i] = array of [x,y,z] (same count). Builds a strip mesh (both halves supplied separately).
function loft(rings, uvOf, groupOf, ngroups) {
  const n = rings.length, k = rings[0].length, pos = [], uv = [], idx = Array.from({ length: ngroups }, () => []);
  for (const r of rings) for (const p of r) { pos.push(p[0], p[1], p[2]); const t = uvOf(p); uv.push(t[0], t[1]); }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < k - 1; j++) {
    const a = i * k + j, b = (i + 1) * k + j, c = (i + 1) * k + j + 1, d = i * k + j + 1, g = groupOf(i, j);
    if (g < 0) continue; idx[g].push(a, b, d, b, c, d);
  }
  const base = new THREE.BufferGeometry(); base.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); base.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return idx.map(ix => { const g = base.clone(); g.setIndex(ix); g.computeVertexNormals(); return g; });
}

// body texture: white base (tinted by the paint colour), rocker and lower bumpers, door seams, handles; taxi livery
const texCache = {};
function bodyTexture(taxi) {
  const key = taxi ? 'taxi' : 'plain'; if (texCache[key]) return texCache[key];
  const c = T.canvas(2048, 1024), x = c.getContext('2d'), S = 2048 / (2 * HL);
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 2048, 1024);
  for (const side of [1, -1]) {
    x.save();
    if (side > 0) x.setTransform(S, 0, 0, -512, HL * S, 1024 + 0.2 * 512); else x.setTransform(-S, 0, 0, 512, HL * S, -0.2 * 512);
    // in this frame: a = metres toward the viewer's right, b = height (m). Right side: a = x. Left side: a = -x.
    const A = xx => side > 0 ? xx : -xx;
    x.fillStyle = '#1b1c1f'; x.fillRect(-HL, 0.0, 2 * HL, 0.375);                       // rocker / underside
    for (const [x0, h] of [[2.0, 0.47], [-2.02, 0.5]]) { x.beginPath(); x.moveTo(A(x0 + Math.sign(x0) * 0.4), 0); x.lineTo(A(x0), 0); x.lineTo(A(x0), 0.3); x.quadraticCurveTo(A(x0), h - 0.06 * 0 , A(x0 + Math.sign(x0) * 0.1), h); x.lineTo(A(x0 + Math.sign(x0) * 0.4), h); x.closePath(); x.fill(); }  // lower bumpers
    x.strokeStyle = 'rgba(20,20,24,.75)'; x.lineWidth = 0.006;
    for (const sx of [1.0, -0.42, -1.6]) { x.beginPath(); x.moveTo(A(sx), 0.38); x.lineTo(A(sx), 0.985); x.stroke(); }
    x.beginPath(); x.moveTo(A(1.0), 0.385); x.lineTo(A(-1.6), 0.385); x.stroke();
    x.fillStyle = 'rgba(25,25,28,.85)'; for (const hx of [0.32, -0.95]) x.fillRect(A(hx) - 0.08, 0.875, 0.16, 0.028);
    if (taxi) {
      const a0 = Math.min(A(1.75), A(-1.95)), a1 = Math.max(A(1.75), A(-1.95)), sq = 0.045;
      for (let i = 0; a0 + i * sq < a1; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#111' : '#ffffff'; x.fillRect(a0 + i * sq, 0.63 + j * sq, sq, sq); }
      const text = (str, a, b, px, font) => { x.save(); x.translate(a, b); x.scale(1 / S, -1 / 512); x.fillStyle = '#111'; x.font = font; x.textAlign = 'center'; x.fillText(str, 0, 0); x.restore(); };
      text('777', A(0.45), 0.43, 0, '900 92px Montserrat, sans-serif');
      text('TAXI  ტაქსი', A(-0.95), 0.5, 0, '800 52px Montserrat, sans-serif');
      text('₾1 / კმ', A(-0.95), 0.43, 0, '700 30px Montserrat, sans-serif');
    }
    x.restore();
  }
  const t = T.tex(c, { aniso: 8 }); return texCache[key] = t;
}

const shadowTex = (() => { let t; return () => t ??= (() => { const c = T.canvas(256, 128), x = c.getContext('2d'); const g = x.createRadialGradient(128, 64, 8, 128, 64, 124); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(0.6, 'rgba(0,0,0,.4)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.save(); x.scale(1, 0.5); x.translate(0, 64); x.fillStyle = g; x.fillRect(0, -64, 256, 256); x.restore(); return T.tex(c); })(); })();

function wheel(side, rimM, tireM, discM, caliperM, darkM) {
  const g = new THREE.Group();
  const prof = [[0.215, -0.115], [0.29, -0.122], [0.33, -0.112], [0.35, -0.085], [0.352, 0], [0.35, 0.085], [0.33, 0.112], [0.29, 0.122], [0.215, 0.115]].map(([r, y]) => new THREE.Vector2(r, y));
  const tire = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), tireM); tire.rotation.x = Math.PI / 2; tire.castShadow = true; g.add(tire);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.218, 0.218, 0.2, 32, 1, true), darkM); barrel.rotation.x = Math.PI / 2; g.add(barrel);
  const back = new THREE.Mesh(new THREE.CircleGeometry(0.218, 32), darkM); back.position.z = -0.06 * side; back.rotation.y = side > 0 ? 0 : Math.PI; g.add(back);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.025, 32), discM); disc.rotation.x = Math.PI / 2; disc.position.z = 0.01 * side; g.add(disc);
  const cal = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.07, 0.05), caliperM); cal.position.set(-0.11, 0.1, 0.035 * side); cal.rotation.z = 0.8; g.add(cal);
  const face = 0.085 * side;
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.212, 0.012, 8, 40), rimM); lip.position.z = face; g.add(lip);
  for (let k = 0; k < 10; k++) { // five double spokes
    const a = (Math.floor(k / 2) / 5) * Math.PI * 2 + (k % 2 ? 0.13 : -0.13);
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.17, 0.025), rimM); sp.position.set(Math.cos(a + Math.PI / 2) * 0.12, Math.sin(a + Math.PI / 2) * 0.12, face); sp.rotation.z = a; g.add(sp);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.03, 20), rimM); hub.rotation.x = Math.PI / 2; hub.position.z = face; g.add(hub);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.032, 16), darkM); cap.rotation.x = Math.PI / 2; cap.position.z = face + 0.004 * side; g.add(cap);
  return g;
}

function tube(points, r, m, closed = false) { return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(...p))), Math.max(8, points.length * 4), r, 8, closed), m); }

export function sedan(color = '#c8ccd2', opts = {}) {
  const g = new THREE.Group(), taxi = !!opts.taxi;
  const paint = M({ color, map: bodyTexture(taxi), metalness: taxi ? 0.08 : 0.45, roughness: taxi ? 0.3 : 0.26, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.5 });
  if (taxi) { paint.emissive = new THREE.Color('#3a2a00'); paint.emissiveMap = paint.map; }
  const glass = M({ color: '#0a1016', metalness: 0.15, roughness: 0.03, transparent: true, opacity: opts.interior ? 0.12 : 0.8, envMapIntensity: 2.4, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  const black = M({ color: '#111214', metalness: 0.2, roughness: 0.22, clearcoat: 0.8 });
  const chrome = M({ color: '#e3e7ec', metalness: 1, roughness: 0.12 });
  const matte = M({ color: '#0c0c0d', roughness: 0.9 });

  // ---- lower body: right and left halves
  const xs = []; for (let x = -2.3; x <= 2.3001; x += 0.03) xs.push(+x.toFixed(4));
  const K = 30;
  const ringsFor = sgn => {
    const R = [];
    const ring = x => bodyRing(x, K).map(([z, y]) => [x, y, sgn * z]);
    // rounded end caps: rings shrink toward their centre
    const cap = (x0, dir) => { const base = ring(x0), yc = (botY(x0) + topY(x0)) / 2, out = []; for (let k = 6; k >= 1; k--) { const a = k / 6 * Math.PI / 2, s = Math.cos(a), dx = Math.sin(a) * 0.06 * dir; out.push(base.map(([x, y, z]) => [x + dx, yc + (y - yc) * s, z * s])); } return out; };
    R.push(...cap(xs[0], -1)); for (const x of xs) R.push(ring(x)); R.push(...cap(xs[xs.length - 1], 1).reverse());
    return sgn > 0 ? R : R.reverse();
  };
  const uvBody = sgn => p => [(p[0] + HL) / (2 * HL), sgn > 0 ? (p[1] - 0.2) * 0.5 : 1 - (p[1] - 0.2) * 0.5];
  const bodyGeos = [1, -1].map(s => loft(ringsFor(s), uvBody(s), () => 0, 1)[0]);
  const body = new THREE.Group(); for (const bg of bodyGeos) { const m = new THREE.Mesh(bg, paint); m.castShadow = true; m.receiveShadow = true; body.add(m); }
  g.add(body); g.userData.lower = body;

  // ---- greenhouse: glass, black pillars and trim, painted roof
  const gx = []; for (let x = XG0; x <= XG1 + 1e-4; x += 0.035) gx.push(x);
  const KS = 6, KC = 6, KT = 5;
  const ghRing = (x, sgn) => {
    const yB = topY(x) - 0.012, yR = Math.max(yB + 0.002, roofY(x)), H = yR - yB, wb = halfW(x) - 0.1, wt = Math.min(wb, 0.66);
    const rc = Math.min(0.09, H * 0.45), rcz = Math.min(0.22, wt * 0.5), P = [];
    for (let k = 0; k < KS; k++) { const s = k / (KS - 1); P.push([wb + (wt - wb) * s, yB + (yR - rc - yB) * s]); }
    for (let k = 1; k <= KC; k++) { const a = k / KC * Math.PI / 2; P.push([wt - rcz + Math.cos(a) * rcz, yR - rc + Math.sin(a) * rc]); }
    for (let k = 1; k <= KT; k++) { const s = k / KT; P.push([(wt - rcz) * (1 - s), yR + 0.012 * s]); }
    return P.map(([z, y]) => [x, y, sgn * z]);
  };
  const roofZone = x => x > -0.95 && x < 0.12;
  const ghGroup = (x, j) => { // 0 glass, 1 black, 2 paint
    if (j < 1) return 1;                                   // beltline trim
    if (j < KS - 1) { if ((x > -0.52 && x < -0.38) || x < -1.6) return x < -1.6 ? 2 : 1; return 0; }   // side windows, B pillar, C pillar
    if (j === KS - 1) return 1;                            // window frame top
    if (j < KS - 1 + KC) return roofZone(x) ? 2 : 1;       // roof edge / A & C pillars
    return roofZone(x) ? 2 : 0;                            // roof / windshield / rear window
  };
  const ghMeshes = { 0: [], 1: [], 2: [] };
  for (const sgn of [1, -1]) {
    let rings = gx.map(x => ghRing(x, sgn)); if (sgn < 0) rings = rings.reverse();
    const geos = loft(rings, () => opts.roof === 'black' ? [0, 0] : [0.5, 0.5], (i, j) => ghGroup(rings[i][0][0], j), 3);
    geos.forEach((ge, k) => ghMeshes[k].push(ge));
  }
  const mk = (geos, m) => { const grp = new THREE.Group(); for (const ge of geos) { const me = new THREE.Mesh(ge, m); me.castShadow = m !== glass; grp.add(me); } g.add(grp); return grp; };
  const gh = mk(ghMeshes[0], glass); gh.children.forEach(c => c.renderOrder = 2);
  g.userData.glass = { material: glass }; g.userData.glassMesh = gh; g.userData.glassMat = glass; g.userData.glassOpacity = opts.interior ? 0.72 : 0.8;
  mk(ghMeshes[1], black.clone()).children.forEach(c => c.material.side = THREE.DoubleSide);
  g.userData.roof = mk(ghMeshes[2], paint);

  // ---- wheels, liners, brakes
  const rimM = M({ color: '#d4d8de', metalness: 0.55, roughness: 0.28, clearcoat: 0.6 }), tireM = M({ color: '#161617', roughness: 0.82 }), discM = M({ color: '#6d6f73', metalness: 0.9, roughness: 0.35 }), calM = M({ color: taxi ? '#2a2a2c' : '#a51d1d', roughness: 0.4 });
  g.userData.wheels = [];
  for (const x of [XW, -XW]) for (const s of [1, -1]) {
    const w = wheel(s, rimM, tireM, discM, calM, matte); w.position.set(x, RW, s * ZW); g.add(w); g.userData.wheels.push(w);
    const liner = new THREE.Mesh(new THREE.CylinderGeometry(ARCH - 0.02, ARCH - 0.02, 0.34, 24, 1, true, -Math.PI / 2, Math.PI), matte); liner.material.side = THREE.DoubleSide; liner.rotation.x = -Math.PI / 2; liner.position.set(x, RW + 0.005, s * (ZW - 0.06)); g.add(liner);
  }

  // ---- lights
  const head = M({ color: '#ffffff', emissive: '#fff4dc', emissiveIntensity: opts.lightsOn ? 3.2 : 0.8, roughness: 0.1 });
  const drl = M({ color: '#ffffff', emissive: '#dff1ff', emissiveIntensity: 2.5, roughness: 0.1 });
  const tail = M({ color: '#5a0808', emissive: '#ff1a1a', emissiveIntensity: opts.lightsOn ? 2.6 : 0.6, roughness: 0.2 });
  for (const s of [1, -1]) {
    const hp = [], dp = [], hous = [];
    for (let k = 0; k <= 6; k++) { const x = 1.98 + k * 0.05, y = 0.765 - k * 0.006; const z = surfaceZ(Math.min(x, 2.3), y); hp.push([x, y, s * (z + 0.006)]); hous.push([x - 0.005, y + 0.004, s * (z + 0.002)]); }
    for (let k = 0; k <= 6; k++) { const x = 2.02 + k * 0.045, y = 0.715 - k * 0.004; dp.push([x, y, s * (surfaceZ(Math.min(x, 2.3), y) + 0.006)]); }
    g.add(tube(hous, 0.045, black)); g.add(tube(hp, 0.028, head)); g.add(tube(dp, 0.009, drl));
  }
  { // full-width rear light bar wrapping the tail
    const pts = [];
    for (let k = 0; k <= 5; k++) { const x = -1.98 - k * 0.064; pts.push([x, 0.8, surfaceZ(Math.max(x, -2.3), 0.8) + 0.006]); }
    for (let k = 1; k <= 6; k++) { const z = 0.55 - k * (1.1 / 7); pts.push([-2.348, 0.8, z]); }
    for (let k = 5; k >= 0; k--) { const x = -1.98 - k * 0.064; pts.push([x, 0.8, -(surfaceZ(Math.max(x, -2.3), 0.8) + 0.006)]); }
    g.add(tube(pts, 0.022, tail));
  }
  // grille, intake, plates
  const grille = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.7, 6, 12), black); grille.rotation.x = Math.PI / 2; grille.scale.set(0.5, 1, 1); grille.position.set(2.335, 0.6, 0); g.add(grille);
  const bar = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.66, 4, 8), chrome); bar.rotation.x = Math.PI / 2; bar.position.set(2.37, 0.6, 0); g.add(bar);
  const intake = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.9, 6, 12), matte); intake.rotation.x = Math.PI / 2; intake.scale.set(0.5, 1, 1); intake.position.set(2.33, 0.4, 0); g.add(intake);
  const plateT = T.label(260, 60, (x, w, h) => { x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#1d4ed8'; x.fillRect(0, 0, 26, h); x.fillStyle = '#fff'; x.font = '700 14px sans-serif'; x.fillText('GE', 3, 38); x.fillStyle = '#111'; x.font = '800 40px Montserrat, sans-serif'; x.fillText(opts.plate ?? 'TX-777-TX', 36, 45); x.strokeStyle = '#111'; x.lineWidth = 3; x.strokeRect(1, 1, w - 2, h - 2); }).texture;
  const plateM = new THREE.MeshStandardMaterial({ map: plateT, roughness: 0.4 });
  for (const [px, py, ry] of [[2.385, 0.43, Math.PI / 2], [-2.37, 0.58, -Math.PI / 2]]) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.12), plateM); pl.position.set(px, py, 0); pl.rotation.y = ry; g.add(pl); }
  // mirrors with indicator, flush handles are in the texture
  for (const s of [1, -1]) {
    const mg = new THREE.Group(); mg.position.set(0.86, 1.04, s * 0.97); g.add(mg);
    const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), paint); shell.scale.set(0.11, 0.065, 0.1); mg.add(shell);
    const fc = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), black); fc.scale.set(0.1, 0.06, 0.09); fc.rotation.z = Math.PI / 2; fc.position.x = -0.012; mg.add(fc);
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.03, 0.08), black); stalk.position.set(0.0, -0.035, -s * 0.07); mg.add(stalk);
    const ind = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.01, 0.006), M({ color: '#ffae00', emissive: '#ff9a00', emissiveIntensity: 1.2 })); ind.position.set(0.04, -0.02, s * 0.1); mg.add(ind);
  }
  // shark-fin antenna
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.09, 4), black); fin.scale.set(2.2, 1, 0.6); fin.position.set(-0.95, 1.6, 0); g.add(fin);
  // something inside, so the tinted glass is not empty
  if (!opts.interior) {
    const inner = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.5, 1.5), matte); inner.position.set(-0.4, 0.92, 0); g.add(inner);
    for (const s of [1, -1]) { const hr = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 0.28), matte); hr.position.set(-0.62, 1.28, s * 0.4); g.add(hr); }
  }
  // contact shadow
  const cs = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 2.5), new THREE.MeshBasicMaterial({ map: shadowTex(), transparent: true, depthWrite: false, opacity: 0.9 })); cs.rotation.x = -Math.PI / 2; cs.position.y = 0.012; g.add(cs);
  if (opts.interior) addInterior(g, 1.84, { linerL: 1.12, linerW: 1.2, linerX: -0.4, linerY: 1.505 });
  return g;
}
