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
  // English After Dark
  cool: { ra1: 14, ra2: -135, la1: 10, la2: -42, cup: 1, pocket: 1 },              // iced coffee in one hand, the other in the hoodie pocket
  coolSip: { ra1: 20, ra2: -162, la1: 10, la2: -42, cup: 1, pocket: 1, sipping: 1 },
  pointCup: { ra1: 62, ra2: 80, la1: 10, la2: -42, cup: 1, pocket: 1 },             // points the coffee at someone
  holdHoodie: { ra1: 20, ra2: -95, la1: 20, la2: -95, garment: 1 },
  slideL: { ra1: 14, ra2: -135, la1: 78, la2: 92, cup: 1 },                         // pushes something across the table (left arm)
  slideR: { ra1: 78, ra2: 92, la1: 14, la2: -70 },
  tableHands: { ra1: 16, ra2: -72, la1: 16, la2: -72 },
  phoneRead: { ra1: 10, ra2: -140, la1: 14, la2: -70, phone: 1, phoneFace: 1 },
  sitGlass: { sit: 1, ra1: 12, ra2: -125, la1: 10, la2: -75, glass: 1 },
  standGlass: { ra1: 12, ra2: -125, la1: 8, la2: 4, glass: 1 },
  sitPhone: { sit: 1, ra1: 10, ra2: -140, la1: 12, la2: -75, phone: 1, phoneFace: 1 },
  coverMouth: { sit: 1, ra1: -70, ra2: 185, la1: 10, la2: -75 },
  raiseGlass: { sit: 1, ra1: 70, ra2: 150, la1: 10, la2: -75, glass: 1 },
  standPolite: { ra1: 6, ra2: -95, la1: 6, la2: -95 },
};
export const DEF2D = { walk: 0, nudge: 0, ra1: 8, ra2: 4, la1: 8, la2: 4, phone: 0, phoneFace: 0, papers: 0, fist: 0, sweat: 0, sparkle: 0, mug: 0, pillow: 0, blanket: 0, brow1: 0, eyeL: 1, eyeR: 1, speak: 0, page: 0, cup: 0, cupLevel: 1, sipping: 0, pocket: 0, glass: 0, garment: 0 };

export class Toon {
  constructor(spec) {
    this.spec = spec; this.name = spec.name; this.isToon = true;
    this.group = new THREE.Group(); this.group.name = spec.name;
    this.canvas = document.createElement('canvas'); this.canvas.width = this.canvas.height = TEX; this.win = [-W / 2, W / 2, 0, H];
    this.ctx = this.canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
    const mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.02, toneMapped: false, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); this.mesh.scale.set(W, H, 1); this.mesh.position.y = H / 2; this.mesh.renderOrder = 5;
    this.pivot = new THREE.Group(); this.pivot.add(this.mesh); this.group.add(this.pivot);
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
  headWorld(out = new THREE.Vector3()) { const sit = this.p?.sit ?? 0; return out.set(this.group.position.x, this.group.position.y + this.headY(sit), this.group.position.z); }

