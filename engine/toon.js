// Flat 2D "cutout" characters living inside the 3D world (reference style):
// big white round head with a thick dark outline, dot eyes, short brow strokes, flat-colored torso,
// stick limbs. Drawn every frame on a canvas that is shown on a camera-facing billboard.
import * as THREE from 'three';

const OL = '#2e2019';
const W = 2.2, H = 2.0, CW = 2200, CH = 2000, PPM = CW / W, TEX = 2048; // world size of the billboard and canvas size
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const rad = d => d * Math.PI / 180;

// 2D arm angles (degrees): a1 = upper arm, a2 = forearm, measured from straight down, positive = outward/up.
export const POSES2D = {
  stand: { ra1: 8, ra2: 4, la1: 8, la2: 4 },
  standProud: { ra1: 30, ra2: -40, la1: 30, la2: -40 },           // hands on hips
  sitDesk: { ra1: 12, ra2: -70, la1: 12, la2: -70 },
  sitNervous: { ra1: -4, ra2: -75, la1: -4, la2: -75, fidget: 1 },
  sitHandsDesk: { ra1: 14, ra2: -85, la1: 14, la2: -85 },
  thanks: { ra1: 6, ra2: -95, la1: 6, la2: -95 },                 // hands together, polite
  fistPump: { sit: 0, ra1: 150, ra2: 172, la1: 30, la2: 160, fist: 1 },
  touchCar: { ra1: 10, ra2: 0, la1: 75, la2: 95 },
  presentPapers: { ra1: 15, ra2: -95, la1: 15, la2: -95, papers: 1 },
  holdPapers: { ra1: 8, ra2: 4, la1: 20, la2: -110, papers: 1 },
  sign: { ra1: 15, ra2: -80, la1: 12, la2: -70, scribble: 1 },
  drive: { ra1: 18, ra2: -118, la1: 18, la2: -118 },
  driveProud: { ra1: 10, ra2: 4, la1: 18, la2: -118 },
  mirror: { ra1: 95, ra2: 150, la1: 18, la2: -118 },
  phoneEar: { ra1: 120, ra2: -125, la1: 18, la2: -118, phone: 1 },
  phoneEarDesk: { ra1: 120, ra2: -125, la1: 14, la2: -85, phone: 1 },
  phoneLook: { ra1: 10, ra2: -140, la1: 12, la2: -70, phone: 1, phoneFace: 1 },
  phoneLap: { ra1: 8, ra2: -60, la1: 18, la2: -118, phone: 1, phoneFace: 1 },
  forehead: { ra1: 120, ra2: -110, la1: 14, la2: -85 },
  // English After Dark
  pocket: { ra1: 9, ra2: -84, la1: 9, la2: -84, pocket: 1 },
  pocketCup: { ra1: 9, ra2: -84, la1: 14, la2: -128, pocket: 1, cup: 1 },
  holdCup: { ra1: 8, ra2: 4, la1: 14, la2: -128, cup: 1 },
  holdCupR: { ra1: 14, ra2: -128, la1: 8, la2: 4, cupR: 1 },
  giveCup: { ra1: 8, ra2: 4, la1: 62, la2: 78, cup: 1 },
  stopHand: { ra1: 84, ra2: 176, la1: 9, la2: -84, palm: 1, pocket: 0.6 },
  film: { ra1: 34, ra2: -168, la1: 12, la2: -110, phone: 1, phoneFace: 1 },
  filmCup: { ra1: 34, ra2: -168, la1: 14, la2: -128, phone: 1, phoneFace: 1, cup: 1 },
  straps: { ra1: 28, ra2: -123, la1: 28, la2: -123 },
  trolley: { ra1: 8, ra2: 4, la1: 26, la2: 22, trolley: 1 },
  fixScarf: { ra1: 150, ra2: -160, la1: 26, la2: 22, trolley: 1 },
  throwHands: { sit: 1, ra1: 120, ra2: 165, la1: 120, la2: 165 },
  yell: { sit: 1, ra1: 18, ra2: -118, la1: 95, la2: 150 },
  honk: { sit: 1, ra1: 18, ra2: -95, la1: 18, la2: -95, fist: 0 },
  sitPhone: { sit: 1, ra1: 10, ra2: -140, la1: 12, la2: -70, phone: 1, phoneFace: 0 },
  giveCupR: { ra1: 62, ra2: 78, la1: 9, la2: -84, cupR: 1, pocket: 1 },
  touchEar: { ra1: 9, ra2: -84, la1: 150, la2: -170, pocket: 1, cup: 0 },
  sitPhoneB: { sit: 1, ra1: 10, ra2: -140, la1: 12, la2: -70, phone: 1, phoneFace: 0 },
  // Sleep On It
  armsCrossed: { ra1: 12, ra2: -112, la1: 12, la2: -118 },
  holdMug: { ra1: 14, ra2: -128, la1: 10, la2: -112, mug: 1 },
  sipMug: { ra1: 62, ra2: -150, la1: 10, la2: -112, mug: 1 },
  explain: { ra1: 28, ra2: -48, la1: 30, la2: -40 },
  shrug: { ra1: 40, ra2: 70, la1: 40, la2: 70 },
  handOver: { ra1: 10, ra2: -112, la1: 62, la2: 78, pillow: 1 },
  hugPillow: { ra1: 10, ra2: -100, la1: 10, la2: -100, pillow: 2 },
  sleepCar: { sit: 1, ra1: 6, ra2: -95, la1: 6, la2: -95, pillow: 2, blanket: 1 },
  readPapers: { ra1: 12, ra2: -125, la1: 12, la2: -125, papers: 1 },
  pointSelf: { ra1: 12, ra2: -150, la1: 22, la2: -60 },
};
// stride (two steps, metres) for a walking / running speed; `slow` = slow-motion factor (strides of the real-time speed, played slower)
export function strideOf(spec, v, run = 0, slow = 1) {
  const ve = v / Math.max(0.05, slow), k = spec?.stride ?? 1;
  const w = clamp((0.45 + 0.7 * ve) * k, 0.3, 1.9), r = clamp((1.2 + 0.3 * ve) * Math.sqrt(k), 1.2, 4);
  return w + (r - w) * clamp(run, 0, 1);
}
export const DEF2D = { slow: 1, walk: 0, nudge: 0, ra1: 8, ra2: 4, la1: 8, la2: 4, phone: 0, phoneFace: 0, papers: 0, fist: 0, sweat: 0, sparkle: 0, cup: 0, cupR: 0, palm: 0, pocket: 0, trolley: 0, cupDrain: 0, bud: 1, hidden: 0, run: 0, mug: 0, pillow: 0, blanket: 0, brow1: 0, eyeL: 1, eyeR: 1, speak: 0, page: 0 };

