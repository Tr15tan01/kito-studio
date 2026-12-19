// Realistic car body: a lofted sedan shell (smooth plan + side profile, flat hood, tight shoulders,
// cut wheel arches), a greenhouse with real pillars and tinted glass, alloy wheels with brake discs,
// lights with emissive LED strips, panel seams, mirrors, trims and a soft contact shadow.
// Local frame (same as the old car, so interiors and cameras keep working): +x = front, y up,
// driver on the -z side, length 4.64 m, width 1.86 m, roof 1.62 m.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const XR = -2.32, XF = 2.32, WH = 0.93, NT = 7, NB = 6, WX = [1.38, -1.36], WY = 0.35, RA = 0.43;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

function prof(pts) {
  const s = new THREE.SplineCurve(pts.map(p => new THREE.Vector2(p[0], p[1]))).getPoints(600).sort((a, b) => a.x - b.x);
  return x => {
    if (x <= s[0].x) return s[0].y; if (x >= s[s.length - 1].x) return s[s.length - 1].y;
    let lo = 0, hi = s.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (s[m].x <= x) lo = m; else hi = m; }
    const a = s[lo], b = s[hi]; return a.y + (b.y - a.y) * (x - a.x) / ((b.x - a.x) || 1);
  };
}
const TOP = prof([[-2.32, 0.86], [-2.25, 0.97], [-2.08, 1.025], [-1.5, 1.035], [-0.4, 1.02], [0.6, 1.0], [1.2, 0.955], [1.7, 0.885], [2.05, 0.83], [2.24, 0.76], [2.32, 0.62]]);
const BOT = prof([[-2.32, 0.46], [-2.22, 0.31], [-1.95, 0.245], [1.95, 0.245], [2.2, 0.29], [2.32, 0.4]]);
const ROOF = prof([[1.22, 0.955], [1.0, 1.1], [0.6, 1.33], [0.2, 1.51], [-0.15, 1.605], [-0.6, 1.625], [-1.1, 1.6], [-1.5, 1.47], [-1.8, 1.25], [-2.04, 1.03]]);
function width(x) {
  const ef = 0.34, er = 0.26;
  const u = x > XF - ef ? (x - (XF - ef)) / ef : x < XR + er ? ((XR + er) - x) / er : 0;
  return WH * Math.pow(Math.max(0, 1 - Math.pow(clamp(u, 0, 1), 2.6)), 1 / 2.6) * (1 - 0.035 * Math.max(0, x - 1.0) / 1.3);
}
const arch = x => { let y = -9; for (const wx of WX) { const d = Math.abs(x - wx); if (d < RA) y = Math.max(y, WY + Math.sqrt(RA * RA - d * d)); } return y; };
// half-width of the lower body at height y (outer surface)
export function zAt(x, y) {
  const top = TOP(x), bot = BOT(x), yc = (top + bot) / 2, hh = (top - bot) / 2, t = clamp((y - yc) / hh, -1, 1);
  const n = t > 0 ? NT : NB;
  return width(x) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), n)), 1 / n) * (1 - 0.045 * sstep(0, 1, t));
}
export const carTop = TOP;