  apply(p, t, talk = 0) {
    this.p = p; this.t = t; this.talk = talk;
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
    const dk = Math.floor(this.t / 1.35 + this.ph[0]), dh = n => { const v = Math.sin(n * 127.1 + this.ph[1] * 311.7) * 43758.5453; return v - Math.floor(v) - 0.5; };
    lx = clamp(lx + p.headYaw + dh(dk) * 0.12 * (1 - 0.5 * (p.speak ?? 0)), -1, 1); ly = clamp(ly + p.headPitch + dh(dk + 7) * 0.06, -1, 1);
    this.fitWindow(cam);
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
    if (s.hair === 'bob') { // jaw-length bob
      x.beginPath(); x.moveTo(-R * 1.08, 0); x.arc(0, 0, R * 1.14, Math.PI, 0);
      x.quadraticCurveTo(R * 1.26, R * 0.5, R * 1.2, R * 0.98); x.quadraticCurveTo(R * 0.95, R * 1.1, R * 0.7, R * 1.02);
      x.lineTo(-R * 0.7, R * 1.02); x.quadraticCurveTo(-R * 0.95, R * 1.1, -R * 1.2, R * 0.98); x.quadraticCurveTo(-R * 1.26, R * 0.5, -R * 1.14, 0); x.closePath(); x.fill(); x.stroke();
      return;
    }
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
    const sitK = clamp(p.sit, 0, 1);
    const sway = (1 - sitK) * (Math.sin(t * 0.55 + this.ph[1]) * 0.007 + Math.sin(t * 1.27 + this.ph[2]) * 0.003);
    const X = m => CW / 2 + (m + sway) * PPM, Y = m => CH - m * PPM;
    const [u0, u1, v0, v1] = this.win, ax = TEX / ((u1 - u0) * PPM), ay = TEX / ((v1 - v0) * PPM);
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, TEX, TEX);
    x.setTransform(ax, 0, 0, ay, -(CW / 2 + u0 * PPM) * ax, -Y(v1) * ay);
    const sit = clamp(p.sit, 0, 1), drop = 0.36 * sit;
    const bob = Math.sin(t * 2 * Math.PI / 3.6 + this.ph[0]) * 0.004 + p.bounce * Math.abs(Math.sin(t * 9)) * 0.02 + (p.walk ?? 0) * Math.abs(Math.sin(t * 9)) * 0.018;
    const breath = Math.sin(t * 2 * Math.PI / 3.9 + this.ph[2]) * 0.005;
    const shY = 1.27 - drop + bob + breath, hipY = 0.86 - drop + bob;
    x.lineCap = 'round'; x.lineJoin = 'round';
    // head placement (needed early for long hair that falls behind the body)
    const R = 0.2 * PPM, sp = p.speak ?? 0;
    const nod = p.nod * Math.sin(t * 7) * 0.012 + this.talk * Math.sin(t * 9 + this.ph[1]) * 0.004 + sp * Math.sin(t * 2.6 + this.ph[0]) * 0.004;
    const hx = X(lx * 0.012), hy = Y(this.headY(sit) + bob + breath * 0.6 - nod - p.gulp * 0.006);
    const roll = p.headRoll + Math.sin(t * 0.5 + this.ph[2]) * 0.015 - lx * 0.04 + sp * Math.sin(t * 1.7 + this.ph[1]) * 0.045;
    if (s.hair === 'long' || s.hair === 'bob') { x.save(); x.translate(hx, hy + R * 0.85); x.rotate(roll * 0.6); x.translate(0, -R * 0.85); this.backHair(x, R); x.restore(); }
    // ---------------- legs
    x.strokeStyle = OL; x.lineWidth = 17;
    for (const sx of [-1, 1]) {
      const hx = sx * 0.085, lift = (p.walk ?? 0) * Math.max(0, Math.sin(t * 9 + (sx > 0 ? 0 : Math.PI))) * 0.09;
      x.beginPath(); x.moveTo(X(hx), Y(hipY + 0.02));
      if (sit > 0.5) { x.lineTo(X(sx * 0.15), Y(hipY - 0.1)); x.lineTo(X(sx * 0.17), Y(0.06)); }
      else { x.lineTo(X(sx * 0.1), Y(hipY * 0.5 + lift * 0.6)); x.lineTo(X(sx * 0.11), Y(0.05 + lift)); }
      x.stroke();
      const fx = sit > 0.5 ? sx * 0.17 : sx * 0.11;
      x.fillStyle = s.shoeColor ?? '#3b2618'; x.beginPath(); x.ellipse(X(fx + sx * 0.035), Y(0.035 + (sit > 0.5 ? 0 : lift)), 0.065 * PPM, 0.033 * PPM, 0, 0, 7); x.fill(); x.lineWidth = 9; x.stroke(); x.lineWidth = 17;
    }
    if (s.skirt) {
      x.beginPath(); x.moveTo(X(-0.17), Y(hipY + 0.04)); x.lineTo(X(0.17), Y(hipY + 0.04)); x.quadraticCurveTo(X(0.25), Y(hipY - 0.25), X(0.25), Y(hipY - 0.42));
      x.quadraticCurveTo(X(0), Y(hipY - 0.46), X(-0.25), Y(hipY - 0.42)); x.quadraticCurveTo(X(-0.25), Y(hipY - 0.25), X(-0.17), Y(hipY + 0.04)); x.closePath();
      x.fillStyle = s.skirt; x.fill(); x.strokeStyle = OL; x.lineWidth = 10; x.stroke();
    }
    // ---------------- backpack (behind the torso)
    if (s.backpack) { x.fillStyle = s.backpack; x.strokeStyle = OL; x.lineWidth = 10; rr(x, X(-0.25), Y(shY + 0.03), 0.5 * PPM, (shY - hipY - 0.12) * PPM, 34); x.fill(); x.stroke(); }
    // ---------------- torso
    const top = s.top === 'suit' ? (s.suitColor ?? '#26324a') : s.top === 'hoodie' ? (s.hoodieColor ?? '#8fb08a') : s.top === 'shirt' ? (s.shirtColor ?? '#bcd5ee') : (s.jacketColor ?? '#ffc61a');
    const bw = 0.19 + (s.belly ?? 0.3) * 0.03;
    const torso = () => {
      x.beginPath();
      x.moveTo(X(-0.15), Y(shY)); x.quadraticCurveTo(X(-0.21), Y(shY), X(-0.21), Y(shY - 0.07));
      x.quadraticCurveTo(X(-bw - 0.01), Y((shY + hipY) / 2), X(-bw + 0.01), Y(hipY));
      x.lineTo(X(bw - 0.01), Y(hipY));
      x.quadraticCurveTo(X(bw + 0.01), Y((shY + hipY) / 2), X(0.21), Y(shY - 0.07));
      x.quadraticCurveTo(X(0.21), Y(shY), X(0.15), Y(shY)); x.closePath();
    };
    const topC = s.top === 'cardigan' ? (s.cardiganColor ?? '#2f8f8a') : top;
    torso(); x.fillStyle = topC; x.fill();
    x.save(); torso(); x.clip();
    if (s.top === 'suit') {
      x.fillStyle = s.shirtColor ?? '#f6f4ee'; x.beginPath(); x.moveTo(X(-0.085), Y(shY + 0.01)); x.lineTo(X(0.085), Y(shY + 0.01)); x.lineTo(X(0), Y(shY - 0.2)); x.closePath(); x.fill();
      if (s.tie) { x.fillStyle = s.tie; x.beginPath(); x.moveTo(X(-0.018), Y(shY - 0.01)); x.lineTo(X(0.018), Y(shY - 0.01)); x.lineTo(X(0.028), Y(shY - 0.2)); x.lineTo(X(0), Y(shY - 0.24)); x.lineTo(X(-0.028), Y(shY - 0.2)); x.closePath(); x.fill(); x.strokeStyle = OL; x.lineWidth = 5; x.stroke(); }
      x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 6; x.beginPath(); x.moveTo(X(-0.085), Y(shY)); x.lineTo(X(0), Y(shY - 0.2)); x.lineTo(X(0.085), Y(shY)); x.stroke();
      x.fillStyle = OL; for (const by of [0.27, 0.34]) { x.beginPath(); x.arc(X(0.0), Y(shY - by), 7, 0, 7); x.fill(); }
    } else if (s.top === 'cardigan') {
      x.fillStyle = s.shirtColor ?? '#f3ead8'; x.beginPath(); x.moveTo(X(-0.1), Y(shY + 0.01)); x.lineTo(X(0.1), Y(shY + 0.01)); x.lineTo(X(0), Y(shY - 0.3)); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(0,0,0,.3)'; x.lineWidth = 6; x.beginPath(); x.moveTo(X(-0.1), Y(shY + 0.01)); x.lineTo(X(0), Y(shY - 0.3)); x.lineTo(X(0), Y(hipY)); x.stroke();
      x.fillStyle = '#e9dcc0'; for (const by of [0.36, 0.43]) { x.beginPath(); x.arc(X(0.022), Y(shY - by), 6, 0, 7); x.fill(); }
      x.fillStyle = 'rgba(0,0,0,.1)'; x.fillRect(X(-0.3), Y(hipY + 0.045), 0.6 * PPM, 0.045 * PPM);
      if (s.necklace) { x.strokeStyle = s.necklace; x.lineWidth = 4; x.beginPath(); x.arc(X(0), Y(shY + 0.06), 0.085 * PPM, 0.5, Math.PI - 0.5); x.stroke(); }
    } else if (s.top === 'hoodie') {
      // kangaroo pocket, ribbed hem, a soft shade on one side
      x.fillStyle = 'rgba(0,0,0,.07)'; x.fillRect(X(0.08), Y(shY + 0.05), 0.2 * PPM, (shY - hipY + 0.1) * PPM);
      x.fillStyle = 'rgba(0,0,0,.14)'; x.fillRect(X(-0.3), Y(hipY + 0.055), 0.6 * PPM, 0.055 * PPM);
      x.strokeStyle = 'rgba(30,50,30,.45)'; x.lineWidth = 7; x.beginPath(); x.moveTo(X(-0.15), Y(hipY + 0.06)); x.lineTo(X(-0.11), Y(hipY + 0.2)); x.lineTo(X(0.11), Y(hipY + 0.2)); x.lineTo(X(0.15), Y(hipY + 0.06)); x.stroke();
    } else if (s.top === 'shirt') {
      // tucked-in button-up: placket, buttons, chest pocket, belt
      x.strokeStyle = 'rgba(40,60,90,.35)'; x.lineWidth = 6; x.beginPath(); x.moveTo(X(0), Y(shY)); x.lineTo(X(0), Y(hipY + 0.05)); x.stroke();
      x.fillStyle = '#f7f9fc'; x.strokeStyle = 'rgba(40,60,90,.5)'; x.lineWidth = 3; for (const by of [0.1, 0.19, 0.28, 0.37]) { x.beginPath(); x.arc(X(0.012), Y(shY - by), 6, 0, 7); x.fill(); x.stroke(); }
      x.strokeStyle = 'rgba(40,60,90,.35)'; x.lineWidth = 5; x.strokeRect(X(0.06), Y(shY - 0.1), 0.08 * PPM, 0.08 * PPM);
      x.fillStyle = '#3b2a20'; x.fillRect(X(-0.3), Y(hipY + 0.045), 0.6 * PPM, 0.045 * PPM); x.fillStyle = '#d9c27a'; x.fillRect(X(-0.02), Y(hipY + 0.045), 0.04 * PPM, 0.045 * PPM);
      if (s.backpack) for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(X(sx * 0.13), Y(shY + 0.02)); x.lineTo(X(sx * 0.15), Y(hipY + 0.2)); x.strokeStyle = OL; x.lineWidth = 30; x.stroke(); x.strokeStyle = '#3b2b26'; x.lineWidth = 18; x.stroke(); }
    } else if (s.top === 'varsity') {
      // open varsity jacket over a white tee: rib hem with stripes, snaps, a chest letter
      x.fillStyle = s.teeColor ?? '#f6f4ef'; x.beginPath(); x.moveTo(X(-0.075), Y(shY + 0.01)); x.lineTo(X(0.075), Y(shY + 0.01)); x.lineTo(X(0.06), Y(hipY + 0.05)); x.lineTo(X(-0.06), Y(hipY + 0.05)); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(60,40,90,.4)'; x.lineWidth = 6; for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(X(sx * 0.075), Y(shY + 0.01)); x.lineTo(X(sx * 0.06), Y(hipY + 0.05)); x.stroke(); }
      x.fillStyle = '#f4f1ea'; for (const by of [0.12, 0.22, 0.32]) for (const sx of [-1, 1]) { x.beginPath(); x.arc(X(sx * 0.09), Y(shY - by), 5, 0, 7); x.fill(); }
      x.fillStyle = s.ribColor ?? '#f4f1ea'; x.fillRect(X(-0.3), Y(hipY + 0.065), 0.6 * PPM, 0.065 * PPM);
      x.fillStyle = top; for (const k of [0.018, 0.04]) x.fillRect(X(-0.3), Y(hipY + k + 0.006), 0.6 * PPM, 0.008 * PPM);
      x.fillStyle = 'rgba(0,0,0,.07)'; x.fillRect(X(0.1), Y(shY + 0.05), 0.2 * PPM, (shY - hipY + 0.1) * PPM);
      x.font = `900 ${0.085 * PPM}px Montserrat, sans-serif`; x.textAlign = 'center'; x.lineWidth = 8; x.strokeStyle = OL; x.strokeText('N', X(-0.14), Y(shY - 0.16)); x.fillStyle = '#f4f1ea'; x.fillText('N', X(-0.14), Y(shY - 0.16));
    } else {
      // bomber jacket: ribbed hem, collar, zipper, pocket seams, a soft shade on one side
      x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(X(0.08), Y(shY + 0.05), 0.2 * PPM, (shY - hipY + 0.1) * PPM);
      x.fillStyle = s.ribColor ?? '#3a3a3c'; x.fillRect(X(-0.3), Y(hipY + 0.05), 0.6 * PPM, 0.06 * PPM);
      x.strokeStyle = 'rgba(80,60,0,.55)'; x.lineWidth = 6; x.beginPath(); x.moveTo(X(0), Y(shY)); x.lineTo(X(0), Y(hipY + 0.05)); x.stroke();
      x.lineWidth = 5; for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(X(sx * 0.07), Y(hipY + 0.2)); x.lineTo(X(sx * 0.13), Y(hipY + 0.1)); x.stroke(); }
      x.fillStyle = s.teeColor ?? '#2b2f36'; x.beginPath(); x.ellipse(X(0), Y(shY + 0.005), 0.06 * PPM, 0.035 * PPM, 0, 0, 7); x.fill();
    }
    x.restore();
    torso(); x.strokeStyle = OL; x.lineWidth = 11; x.stroke();
    if (s.top === 'shirt') { // pointed shirt collar
      x.fillStyle = '#eef4fb'; x.strokeStyle = OL; x.lineWidth = 7;
      for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(X(0), Y(shY - 0.04)); x.lineTo(X(sx * 0.1), Y(shY + 0.03)); x.lineTo(X(sx * 0.085), Y(shY - 0.07)); x.closePath(); x.fill(); x.stroke(); }
    } else if (s.top === 'varsity') { // ribbed collar
      x.strokeStyle = OL; x.lineWidth = 30; x.beginPath(); x.moveTo(X(-0.11), Y(shY + 0.02)); x.quadraticCurveTo(X(-0.08), Y(shY - 0.06), X(-0.07), Y(shY - 0.12)); x.moveTo(X(0.11), Y(shY + 0.02)); x.quadraticCurveTo(X(0.08), Y(shY - 0.06), X(0.07), Y(shY - 0.12)); x.stroke();
      x.strokeStyle = s.ribColor ?? '#f4f1ea'; x.lineWidth = 18; x.stroke();
    } else if (s.top !== 'suit' && s.top !== 'cardigan' && s.top !== 'hoodie') { // collar
      x.fillStyle = top; x.beginPath(); x.moveTo(X(-0.1), Y(shY + 0.035)); x.quadraticCurveTo(X(0), Y(shY - 0.04), X(0.1), Y(shY + 0.035)); x.lineTo(X(0.08), Y(shY - 0.03)); x.quadraticCurveTo(X(0), Y(shY - 0.09), X(-0.08), Y(shY - 0.03)); x.closePath(); x.fill(); x.lineWidth = 7; x.stroke();
    }
    // ---------------- arms
    const sleeve = s.top === 'cardigan' ? (s.cardiganColor ?? '#2f8f8a') : top;
    const hands = {};
    for (const [side, sx] of [['r', -1], ['l', 1]]) {
      let a1 = p[side + 'a1'], a2 = p[side + 'a2'];
      if (p.fidget > 0) a2 += Math.sin(t * 7 + sx) * 6 * p.fidget;
      if (side === 'r' && p.scribble > 0) a2 += Math.sin(t * 24) * 8 * p.scribble;
      if (p.fist > 0) { a1 += Math.sin(t * 10) * 6 * p.fist; a2 += Math.sin(t * 10) * 8 * p.fist; }
      const free = !(p.phone > 0.5 && side === 'r') && p.papers < 0.5 && p.pillow < 0.5 && !(p.mug > 0.5 && side === 'r') && !((p.cup > 0.5 || p.glass > 0.5) && side === 'r') && !(p.pocket > 0.5 && side === 'l') && p.garment < 0.5 && sit < 0.5;
      if (free) { const g = side === 'l' ? 1 : 0.55; a1 += sp * g * (Math.sin(t * 2.3 + this.ph[0] + sx) * 4 + 3); a2 += sp * g * (Math.sin(t * 3.1 + this.ph[1] + sx) * 10 - 6); }
      a1 += Math.sin(t * 0.9 + this.ph[2] + sx) * 1.2; a2 += Math.sin(t * 1.1 + this.ph[0] - sx) * 1.6;
      const dir = a => [sx * Math.sin(rad(a)), -Math.cos(rad(a))];
      const S = [sx * 0.19, shY - 0.05]; const d1 = dir(a1), d2 = dir(a2);
      const E = [S[0] + d1[0] * 0.26, S[1] + d1[1] * 0.26], Hd = [E[0] + d2[0] * 0.24, E[1] + d2[1] * 0.24];
      // reference style: thin stick limbs + a short sleeve stub in the top's color
      x.beginPath(); x.moveTo(X(S[0]), Y(S[1])); x.lineTo(X(E[0]), Y(E[1])); x.lineTo(X(Hd[0]), Y(Hd[1]));
      x.strokeStyle = OL; x.lineWidth = 17; x.stroke();
      const Sl = [S[0] + d1[0] * 0.11, S[1] + d1[1] * 0.11];
      x.beginPath(); x.moveTo(X(S[0]), Y(S[1])); x.lineTo(X(Sl[0]), Y(Sl[1])); x.strokeStyle = OL; x.lineWidth = 52; x.stroke(); x.strokeStyle = sleeve; x.lineWidth = 38; x.stroke();
      hands[side] = { x: X(Hd[0] + d2[0] * 0.035), y: Y(Hd[1] + d2[1] * 0.035), a: Math.atan2(-d2[1], d2[0]) };
    }
    // ---------------- head
    if (p.blanket > 0.5) this.drawBlanket(x, X, Y, shY, hipY);
    x.save(); x.translate(hx, hy + R * 0.85); x.rotate(roll); x.translate(0, -R * 0.85);
    this.drawHead(x, R, p, lx, ly);
    x.restore();
    // ---------------- hands & props on top
    for (const side of ['r', 'l']) {
      const h = hands[side];
      if (side === 'r' && p.phone > 0.5) {
        x.save(); x.translate(h.x, h.y); x.rotate(-h.a + Math.PI / 2);
        x.fillStyle = p.phoneFace > 0.5 ? (s.phoneCase ?? '#17181c') : '#17181c'; rr(x, -26, -50, 52, 100, 10); x.fill(); x.strokeStyle = OL; x.lineWidth = 7; x.stroke();
        if (p.phoneFace < 0.5) { x.fillStyle = s.phoneGlow ?? '#3a6ea5'; rr(x, -19, -42, 38, 84, 6); x.fill(); }
        x.restore();
      }
      if (side === 'l' && p.pocket > 0.5) continue;
      x.fillStyle = '#fbf8f2'; x.strokeStyle = OL; x.lineWidth = 8;
      x.beginPath(); x.arc(h.x, h.y, p.fist > 0.5 ? 23 : 18, 0, 7); x.fill(); x.stroke();
    }
    if (p.cup > 0.5) this.drawCup(x, hands.r, p, hx, hy, R);
    if (p.glass > 0.5) {
      const h = hands.r; x.save(); x.translate(h.x + 4, h.y - 30);
      x.fillStyle = 'rgba(220,240,255,.45)'; x.strokeStyle = OL; x.lineWidth = 7; x.beginPath(); x.moveTo(-26, -62); x.lineTo(26, -62); x.lineTo(21, 40); x.lineTo(-21, 40); x.closePath(); x.fill();
      x.fillStyle = 'rgba(140,200,245,.75)'; x.beginPath(); x.moveTo(-24, -30); x.lineTo(24, -30); x.lineTo(21, 40); x.lineTo(-21, 40); x.closePath(); x.fill();
      x.strokeStyle = 'rgba(255,255,255,.8)'; x.lineWidth = 5; x.beginPath(); x.moveTo(-15, -50); x.lineTo(-12, 25); x.stroke();
      x.strokeStyle = OL; x.lineWidth = 7; x.beginPath(); x.moveTo(-26, -62); x.lineTo(26, -62); x.lineTo(21, 40); x.lineTo(-21, 40); x.closePath(); x.stroke();
      x.restore(); x.fillStyle = '#fbf8f2'; x.strokeStyle = OL; x.lineWidth = 8; x.beginPath(); x.arc(h.x, h.y, 18, 0, 7); x.fill(); x.stroke();
    }
    if (p.garment > 0.5) { // a folded hoodie held up with both hands
      const mx = (hands.r.x + hands.l.x) / 2, my = (hands.r.y + hands.l.y) / 2, c = s.hoodieColor ?? '#8fb08a';
      x.save(); x.translate(mx, my - 40); x.rotate(0.05);
      x.fillStyle = c; x.strokeStyle = OL; x.lineWidth = 8; rr(x, -120, -70, 240, 140, 18); x.fill(); x.stroke();
      x.beginPath(); x.ellipse(0, -66, 62, 34, 0, Math.PI, 0); x.fill(); x.stroke();
      x.strokeStyle = 'rgba(30,50,30,.4)'; x.lineWidth = 6; x.beginPath(); x.moveTo(-70, 30); x.lineTo(70, 30); x.stroke();
      x.strokeStyle = '#fff'; x.lineWidth = 6; for (const k of [-18, 18]) { x.beginPath(); x.moveTo(k, -44); x.lineTo(k + 3, 8); x.stroke(); }
      x.restore();
      for (const side of ['r', 'l']) { const hh = hands[side]; x.fillStyle = '#fbf8f2'; x.strokeStyle = OL; x.lineWidth = 8; x.beginPath(); x.arc(hh.x, hh.y, 18, 0, 7); x.fill(); x.stroke(); }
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
  }

  // iced coffee: clear cup, coffee level (cupLevel 1 full -> 0 only ice), dome lid, green straw (to the mouth while sipping)
  drawCup(x, h, p, hx, hy, R) {
    x.save(); x.translate(h.x + 4, h.y - 36);
    const top = -80, bot = 52, wt = 34, wb = 25, lvl = clamp(p.cupLevel, 0, 1);
    const cupPath = () => { x.beginPath(); x.moveTo(-wt, top); x.lineTo(wt, top); x.lineTo(wb, bot); x.lineTo(-wb, bot); x.closePath(); };
    cupPath(); x.fillStyle = 'rgba(235,245,255,.55)'; x.fill();
    x.save(); cupPath(); x.clip();
    const cy = bot - (bot - top - 14) * (0.12 + 0.88 * lvl);
    x.fillStyle = '#8a5a36'; x.fillRect(-wt, cy, wt * 2, bot - cy); x.fillStyle = 'rgba(245,225,200,.55)'; x.fillRect(-wt, cy, wt * 2, 10);
    x.fillStyle = 'rgba(255,255,255,.75)'; x.strokeStyle = 'rgba(120,150,170,.6)'; x.lineWidth = 3;
    for (const [ix, iy, r] of [[-12, 18, 0.2], [10, 30, -0.3], [-4, 2, 0.5], [14, 4, 0.1]]) { x.save(); x.translate(ix, Math.max(iy, cy - 8 + (iy - 4) * 0.4)); x.rotate(r); x.fillRect(-10, -10, 20, 20); x.strokeRect(-10, -10, 20, 20); x.restore(); }
    x.restore();
    x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = 5; x.beginPath(); x.moveTo(-wt + 10, top + 12); x.lineTo(-wb + 8, bot - 10); x.stroke();
    cupPath(); x.strokeStyle = OL; x.lineWidth = 7; x.stroke();
    x.fillStyle = 'rgba(245,250,255,.8)'; x.beginPath(); x.ellipse(0, top, wt + 4, 20, 0, Math.PI, 0); x.closePath(); x.fill(); x.stroke();
    x.restore();
    // straw
    const sx0 = h.x + 4 + 6, sy0 = h.y - 36 + top - 12;
    const mxp = hx + R * 0.05, myp = hy + R * 0.44;
    const sx1 = p.sipping > 0.5 ? mxp - 6 : sx0 + 14, sy1 = p.sipping > 0.5 ? myp : sy0 - 70;
    x.lineCap = 'round'; x.strokeStyle = OL; x.lineWidth = 22; x.beginPath(); x.moveTo(sx0, sy0 + 30); x.lineTo(sx1, sy1); x.stroke(); x.strokeStyle = '#3fae6e'; x.lineWidth = 12; x.stroke();
    x.fillStyle = '#fbf8f2'; x.strokeStyle = OL; x.lineWidth = 8; x.beginPath(); x.arc(h.x, h.y, 18, 0, 7); x.fill(); x.stroke();
  }

  drawHead(x, R, p, lx, ly) {
    const s = this.spec, t = this.t;
    const fx = lx * R * 0.22, fy = -ly * R * 0.12; // features slide toward where he looks (fake 3/4 turn)
    const hood = s.hood === 'up', hc = s.hoodieColor ?? '#8fb08a';
    if (hood) { // hood behind the head, with drawstrings and a thin chain under the chin
      x.fillStyle = hc; x.strokeStyle = OL; x.lineWidth = 10;
      x.beginPath(); x.moveTo(-R * 1.3, -R * 0.02); x.arc(0, -R * 0.06, R * 1.31, Math.PI, 0); x.lineTo(R * 1.3, R * 0.7);
      x.quadraticCurveTo(R * 1.22, R * 1.25, R * 0.55, R * 1.34); x.lineTo(-R * 0.55, R * 1.34); x.quadraticCurveTo(-R * 1.22, R * 1.25, -R * 1.3, R * 0.7); x.closePath(); x.fill(); x.stroke();
      x.fillStyle = 'rgba(20,30,20,.35)'; x.beginPath(); x.ellipse(0, R * 0.02, R * 1.1, R * 1.12, 0, 0, 7); x.fill();
      if (s.chain) { x.strokeStyle = s.chain; x.lineWidth = 6; x.setLineDash([9, 5]); x.beginPath(); x.arc(0, R * 0.95, R * 0.5, 0.35 * Math.PI, 0.65 * Math.PI); x.stroke(); x.setLineDash([]); }
      for (const sx of [-1, 1]) { x.strokeStyle = OL; x.lineWidth = 12; x.beginPath(); x.moveTo(sx * R * 0.26, R * 1.12); x.quadraticCurveTo(sx * R * 0.3, R * 1.6, sx * R * 0.24, R * 1.95); x.stroke(); x.strokeStyle = '#f7f7f2'; x.lineWidth = 6; x.stroke();
        x.fillStyle = '#c9ccd2'; x.strokeStyle = OL; x.lineWidth = 4; rr(x, sx * R * 0.24 - 6, R * 1.95, 12, 18, 3); x.fill(); x.stroke(); }
    }
    // hair behind (salesman volume), head disc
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
    } else if (hair === 'long') {
      x.beginPath(); x.moveTo(-R * 1.1, R * 0.2); x.lineTo(-R * 1.0, -R * 0.2);
      x.quadraticCurveTo(-R * 0.75 + fx * 0.4, -R * 0.12, -R * 0.35 + fx * 0.5, -R * 0.52); x.quadraticCurveTo(R * 0.2 + fx * 0.5, -R * 0.38, R * 0.98, -R * 0.05);
      x.lineTo(R * 1.1, R * 0.2); x.lineTo(R * 1.1, -R * 1.2); x.lineTo(-R * 1.1, -R * 1.2); x.closePath(); x.fill(); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 9; x.beginPath(); x.arc(-R * 0.15, -R * 0.15, R * 0.72, -2.5, -1.7); x.stroke();
    } else if (hair === 'fringe') {
      x.beginPath(); x.moveTo(-R * 1.1, -R * 1.2); x.lineTo(R * 1.1, -R * 1.2); x.lineTo(R * 0.95, -R * 0.45);
      const n = 8; for (let i = 0; i <= n; i++) { const u = i / n; x.lineTo(R * 0.85 - u * R * 1.7 + fx * 0.5, -R * 0.5 + (i % 2 ? R * 0.13 : 0) + Math.sin(u * Math.PI) * R * 0.04); }
      x.lineTo(-R * 0.95, -R * 0.45); x.closePath(); x.fill(); x.stroke();
    } else if (hair === 'side') {
      x.beginPath(); x.moveTo(-R * 1.05, R * 0.08); x.lineTo(-R * 0.98, -R * 0.28); x.quadraticCurveTo(-R * 0.75, -R * 0.42, -R * 0.42 + fx * 0.5, -R * 0.62);
      x.quadraticCurveTo(R * 0.25 + fx * 0.5, -R * 0.62, R * 0.98, -R * 0.22); x.lineTo(R * 1.05, R * 0.08); x.lineTo(R * 1.1, -R * 1.2); x.lineTo(-R * 1.1, -R * 1.2); x.closePath(); x.fill(); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 6; x.beginPath(); x.moveTo(-R * 0.42 + fx * 0.5, -R * 0.64); x.quadraticCurveTo(-R * 0.5, -R * 0.85, -R * 0.55, -R * 1.0); x.stroke();
    } else if (hair === 'bob') {
      x.beginPath(); x.moveTo(-R * 1.1, R * 0.1); x.lineTo(-R * 1.0, -R * 0.3); x.lineTo(-R * 0.8, -R * 0.33);
      const n = 9; for (let i = 0; i <= n; i++) { const u = i / n; x.lineTo(-R * 0.8 + u * R * 1.6 + fx * 0.4, -R * 0.33 + (i % 2 ? R * 0.035 : 0)); }
      x.lineTo(R * 1.0, -R * 0.3); x.lineTo(R * 1.1, R * 0.1); x.lineTo(R * 1.1, -R * 1.2); x.lineTo(-R * 1.1, -R * 1.2); x.closePath(); x.fill(); x.stroke();
      x.strokeStyle = 'rgba(255,255,255,.16)'; x.lineWidth = 9; x.beginPath(); x.arc(-R * 0.1, -R * 0.2, R * 0.75, -2.5, -1.7); x.stroke();
    } else if (hair === 'bald') {
      for (const sx of [-1, 1]) { x.beginPath(); x.ellipse(sx * R * 0.92, -R * 0.05, R * 0.2, R * 0.33, sx * 0.2, 0, 7); x.fill(); }
      x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.ellipse(-R * 0.35, -R * 0.68, R * 0.18, R * 0.07, -0.4, 0, 7); x.fill();
    }
    x.restore();
    x.strokeStyle = OL; x.lineWidth = 11; x.beginPath(); x.arc(0, 0, R, 0, 7); x.stroke();
    if (hair === 'bald') { x.fillStyle = s.hairColor; x.lineWidth = 7; for (const sx of [-1, 1]) { x.beginPath(); x.ellipse(sx * R * 0.97, -R * 0.02, R * 0.12, R * 0.26, sx * 0.2, 0, 7); x.fill(); x.stroke(); } }
    // ears (small half-discs) for character; long hair covers them with side locks
    x.fillStyle = '#fbf8f2'; x.lineWidth = 8;
    if (hood) {
      // hood rim framing the face, one white earbud
      x.lineCap = 'round';
      x.strokeStyle = OL; x.lineWidth = R * 0.3 + 20; x.beginPath(); x.arc(0, R * 0.02, R * 1.08, Math.PI * 0.8, Math.PI * 2.2); x.stroke();
      x.strokeStyle = hc; x.lineWidth = R * 0.3; x.stroke();
      x.strokeStyle = 'rgba(0,0,0,.12)'; x.lineWidth = R * 0.08; x.beginPath(); x.arc(0, R * 0.02, R * 0.98, Math.PI * 0.85, Math.PI * 2.15); x.stroke();
      if (s.earbud) { x.fillStyle = '#ffffff'; x.strokeStyle = OL; x.lineWidth = 6; x.beginPath(); x.ellipse(R * 1.0, R * 0.22, R * 0.075, R * 0.1, 0.3, 0, 7); x.fill(); x.stroke(); x.beginPath(); x.moveTo(R * 1.0, R * 0.32); x.lineTo(R * 0.98, R * 0.46); x.lineWidth = 9; x.stroke(); x.strokeStyle = '#fff'; x.lineWidth = 4; x.stroke(); }
    } else if (hair === 'long' || hair === 'bob') {
      x.fillStyle = s.hairColor ?? '#3a2418'; x.strokeStyle = OL; x.lineWidth = 9;
      const L = hair === 'bob' ? 0.82 : 1;
      for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(sx * R * 0.86, -R * 0.45); x.quadraticCurveTo(sx * R * 1.22, -R * 0.1, sx * R * 1.16, R * 0.75 * L); x.quadraticCurveTo(sx * R * 1.0, R * 1.05 * L, sx * R * 0.84, R * 0.95 * L); x.quadraticCurveTo(sx * R * 0.98, R * 0.3, sx * R * 0.86, -R * 0.45); x.closePath(); x.fill(); x.stroke(); }
      if (s.clip) { const cx = -R * 0.66, cy = -R * 0.5; x.fillStyle = s.clip; x.strokeStyle = OL; x.lineWidth = 5; x.beginPath(); x.arc(cx, cy, R * 0.13, 0, 7); x.fill(); x.stroke(); x.fillStyle = s.hairColor ?? '#151018'; x.beginPath(); x.arc(cx + R * 0.07, cy - R * 0.04, R * 0.105, 0, 7); x.fill(); }
      if (s.earrings) { x.fillStyle = s.earrings; for (const sx of [-1, 1]) { x.beginPath(); x.arc(sx * R * 1.02, R * 0.42, R * 0.05, 0, 7); x.fill(); } }
    } else for (const sx of [-1, 1]) { x.beginPath(); x.arc(sx * R * 1.0 - fx * 0.2, R * 0.08, R * 0.13, sx > 0 ? -1.4 : 1.75, sx > 0 ? 1.4 : 4.55); x.fill(); x.stroke(); }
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
      const cx = sx * ex + fx, cy = ey - R * (0.27 - (s.browDrop ?? 0)) - p.browUp * R * 0.1 + p.browIn * R * 0.04 - (sx > 0 ? p.brow1 * R * 0.13 : -p.brow1 * R * 0.02);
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