// darken (k < 0) or lighten (k > 0) a '#rrggbb' colour
const shadeHex = (c, k) => {
  if (!/^#[0-9a-f]{6}$/i.test(c) || !k) return c;
  const n = parseInt(c.slice(1), 16), f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join('');
};
export class Toon {
  constructor(spec) {
    this.spec = spec; this.name = spec.name; this.isToon = true; this.S = spec.scale ?? 1;
    this.group = new THREE.Group(); this.group.name = spec.name;
    this.TEX = spec.cheap ? 512 : TEX; this.canvas = document.createElement('canvas'); this.canvas.width = this.canvas.height = this.TEX; this.win = [-W / 2, W / 2, 0, H];
    this.ctx = this.canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.02, toneMapped: false, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); this.mesh.scale.set(W, H, 1); this.mesh.position.y = H / 2; this.mesh.renderOrder = 5;
    this.pivot = new THREE.Group(); this.pivot.add(this.mesh); this.group.add(this.pivot); this.group.scale.setScalar(this.S);
    // soft contact shadow
    const sc = document.createElement('canvas'); sc.width = sc.height = 128; const sx = sc.getContext('2d');
    const g = sx.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); sx.fillStyle = g; sx.fillRect(0, 0, 128, 128);
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.35), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.position.y = 0.012; this.group.add(this.blob);
    // deterministic blinks
    let s = (spec.seed ?? 1) * 9301 + 49297; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    this.blinks = []; let t = 0.6 + r() * 2; while (t < 400) { this.blinks.push(t); t += 1.8 + r() * 3.2; }
    this.ph = [r() * 6, r() * 6, r() * 6];
    this.p = null; this.talk = 0; this.t = 0;
  }
  headY(sit) { return 1.5 - 0.36 * sit; }
  headWorld(out = new THREE.Vector3()) { const sit = this.p?.sit ?? 0; return out.set(this.group.position.x, this.group.position.y + this.headY(sit) * this.S, this.group.position.z); }

  apply(p, t, talk = 0, speak = 0) {
    this.p = p; this.t = t; this.talk = talk; this.speak = speak;
    this.group.position.set(p.px, p.py, p.pz); this.group.rotation.y = p.ry;
    this.blob.visible = p.sit < 0.5;
  }

  // called after the camera is placed: face the camera and draw
  render(cam) {
    const p = this.p; if (!p) return;
    const wp = this.group.getWorldPosition(new THREE.Vector3());
    const yaw = Math.atan2(cam.position.x - wp.x, cam.position.z - wp.z);
    this.pivot.rotation.y = yaw - this.group.rotation.y;
    const D = Math.hypot(cam.position.x - wp.x, cam.position.z - wp.z), nd = Math.min(p.nudge ?? 0, D * 0.6);
    // high cameras: lean the cutout back so it faces up at the lens (aerial shots stay readable)
    const el = Math.atan2(cam.position.y - (wp.y + 0.9 * this.S), D);
    // (only when the lens is above head height: a close-up shot from chest level must not lean the cutout)
    const above = clamp((cam.position.y - (wp.y + 1.2 * this.S)) / (0.3 * this.S), 0, 1), tilt = -clamp(el - 0.35, 0, 1.15) * 0.92;
    this.pivot.rotation.order = 'YXZ'; this.pivot.rotation.x = tilt * above;
    // which way the character moves on screen (drives the walk/run drawing)
    const vx = p.vx ?? 0, vz = p.vz ?? 0; this.speed = Math.hypot(vx, vz); this.wdir = 0; this.wlat = 0;
    if (this.speed > 0.05) { const rgt = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0); const lat = (vx * rgt.x + vz * rgt.z) / this.speed; this.wdir = Math.sign(lat) || 1; const u = clamp((Math.abs(lat) - 0.4) / 0.45, 0, 1); this.wlat = u * u * (3 - 2 * u); }
    if (nd > 0) {
      const k = (D - nd) / D, w = cam.position.clone().add(wp.clone().sub(cam.position).multiplyScalar(k));
      this.group.updateMatrixWorld(true); this.pivot.position.copy(this.group.worldToLocal(w)); this.pivot.scale.setScalar(k);
    } else { this.pivot.position.set(0, 0, 0); this.pivot.scale.setScalar(1); }
    // where is the look target on screen, relative to the head?
    let lx = 0, ly = 0;
    const head = this.headWorld(new THREE.Vector3());
    if (p.lookW > 0) {
      const a = head.clone().project(cam), b = new THREE.Vector3(p.lookX, p.lookY, p.lookZ);
      const behind = b.clone().sub(cam.position).dot(cam.getWorldDirection(new THREE.Vector3())) < 0;
      const bp = b.project(cam);
      let dx = (bp.x - a.x) * (behind ? -1 : 1), dy = (bp.y - a.y) * (behind ? -1 : 1);
      // target straight toward the camera -> look at viewer
      const toCam = cam.position.clone().sub(head).normalize(), toT = new THREE.Vector3(p.lookX, p.lookY, p.lookZ).sub(head).normalize();
      const facing = toCam.dot(toT);
      const m = Math.hypot(dx, dy) || 1; const k = clamp(1 - facing, 0, 1);
      lx = dx / m * k * p.lookW; ly = dy / m * k * p.lookW;
    }
    if (!Number.isFinite(lx) || !Number.isFinite(ly)) lx = ly = 0; // looking straight into the lens
    if (!(p.lookW > 0) && this.wlat > 0 && !(p.sit > 0.5)) lx += this.wdir * this.wlat * 0.5 * clamp((this.speed ?? 0) / 0.3, 0, 1);
    const dk = Math.floor(this.t / 1.35 + this.ph[0]), dh = n => { const v = Math.sin(n * 127.1 + this.ph[1] * 311.7) * 43758.5453; return v - Math.floor(v) - 0.5; };   // small idle head drift
    lx = clamp(lx + p.headYaw + dh(dk) * 0.12 * (1 - 0.5 * (p.speak ?? 0)), -1, 1); ly = clamp(ly + p.headPitch + dh(dk + 7) * 0.06, -1, 1);
    if (this.spec.cheap) { if (this.drawn) return; this.drawn = true; this.mesh.scale.set(W, H, 1); this.mesh.position.set(0, H / 2, 0); this.win = [-W / 2, W / 2, 0, H]; }
    else this.fitWindow(cam);
    this.draw(p, lx, ly);
    this.tex.needsUpdate = true;
  }

  // only the part of the cutout that is on screen gets the full texture resolution: crisp close-ups
  fitWindow(cam) {
    this.pivot.updateMatrixWorld(true);
    const n = new THREE.Vector3(0, 0, 1).transformDirection(this.pivot.matrixWorld), o = new THREE.Vector3().setFromMatrixPosition(this.pivot.matrixWorld);
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(n, o), ray = new THREE.Ray(), pt = new THREE.Vector3();
    let u0 = 9, u1 = -9, v0 = 9, v1 = -9, ok = true;
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      ray.origin.copy(cam.position); ray.direction.set(sx, sy, 0.5).unproject(cam).sub(cam.position).normalize();
      if (!ray.intersectPlane(plane, pt)) { ok = false; break; }
      this.pivot.worldToLocal(pt); u0 = Math.min(u0, pt.x); u1 = Math.max(u1, pt.x); v0 = Math.min(v0, pt.y); v1 = Math.max(v1, pt.y);
    }
    const m = 0.04;
    let w = ok ? [Math.max(-W / 2, u0 - m), Math.min(W / 2, u1 + m), Math.max(0, v0 - m), Math.min(H, v1 + m)] : [-W / 2, W / 2, 0, H];
    if (w[1] - w[0] < 0.15 || w[3] - w[2] < 0.15) w = [-W / 2, W / 2, 0, H];
    this.win = w;
    this.mesh.scale.set(w[1] - w[0], w[3] - w[2], 1); this.mesh.position.set((w[0] + w[1]) / 2, (w[2] + w[3]) / 2, 0);
  }

  backHair(x, R) {
    const s = this.spec; x.fillStyle = s.hairColor ?? '#3a2418'; x.strokeStyle = OL; x.lineWidth = 10;
    x.beginPath(); x.moveTo(-R * 1.05, 0); x.arc(0, 0, R * 1.13, Math.PI, 0);
    x.quadraticCurveTo(R * 1.3, R * 0.9, R * 1.28, R * 1.55); x.quadraticCurveTo(R * 1.05, R * 1.72, R * 0.75, R * 1.6);
    x.lineTo(-R * 0.75, R * 1.6); x.quadraticCurveTo(-R * 1.05, R * 1.72, -R * 1.28, R * 1.55); x.quadraticCurveTo(-R * 1.3, R * 0.9, -R * 1.13, 0); x.closePath(); x.fill(); x.stroke();
  }
  drawBlanket(x, X, Y, shY, hipY) {
    x.save(); x.beginPath(); x.moveTo(X(-0.34), Y(shY - 0.02)); x.quadraticCurveTo(X(0), Y(shY + 0.03), X(0.34), Y(shY - 0.02)); x.lineTo(X(0.38), Y(hipY - 0.3)); x.lineTo(X(-0.38), Y(hipY - 0.3)); x.closePath();
    x.fillStyle = '#5b6fa8'; x.fill(); x.clip();
    x.strokeStyle = 'rgba(244,211,94,.85)'; x.lineWidth = 10; for (let k = -0.3; k <= 0.3; k += 0.12) { x.beginPath(); x.moveTo(X(k), Y(shY + 0.1)); x.lineTo(X(k), Y(hipY - 0.4)); x.stroke(); }
    x.strokeStyle = 'rgba(30,40,80,.5)'; x.lineWidth = 8; for (let k = 0; k < 4; k++) { const yy = shY - 0.05 - k * 0.12; x.beginPath(); x.moveTo(X(-0.4), Y(yy)); x.lineTo(X(0.4), Y(yy)); x.stroke(); }
    x.restore(); x.beginPath(); x.moveTo(X(-0.34), Y(shY - 0.02)); x.quadraticCurveTo(X(0), Y(shY + 0.03), X(0.34), Y(shY - 0.02)); x.lineTo(X(0.38), Y(hipY - 0.3)); x.moveTo(X(-0.34), Y(shY - 0.02)); x.lineTo(X(-0.38), Y(hipY - 0.3));
    x.strokeStyle = OL; x.lineWidth = 10; x.stroke();
  }
  blinkAt(t) { for (const b of this.blinks) { if (b > t) break; const d = t - b; if (d < 0.14) return Math.sin(d / 0.14 * Math.PI); } return 0; }

  draw(p, lx, ly) {
    const x = this.ctx, s = this.spec, t = this.t;
    const X = m => CW / 2 + m * PPM, Y = m => CH - m * PPM;
    const TX = this.TEX, [u0, u1, v0, v1] = this.win, ax = TX / ((u1 - u0) * PPM), ay = TX / ((v1 - v0) * PPM);
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, TX, TX);
    x.setTransform(ax, 0, 0, ay, -X(u0) * ax, -Y(v1) * ay);
    const sit = clamp(p.sit, 0, 1), drop = 0.36 * sit;
    // ---- locomotion: a distance-driven gait. The engine integrates speed / stride into `cyc` (cycles since the shot began),
    // so a stance foot stays planted while the body moves past it. L = how much of the motion is across the screen, dir = which way.
    const L = this.wlat ?? 0, dir = this.wdir || 1, spd = this.speed ?? 0, slow = Math.max(0.05, p.slow ?? 1);
    const auto = clamp((spd / slow - 0.12) / 0.5, 0, 1) * (1 - sit);
    const rn = clamp(p.run ?? 0, 0, 1) * (1 - sit), wk = Math.max(clamp(p.walk ?? 0, 0, 1), auto) * (1 - rn) * (1 - sit), mv = Math.max(wk, rn);
    const cyc = (p.cyc ?? t * 0.9 * mv) + this.ph[0] / (2 * Math.PI);
    const ph = 2 * Math.PI * cyc;
    const len = 0.86 - 0.075, lt = len * 0.52, ls = len * 0.48;
    const Sx = strideOf(s, Math.max(spd, mv * 0.6 * slow), rn, slow) / this.S;           // stride (two steps) in cutout metres
    const beta = 0.62 + (0.36 - 0.62) * rn;                                                 // share of the cycle a foot is on the ground
    const ex = Math.min(beta * Sx / 2, len * (0.5 + 0.14 * rn)) * mv;                       // foot reach in front of / behind the hip
    const gait = u => { // u in [0,1): 0 = heel strike. Returns foot offset (fx forward, fy up), foot roll (+ = toe up) and heel lift
      if (u < beta) { const q = u / beta; const roll = q < 0.14 ? 0.28 * (1 - q / 0.14) * (1 - rn) : q > 0.66 ? -0.75 * Math.pow((q - 0.66) / 0.34, 1.4) : 0; return [ex * (1 - 2 * q), 0, roll * mv]; }
      const q = (u - beta) / (1 - beta), e = 0.5 - 0.5 * Math.cos(Math.PI * q);
      // the ankle rises early in the swing (knee flexed, shin trailing) and then the leg reaches out straight for the heel strike
      const hw = 0.15 + 0.13 * rn, fy = hw * Math.pow(Math.sin(Math.PI * Math.pow(q, 0.6 - 0.1 * rn)), 1.25);
      return [-ex + 2 * ex * e, fy * mv, (-0.6 * (1 - q) + 0.25 * q * q) * mv];
    };
    // pelvis: walking is lowest at heel strike and highest over the stance foot; running is highest in flight
    const pelv = (1 - sit) * (wk * 0.017 * -Math.cos(4 * Math.PI * cyc) + rn * 0.03 * -Math.cos(4 * Math.PI * (cyc - beta / 2)));
    const idle = (1 - mv) * (1 - sit), sway = idle * 0.006 * Math.sin(t * 0.9 + this.ph[1]) + (1 - L) * mv * 0.016 * Math.sin(ph);
    const bob = Math.sin(t * 2 * Math.PI / 3.6 + this.ph[0]) * 0.004 * (1 - mv) + p.bounce * Math.abs(Math.sin(t * 9)) * 0.02 + pelv;
    const lean = dir * L * (wk * 0.04 + rn * 0.16);
    const fwd = {};
    const breath = Math.sin(t * 2 * Math.PI / 3.9 + this.ph[2]) * 0.005;
    const shY = 1.27 - drop + bob + breath, hipY = 0.86 - drop + bob;
    x.lineCap = 'round'; x.lineJoin = 'round';
    // head placement (needed early for long hair that falls behind the body)
    const R = 0.2 * PPM, sp = p.speak ?? 0;
    const nod = p.nod * Math.sin(t * 7) * 0.012 + this.talk * Math.sin(t * 9 + this.ph[1]) * 0.004 + sp * Math.sin(t * 2.6 + this.ph[0]) * 0.004;
    const hx = X(lx * 0.012), hy = Y(this.headY(sit) + bob + breath * 0.6 - nod - p.gulp * 0.006);
    const roll = p.headRoll + Math.sin(t * 0.5 + this.ph[2]) * 0.015 - lx * 0.04 + sp * Math.sin(t * 1.7 + this.ph[1]) * 0.045;
    if (s.hair === 'long') { x.save(); x.translate(hx, hy + R * 0.85); x.rotate(roll * 0.6); x.translate(0, -R * 0.85); this.backHair(x, R); x.restore(); }
    // ---------------- legs: trousers (or stockings under a skirt) with knees, and proper shoes
    const legCol = s.skirt ? (s.legs ?? '#5d4c4a') : (s.pants ?? '#323846'), lwT = (s.skirt ? 0.05 : 0.074) * PPM, lwS = (s.skirt ? 0.044 : 0.064) * PPM;
    const seg = (A, B, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(X(A[0]), Y(A[1])); x.lineTo(X(B[0]), Y(B[1])); x.stroke(); };
    const legs = [];
    for (const sx of [-1, 1]) {
      // seen from the side both hips sit at the same spot, so the legs make an inverted V instead of crossing like scissors
      const u = ((cyc + (sx > 0 ? 0 : 0.5)) % 1 + 1) % 1, Hp = [sx * 0.088 * (1 - 0.8 * L * mv) + sway, hipY + 0.02];
      let K, A, rot = 0;
      if (sit > 0.5) { K = [sx * 0.15, hipY - 0.1]; A = [sx * 0.17, 0.08]; }
      else {
        const [fx, fy, roll] = gait(u); fwd[sx] = ex > 1e-3 ? fx / ex : 0;
        rot = roll * Math.max(L, 0.2);
        // the ankle rises when the heel peels off (the toe stays on the ground); front view: the lifted foot also drops a little lower on screen (it comes toward us)
        const heel = roll < 0 && fy === 0 ? 0.12 * Math.sin(-roll) : 0;
        const idleBend = sx > 0 ? idle * 0.03 * (0.5 + 0.5 * Math.sin(t * 0.9 + this.ph[1])) : 0;
        A = [Hp[0] + dir * L * fx + (1 - L) * sx * 0.012 * mv, 0.075 + fy * (0.4 + 0.6 * L) + (1 - L) * Math.max(0, fx) * 0.05 + heel + idleBend];
        // two-bone IK: the knee bends forward (toward dir) in side view; head-on it just foreshortens
        let dx = A[0] - Hp[0], dy = A[1] - Hp[1], d = Math.hypot(dx, dy); const dm = (lt + ls) * 0.999;
        if (d > dm) { A = [Hp[0] + dx / d * dm, Hp[1] + dy / d * dm]; dx = A[0] - Hp[0]; dy = A[1] - Hp[1]; d = dm; }
        const ux = dx / d, uy = dy / d, aa = (lt * lt - ls * ls + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, lt * lt - aa * aa));
        const bend = Math.max(L, 0.12) * dir;
        K = [Hp[0] + ux * aa - uy * hh * bend, Hp[1] + uy * aa + ux * hh * bend];
      }
      legs.push({ sx, Hp, K, A, rot });
    }
    // the far leg first (it is behind the near one in side view)
    legs.sort((a, b) => (L > 0.35 ? (a.sx * dir) - (b.sx * dir) : 0));
    const stick = (s.limbs ?? 'stick') === 'stick';   // 'stick': thin stick limbs + a sleeve stub (Kito series); 'full': trousers and full sleeves (After Dark)
    const farCol = shadeHex(legCol, -0.28 * clamp((L - 0.35) / 0.4, 0, 1) * mv);
    for (const [gi, g] of legs.entries()) {
      const lc = gi === 0 ? farCol : legCol;
      if (stick) { x.strokeStyle = OL; x.lineWidth = 17; x.beginPath(); x.moveTo(X(g.Hp[0]), Y(g.Hp[1])); x.lineTo(X(g.K[0]), Y(g.K[1])); x.lineTo(X(g.A[0]), Y(g.A[1])); x.stroke(); }
      else { seg(g.Hp, g.K, lwT + 14, OL); seg(g.K, g.A, lwS + 14, OL); seg(g.Hp, g.K, lwT, lc); seg(g.K, g.A, lwS, lc); }
      if (!stick && !s.skirt) { x.strokeStyle = 'rgba(0,0,0,.18)'; x.lineWidth = 5; x.beginPath(); x.moveTo(X(g.K[0] - 0.025), Y(g.K[1] + 0.02)); x.lineTo(X(g.K[0] + 0.02), Y(g.K[1] - 0.01)); x.stroke(); }
      // shoe: side view when walking across the screen, front view otherwise
      const side = sit < 0.5 && L > 0.35 && mv > 0.05, shoe = s.shoeColor ?? '#3b2618';
      x.save(); x.translate(X(g.A[0]), Y(g.A[1] - 0.035));
      if (side) { x.scale(dir, 1); x.rotate(clamp(-g.rot, -0.9, 0.6)); x.beginPath(); x.moveTo(-0.05 * PPM, 0.035 * PPM); x.lineTo(0.13 * PPM, 0.035 * PPM); x.quadraticCurveTo(0.15 * PPM, -0.01 * PPM, 0.08 * PPM, -0.03 * PPM); x.lineTo(0.0, -0.05 * PPM); x.quadraticCurveTo(-0.06 * PPM, -0.045 * PPM, -0.05 * PPM, 0.035 * PPM); x.closePath(); }
      else { x.beginPath(); x.ellipse(g.sx * 0.012 * PPM, 0, 0.068 * PPM, 0.042 * PPM * (1 - 0.35 * clamp(-g.rot, 0, 1)), 0, 0, 7); }
      x.fillStyle = shoe; x.fill(); x.save(); x.clip(); x.fillStyle = s.sole ?? (shoe === '#f2f0ea' ? '#c9c6bd' : 'rgba(255,255,255,.28)'); x.fillRect(-0.2 * PPM, 0.018 * PPM, 0.4 * PPM, 0.04 * PPM); x.restore();
      x.strokeStyle = OL; x.lineWidth = 8; x.stroke(); x.restore();
    }
    this.loco = { L, dir, wk, rn, mv, ph, sway, fwd };
    // the upper body leans into the motion
    x.save(); x.translate(X(sway), Y(hipY)); x.rotate(lean); x.translate(-X(0), -Y(hipY));
    // ---------------- torso
    const kind = s.top ?? 'jacket';
    const top = kind === 'suit' ? (s.suitColor ?? '#26324a') : kind === 'shirt' ? (s.shirtColor ?? '#a9cdf0') : kind === 'hoodie' ? (s.hoodColor ?? s.jacketColor ?? '#8fae86') : (s.jacketColor ?? '#ffc61a');
    const bw = 0.19 + (s.belly ?? 0.3) * 0.03;
    const torso = () => {
      x.beginPath();
      x.moveTo(X(-0.15), Y(shY)); x.quadraticCurveTo(X(-0.21), Y(shY), X(-0.21), Y(shY - 0.07));
      x.quadraticCurveTo(X(-bw - 0.01), Y((shY + hipY) / 2), X(-bw + 0.01), Y(hipY));
      x.lineTo(X(bw - 0.01), Y(hipY));
      x.quadraticCurveTo(X(bw + 0.01), Y((shY + hipY) / 2), X(0.21), Y(shY - 0.07));
      x.quadraticCurveTo(X(0.21), Y(shY), X(0.15), Y(shY)); x.closePath();
    };
    if (s.backpack) { // the pack peeks out behind the shoulders
      x.fillStyle = s.backpack; x.strokeStyle = OL; x.lineWidth = 10; rr(x, X(-0.25), Y(shY + 0.06), 0.5 * PPM, 0.42 * PPM, 0.08 * PPM); x.fill(); x.stroke();
    }
    if (s.skirt) { // skirt under the cardigan
      x.fillStyle = s.skirt; x.strokeStyle = OL; x.lineWidth = 10; x.beginPath();
      x.moveTo(X(-bw + 0.01), Y(hipY + 0.05)); x.lineTo(X(bw - 0.01), Y(hipY + 0.05)); x.lineTo(X(bw + 0.07), Y(hipY * 0.42)); x.quadraticCurveTo(X(0), Y(hipY * 0.36), X(-bw - 0.07), Y(hipY * 0.42)); x.closePath(); x.fill(); x.stroke();
    }
    const topC = kind === 'cardigan' ? (s.cardiganColor ?? top) : top;
    torso(); x.fillStyle = topC; x.fill();
    x.save(); torso(); x.clip();
    x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(X(0.08), Y(shY + 0.05), 0.2 * PPM, (shY - hipY + 0.1) * PPM);
    if (kind === 'suit') {
      x.fillStyle = s.shirtColor ?? '#f6f4ee'; x.beginPath(); x.moveTo(X(-0.085), Y(shY + 0.01)); x.lineTo(X(0.085), Y(shY + 0.01)); x.lineTo(X(0), Y(shY - 0.2)); x.closePath(); x.fill();
      if (s.tie) { x.fillStyle = s.tie; x.beginPath(); x.moveTo(X(-0.018), Y(shY - 0.01)); x.lineTo(X(0.018), Y(shY - 0.01)); x.lineTo(X(0.028), Y(shY - 0.2)); x.lineTo(X(0), Y(shY - 0.24)); x.lineTo(X(-0.028), Y(shY - 0.2)); x.closePath(); x.fill(); x.strokeStyle = OL; x.lineWidth = 5; x.stroke(); }
      x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 6; x.beginPath(); x.moveTo(X(-0.085), Y(shY)); x.lineTo(X(0), Y(shY - 0.2)); x.lineTo(X(0.085), Y(shY)); x.stroke();
      x.fillStyle = OL; for (const by of [0.27, 0.34]) { x.beginPath(); x.arc(X(0.0), Y(shY - by), 7, 0, 7); x.fill(); }
    } else if (kind === 'hoodie') {
      // kangaroo pocket + ribbed hem
      x.fillStyle = 'rgba(0,0,0,.10)'; x.beginPath(); x.moveTo(X(-0.12), Y(hipY + 0.06)); x.lineTo(X(-0.09), Y(hipY + 0.2)); x.lineTo(X(0.09), Y(hipY + 0.2)); x.lineTo(X(0.12), Y(hipY + 0.06)); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(30,40,25,.55)'; x.lineWidth = 6; x.stroke();
      x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(X(-0.3), Y(hipY + 0.045), 0.6 * PPM, 0.045 * PPM);
    } else if (kind === 'shirt') {
      x.strokeStyle = 'rgba(40,60,90,.45)'; x.lineWidth = 5; x.beginPath(); x.moveTo(X(0), Y(shY)); x.lineTo(X(0), Y(hipY + 0.04)); x.stroke();
      x.fillStyle = '#f7f7f2'; for (const by of [0.1, 0.19, 0.28]) { x.beginPath(); x.arc(X(0.018), Y(shY - by), 6, 0, 7); x.fill(); }
      x.fillStyle = '#3a2a20'; x.fillRect(X(-0.3), Y(hipY + 0.045), 0.6 * PPM, 0.04 * PPM); x.fillStyle = '#c9b27a'; x.fillRect(X(-0.025), Y(hipY + 0.05), 0.05 * PPM, 0.05 * PPM);
    } else if (kind === 'cardigan' && !s.cardiganColor) {
      x.fillStyle = s.blouse ?? '#efe4d4'; x.beginPath(); x.moveTo(X(-0.08), Y(shY + 0.01)); x.lineTo(X(0.08), Y(shY + 0.01)); x.lineTo(X(0), Y(shY - 0.2)); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(0,0,0,.3)'; x.lineWidth = 6; x.beginPath(); x.moveTo(X(-0.08), Y(shY)); x.lineTo(X(0), Y(shY - 0.2)); x.lineTo(X(0), Y(hipY + 0.05)); x.moveTo(X(0.08), Y(shY)); x.lineTo(X(0), Y(shY - 0.2)); x.stroke();
      x.fillStyle = '#f1e7c9'; for (const by of [0.25, 0.32, 0.39]) { x.beginPath(); x.arc(X(0.025), Y(shY - by), 6, 0, 7); x.fill(); }
      x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 5; for (const sx of [-1, 1]) x.strokeRect(X(sx > 0 ? 0.06 : -0.15), Y(hipY + 0.15), 0.09 * PPM, 0.08 * PPM);
    } else if (s.top === 'cardigan') {
      x.fillStyle = s.shirtColor ?? '#f3ead8'; x.beginPath(); x.moveTo(X(-0.1), Y(shY + 0.01)); x.lineTo(X(0.1), Y(shY + 0.01)); x.lineTo(X(0), Y(shY - 0.3)); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(0,0,0,.3)'; x.lineWidth = 6; x.beginPath(); x.moveTo(X(-0.1), Y(shY + 0.01)); x.lineTo(X(0), Y(shY - 0.3)); x.lineTo(X(0), Y(hipY)); x.stroke();
      x.fillStyle = '#e9dcc0'; for (const by of [0.36, 0.43]) { x.beginPath(); x.arc(X(0.022), Y(shY - by), 6, 0, 7); x.fill(); }
      x.fillStyle = 'rgba(0,0,0,.1)'; x.fillRect(X(-0.3), Y(hipY + 0.045), 0.6 * PPM, 0.045 * PPM);
      if (s.necklace) { x.strokeStyle = s.necklace; x.lineWidth = 4; x.beginPath(); x.arc(X(0), Y(shY + 0.06), 0.085 * PPM, 0.5, Math.PI - 0.5); x.stroke(); }
    } else {
      // bomber jacket: ribbed hem, collar, zipper, pocket seams
      x.fillStyle = s.ribColor ?? '#3a3a3c'; x.fillRect(X(-0.3), Y(hipY + 0.05), 0.6 * PPM, 0.06 * PPM);
      x.strokeStyle = 'rgba(80,60,0,.55)'; x.lineWidth = 6; x.beginPath(); x.moveTo(X(0), Y(shY)); x.lineTo(X(0), Y(hipY + 0.05)); x.stroke();
      x.lineWidth = 5; for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(X(sx * 0.07), Y(hipY + 0.2)); x.lineTo(X(sx * 0.13), Y(hipY + 0.1)); x.stroke(); }
      x.fillStyle = s.teeColor ?? '#2b2f36'; x.beginPath(); x.ellipse(X(0), Y(shY + 0.005), 0.06 * PPM, 0.035 * PPM, 0, 0, 7); x.fill();
    }
    x.restore();
    torso(); x.strokeStyle = OL; x.lineWidth = 11; x.stroke();
    if (kind === 'jacket') { // collar
      x.fillStyle = top; x.beginPath(); x.moveTo(X(-0.1), Y(shY + 0.035)); x.quadraticCurveTo(X(0), Y(shY - 0.04), X(0.1), Y(shY + 0.035)); x.lineTo(X(0.08), Y(shY - 0.03)); x.quadraticCurveTo(X(0), Y(shY - 0.09), X(-0.08), Y(shY - 0.03)); x.closePath(); x.fill(); x.lineWidth = 7; x.stroke();
    }
    if (kind === 'shirt') { // collar points
      x.fillStyle = top; x.strokeStyle = OL; x.lineWidth = 6;
      for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(X(0), Y(shY - 0.02)); x.lineTo(X(sx * 0.09), Y(shY + 0.03)); x.lineTo(X(sx * 0.07), Y(shY - 0.06)); x.closePath(); x.fill(); x.stroke(); }
    }
    if (s.backpack) { // straps
      x.strokeStyle = OL; x.lineWidth = 30; for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(X(sx * 0.13), Y(shY + 0.01)); x.lineTo(X(sx * 0.12), Y(hipY + 0.14)); x.stroke(); }
      x.strokeStyle = s.backpack; x.lineWidth = 20; for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(X(sx * 0.13), Y(shY + 0.01)); x.lineTo(X(sx * 0.12), Y(hipY + 0.14)); x.stroke(); }
    }
    if (kind === 'hoodie' && s.hood === 'up') { // drawstrings with white tips
      for (const sx of [-1, 1]) {
        const x0 = X(sx * 0.05), y0 = Y(shY + 0.01), x1 = X(sx * 0.055), y1 = Y(shY - 0.17);
        x.strokeStyle = OL; x.lineWidth = 11; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke();
        x.strokeStyle = '#f4f2ec'; x.lineWidth = 6; x.stroke();
        x.fillStyle = '#f4f2ec'; x.strokeStyle = OL; x.lineWidth = 4; rr(x, x1 - 6, y1, 12, 22, 4); x.fill(); x.stroke();
      }
    }
    if (s.chain) { x.strokeStyle = '#d9dde3'; x.lineWidth = 6; x.setLineDash([7, 5]); x.beginPath(); x.moveTo(X(-0.09), Y(shY + 0.005)); x.quadraticCurveTo(X(0), Y(shY - 0.16), X(0.09), Y(shY + 0.005)); x.stroke(); x.setLineDash([]); }
    // ---------------- arms
    const sleeve = kind === 'cardigan' ? (s.cardiganColor ?? top) : top, idle_ = idle;
    const hands = {};
    const lo = this.loco, spk = this.speak ?? 0;
    for (const [side, sx] of [['r', -1], ['l', 1]]) {
      let a1 = p[side + 'a1'], a2 = p[side + 'a2'];
      if (p.fidget > 0) a2 += Math.sin(t * 7 + sx) * 6 * p.fidget;
      if (side === 'r' && p.scribble > 0) a2 += Math.sin(t * 24) * 8 * p.scribble;
      if (p.fist > 0) { a1 += Math.sin(t * 10) * 6 * p.fist; a2 += Math.sin(t * 10) * 8 * p.fist; }
      const busy = (side === 'l' && (p.cup > 0.5 || p.trolley > 0.5)) || (side === 'r' && (p.cupR > 0.5 || p.phone > 0.5 || p.palm > 0.5));
      const pk = p.pocket > 0.5 && !busy ? 1 - clamp((lo.mv - 0.1) / 0.4, 0, 1) : 0;   // hand in the pocket; walking takes it out to swing
      if (p.pocket > 0.5 && !busy) { a1 = 8 + (a1 - 8) * pk; a2 = 4 + (a2 - 4) * pk; }
      const holding = pk > 0.5 || p.papers > 0.5 || p.pillow > 0.5 || (side === 'r' && p.mug > 0.5) || (side === 'l' && (p.cup > 0.5 || p.trolley > 0.5)) || (side === 'r' && (p.cupR > 0.5 || p.phone > 0.5 || p.palm > 0.5));
      const free = holding ? 0 : clamp(1 - Math.max(0, Math.abs(a1 - 8) - 22) / 25, 0, 1) * (a2 > -60 ? 1 : 0);
      const af = -(lo.fwd?.[sx] ?? 0);   // arms swing against the same-side leg
      // the torso always faces us, so the arms swing as seen from the front (a side swing would open and close both arms
      // like scissors): the forward arm comes in front of the hip with the elbow bent, the back arm hangs straight and a bit out;
      // a small shared drift hints at the shoulders turning
      let foreK = 1;
      if (lo.wk > 0 && free > 0) {
        const k = lo.wk * free, fw = Math.max(0, af), sh = sx * lo.dir * lo.L * 3.5 * (lo.fwd?.[1] ?? 0) * k;
        a1 += -6 * af * k + sh; a2 += (-4 * af - 20 * fw) * k + sh; foreK = 1 - 0.22 * fw * k;
      }
      if (lo.rn > 0) { // pumping arms, elbows bent
        const G1 = lo.dir * 48 * af, G2 = G1 + lo.dir * 95;
        const r1 = sx * G1 * lo.L + (1 - lo.L) * (20 + 12 * af), r2 = sx * G2 * lo.L + (1 - lo.L) * (-100 + 30 * af);
        const k = lo.rn * (side === 'l' && p.trolley > 0.5 ? 0.45 : 1); a1 += (r1 - a1) * k; a2 += (r2 - a2) * k;
      }
      if (stick) { // Kito series: both hands gesture a little while speaking
        const fr = !(p.phone > 0.5 && side === 'r') && p.papers < 0.5 && p.pillow < 0.5 && !(p.mug > 0.5 && side === 'r') && sit < 0.5;
        if (fr) { const g = side === 'l' ? 1 : 0.55; a1 += sp * g * (Math.sin(t * 2.3 + this.ph[0] + sx) * 4 + 3); a2 += sp * g * (Math.sin(t * 3.1 + this.ph[1] + sx) * 10 - 6); }
      } else if (spk > 0 && free > 0 && side === 'r') a2 -= spk * free * (26 + 16 * Math.sin(t * 3.1 + this.ph[2]));   // talks with the hand a little
      if (idle_ > 0 && free > 0) a1 += idle_ * 2.5 * Math.sin(t * 1.3 + sx);
      a1 += Math.sin(t * 0.9 + this.ph[2] + sx) * 1.2; a2 += Math.sin(t * 1.1 + this.ph[0] - sx) * 1.6;
      const dirv = a => [sx * Math.sin(rad(a)), -Math.cos(rad(a))];
      const S = [sx * 0.19, shY - 0.05]; const d1 = dirv(a1), d2 = dirv(a2);
      const fl = 0.24 * (1 - 0.5 * pk) * foreK;   // a forearm pushed into the pocket points at the lens: foreshortened
      const E = [S[0] + d1[0] * 0.26, S[1] + d1[1] * 0.26], Hd = [E[0] + d2[0] * fl, E[1] + d2[1] * fl];
      // full sleeves with a cuff, outlined
      const ln = (A, B, w, c) => { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.moveTo(X(A[0]), Y(A[1])); x.lineTo(X(B[0]), Y(B[1])); x.stroke(); };
      if (stick) {
        x.beginPath(); x.moveTo(X(S[0]), Y(S[1])); x.lineTo(X(E[0]), Y(E[1])); x.lineTo(X(Hd[0]), Y(Hd[1])); x.strokeStyle = OL; x.lineWidth = 17; x.stroke();
        const Sl = [S[0] + d1[0] * 0.11, S[1] + d1[1] * 0.11];
        x.beginPath(); x.moveTo(X(S[0]), Y(S[1])); x.lineTo(X(Sl[0]), Y(Sl[1])); x.strokeStyle = OL; x.lineWidth = 52; x.stroke(); x.strokeStyle = sleeve; x.lineWidth = 38; x.stroke();
        hands[side] = { x: X(Hd[0] + d2[0] * 0.035), y: Y(Hd[1] + d2[1] * 0.035), a: Math.atan2(-d2[1], d2[0]), pk };
        continue;
      }
      ln(S, E, 0.062 * PPM + 13, OL); ln(E, Hd, 0.054 * PPM + 13, OL); ln(S, E, 0.062 * PPM, sleeve); ln(E, Hd, 0.054 * PPM, sleeve);
      x.strokeStyle = 'rgba(0,0,0,.14)'; x.lineWidth = 0.054 * PPM; x.lineCap = 'butt'; const C0 = [Hd[0] - d2[0] * 0.035, Hd[1] - d2[1] * 0.035]; x.beginPath(); x.moveTo(X(C0[0]), Y(C0[1])); x.lineTo(X(Hd[0]), Y(Hd[1])); x.stroke(); x.lineCap = 'round';
      hands[side] = { x: X(Hd[0] + d2[0] * 0.04), y: Y(Hd[1] + d2[1] * 0.04), a: Math.atan2(-d2[1], d2[0]), pk };
    }
    if (kind === 'hoodie' && (hands.r?.pk > 0.5 || hands.l?.pk > 0.5)) { // the pocket goes over the wrists: hands are inside it
      x.beginPath(); x.moveTo(X(-0.12), Y(hipY + 0.06)); x.lineTo(X(-0.09), Y(hipY + 0.2)); x.lineTo(X(0.09), Y(hipY + 0.2)); x.lineTo(X(0.12), Y(hipY + 0.06)); x.closePath();
      x.fillStyle = topC; x.fill(); x.fillStyle = 'rgba(0,0,0,.10)'; x.fill(); x.strokeStyle = 'rgba(30,40,25,.55)'; x.lineWidth = 6; x.stroke();
    }
    // ---------------- head
    if (p.blanket > 0.5) this.drawBlanket(x, X, Y, shY, hipY);
    x.save(); x.translate(hx, hy + R * 0.85); x.rotate(roll); x.translate(0, -R * 0.85);
    this.drawHead(x, R, p, lx, ly);
    x.restore();
    // ---------------- hands & props on top
    if (p.trolley > 0.5) { // shopping trolley held in the left hand
      const h = hands.l, gx = h.x + 0.1 * PPM, gy = Y(0.1);
      x.strokeStyle = OL; x.lineWidth = 9; x.beginPath(); x.moveTo(h.x, h.y); x.lineTo(gx + 0.02 * PPM, gy - 0.5 * PPM); x.lineTo(gx + 0.02 * PPM, gy); x.stroke();
      x.fillStyle = '#b8323a'; x.lineWidth = 8; rr(x, gx - 0.12 * PPM, gy - 0.5 * PPM, 0.26 * PPM, 0.46 * PPM, 18); x.fill();
      x.save(); rr(x, gx - 0.12 * PPM, gy - 0.5 * PPM, 0.26 * PPM, 0.46 * PPM, 18); x.clip();
      x.fillStyle = 'rgba(30,70,40,.55)'; for (let i = 0; i < 4; i++) { x.fillRect(gx - 0.12 * PPM + i * 0.075 * PPM, gy - 0.5 * PPM, 0.03 * PPM, 0.46 * PPM); x.fillRect(gx - 0.12 * PPM, gy - 0.48 * PPM + i * 0.12 * PPM, 0.26 * PPM, 0.03 * PPM); }
      x.restore(); rr(x, gx - 0.12 * PPM, gy - 0.5 * PPM, 0.26 * PPM, 0.46 * PPM, 18); x.stroke();
      x.fillStyle = '#26221f'; for (const wx of [-0.07, 0.09]) { x.beginPath(); x.arc(gx + wx * PPM, gy + 0.02 * PPM, 0.045 * PPM, 0, 7); x.fill(); x.stroke(); }
    }
    for (const side of ['r', 'l']) {
      const h = hands[side];
      if (side === 'r' && p.phone > 0.5) {
        x.save(); x.translate(h.x, h.y); x.rotate(-h.a + Math.PI / 2);
        x.fillStyle = '#17181c'; rr(x, -26, -50, 52, 100, 10); x.fill(); x.strokeStyle = OL; x.lineWidth = 7; x.stroke();
        if (p.phoneFace < 0.5) { x.fillStyle = s.phoneGlow ?? '#3a6ea5'; rr(x, -19, -42, 38, 84, 6); x.fill(); }
        else { x.fillStyle = '#3a3d44'; rr(x, -20, -44, 22, 30, 6); x.fill(); x.fillStyle = '#0b0c0f'; for (const [cx, cy] of [[-13, -36], [-5, -22]]) { x.beginPath(); x.arc(cx, cy, 5, 0, 7); x.fill(); } x.fillStyle = '#ff3b3b'; x.beginPath(); x.arc(12, -38, 4, 0, 7); x.fill(); }
        x.restore();
      }
      const cupHere = (side === 'l' && p.cup > 0.5) || (side === 'r' && p.cupR > 0.5);
      if (cupHere) { // iced coffee: clear cup, ice, dome lid, green straw
        const cx = h.x, cy = h.y - 18, w0 = 40, w1 = 32, ch = 120, lvl = clamp(1 - (p.cupDrain ?? 0), 0, 1);
        x.strokeStyle = OL; x.lineWidth = 7;
        x.beginPath(); x.moveTo(cx + 4, cy - ch - 18); x.lineTo(cx + 16, cy - ch - 78); x.lineWidth = 13; x.stroke(); x.strokeStyle = '#3fbf6a'; x.lineWidth = 7; x.stroke();
        const cup = () => { x.beginPath(); x.moveTo(cx - w0, cy - ch); x.lineTo(cx + w0, cy - ch); x.lineTo(cx + w1, cy + 20); x.lineTo(cx - w1, cy + 20); x.closePath(); };
        cup(); x.fillStyle = 'rgba(235,245,250,.9)'; x.fill();
        x.save(); cup(); x.clip(); const top0 = cy + 20 - (ch + 20) * 0.92 * lvl;
        x.fillStyle = '#b07a4f'; x.fillRect(cx - w0, top0, w0 * 2, cy + 30 - top0);
        x.fillStyle = 'rgba(255,255,255,.55)'; if (lvl > 0.2) for (const [ix, iy] of [[-14, 0.25], [10, 0.4], [-4, 0.6]]) x.fillRect(cx + ix - 10, top0 + (cy + 20 - top0) * iy - 10, 22, 20);
        x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(cx - w0 + 8, cy - ch, 8, ch + 20); x.restore();
        cup(); x.strokeStyle = OL; x.lineWidth = 7; x.stroke();
        x.fillStyle = '#f6f6f2'; x.beginPath(); x.ellipse(cx, cy - ch, w0 + 6, 22, 0, Math.PI, 0); x.closePath(); x.fill(); x.stroke();
        x.fillStyle = '#2f5d3a'; x.fillRect(cx - w0 * 0.8, cy - ch * 0.62, w0 * 1.6, 26); x.fillStyle = '#f6f6f2'; x.font = '900 18px Montserrat, sans-serif'; x.textAlign = 'center'; x.fillText('ყავა', cx, cy - ch * 0.62 + 20);
      }
      const hidden = h.pk > 0.5 && !cupHere;
      if (hidden) continue;
      x.fillStyle = '#fbf8f2'; x.strokeStyle = OL; x.lineWidth = 8;
      if (side === 'r' && p.palm > 0.5) { // open palm: "stop"
        x.save(); x.translate(h.x, h.y); x.rotate(-h.a + Math.PI / 2);
        for (let k = 0; k < 4; k++) { x.beginPath(); x.ellipse(-16 + k * 11, -30 - (k === 1 || k === 2 ? 6 : 0), 7, 16, 0, 0, 7); x.fill(); x.stroke(); }
        x.beginPath(); x.ellipse(26, -4, 8, 15, -0.9, 0, 7); x.fill(); x.stroke();
        x.beginPath(); x.ellipse(0, -2, 26, 24, 0, 0, 7); x.fill(); x.stroke();
        x.restore(); continue;
      }
      x.beginPath(); x.arc(h.x, h.y, p.fist > 0.5 ? 25 : 22, 0, 7); x.fill(); x.stroke();
      if (p.fist < 0.5) { x.beginPath(); x.ellipse(h.x + Math.cos(h.a + (side === 'r' ? -1.6 : 1.6)) * 16, h.y - Math.sin(h.a + (side === 'r' ? -1.6 : 1.6)) * 16, 8, 12, -h.a, 0, 7); x.fill(); x.stroke(); }
    }
    if (p.mug > 0.5) {
      const h = hands.r; x.save(); x.translate(h.x + 6, h.y - 34);
      x.fillStyle = s.mugColor ?? '#f2f0ea'; x.strokeStyle = OL; x.lineWidth = 7; rr(x, -26, -36, 52, 62, 8); x.fill(); x.stroke();
      x.beginPath(); x.arc(30, -6, 14, -1.3, 1.3); x.lineWidth = 8; x.stroke();
      x.fillStyle = '#c94f4f'; x.fillRect(-20, -18, 40, 9);
      x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 5; for (const k of [-8, 8]) { x.beginPath(); x.moveTo(k, -44); x.quadraticCurveTo(k + 10 * Math.sin(t * 2 + k), -62, k, -80); x.stroke(); }
      x.restore();
      x.fillStyle = '#fbf8f2'; x.strokeStyle = OL; x.lineWidth = 8; x.beginPath(); x.arc(h.x, h.y, 18, 0, 7); x.fill(); x.stroke();
    }
    if (p.pillow > 0.5) {
      const hug = p.pillow > 1.5, h = hug ? { x: (hands.r.x + hands.l.x) / 2, y: (hands.r.y + hands.l.y) / 2 } : hands.l;
      x.save(); x.translate(h.x + (hug ? 0 : 100), h.y - (hug ? 10 : 40)); x.rotate(hug ? 0.06 : -0.12); x.scale(hug ? 1.7 : 2.0, hug ? 1.7 : 2.0);
      if (!hug) { x.fillStyle = '#5b6fa8'; rr(x, -120, 30, 220, 60, 12); x.fill(); x.strokeStyle = OL; x.lineWidth = 7; x.stroke(); x.strokeStyle = '#f4d35e'; x.lineWidth = 5; for (const k of [-80, -30, 20, 70]) { x.beginPath(); x.moveTo(k, 32); x.lineTo(k, 88); x.stroke(); } }
      x.fillStyle = '#fbfaf5'; x.strokeStyle = OL; x.lineWidth = 8;
      x.beginPath(); x.moveTo(-110, -60); x.quadraticCurveTo(0, -78, 110, -60); x.quadraticCurveTo(126, 0, 110, 60); x.quadraticCurveTo(0, 76, -110, 60); x.quadraticCurveTo(-126, 0, -110, -60); x.closePath(); x.fill(); x.stroke();
      x.strokeStyle = 'rgba(46,32,25,.25)'; x.lineWidth = 5; x.beginPath(); x.moveTo(-60, -20); x.quadraticCurveTo(0, 10, 60, -15); x.stroke();
      x.restore();
      if (hug) for (const side of ['r', 'l']) { const hh = hands[side]; x.fillStyle = '#fbf8f2'; x.strokeStyle = OL; x.lineWidth = 8; x.beginPath(); x.arc(hh.x, hh.y, 18, 0, 7); x.fill(); x.stroke(); }
      else { const hh = hands.l; x.fillStyle = '#fbf8f2'; x.strokeStyle = OL; x.lineWidth = 8; x.beginPath(); x.arc(hh.x, hh.y, 18, 0, 7); x.fill(); x.stroke(); }
    }
    if (p.papers > 0.5) {
      const mx = (hands.r.x + hands.l.x) / 2, my = (hands.r.y + hands.l.y) / 2;
      x.save(); x.translate(mx, my - 30); x.rotate(-0.08);
      x.fillStyle = '#ffffff'; x.fillRect(-90, -120, 180, 150); x.strokeStyle = OL; x.lineWidth = 7; x.strokeRect(-90, -120, 180, 150);
      x.fillStyle = '#c8102e'; x.fillRect(-70, -100, 90, 14); x.fillStyle = '#bbb'; for (let i = 0; i < 4; i++) x.fillRect(-70, -70 + i * 22, 130 - i * 15, 8);
      if (p.page > 0.5) { x.fillStyle = '#2e2019'; x.font = '800 22px Montserrat, sans-serif'; x.textAlign = 'right'; x.fillText(p.page > 2.5 ? 'p.3' : p.page > 1.5 ? 'p.2' : 'p.1', 80, 18); }
      x.restore();
    }
    x.restore(); // lean
  }

  drawHead(x, R, p, lx, ly) {
    const s = this.spec, t = this.t;
    const fx = lx * R * 0.22, fy = -ly * R * 0.12; // features slide toward where he looks (fake 3/4 turn)
    // hood / headscarf: the back part sits behind the head
    const wrap = s.hood === 'up' ? { col: s.hoodColor ?? s.jacketColor, o: [0, -0.04, 1.3, 1.32], i: [0, 0.13, 0.97, 1.0] } : s.scarf ? { col: s.scarf, dots: s.scarfDots, o: [0, -0.02, 1.15, 1.15], i: [0, 0.2, 0.84, 0.86], knot: true } : null;
    const ell = (e, rev) => x.ellipse(e[0] * R + fx * 0.3, e[1] * R, e[2] * R, e[3] * R, 0, 0, Math.PI * 2, rev);
    if (wrap) { x.fillStyle = wrap.col; x.strokeStyle = OL; x.lineWidth = 11; x.beginPath(); ell(wrap.o); x.fill(); x.stroke(); }
    // head disc
    x.fillStyle = '#fbf8f2';
    x.beginPath(); x.arc(0, 0, R, 0, 7); x.fill();
    x.save(); x.beginPath(); x.arc(0, 0, R, 0, 7); x.clip();
    x.fillStyle = 'rgba(120,90,70,.08)'; x.beginPath(); x.arc(R * 0.25, R * 0.3, R * 0.95, 0, 7); x.fill(); x.fillStyle = '#fbf8f2'; x.beginPath(); x.arc(-R * 0.05, -R * 0.05, R * 0.92, 0, 7); x.fill();
    // stubble
    if (s.stubble) { x.fillStyle = 'rgba(70,60,70,.13)'; x.beginPath(); x.ellipse(fx, R * 0.55 + fy, R * 0.75, R * 0.38, 0, 0, 7); x.fill(); }
    // hair
    const hair = s.hair ?? 'short';
    x.fillStyle = s.hairColor ?? '#1b1410'; x.strokeStyle = OL; x.lineWidth = 9;
    if (hair === 'short') {
      x.beginPath(); x.moveTo(-R * 1.05, R * 0.05); x.lineTo(-R * 0.98, -R * 0.15);
      const n = 7; for (let i = 0; i <= n; i++) { const u = i / n, ax = -R * 0.95 + u * R * 1.9 + fx * 0.6, ay = -R * 0.42 - Math.sin(u * Math.PI) * R * 0.12; x.lineTo(ax, ay + (i % 2 ? R * 0.08 : 0)); }
      x.lineTo(R * 0.98, -R * 0.15); x.lineTo(R * 1.05, R * 0.05); x.lineTo(R * 1.1, -R * 1.2); x.lineTo(-R * 1.1, -R * 1.2); x.closePath(); x.fill(); x.stroke();
    } else if (hair === 'slick') {
      x.beginPath(); x.moveTo(-R * 1.05, R * 0.0); x.quadraticCurveTo(-R * 0.9, -R * 0.55, -R * 0.2 + fx * 0.5, -R * 0.5); x.quadraticCurveTo(R * 0.5 + fx * 0.5, -R * 0.72, R * 1.0, -R * 0.2); x.lineTo(R * 1.1, -R * 1.2); x.lineTo(-R * 1.1, -R * 1.2); x.closePath(); x.fill(); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 10; x.beginPath(); x.arc(-R * 0.1, -R * 0.2, R * 0.6, -2.4, -1.6); x.stroke();
    } else if (hair === 'fringe') { // short hair with a fringe (shows under the hood)
      x.beginPath(); x.moveTo(-R * 1.05, -R * 0.05); x.lineTo(-R * 0.86, -R * 0.4);
      const n = 9; for (let i = 0; i <= n; i++) { const u = i / n; x.lineTo(-R * 0.82 + u * R * 1.64 + fx * 0.5, (i % 2 ? -R * 0.36 : -R * 0.55) - u * R * 0.04); }
      x.lineTo(R * 0.9, -R * 0.42); x.lineTo(R * 1.05, -R * 0.05); x.lineTo(R * 1.1, -R * 1.2); x.lineTo(-R * 1.1, -R * 1.2); x.closePath(); x.fill(); x.stroke();
    } else if (hair === 'side' || hair === 'bun') { // neat side part
      x.beginPath(); x.moveTo(-R * 1.05, -R * 0.02); x.quadraticCurveTo(-R * 0.95, -R * 0.5, -R * 0.42 + fx * 0.5, -R * 0.6); x.lineTo(-R * 0.3 + fx * 0.5, -R * 0.52);
      x.quadraticCurveTo(R * 0.45 + fx * 0.5, -R * 0.8, R * 1.02, -R * 0.12); x.lineTo(R * 1.1, -R * 1.2); x.lineTo(-R * 1.1, -R * 1.2); x.closePath(); x.fill(); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 8; x.beginPath(); x.arc(R * 0.2, -R * 0.15, R * 0.62, -2.3, -1.4); x.stroke();
    } else if (hair === 'long') {
      x.beginPath(); x.moveTo(-R * 1.1, R * 0.2); x.lineTo(-R * 1.0, -R * 0.2);
      x.quadraticCurveTo(-R * 0.75 + fx * 0.4, -R * 0.12, -R * 0.35 + fx * 0.5, -R * 0.52); x.quadraticCurveTo(R * 0.2 + fx * 0.5, -R * 0.38, R * 0.98, -R * 0.05);
      x.lineTo(R * 1.1, R * 0.2); x.lineTo(R * 1.1, -R * 1.2); x.lineTo(-R * 1.1, -R * 1.2); x.closePath(); x.fill(); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 9; x.beginPath(); x.arc(-R * 0.15, -R * 0.15, R * 0.72, -2.5, -1.7); x.stroke();
    } else if (hair === 'bald') {
      for (const sx of [-1, 1]) { x.beginPath(); x.ellipse(sx * R * 0.92, -R * 0.05, R * 0.2, R * 0.33, sx * 0.2, 0, 7); x.fill(); }
      x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.ellipse(-R * 0.35, -R * 0.68, R * 0.18, R * 0.07, -0.4, 0, 7); x.fill();
    }
    x.restore();
    x.strokeStyle = OL; x.lineWidth = 11; x.beginPath(); x.arc(0, 0, R, 0, 7); x.stroke();
    if (hair === 'bald') { x.fillStyle = s.hairColor; x.lineWidth = 7; for (const sx of [-1, 1]) { x.beginPath(); x.ellipse(sx * R * 0.97, -R * 0.02, R * 0.12, R * 0.26, sx * 0.2, 0, 7); x.fill(); x.stroke(); } }
    // ears (small half-discs) for character; long hair covers them with side locks
    x.fillStyle = '#fbf8f2'; x.lineWidth = 8;
    if (hair === 'long') {
      x.fillStyle = s.hairColor ?? '#3a2418'; x.strokeStyle = OL; x.lineWidth = 9;
      for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(sx * R * 0.86, -R * 0.45); x.quadraticCurveTo(sx * R * 1.22, -R * 0.1, sx * R * 1.16, R * 0.75); x.quadraticCurveTo(sx * R * 1.0, R * 1.05, sx * R * 0.84, R * 0.95); x.quadraticCurveTo(sx * R * 0.98, R * 0.3, sx * R * 0.86, -R * 0.45); x.closePath(); x.fill(); x.stroke(); }
      if (s.earrings) { x.fillStyle = s.earrings; for (const sx of [-1, 1]) { x.beginPath(); x.arc(sx * R * 1.02, R * 0.42, R * 0.05, 0, 7); x.fill(); } }
    } else if (!wrap) for (const sx of [-1, 1]) { x.beginPath(); x.arc(sx * R * 1.0 - fx * 0.2, R * 0.08, R * 0.13, sx > 0 ? -1.4 : 1.75, sx > 0 ? 1.4 : 4.55); x.fill(); x.stroke(); }
    if (wrap) { // front band of the hood / scarf around the face
      x.save(); if (wrap.knot) { x.beginPath(); x.rect(-R * 2, -R * 2, R * 4, R * 2.75); x.clip(); }
      x.beginPath(); ell(wrap.o); ell(wrap.i, true); x.fillStyle = wrap.col; x.fill('evenodd');
      if (wrap.dots) { x.save(); x.clip('evenodd'); x.fillStyle = wrap.dots; for (let a = 0; a < 26; a++) { const ang = a / 26 * Math.PI * 2, rr2 = R * (1.0 + (a % 2) * 0.08); x.beginPath(); x.arc(Math.cos(ang) * rr2 + fx * 0.3, Math.sin(ang) * rr2, R * 0.045, 0, 7); x.fill(); } x.restore(); }
      x.strokeStyle = OL; x.lineWidth = 11; x.beginPath(); ell(wrap.o); x.stroke(); x.lineWidth = 9; x.beginPath(); ell(wrap.i); x.stroke();
      x.strokeStyle = 'rgba(0,0,0,.18)'; x.lineWidth = 14; x.beginPath(); x.ellipse(wrap.i[0] * R + fx * 0.3, wrap.i[1] * R, wrap.i[2] * R + 9, wrap.i[3] * R + 9, 0, Math.PI * 1.08, Math.PI * 1.92); x.stroke();
      x.restore();
      if (wrap.knot) { x.fillStyle = wrap.col; x.strokeStyle = OL; x.lineWidth = 8; for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(fx * 0.3, R * 1.02); x.lineTo(fx * 0.3 + sx * R * 0.28, R * 1.3); x.lineTo(fx * 0.3 + sx * R * 0.08, R * 1.36); x.closePath(); x.fill(); x.stroke(); } x.beginPath(); x.arc(fx * 0.3, R * 1.02, R * 0.1, 0, 7); x.fill(); x.stroke(); }
    }
    if (s.earbud && (p.bud ?? 1) > 0.5) { x.fillStyle = '#f7f7f5'; x.strokeStyle = OL; x.lineWidth = 6; rr(x, R * 0.8 + fx * 0.2, R * 0.08, R * 0.13, R * 0.13, R * 0.06); x.fill(); x.stroke(); rr(x, R * 0.84 + fx * 0.2, R * 0.18, R * 0.05, R * 0.2, R * 0.025); x.fill(); x.stroke(); }
    if (s.cap) { // flat cap
      x.fillStyle = s.cap; x.strokeStyle = OL; x.lineWidth = 9;
      x.beginPath(); x.moveTo(-R * 1.04, -R * 0.42); x.bezierCurveTo(-R * 0.75, -R * 1.2, R * 0.5, -R * 1.24, R * 1.04, -R * 0.52);
      x.lineTo(R * 1.24, -R * 0.44); x.quadraticCurveTo(R * 0.2 + fx * 0.6, -R * 0.3, -R * 1.04, -R * 0.42); x.closePath(); x.fill(); x.stroke();
      x.strokeStyle = 'rgba(0,0,0,.3)'; x.lineWidth = 6; x.beginPath(); x.moveTo(-R * 0.95, -R * 0.5); x.quadraticCurveTo(R * 0.1 + fx * 0.6, -R * 0.62, R * 1.0, -R * 0.55); x.stroke();
      x.fillStyle = OL; x.beginPath(); x.arc(-R * 0.05, -R * 1.07, R * 0.05, 0, 7); x.fill();
    }
    // ---------------- eyes
    const blink = this.blinkAt(t), open0 = clamp(p.eyeOpen * (1 - blink), 0, 1.6);
    const sq = clamp(p.squint + Math.max(0, p.smile) * 0.2, 0, 1);
    const ex = R * 0.34, ey = -R * 0.04 + fy;
    for (const sx of [-1, 1]) {
      const cx = sx * ex + fx, cy = ey, open = open0 * (sx < 0 ? p.eyeR : p.eyeL);
      x.fillStyle = OL; x.strokeStyle = OL;
      if (s.lashes && open >= 0.18) { x.lineWidth = 6; for (const k of [0, 1]) { x.beginPath(); x.moveTo(cx + sx * R * 0.06, cy - R * 0.07 - k * R * 0.03); x.lineTo(cx + sx * R * (0.16 + k * 0.02), cy - R * (0.13 + k * 0.05)); x.stroke(); } }
      if (open > 1.18) { // wide shocked eyes: white with small pupil
        const rr2 = R * (0.13 + (open - 1.18) * 0.12);
        x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, cy, rr2, 0, 7); x.fill(); x.lineWidth = 7; x.stroke();
        x.fillStyle = OL; x.beginPath(); x.arc(cx + lx * rr2 * 0.35, cy - ly * rr2 * 0.35, rr2 * 0.38, 0, 7); x.fill();
      } else if (open < 0.18) { // closed
        x.lineWidth = 9; x.beginPath();
        if (p.smile > 0.3) x.arc(cx, cy + R * 0.04, R * 0.09, Math.PI * 1.15, Math.PI * 1.85); else x.arc(cx, cy - R * 0.06, R * 0.09, Math.PI * 0.15, Math.PI * 0.85);
        x.stroke();
      } else {
        const ry = R * 0.105 * clamp(open, 0.2, 1.1) * (1 - sq * 0.45), rx = R * 0.07;
        x.beginPath(); x.ellipse(cx + lx * R * 0.05, cy - ly * R * 0.04, rx, ry, 0, 0, 7); x.fill();
        x.fillStyle = '#fff'; x.beginPath(); x.arc(cx + lx * R * 0.05 + rx * 0.3, cy - ly * R * 0.04 - ry * 0.4, rx * 0.28, 0, 7); x.fill();
        if (open < 0.85 && p.smile < 0.3) { // heavy lids (sad/tired)
          x.strokeStyle = OL; x.lineWidth = 7; x.beginPath(); x.moveTo(cx - rx * 1.6, cy - ry * 0.2); x.lineTo(cx + rx * 1.6, cy - ry * 0.2); x.stroke();
        }
      }
    }
    // ---------------- brows
    const bt = s.browThick ?? 1;
    x.strokeStyle = s.browColor ?? OL; x.lineWidth = 11 * bt;
    for (const sx of [-1, 1]) {
      const cx = sx * ex + fx, cy = ey - R * 0.27 - p.browUp * R * 0.1 + p.browIn * R * 0.04 - (sx > 0 ? p.brow1 * R * 0.13 : -p.brow1 * R * 0.02);
      const ang = -sx * (p.browIn * 0.35 - p.browSad * 0.4) + (sx > 0 ? -p.brow1 * 0.25 : 0);
      x.save(); x.translate(cx, cy); x.rotate(ang); x.beginPath(); x.moveTo(-R * 0.13, 0); x.lineTo(R * 0.13, 0); x.stroke(); x.restore();
    }
    // ---------------- glasses
    if (s.glasses) {
      x.strokeStyle = OL; x.lineWidth = 8;
      for (const sx of [-1, 1]) { x.beginPath(); x.arc(sx * ex + fx, ey, R * 0.2, 0, 7); x.stroke(); }
      x.beginPath(); x.moveTo(-ex + R * 0.2 + fx, ey); x.quadraticCurveTo(fx, ey - R * 0.06, ex - R * 0.2 + fx, ey); x.stroke();
      x.fillStyle = 'rgba(180,220,255,.18)'; for (const sx of [-1, 1]) { x.beginPath(); x.arc(sx * ex + fx, ey, R * 0.19, 0, 7); x.fill(); }
    }
    // ---------------- nose (small curve)
    x.strokeStyle = OL; x.lineWidth = 7; x.beginPath(); x.arc(fx * 1.15 + R * 0.02, R * 0.17 + fy, R * 0.07, -0.3, 1.9); x.stroke();
    // ---------------- mouth
    const talk = this.talk, mo = clamp(p.jaw + talk * 0.8, 0, 1.2);
    const my = (s.mustache ? R * 0.5 : R * 0.42) + fy, mx = fx * 1.05;
    const mw = R * (0.16 + Math.max(0, p.smile) * 0.12);
    if (mo > 0.12) {
      x.fillStyle = '#5a1f1c'; x.strokeStyle = OL; x.lineWidth = 7;
      x.beginPath(); x.ellipse(mx, my + mo * R * 0.05, mw * (0.7 + p.smile * 0.2), R * (0.04 + mo * 0.12), 0, 0, 7); x.fill(); x.stroke();
      if (mo > 0.4) { x.fillStyle = '#e66a6a'; x.beginPath(); x.ellipse(mx, my + mo * R * 0.12, mw * 0.4, R * 0.035 * mo, 0, 0, 7); x.fill(); }
    } else {
      x.strokeStyle = s.lips ?? OL; x.lineWidth = s.lips ? 11 : 8; x.beginPath();
      const c = p.smile * R * 0.12; x.moveTo(mx - mw, my - c * 0.5); x.quadraticCurveTo(mx, my + c, mx + mw, my - c * 0.5); x.stroke();
    }
    // ---------------- mustache (drawn over the mouth's top)
    if (s.mustache) {
      const big = s.mustache === 'big' ? 1 : 0.55, droop = p.mustDroop - Math.max(0, p.smile) * 0.4;
      const my0 = R * 0.33 + fy;
      x.fillStyle = s.mustColor ?? '#21160f'; x.strokeStyle = OL; x.lineWidth = 7;
      for (const sx of [-1, 1]) {
        x.beginPath(); x.moveTo(mx, my0 - R * 0.03);
        x.bezierCurveTo(mx + sx * R * 0.22 * big, my0 - R * 0.1, mx + sx * R * 0.45 * big, my0 + R * 0.0, mx + sx * R * 0.52 * big, my0 + R * (0.12 + droop * 0.16));
        // tufted lower edge
        const n = 6; for (let i = 1; i <= n; i++) { const u = 1 - i / n; x.lineTo(mx + sx * R * 0.5 * big * u, my0 + R * (0.1 + 0.06 * Math.sin(u * Math.PI) + droop * 0.13 * u) + (i % 2 ? R * 0.035 : 0)); }
        x.closePath(); x.fill(); x.stroke();
      }
    }
    if (s.beard) { x.strokeStyle = s.beard; x.lineWidth = 14; x.beginPath(); x.arc(mx, R * 0.2, R * 0.55, 0.55, Math.PI - 0.55); x.stroke(); }
    // ---------------- sweat drop
    if (p.sweat > 0.3) {
      const dx = R * 0.68, dy = -R * 0.38 + Math.sin(t * 3) * 3;
      x.fillStyle = '#9fd8ff'; x.strokeStyle = OL; x.lineWidth = 6;
      x.beginPath(); x.moveTo(dx, dy - R * 0.14); x.quadraticCurveTo(dx + R * 0.1, dy, dx, dy + R * 0.05); x.quadraticCurveTo(dx - R * 0.1, dy, dx, dy - R * 0.14); x.fill(); x.stroke();
    }
    if (p.sparkle > 0.3) { // little stars in the eyes (dream)
      x.fillStyle = '#fff';
      for (const sx of [-1, 1]) star(x, sx * ex + fx + R * 0.03, ey - R * 0.03, R * 0.05);
    }
  }
}
function rr(x, a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); }
function star(x, cx, cy, r) { x.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, rr2 = i % 2 ? r * 0.4 : r; x.lineTo(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2); } x.closePath(); x.fill(); }