// ---------------------------------------------------------------- geometry (built once, shared)
let GEO = null;
function buildGeo() {
  // ---- lower body: lofted superellipse sections, cos-spaced so the nose and tail are smooth
  const NS = 220, NR = 96, pos = [], uv = [], idx = [], clampY = [];
  for (let i = 0; i <= NS; i++) {
    const x = (XR + XF) / 2 - (XF - XR) / 2 * Math.cos(Math.PI * i / NS);
    const top = TOP(x), bot = BOT(x), yc = (top + bot) / 2, hh = (top - bot) / 2, w = width(x), ay = arch(x);
    for (let j = 0; j <= NR; j++) {
      const th = -Math.PI / 2 + j / NR * Math.PI * 2, c = Math.cos(th), s = Math.sin(th);
      const n = s > 0 ? NT : NB;
      const t = Math.sign(s) * Math.pow(Math.abs(s), 2 / n);
      let y = yc + hh * t, z = w * Math.sign(c) * Math.pow(Math.abs(c), 2 / n) * (1 - 0.045 * sstep(0, 1, t));
      pos.push(x, y, z); clampY.push(Math.max(y, ay)); uv.push((x - XR) / (XF - XR), (y - 0.2) / 0.9);
    }
  }
  const C = NR + 1;
  for (let i = 0; i < NS; i++) for (let j = 0; j < NR; j++) { const a = i * C + j, b = a + C; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const lower = new THREE.BufferGeometry();
  lower.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); lower.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); lower.setIndex(idx);
  lower.computeVertexNormals();
  { const k = (NS / 2) * C + Math.round(NR / 4), n = lower.attributes.normal; if (n.getZ(k) < 0) { const ix = lower.index.array; for (let q = 0; q < ix.length; q += 3) { const tmp = ix[q + 1]; ix[q + 1] = ix[q + 2]; ix[q + 2] = tmp; } lower.computeVertexNormals(); } }
  // arches are cut after the normals are computed, so the fenders keep smooth shading
  { const P = lower.attributes.position, N = lower.attributes.normal;
    for (let i = 0; i <= NS; i++) for (const [j0, j1, dj] of [[0, NR / 2, 1], [NR, NR / 2, -1]]) {
      let src = -1; for (let j = j0; j !== j1; j += dj) { const k = i * C + j; if (clampY[k] <= P.getY(k) + 1e-6) { src = k; break; } }
      if (src < 0) continue;
      for (let j = j0; j !== j1; j += dj) { const k = i * C + j; if (k === src) break; N.setXYZ(k, N.getX(src), N.getY(src), N.getZ(src)); }
    }
    for (let k = 0; k < P.count; k++) { P.setY(k, clampY[k]); lower.attributes.uv.setY(k, (clampY[k] - 0.2) / 0.9); } }

  // ---- greenhouse: glass + pillars + roof, crisp material borders on exact slice/ring nodes
  const xsSet = new Set(); for (let i = 0; i <= 110; i++) xsSet.add(+(1.22 - i / 110 * 3.26).toFixed(4));
  for (const b of [0.03, -0.5, -0.64, -1.3, -1.47, 1.04]) xsSet.add(b);
  const xs = [...xsSet].sort((a, b) => b - a);
  const qs = []; for (let i = 0; i <= 10; i++) qs.push(i / 10 * 0.5); for (let i = 1; i <= 4; i++) qs.push(0.5 + i / 4 * 0.12); for (let i = 1; i <= 16; i++) qs.push(0.62 + i / 16 * 0.38);
  if (!qs.includes(0.05)) qs.splice(1, 0, 0.05); qs.sort((a, b) => a - b);
  const ring = []; for (const q of qs) ring.push([q, 1]); for (let i = qs.length - 2; i >= 0; i--) ring.push([qs[i], -1]);
  const gp = [], gIdx = [[], [], []];
  for (const x of xs) {
    const y0 = TOP(x) - 0.012, h = Math.max(0.004, ROOF(x) - y0), zb = zAt(x, y0) - 0.012;
    const zr = zb - (zb - 0.66) * clamp(h / 0.42, 0, 1), cr = Math.min(0.08, h * 0.5), hs = h - cr;
    for (const [q, sd] of ring) {
      let y, z;
      if (q <= 0.55) { const k = q / 0.55; z = zb + (zr - zb) * k; y = y0 + hs * k; }
      else { const ph = (q - 0.55) / 0.45 * Math.PI / 2; z = zr * Math.pow(Math.cos(ph), 2 / 3); y = y0 + hs + cr * Math.pow(Math.sin(ph), 2 / 3); }
      gp.push(x, y, z * sd);
    }
  }
  const R = ring.length;
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < R - 1; j++) {
    const xm = (xs[i] + xs[i + 1]) / 2, qm = Math.min((ring[j][0] + ring[j + 1][0]) / 2, 1);
    let m = 0; // 0 glass, 1 paint, 2 black
    if (qm > 0.62) m = (xm > 0.03 || xm < -1.3) ? 0 : 1;
    else if (qm > 0.5) m = 1;
    else if (xm < -0.5 && xm > -0.64) m = 2;
    else if (xm < -1.47) m = 1;
    else if (qm < 0.05) m = 2;
    const a = i * R + j, b = a + R; gIdx[m].push(a, b, a + 1, a + 1, b, b + 1);
  }
  const green = new THREE.BufferGeometry(); green.setAttribute('position', new THREE.Float32BufferAttribute(gp, 3));
  const all = [...gIdx[0], ...gIdx[1], ...gIdx[2]]; green.setIndex(all);
  green.addGroup(0, gIdx[0].length, 0); green.addGroup(gIdx[0].length, gIdx[1].length, 1); green.addGroup(gIdx[0].length + gIdx[1].length, gIdx[2].length, 2);
  green.computeVertexNormals();

  // ---- decals (front & rear fascia) copied from the body surface, lifted along the normals
  const decal = (pred, uvf, lift = 0.0035) => {
    const P = lower.attributes.position, N = lower.attributes.normal, ix = lower.index.array, op = [], on = [], ou = [];
    const v = new THREE.Vector3(), fn = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), Cc = new THREE.Vector3();
    for (let q = 0; q < ix.length; q += 3) {
      A.fromBufferAttribute(P, ix[q]); B.fromBufferAttribute(P, ix[q + 1]); Cc.fromBufferAttribute(P, ix[q + 2]);
      const cen = A.clone().add(B).add(Cc).divideScalar(3); fn.subVectors(B, A).cross(v.subVectors(Cc, A)).normalize();
      if (!pred(cen, fn)) continue;
      for (const k of [ix[q], ix[q + 1], ix[q + 2]]) {
        v.fromBufferAttribute(P, k); const nn = new THREE.Vector3().fromBufferAttribute(N, k);
        op.push(v.x + nn.x * lift, v.y + nn.y * lift, v.z + nn.z * lift); on.push(nn.x, nn.y, nn.z); const [u, w] = uvf(v); ou.push(u, w);
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(op, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(on, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(ou, 2)); return g;
  };
  const front = decal((c, n) => c.x > 1.8 && n.x > 0.4 && c.y > 0.25 && c.y < 0.86, v => [(v.z + 0.95) / 1.9, (v.y - 0.2) / 0.7]);
  const rear = decal((c, n) => c.x < -1.8 && n.x < -0.4 && c.y > 0.25 && c.y < 1.0, v => [(v.z + 0.95) / 1.9, (v.y - 0.2) / 0.8]);

  // ---- wheel parts
  const tire = new THREE.LatheGeometry([[0.236, -0.108], [0.27, -0.118], [0.318, -0.114], [0.337, -0.092], [0.343, -0.04], [0.344, 0], [0.343, 0.04], [0.337, 0.092], [0.318, 0.114], [0.27, 0.118], [0.236, 0.108]].map(p => new THREE.Vector2(p[0], p[1])), 64);
  tire.rotateX(Math.PI / 2);
  const face = new THREE.Shape(); face.absarc(0, 0, 0.232, 0, Math.PI * 2, false);
  const NSP = 10;
  for (let k = 0; k < NSP; k++) { // holes between twin spokes
    const a0 = k / NSP * Math.PI * 2 + (k % 2 ? 0.07 : 0.16), a1 = (k + 1) / NSP * Math.PI * 2 - (k % 2 ? 0.16 : 0.07);
    const hole = new THREE.Path(); const r0 = 0.085, r1 = 0.205;
    hole.moveTo(Math.cos(a0) * r0, Math.sin(a0) * r0); hole.lineTo(Math.cos(a0 + 0.04) * r1, Math.sin(a0 + 0.04) * r1);
    hole.absarc(0, 0, r1, a0 + 0.04, a1 - 0.04, false); hole.lineTo(Math.cos(a1) * r0, Math.sin(a1) * r0); hole.absarc(0, 0, r0, a1, a0, true);
    face.holes.push(hole);
  }
  const rimFace = new THREE.ExtrudeGeometry(face, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 3, curveSegments: 48 });
  const barrel = new THREE.CylinderGeometry(0.234, 0.234, 0.2, 48, 1, true); barrel.rotateX(Math.PI / 2);
  const lip = new THREE.TorusGeometry(0.236, 0.008, 8, 64);
  const disc = new THREE.CylinderGeometry(0.175, 0.175, 0.026, 48); disc.rotateX(Math.PI / 2);
  const hubG = new THREE.CylinderGeometry(0.052, 0.058, 0.04, 32); hubG.rotateX(Math.PI / 2);
  const nut = new THREE.CylinderGeometry(0.011, 0.011, 0.03, 6); nut.rotateX(Math.PI / 2);
  const caliper = new RoundedBoxGeometry(0.15, 0.07, 0.06, 2, 0.02);
  const well = new THREE.CylinderGeometry(RA - 0.005, RA - 0.005, 1.6, 32, 1, true, -Math.PI / 2, Math.PI); well.rotateX(Math.PI / 2);
  GEO = { lower, green, front, rear, tire, rimFace, barrel, lip, disc, hubG, nut, caliper, well };
  return GEO;
}

// ---------------------------------------------------------------- textures (built once)
let TEX = null;
function cv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function ctex(c, srgb = true) { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
function buildTex() {
  // body map: white paint with panel seams, rocker, a soft character crease (side projection x,y)
  const W = 2048, H = 400, PX = W / (XF - XR), PY = H / 0.9;
  const sc = cv(W, H), s = sc.getContext('2d');
  const X = x => (x - XR) * PX, Y = y => (1.1 - y) * PY;
  s.fillStyle = '#fff'; s.fillRect(0, 0, W, H);
  // crease: highlight above, shade below
  let g = s.createLinearGradient(0, Y(0.83), 0, Y(0.73)); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.45, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(200,200,200,1)'); g.addColorStop(1, 'rgba(255,255,255,1)');
  s.fillStyle = g; s.fillRect(X(-2.1), Y(0.83), X(2.05) - X(-2.1), Y(0.73) - Y(0.83));
  // lower body shade towards the sill
  g = s.createLinearGradient(0, Y(0.5), 0, Y(0.33)); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.18)'); s.fillStyle = g; s.fillRect(X(-2.0), Y(0.5), X(1.95) - X(-2.0), Y(0.33) - Y(0.5));
  // rocker / side skirt
  s.fillStyle = '#1b1c1f'; s.fillRect(X(-1.98), Y(0.335), X(1.92) - X(-1.98), H); s.fillStyle = '#2c2e33'; s.fillRect(X(-1.98), Y(0.335), X(1.92) - X(-1.98), 3);
  // seams
  s.strokeStyle = 'rgba(20,20,24,0.85)'; s.lineWidth = 2.6; s.lineCap = 'round';
  const line = (pts) => { s.beginPath(); pts.forEach(([x, y], i) => i ? s.lineTo(X(x), Y(y)) : s.moveTo(X(x), Y(y))); s.stroke(); };
  line([[1.06, 1.05], [1.02, 0.86], [1.0, 0.62], [0.94, 0.36]]);            // front door leading edge
  line([[-0.5, 1.06], [-0.52, 0.7], [-0.5, 0.36]]);                         // B pillar line
  line([[-1.48, 1.06], [-1.5, 0.86], [-1.44, 0.74], [-1.2, 0.62], [-0.95, 0.42], [-0.92, 0.36]]); // rear door, around the arch
  line([[0.94, 0.355], [-1.0, 0.355]]);                                     // door bottoms
  line([[1.2, 1.2], [1.2, 0.91]]);                                          // cowl / hood rear (crosses the hood on top)
  line([[2.02, 1.2], [2.02, 0.8]]);                                         // hood front / bumper split
  line([[-1.82, 1.3], [-1.82, 0.98]]);                                      // trunk lid
  line([[2.0, 0.8], [1.75, 0.58]]); line([[-2.05, 0.95], [-1.85, 0.62]]);   // bumper splits
  // fuel door
  s.lineWidth = 2; s.beginPath(); s.arc(X(-1.78), Y(0.86), 0.045 * PX, 0, 7); s.stroke();
  const side = ctex(sc);

  // front fascia: headlights, grille, intake (z,y projection)
  const FW = 1024, FH = 378, FP = FW / 1.9, Z = z => (z + 0.95) * FP, FY = y => (0.9 - y) * FP;
  const fc = cv(FW, FH), f = fc.getContext('2d'), fe = cv(FW, FH), e = fe.getContext('2d');
  e.fillStyle = '#000'; e.fillRect(0, 0, FW, FH);
  // grille
  rr(f, Z(-0.44), FY(0.61), Z(0.44) - Z(-0.44), FY(0.41) - FY(0.61), 22); f.fillStyle = '#0d0e10'; f.fill();
  f.save(); f.clip(); f.strokeStyle = '#30333a'; f.lineWidth = 3;
  for (let yy = FY(0.61); yy < FY(0.41); yy += 14) for (let xx = Z(-0.44) + ((yy / 14) % 2) * 12; xx < Z(0.44); xx += 24) { f.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; f.lineTo(xx + Math.cos(a) * 7, yy + Math.sin(a) * 7); } f.closePath(); f.stroke(); }
  f.restore(); rr(f, Z(-0.44), FY(0.61), Z(0.44) - Z(-0.44), FY(0.41) - FY(0.61), 22); f.strokeStyle = '#d6dbe0'; f.lineWidth = 7; f.stroke();
  // lower intake + fog slots
  rr(f, Z(-0.62), FY(0.37), Z(0.62) - Z(-0.62), FY(0.27) - FY(0.37), 16); f.fillStyle = '#0b0b0d'; f.fill();
  f.strokeStyle = '#25272c'; f.lineWidth = 4; for (let k = 1; k < 3; k++) { f.beginPath(); f.moveTo(Z(-0.58), FY(0.37 - k * 0.033)); f.lineTo(Z(0.58), FY(0.37 - k * 0.033)); f.stroke(); }
  for (const sz of [-1, 1]) {
    // headlight: swept smoked lens with chrome reflectors, projectors and an LED brow
    const poly = [[0.5, 0.655], [0.9, 0.695], [0.9, 0.765], [0.52, 0.725]].map(([z, y]) => [Z(z * sz), FY(y)]);
    f.beginPath(); poly.forEach(([a, b], i) => i ? f.lineTo(a, b) : f.moveTo(a, b)); f.closePath();
    const lg = f.createLinearGradient(0, FY(0.77), 0, FY(0.65)); lg.addColorStop(0, '#3a4048'); lg.addColorStop(1, '#14171b'); f.fillStyle = lg; f.fill(); f.strokeStyle = '#0a0a0a'; f.lineWidth = 5; f.stroke();
    for (const [z, r] of [[0.62, 0.026], [0.74, 0.026]]) {
      const cx = Z(z * sz), cy = FY(0.7 + (z - 0.6) * 0.1); const rg = f.createRadialGradient(cx, cy, 2, cx, cy, r * FP * 1.6);
      rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.35, '#c9d3de'); rg.addColorStop(1, '#5c6570'); f.fillStyle = rg; f.beginPath(); f.arc(cx, cy, r * FP * 1.5, 0, 7); f.fill();
      e.fillStyle = '#fff6e6'; e.beginPath(); e.arc(cx, cy, r * FP, 0, 7); e.fill();
    }
    f.strokeStyle = '#ffffff'; f.lineWidth = 7; e.strokeStyle = '#ffffff'; e.lineWidth = 8;
    for (const c of [f, e]) { c.beginPath(); c.moveTo(Z(0.53 * sz), FY(0.718)); c.lineTo(Z(0.88 * sz), FY(0.755)); c.stroke(); }
    // fog light slot
    rr(f, Z(sz > 0 ? 0.68 : -0.8), FY(0.355), 0.12 * FP, 0.035 * FP, 8); f.fillStyle = '#1a1c20'; f.fill(); f.strokeStyle = '#c9ced4'; f.lineWidth = 3; f.stroke();
  }
  const frontMap = ctex(fc), frontEm = ctex(fe);

  // rear fascia: full-width light bar, corner lamps, reflectors, diffuser
  const RW = 1024, RH = 431, RP = RW / 1.9, RY = y => (1.0 - y) * RP;
  const rc = cv(RW, RH), r = rc.getContext('2d'), re = cv(RW, RH), q = re.getContext('2d');
  q.fillStyle = '#000'; q.fillRect(0, 0, RW, RH);
  r.fillStyle = '#3c0608'; rr(r, Z(-0.9), RY(0.935), Z(0.9) - Z(-0.9), RY(0.885) - RY(0.935), 8); r.fill();
  q.fillStyle = '#ff1a14'; q.fillRect(Z(-0.88), RY(0.915), Z(0.88) - Z(-0.88), 5);
  for (const sz of [-1, 1]) {
    const x0 = Z(sz > 0 ? 0.66 : -0.92);
    r.fillStyle = '#5a0a0c'; rr(r, x0, RY(0.95), 0.26 * RP, RY(0.83) - RY(0.95), 10); r.fill(); r.strokeStyle = '#1a0202'; r.lineWidth = 4; r.stroke();
    q.fillStyle = '#ff2016'; for (let k = 0; k < 3; k++) q.fillRect(x0 + 10, RY(0.935 - k * 0.032), 0.26 * RP - 20, 5);
    r.fillStyle = '#e8e8e8'; r.fillRect(x0 + 0.03 * RP, RY(0.865), 0.07 * RP, 6); // reverse lamp
    r.fillStyle = '#7a0e10'; rr(r, Z(sz > 0 ? 0.74 : -0.84), RY(0.43), 0.1 * RP, 0.025 * RP, 5); r.fill(); // reflector
  }
  r.fillStyle = '#121315'; rr(r, Z(-0.72), RY(0.36), Z(0.72) - Z(-0.72), RY(0.25) - RY(0.36), 14); r.fill();
  r.strokeStyle = '#2a2c31'; r.lineWidth = 4; for (let k = -3; k <= 3; k++) { r.beginPath(); r.moveTo(Z(k * 0.15), RY(0.355)); r.lineTo(Z(k * 0.15), RY(0.255)); r.stroke(); }
  r.fillStyle = '#c9ced4'; r.font = '800 30px Montserrat, sans-serif'; r.textAlign = 'center'; r.fillText('K I T O   G T', Z(0), RY(0.8));
  const rearMap = ctex(rc), rearEm = ctex(re);

  // contact shadow
  const shc = cv(256, 128), sx = shc.getContext('2d');
  for (let i = 0; i < 26; i++) { sx.fillStyle = `rgba(0,0,0,${0.055})`; const m = i * 2.2; rr(sx, 6 + m, 10 + m * 0.5, 244 - m * 2, 108 - m, 40 - i); sx.fill(); }
  const shadow = ctex(shc, false);
  TEX = { side, frontMap, frontEm, rearMap, rearEm, shadow };
  return TEX;
}

function plateTex(text) {
  const c = cv(520, 120), x = c.getContext('2d');
  x.fillStyle = '#f4f4f0'; rr(x, 0, 0, 520, 120, 12); x.fill(); x.strokeStyle = '#222'; x.lineWidth = 6; rr(x, 4, 4, 512, 112, 10); x.stroke();
  x.fillStyle = '#1d4ed8'; x.fillRect(8, 8, 54, 104); x.fillStyle = '#fff'; x.font = '700 28px sans-serif'; x.textAlign = 'center'; x.fillText('GE', 35, 78);
  x.fillStyle = '#111'; x.font = '800 78px Montserrat, sans-serif'; x.fillText(text, 290, 88);
  return ctex(c);
}

// ---------------------------------------------------------------- the car
const M = o => new THREE.MeshPhysicalMaterial(o);
export function buildCar(color = '#b3121f', opts = {}) {
  const G = GEO ?? buildGeo(), T = TEX ?? buildTex();
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body); g.userData.body = body; g.userData.isCar = true;
  const shade = (m, c = true, r = true) => { m.castShadow = c; m.receiveShadow = r; return m; };
  const paint = M({ color, map: T.side, metalness: 0.45, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.25 });
  const paintDS = M({ color, metalness: 0.45, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.03, side: THREE.DoubleSide, envMapIntensity: 1.25 });
  const glass = M({ color: '#0a0f13', metalness: 0.2, roughness: 0.03, transparent: true, opacity: opts.interior ? 0.78 : 0.86, clearcoat: 1, envMapIntensity: 2.4, side: THREE.DoubleSide, depthWrite: false });
  const gloss = M({ color: '#0b0c0e', roughness: 0.25, clearcoat: 1, side: THREE.DoubleSide });
  const chrome = M({ color: '#e4e8ec', metalness: 1, roughness: 0.07 });
  const satin = M({ color: '#1c1d20', roughness: 0.6 });

  const lower = shade(new THREE.Mesh(G.lower, paint)); body.add(lower); g.userData.lower = lower;
  const gh = shade(new THREE.Mesh(G.green, [glass, paintDS, gloss]), true, false); gh.renderOrder = 2; body.add(gh);
  g.userData.glass = gh; g.userData.glassMat = glass; g.userData.glassOpacity = glass.opacity;
  g.userData.roof = gh; // kept for older code

  const front = M({ map: T.frontMap, emissiveMap: T.frontEm, emissive: '#ffffff', emissiveIntensity: opts.lightsOn ? 2.4 : 0.35, roughness: 0.12, clearcoat: 1, transparent: true, alphaTest: 0.02, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
  const rear = M({ map: T.rearMap, emissiveMap: T.rearEm, emissive: '#ffffff', emissiveIntensity: opts.lightsOn ? 2.0 : 0.25, roughness: 0.12, clearcoat: 1, transparent: true, alphaTest: 0.02, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
  const fm = new THREE.Mesh(G.front, front), rm = new THREE.Mesh(G.rear, rear); fm.renderOrder = 1; rm.renderOrder = 1; lower.add(fm, rm);
  g.userData.lightMats = { front, rear };
  // plates + badge
  const fp = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.115), M({ map: plateTex(opts.plate ?? 'KI-702-TO'), roughness: 0.35, clearcoat: 0.5 }));
  fp.position.set(XF + 0.012, 0.47, 0); fp.rotation.y = Math.PI / 2; lower.add(fp);
  const bp = fp.clone(); bp.position.set(XR - 0.006, 0.615, 0); bp.rotation.y = -Math.PI / 2; lower.add(bp);
  const badge = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.008, 8, 32), chrome); badge.position.set(XF + 0.004, 0.555, 0); badge.rotation.y = Math.PI / 2; lower.add(badge);
  // window trims along the belt line
  for (const sz of [-1, 1]) {
    const pts = []; for (let x = 1.12; x >= -1.95; x -= 0.05) { const y0 = TOP(x) - 0.006; pts.push(new THREE.Vector3(x, y0, sz * (zAt(x, TOP(x) - 0.012) - 0.004))); }
    const tr = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.0065, 6), chrome); body.add(tr);
    // door handles: flush chrome bars sitting on the surface
    for (const hx of [0.28, -0.98]) {
      const hy = 0.86, hz = zAt(hx, hy) + 0.006;
      const hd = new THREE.Mesh(new RoundedBoxGeometry(0.17, 0.028, 0.02, 2, 0.009), chrome); hd.position.set(hx, hy, sz * hz); lower.add(hd);
    }
    // mirrors
    const mg = new THREE.Group(); mg.position.set(0.98, 1.0, sz * (zAt(0.98, TOP(0.98) - 0.04) + 0.01)); body.add(mg);
    const stalk = new THREE.Mesh(new RoundedBoxGeometry(0.1, 0.035, 0.09, 2, 0.012), gloss); stalk.position.set(0, -0.01, sz * 0.03); mg.add(stalk);
    const hous = shade(new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16), paintDS)); hous.scale.set(0.75, 0.62, 1.15); hous.position.set(0, 0.04, sz * 0.13); mg.add(hous);
    const mir = new THREE.Mesh(new THREE.CircleGeometry(0.075, 24), M({ color: '#9aa6b0', metalness: 1, roughness: 0.05 })); mir.scale.set(0.7, 1.35, 1); mir.position.set(-0.076, 0.04, sz * 0.13); mir.rotation.y = -Math.PI / 2; mg.add(mir);
    const ind = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.012, 0.1), M({ color: '#ffa31a', emissive: '#ff8c00', emissiveIntensity: 0.3 })); ind.position.set(0.05, 0.02, sz * 0.15); mg.add(ind);
  }
  // shark-fin antenna, exhaust tips
  const fin = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), gloss); fin.scale.set(1.6, 0.8, 0.45); fin.position.set(-1.28, ROOF(-1.28) - 0.005, 0); body.add(fin);
  for (const sz of [-1, 1]) { const ex = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.1, 24, 1, true), chrome); ex.rotation.z = Math.PI / 2; ex.position.set(XR - 0.01, 0.32, sz * 0.52); body.add(ex); const ei = new THREE.Mesh(new THREE.CircleGeometry(0.032, 20), satin); ei.position.set(XR - 0.05, 0.32, sz * 0.52); ei.rotation.y = -Math.PI / 2; body.add(ei); }
  // lower valances: black diffuser at the back, splitter lip at the front
  const diff = shade(new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.2, 1.62, 3, 0.07), gloss)); diff.position.set(XR + 0.17, 0.33, 0); lower.add(diff);
  const lipF = shade(new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.12, 1.6, 3, 0.05), gloss)); lipF.position.set(XF - 0.17, 0.3, 0); lower.add(lipF);
  // wheel wells (inner liners)
  for (const wx of WX) { const wl = new THREE.Mesh(G.well, M({ color: '#0c0c0d', roughness: 0.95, side: THREE.DoubleSide })); wl.position.set(wx, WY, 0); body.add(wl); }
  // wheels: tire, twin-spoke alloy, barrel, disc, caliper (static), lug nuts
  const tireM = M({ color: '#18181a', roughness: 0.82, sheen: 0.2 }), rimM = M({ color: '#cdd2d8', metalness: 1, roughness: 0.22, clearcoat: 0.6 });
  const barM = M({ color: '#3a3d42', metalness: 0.8, roughness: 0.45, side: THREE.DoubleSide }), discM = M({ color: '#7c8087', metalness: 0.9, roughness: 0.38 }), calM = M({ color: '#c81e1e', roughness: 0.35, clearcoat: 0.8 });
  g.userData.wheels = [];
  for (const wx of WX) for (const sz of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(wx, WY, sz * 0.79); if (sz < 0) w.rotation.y = Math.PI; g.add(w);
    const spin = new THREE.Group(); w.add(spin); w.userData.spin = spin; w.userData.side = sz;
    spin.add(shade(new THREE.Mesh(G.tire, tireM)));
    const rf = shade(new THREE.Mesh(G.rimFace, rimM)); rf.position.z = 0.055; spin.add(rf);
    const lp = new THREE.Mesh(G.lip, rimM); lp.position.z = 0.085; spin.add(lp);
    spin.add(new THREE.Mesh(G.barrel, barM));
    const dc = new THREE.Mesh(G.disc, discM); dc.position.z = -0.005; spin.add(dc);
    const hb = new THREE.Mesh(G.hubG, satin); hb.position.z = 0.08; spin.add(hb);
    const logo = new THREE.Mesh(new THREE.CircleGeometry(0.028, 20), chrome); logo.position.z = 0.101; spin.add(logo);
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; const n = new THREE.Mesh(G.nut, chrome); n.position.set(Math.cos(a) * 0.062, Math.sin(a) * 0.062, 0.085); spin.add(n); }
    const cal = new THREE.Mesh(G.caliper, calM); cal.position.set(-0.12, 0.1, 0.02); cal.rotation.z = 0.9; w.add(cal);
    g.userData.wheels.push(w);
  }
  // soft contact shadow / ambient occlusion
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(5.3, 2.5), new THREE.MeshBasicMaterial({ map: T.shadow, transparent: true, depthWrite: false, opacity: 0.85, color: '#000' }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.006; sh.renderOrder = 1; g.add(sh); g.userData.shadow = sh;
  // optional headlight beams
  if (opts.beams) {
    g.userData.beams = [];
    for (const sz of [-1, 1]) { const s = new THREE.SpotLight('#fff2dc', 0, 26, 0.42, 0.55, 1.2); s.position.set(2.2, 0.7, sz * 0.7); s.target.position.set(9, 0, sz * 1.2); body.add(s, s.target); g.userData.beams.push(s); }
  }
  g.userData.setLights = (on, brake = 0) => {
    front.emissiveIntensity = on ? 2.6 : 0.35; rear.emissiveIntensity = (on ? 1.6 : 0.25) + brake * 2.5;
    for (const s of g.userData.beams ?? []) s.intensity = on ? 38 : 0;
  };
  g.userData.setLights(!!opts.lightsOn);
  // body types from the same shell: 'suv' (taller, raised, bigger wheels), 'hatch' (shorter), 'sedan' (default)
  const TY = { suv: { b: [1.03, 1.17, 1.05], lift: 0.07, w: 1.12, wx: 1.03 }, hatch: { b: [0.86, 1.02, 0.99], lift: 0.01, w: 0.96, wx: 0.86 } }[opts.type];
  if (TY) {
    body.scale.set(...TY.b); body.position.y = TY.lift; g.userData.bodyLift = TY.lift;
    for (const w of g.userData.wheels) { w.scale.setScalar(TY.w); w.position.x *= TY.wx; w.position.y = WY * TY.w; w.position.z *= TY.b[2]; }
    sh.scale.set(TY.b[0], TY.b[2], 1);
  }
  return g;
}

// roll the wheels for a travelled distance (m) and pitch the body (rad, + = nose down)
export function poseCar(c, dist = 0, pitch = 0, roll = 0) {
  for (const w of c.userData.wheels ?? []) w.userData.spin.rotation.z = -dist / 0.344 * w.userData.side;
  const b = c.userData.body; if (!b) return;
  b.position.set(0, 0, 0); b.rotation.set(roll, 0, -pitch);
  // pivot about the axle line so the body dips instead of rotating around the floor
  b.position.y = Math.sin(Math.abs(pitch)) * 0.2 + (c.userData.bodyLift ?? 0); b.position.x = 0;
}
