// Procedural, fully rigged 3D characters (no model files).
// Every look is driven by a flat set of numeric parameters, so a timeline can blend poses and faces.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import * as T from './textures.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

export const DEFAULTS = {
  px: 0, py: 0, pz: 0, ry: 0,
  sit: 0, lean: 0.02, twist: 0, headYaw: 0, headPitch: 0, headRoll: 0,
  lookX: 0, lookY: 1.5, lookZ: 5, lookW: 0, eyeOnly: 0,
  lFwd: 0.05, lOut: 0.1, lTw: 0, lElb: 0.2, lCurl: 0.35,
  rFwd: 0.05, rOut: 0.1, rTw: 0, rElb: 0.2, rCurl: 0.35,
  legSpread: 0.06, kneeExtra: 0,
  shake: 0, fidget: 0, scribble: 0, nod: 0, shrug: 0, bounce: 0,
  smile: 0, browUp: 0, browIn: 0, browSad: 0, eyeOpen: 1, squint: 0, jaw: 0, mustDroop: 0, gulp: 0, pout: 0,
};

export const POSES = {
  stand: { sit: 0, lean: 0.02, lFwd: 0.05, lOut: 0.1, lElb: 0.25, rFwd: 0.05, rOut: 0.1, rElb: 0.25, lCurl: .35, rCurl: .35 },
  standProud: { sit: 0, lean: -0.04, lFwd: 0.0, lOut: 0.12, lElb: 0.15, rFwd: 0.0, rOut: 0.12, rElb: 0.15 },
  sitDesk: { sit: 1, lean: 0.12, lFwd: 0.55, lOut: 0.05, lElb: 0.85, rFwd: 0.55, rOut: 0.05, rElb: 0.85, lCurl: .5, rCurl: .5 },
  sitNervous: { sit: 1, lean: 0.2, lFwd: 0.62, lOut: -0.12, lElb: 1.0, lTw: 0.3, rFwd: 0.62, rOut: -0.12, rElb: 1.0, rTw: -0.3, lCurl: .7, rCurl: .7, fidget: 1, legSpread: 0.02 },
  sitHandsDesk: { sit: 1, lean: 0.22, lFwd: 0.95, lOut: -0.05, lElb: 0.75, rFwd: 0.95, rOut: -0.05, rElb: 0.75, lCurl: .4, rCurl: .4 },
  handshakeUp: { sit: 0.3, lean: 0.3, rFwd: 1.35, rOut: -0.5, rElb: 0.3, rTw: -0.9, rCurl: .75, lFwd: 0.2, lOut: 0.1, lElb: 0.4, shake: 1 },
  handshakeSit: { sit: 1, lean: 0.3, rFwd: 0.65, rOut: -0.6, rElb: 0.15, rTw: 0.9, rCurl: .75, lFwd: 0.6, lOut: 0, lElb: 0.9, shake: 0.6 },
  touchCar: { sit: 0, lean: 0.1, rFwd: 0.85, rOut: 0.18, rElb: 0.35, rCurl: .15, lFwd: 0.1, lOut: 0.1, lElb: 0.3 },
  presentPapers: { sit: 0, lean: 0.08, lFwd: 0.75, lOut: -0.08, lElb: 0.9, rFwd: 0.75, rOut: -0.08, rElb: 0.9, lCurl: .6, rCurl: .6 },
  holdPapers: { sit: 0, lean: 0.05, lFwd: 0.7, lOut: -0.1, lElb: 1.1, rFwd: 0.25, rOut: 0.1, rElb: 0.4 },
  sign: { sit: 0, lean: 0.35, rFwd: 0.95, rOut: -0.1, rElb: 0.7, rCurl: .8, lFwd: 0.85, lOut: -0.05, lElb: 0.7, scribble: 1 },
  drive: { sit: 1, lean: -0.08, lFwd: 1.0, lOut: 0.02, lElb: 0.55, rFwd: 1.0, rOut: 0.02, rElb: 0.55, lCurl: .85, rCurl: .85, legSpread: 0.1, kneeExtra: -0.7 },
  driveProud: { sit: 1, lean: -0.12, lFwd: 1.0, lOut: 0.02, lElb: 0.5, lCurl: .85, rFwd: 0.1, rOut: 0.12, rElb: 0.3, rCurl: .3, legSpread: 0.12, kneeExtra: -0.7 },
  mirror: { sit: 1, lean: -0.02, lFwd: 1.0, lOut: 0.02, lElb: 0.55, lCurl: .85, rFwd: 1.7, rOut: 0.3, rElb: 0.6, rTw: -0.3, rCurl: .55, kneeExtra: -0.7 },
  phoneEar: { sit: 1, lean: -0.05, lFwd: 1.0, lOut: 0.02, lElb: 0.55, lCurl: .85, rFwd: 1.7, rOut: 0.3, rElb: 2.3, rTw: -0.3, rCurl: .75, kneeExtra: -0.7 },
  phoneEarDesk: { sit: 1, lean: 0.1, lFwd: 0.95, lOut: -0.05, lElb: 0.8, lCurl: .4, rFwd: 1.6, rOut: 0.3, rElb: 2.3, rTw: -0.3, rCurl: .75 },
  phoneLook: { sit: 1, lean: 0.04, lFwd: 0.6, lOut: 0.0, lElb: 0.7, lCurl: .5, rFwd: 0.75, rOut: -0.12, rElb: 1.35, rTw: 0.6, rCurl: .75, kneeExtra: -0.7 },
  forehead: { sit: 1, lean: 0.15, lFwd: 0.95, lOut: -0.05, lElb: 0.8, lCurl: .4, rFwd: 0.6, rOut: 0.15, rElb: 2.35, rTw: -0.3, rCurl: .3 },
};

export const EXPR = {
  neutral: { smile: 0, browUp: 0, browIn: 0, browSad: 0, eyeOpen: 1, squint: 0, jaw: 0, mustDroop: 0, pout: 0 },
  nervous: { smile: 0.12, browUp: 0.25, browIn: 0, browSad: 0.55, eyeOpen: 1.05, squint: 0, jaw: 0, mustDroop: 0.1 },
  hopeful: { smile: 0.25, browUp: 0.45, browSad: 0.35, eyeOpen: 1.1, squint: 0 },
  happy: { smile: 0.8, browUp: 0.3, browIn: 0, browSad: 0, eyeOpen: 0.95, squint: 0.25, jaw: 0.05, mustDroop: 0 },
  ecstatic: { smile: 1, browUp: 0.65, browIn: 0, browSad: 0, eyeOpen: 1.15, squint: 0.15, jaw: 0.25, mustDroop: 0 },
  shockHappy: { smile: 0.15, browUp: 1, browIn: 0, browSad: 0, eyeOpen: 1.5, squint: 0, jaw: 0.18 },
  holdBack: { smile: 0.35, browUp: 0.55, browSad: 0.15, eyeOpen: 1.2, squint: 0, jaw: 0, pout: 0.6 },
  proud: { smile: 0.75, browUp: 0.15, browIn: 0, browSad: 0, eyeOpen: 0.82, squint: 0.4, jaw: 0, mustDroop: 0 },
  love: { smile: 0.6, browUp: 0.5, browIn: 0, browSad: 0.45, eyeOpen: 0.78, squint: 0.25, jaw: 0.04 },
  confident: { smile: 0.65, browUp: 0.1, browIn: 0.15, browSad: 0, eyeOpen: 0.9, squint: 0.3 },
  confused: { smile: -0.1, browUp: 0.35, browIn: 0.35, browSad: 0.2, eyeOpen: 1.05, squint: 0.1 },
  worried: { smile: -0.3, browUp: 0.3, browIn: 0, browSad: 0.85, eyeOpen: 1.1, squint: 0, mustDroop: 0.3 },
  shock: { smile: -0.2, browUp: 0.95, browIn: 0, browSad: 0.2, eyeOpen: 1.42, squint: 0, jaw: 0.2, mustDroop: 0.2 },
  frozen: { smile: 0, browUp: 0.45, browIn: 0, browSad: 0.25, eyeOpen: 1.28, squint: 0, jaw: 0.04, mustDroop: 0.25 },
  sad: { smile: -0.5, browUp: 0.15, browIn: 0, browSad: 1, eyeOpen: 0.72, squint: 0, jaw: 0, mustDroop: 0.55 },
  devastated: { smile: -0.85, browUp: 0.25, browIn: 0, browSad: 1.15, eyeOpen: 0.78, squint: 0, jaw: 0.03, mustDroop: 1 },
  forced: { smile: 0.5, browUp: 0.3, browIn: 0, browSad: 0.85, eyeOpen: 0.92, squint: 0.1, jaw: 0, mustDroop: 0.1 },
  closed: { smile: -0.25, browUp: 0, browIn: 0, browSad: 0.7, eyeOpen: 0.0, squint: 0, jaw: 0, mustDroop: 0.5 },
  awkward: { smile: 0.3, browUp: 0.2, browIn: 0, browSad: 0.65, eyeOpen: 0.95, squint: 0.2, jaw: 0, pout: 0.2 },
  salesSmile: { smile: 1, browUp: 0.45, browIn: 0, browSad: 0, eyeOpen: 0.95, squint: 0.3, jaw: 0.12 },
  wince: { smile: -0.2, browUp: 0, browIn: 0.5, browSad: 0.5, eyeOpen: 0.45, squint: 0.6, jaw: 0, pout: 0.3 },
  // English After Dark
  chill: { smile: 0.06, browUp: 0, browIn: 0.12, browSad: 0, eyeOpen: 0.62, squint: 0.2, jaw: 0, mustDroop: 0, pout: 0 },
  deadpan: { smile: -0.05, browUp: 0, browIn: 0.05, browSad: 0.1, eyeOpen: 0.58, squint: 0.15, jaw: 0, pout: 0 },
  focused: { smile: -0.08, browUp: 0, browIn: 0.55, browSad: 0, eyeOpen: 0.55, squint: 0.4, jaw: 0, pout: 0 },
  smirk: { smile: 0.42, browUp: 0.1, browIn: 0, browSad: 0, eyeOpen: 0.64, squint: 0.3, jaw: 0, pout: 0 },
  crack: { smile: -0.05, browUp: 0.55, browIn: 0, browSad: 0.1, eyeOpen: 0.75, squint: 0, jaw: 0, pout: 0 },
  impatient: { smile: -0.35, browUp: 0, browIn: 0.75, browSad: 0, eyeOpen: 0.85, squint: 0.35, jaw: 0, mustDroop: 0.1 },
  furious: { smile: -0.5, browUp: 0, browIn: 1, browSad: 0, eyeOpen: 0.85, squint: 0.45, jaw: 0.8, mustDroop: 0 },
  yell: { smile: -0.2, browUp: 0, browIn: 0.9, browSad: 0, eyeOpen: 0.9, squint: 0.2, jaw: 0.55, mustDroop: 0 },
  panic: { smile: -0.3, browUp: 1, browIn: 0, browSad: 0.4, eyeOpen: 1.5, squint: 0, jaw: 0.45, mustDroop: 0.3 },
  sweet: { smile: 0.85, browUp: 0.35, browIn: 0, browSad: 0.1, eyeOpen: 0.0, squint: 0, jaw: 0, mustDroop: 0 },
  sweetOpen: { smile: 0.75, browUp: 0.35, browIn: 0, browSad: 0.15, eyeOpen: 0.8, squint: 0.2, jaw: 0, mustDroop: 0 },
  stunned: { smile: 0, browUp: 0.9, browIn: 0, browSad: 0.1, eyeOpen: 1.38, squint: 0, jaw: 0.35, mustDroop: 0 },
  determined: { smile: 0.35, browUp: 0, browIn: 0.8, browSad: 0, eyeOpen: 0.85, squint: 0.35, jaw: 0, mustDroop: 0 },
  amazed: { smile: 0.45, browUp: 0.9, browIn: 0, browSad: 0, eyeOpen: 1.3, squint: 0, jaw: 0.3, mustDroop: 0 },
  soft: { smile: 0.55, browUp: 0.3, browIn: 0, browSad: 0.25, eyeOpen: 0.75, squint: 0.2, jaw: 0, mustDroop: 0 },
  // Sleep On It
  unimpressed: { smile: -0.12, browUp: 0, browIn: 0.2, browSad: 0.1, eyeOpen: 0.6, squint: 0.25, jaw: 0 },
  sarcastic: { smile: 0.38, browUp: 0.05, browIn: 0, browSad: 0, eyeOpen: 0.64, squint: 0.3, jaw: 0, brow1: 0.8 },
  oneBrow: { smile: 0, browUp: 0, browIn: 0.1, browSad: 0, eyeOpen: 0.75, squint: 0.1, jaw: 0, brow1: 1 },
  surprisedFlat: { smile: 0, browUp: 0.6, browIn: 0, browSad: 0, eyeOpen: 0.9, squint: 0, jaw: 0 },
  asleep: { smile: 0.05, browUp: 0, browIn: 0, browSad: 0.2, eyeOpen: 0, squint: 0, jaw: 0.12, mustDroop: 0.3 },
  sheepish: { smile: 0.45, browUp: 0.35, browIn: 0, browSad: 0.75, eyeOpen: 0.9, squint: 0.15, jaw: 0, mustDroop: 0.05 },
  grin: { smile: 1, browUp: 0.4, browIn: 0, browSad: 0.2, eyeOpen: 1.0, squint: 0.1, jaw: 0.3, mustDroop: 0 },
};

// ---------------------------------------------------------------- materials
function skinMats(color, opts) {
  const map = T.skin(color, opts);
  const common = { roughness: 0.52, sheen: 0.3, sheenRoughness: 0.45, sheenColor: new THREE.Color('#ff6a4a'), clearcoat: 0.12, clearcoatRoughness: 0.55 };
  return {
    face: new THREE.MeshPhysicalMaterial({ ...common, map }),
    plain: new THREE.MeshPhysicalMaterial({ ...common, color: new THREE.Color(color).multiplyScalar(1.02) }),
    lid: new THREE.MeshPhysicalMaterial({ ...common, color: new THREE.Color(color).multiplyScalar(0.93), side: THREE.DoubleSide }),
  };
}
function cloth(color, seed, opts = {}) {
  const f = T.fabric(color, seed);
  return new THREE.MeshPhysicalMaterial({ map: f.map, normalMap: f.normalMap, normalScale: new THREE.Vector2(0.6, 0.6), roughness: opts.rough ?? 0.78, sheen: opts.sheen ?? 0.6, sheenRoughness: 0.6, sheenColor: new THREE.Color(color).lerp(new THREE.Color('#ffffff'), 0.35), clearcoat: opts.coat ?? 0, clearcoatRoughness: 0.4 });
}

function shade(m, o = {}) { m.castShadow = o.cast ?? true; m.receiveShadow = o.recv ?? true; return m; }

// ---------------------------------------------------------------- head sculpt
function sculptHead(R, s = {}) {
  const g = new THREE.SphereGeometry(R, 80, 64);
  const p = g.attributes.position, v = new THREE.Vector3();
  const jaw = s.jaw ?? 1, chin = s.chin ?? 1, cheek = s.cheek ?? 1, wide = s.wide ?? 1;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i).divideScalar(R);
    let { x, y, z } = v; const ux = v.x, uy = v.y, uz = v.z;
    y *= 1.1;
    const low = ss(0.15, -0.95, uy);
    x *= (1 - 0.2 * low * jaw) * wide;
    if (uz > 0) z += 0.12 * low * chin * uz;
    if (uz < 0 && uy > -0.35) z *= 1.1;
    if (uz < -0.2 && uy < -0.35) z *= 0.92;
    const ck = Math.exp(-((uy + 0.05) ** 2) / 0.04) * Math.exp(-((Math.abs(ux) - 0.6) ** 2) / 0.05) * (uz > 0 ? 1 : 0);
    x += Math.sign(ux) * 0.035 * ck * cheek; z += 0.03 * ck * cheek;
    const temple = Math.exp(-((uy - 0.35) ** 2) / 0.03) * Math.exp(-((Math.abs(ux) - 0.85) ** 2) / 0.03);
    x -= Math.sign(ux) * 0.05 * temple;
    if (z > 0.62) z = 0.62 + (z - 0.62) * 0.72;
    const brow = Math.exp(-((uy - 0.27) ** 2) / 0.006) * Math.max(0, uz) ** 4;
    z += 0.04 * brow * (s.brow ?? 1);
    for (const sx of [-1, 1]) { const d = (ux - sx * 0.36) ** 2 + (uy - 0.17) ** 2; z -= 0.07 * Math.exp(-d / 0.012) * Math.max(0, uz); }
    // philtrum / mouth area forward (muzzle)
    const muz = Math.exp(-(ux ** 2) / 0.09) * Math.exp(-((uy + 0.42) ** 2) / 0.05) * Math.max(0, uz);
    z += 0.05 * muz;
    p.setXYZ(i, x * R, y * R, z * R);
  }
  g.computeVertexNormals();
  return g;
}

// keep only triangles of a sculpted sphere that satisfy region(unitVertex)
function regionOf(geoSrc, R, region, inflate = 1.05, puff = 0.07) {
  // region(u) returns a signed value (>0 inside). Vertices outside are tucked under the skin,
  // which gives a soft, natural edge instead of a jagged triangle border.
  const unit = new THREE.SphereGeometry(1, 80, 64).attributes.position;
  const g = geoSrc.clone(); const p = g.attributes.position; const tmp = new THREE.Vector3(), u = new THREE.Vector3();
  const inside = new Uint8Array(p.count);
  for (let i = 0; i < p.count; i++) {
    tmp.fromBufferAttribute(p, i); u.fromBufferAttribute(unit, i);
    const f = region(u); const w = ss(-0.06, 0.12, f); inside[i] = f > -0.06 ? 1 : 0;
    const k = 0.975 + (inflate - 0.975 + puff * Math.max(0, u.y) ** 1.5) * w;
    p.setXYZ(i, tmp.x * k, tmp.y * k, tmp.z * k);
  }
  const idx = g.index.array, keep = [];
  for (let t = 0; t < idx.length; t += 3) if (inside[idx[t]] || inside[idx[t + 1]] || inside[idx[t + 2]]) keep.push(idx[t], idx[t + 1], idx[t + 2]);
  g.setIndex(keep); g.computeVertexNormals(); return g;
}

// smooth, bushy mustache half: an elliptical sweep along a drooping curve, with noisy radius for hair clumps
function mustacheSweep(sx, big, layer, seed) {
  const N = 48, K = 20, pos = [], uv = [], idx = [], r = T.rng(seed * 13 + layer);
  const noise = []; for (let i = 0; i < 64; i++) noise.push(r());
  const nz = (a, b) => { const i = Math.floor(a * 9 + b * 5) & 63, j = Math.floor(a * 23 + b * 11 + 7) & 63; return (noise[i] + noise[j]) / 2 - 0.5; };
  const C = u => new THREE.Vector3(sx * (0.002 + 0.06 * big * u), -0.003 - 0.032 * big * Math.pow(u, 1.8) + 0.005 * Math.sin(Math.PI * u) - layer * 0.007, -0.05 * Math.pow(u, 1.9) * big + 0.004 - layer * 0.004);
  for (let i = 0; i <= N; i++) {
    const u = i / N, c = C(u), T2 = C(Math.min(1, u + 0.01)).sub(C(Math.max(0, u - 0.01))).normalize();
    const B0 = new THREE.Vector3(0, 0, 1), Nn = new THREE.Vector3().crossVectors(B0, T2).normalize(), Bn = new THREE.Vector3().crossVectors(T2, Nn).normalize();
    const taper = Math.pow(Math.sin(Math.min(1, (1 - u) * 1.15) * Math.PI / 2), 0.6) * (u < 0.06 ? 0.75 + u * 4 : 1);
    const ry = (0.0125 * (1 - 0.45 * u) + 0.003) * (0.85 + big * 0.25) * taper * (1 - layer * 0.25);
    const rz = 0.0095 * big * taper * (1 - layer * 0.2);
    for (let k = 0; k <= K; k++) {
      const th = k / K * Math.PI * 2, bump = 1 + 0.16 * nz(u * 3, k / K * 4) * (Math.sin(th) > -0.3 ? 1 : 0.4);
      const ny = Math.cos(th), nzv = Math.sin(th);
      // lower edge hangs a little lower (bushier fringe)
      const sag = ny < 0 ? 1 + 0.25 * -ny : 1;
      const p = c.clone().addScaledVector(Nn, ry * ny * bump * sag).addScaledVector(Bn, rz * nzv * bump);
      pos.push(p.x, p.y, p.z); uv.push(u * 2, k / K);
    }
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) { const a = i * (K + 1) + k, b = a + K + 1; if (sx > 0) idx.push(a, b, a + 1, b, b + 1, a + 1); else idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// ---------------------------------------------------------------- the character
export class Character {
  constructor(spec) {
    this.spec = spec; this.name = spec.name;
    this.group = new THREE.Group(); this.group.name = spec.name;
    this.seed = spec.seed ?? 1;
    this.mouthCache = '';
    this.build();
    // deterministic blink schedule
    const r = T.rng(this.seed * 97 + 3); this.blinks = []; let t = 0.5 + r() * 2; while (t < 400) { this.blinks.push(t); t += 1.6 + r() * 3.4; if (r() < 0.15) { this.blinks.push(t); t += 0.35; } }
    this.phase = [r() * 10, r() * 10, r() * 10, r() * 10];
  }

  build() {
    const s = this.spec, G = this.group;
    const skin = skinMats(s.skin ?? '#c98d6b', { stubble: s.stubble ?? 0, blush: s.blush ?? 0.22, seed: this.seed, age: s.age ?? 0.3 });
    this.skin = skin;
    const top = s.top === 'suit' ? cloth(s.suitColor ?? '#24324a', this.seed + 5, { rough: 0.7, sheen: 0.4 }) : cloth(s.jacketColor ?? '#f2b705', this.seed + 5, { rough: 0.62, sheen: 0.8, coat: 0.15 });
    this.topMat = top;
    const rib = cloth(s.ribColor ?? '#3a3a3c', this.seed + 6, { rough: 0.9 });
    const pants = cloth(s.pantsColor ?? '#2d3442', this.seed + 7, { rough: 0.85 });
    const shoe = new THREE.MeshPhysicalMaterial({ color: s.shoeColor ?? '#3b2618', roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.3 });
    const hairT = T.hair(s.hairColor ?? '#1b1410', this.seed + 9);
    const hairMat = new THREE.MeshPhysicalMaterial({ map: hairT.map, normalMap: hairT.normalMap, roughness: 0.55, sheen: 1, sheenRoughness: 0.35, sheenColor: new THREE.Color(s.hairSheen ?? '#8a7560'), color: '#ffffff' });
    this.hairMat = hairMat;
    const H = s.height ?? 1;

    // root -> hips
    this.hips = new THREE.Group(); G.add(this.hips);
    const pelvis = shade(new THREE.Mesh(new THREE.SphereGeometry(0.175, 32, 20), pants)); pelvis.scale.set(1.02, 0.62, 0.78); this.hips.add(pelvis);
    // legs
    this.legs = [];
    for (const sx of [1, -1]) {
      const thigh = new THREE.Group(); thigh.position.set(sx * 0.095, -0.02, 0); this.hips.add(thigh);
      const tm = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.34, 8, 20), pants)); tm.position.y = -0.21; thigh.add(tm);
      const knee = new THREE.Group(); knee.position.y = -0.43; thigh.add(knee);
      const sm = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.34, 8, 20), pants)); sm.position.y = -0.2; knee.add(sm);
      const foot = new THREE.Group(); foot.position.y = -0.43; knee.add(foot);
      const sh = shade(new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.075, 0.27, 4, 0.035), shoe)); sh.position.set(0, -0.02, 0.06); foot.add(sh);
      this.legs.push({ thigh, knee, foot, sx });
    }
    // spine
    this.spine = new THREE.Group(); this.spine.position.y = 0.04; this.hips.add(this.spine);
    this.chest = new THREE.Group(); this.chest.position.y = 0.0; this.spine.add(this.chest);
    const belly = s.belly ?? 0.5;
    const prof = [[0.0, 0], [0.165, 0], [0.18, 0.07], [0.19 + belly * 0.012, 0.18], [0.205, 0.31], [0.215, 0.41], [0.205, 0.49], [0.16, 0.545], [0.075, 0.575], [0.0, 0.58]].map(([r, y]) => new THREE.Vector2(r, y));
    const torsoGeo = new THREE.LatheGeometry(prof, 48); torsoGeo.scale(1.02, 1, 0.64);
    const torso = shade(new THREE.Mesh(torsoGeo, top)); this.chest.add(torso);
    if (belly > 0) { const b = shade(new THREE.Mesh(new THREE.SphereGeometry(0.15, 32, 20), top)); b.scale.set(1.05, 1.1, 0.72); b.position.set(0, 0.15, 0.035 + belly * 0.02); this.chest.add(b); }
    const frontZ = (y) => { let r = 0.17; for (let i = 1; i < prof.length; i++) if (prof[i].y >= y) { const a = prof[i - 1], b2 = prof[i]; r = a.x + (b2.x - a.x) * (y - a.y) / (b2.y - a.y); break; } return r * 0.64; };

    if (s.top === 'suit') {
      // shirt V, tie and lapels
      const shirt = new THREE.MeshPhysicalMaterial({ color: s.shirtColor ?? '#f2f2ee', roughness: 0.6, sheen: 0.4 });
      const vShape = new THREE.Shape(); vShape.moveTo(-0.075, 0.55); vShape.lineTo(0.075, 0.55); vShape.lineTo(0.0, 0.3); vShape.closePath();
      const vm = new THREE.Mesh(new THREE.ShapeGeometry(vShape), shirt); vm.position.z = frontZ(0.45) + 0.006; vm.rotation.x = -0.12; this.chest.add(vm);
      if (s.tie) {
        const tieM = new THREE.MeshPhysicalMaterial({ color: s.tie, roughness: 0.45, sheen: 0.6, sheenColor: new THREE.Color('#ffffff') });
        const ts = new THREE.Shape(); ts.moveTo(-0.014, 0.53); ts.lineTo(0.014, 0.53); ts.lineTo(0.026, 0.3); ts.lineTo(0, 0.27); ts.lineTo(-0.026, 0.3); ts.closePath();
        const tm = shade(new THREE.Mesh(new THREE.ExtrudeGeometry(ts, { depth: 0.008, bevelEnabled: false }), tieM)); tm.position.z = frontZ(0.45) + 0.004; tm.rotation.x = -0.12; this.chest.add(tm);
      }
      const lap = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(s.suitColor ?? '#24324a').multiplyScalar(0.8), roughness: 0.6, sheen: 0.4 });
      for (const sx of [-1, 1]) {
        const ls = new THREE.Shape(); ls.moveTo(sx * 0.075, 0.55); ls.lineTo(sx * 0.12, 0.5); ls.lineTo(sx * 0.07, 0.42); ls.lineTo(0, 0.28); ls.lineTo(sx * 0.0, 0.31); ls.closePath();
        const lm = shade(new THREE.Mesh(new THREE.ExtrudeGeometry(ls, { depth: 0.01, bevelEnabled: false }), lap)); lm.position.z = frontZ(0.45) + 0.004; lm.rotation.x = -0.12; this.chest.add(lm);
      }
      const btn = new THREE.MeshStandardMaterial({ color: '#111', roughness: 0.3 });
      for (const y of [0.22, 0.12]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.004, 12), btn); b.rotation.x = Math.PI / 2; b.position.set(0, y, frontZ(y) + 0.02 + belly * 0.012); this.chest.add(b); }
      const col = shade(new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.016, 10, 32), shirt)); col.rotation.x = Math.PI / 2; col.position.y = 0.575; col.scale.set(1, 0.85, 1); this.chest.add(col);
    } else {
      // bomber/windbreaker details: ribbed hem, collar, zipper, chest pocket seams
      const hem = shade(new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.028, 12, 48), rib)); hem.rotation.x = Math.PI / 2; hem.scale.set(1.02, 0.64, 1.2); hem.position.y = 0.02; this.chest.add(hem);
      const collar = shade(new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.019, 14, 40), top)); collar.rotation.x = Math.PI / 2 - 0.12; collar.position.y = 0.58; collar.scale.set(1.05, 0.9, 1.2); this.chest.add(collar);
      const tee = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.07, 0.05, 24), new THREE.MeshStandardMaterial({ color: s.teeColor ?? '#2b2f36', roughness: 0.9 })); tee.position.y = 0.575; this.chest.add(tee);
      const zipPts = []; for (let y = 0.03; y <= 0.56; y += 0.03) zipPts.push(V(0, y, frontZ(y) + (y < 0.3 ? belly * 0.02 * Math.sin(y / 0.3 * Math.PI) : 0) + 0.004));
      const zip = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(zipPts), 40, 0.004, 6), new THREE.MeshStandardMaterial({ color: '#9a8f78', metalness: 0.9, roughness: 0.3 }));
      this.chest.add(zip);
      const pull = new THREE.Mesh(new RoundedBoxGeometry(0.012, 0.028, 0.004, 2, 0.002), zip.material); pull.position.set(0, 0.5, frontZ(0.5) + 0.01); this.chest.add(pull);
      const seamM = new THREE.MeshStandardMaterial({ color: new THREE.Color(s.jacketColor ?? '#f2b705').multiplyScalar(0.72), roughness: 0.8 });
      for (const sx of [-1, 1]) { const pts = []; for (let k = 0; k <= 10; k++) { const y = 0.12 + k * 0.012; pts.push(V(sx * (0.07 + k * 0.004), y, frontZ(y) + 0.012)); } const seam = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 10, 0.0025, 5), seamM); this.chest.add(seam); }
    }
    // neck & head
    this.neck = new THREE.Group(); this.neck.position.y = 0.56; this.chest.add(this.neck);
    const neckM = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.06, 0.13, 24), skin.plain)); neckM.position.y = 0.05; this.neck.add(neckM);
    this.head = new THREE.Group(); this.head.position.y = 0.1; this.neck.add(this.head);
    this.face = new THREE.Group(); this.face.position.set(0, 0.125, 0.012); this.head.add(this.face);
    this.buildFace(skin, hairMat);

    // arms
    this.arms = {};
    for (const [side, sx] of [['l', 1], ['r', -1]]) {
      const sh = new THREE.Group(); sh.position.set(sx * 0.205, 0.5, -0.005); this.chest.add(sh);
      const ball = shade(new THREE.Mesh(new THREE.SphereGeometry(0.07, 24, 16), top)); ball.scale.set(1, 0.95, 0.9); sh.add(ball);
      const ua = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.22, 8, 20), top)); ua.position.y = -0.14; sh.add(ua);
      const el = new THREE.Group(); el.position.y = -0.29; sh.add(el);
      const fa = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.2, 8, 20), top)); fa.position.y = -0.12; el.add(fa);
      const cuff = shade(new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.05, 0.045, 20), s.top === 'suit' ? new THREE.MeshPhysicalMaterial({ color: '#f2f2ee', roughness: 0.6 }) : rib)); cuff.position.y = -0.255; el.add(cuff);
      const wr = new THREE.Group(); wr.position.y = -0.275; el.add(wr);
      const hand = this.buildHand(sx, skin.plain); wr.add(hand.group);
      this.arms[side] = { sh, el, wr, hand, sx };
    }
    G.traverse(o => { if (o.isMesh && o.castShadow === undefined) shade(o); });
    this.hipsBaseY = 0.94 * H;
    G.scale.setScalar(H);
  }

  buildHand(sx, mat) {
    const g = new THREE.Group();
    const palm = shade(new THREE.Mesh(new RoundedBoxGeometry(0.032, 0.085, 0.074, 3, 0.014), mat)); palm.position.y = -0.045; g.add(palm);
    const fingers = [];
    const zs = [0.027, 0.009, -0.009, -0.027], ls = [0.042, 0.05, 0.047, 0.038];
    for (let i = 0; i < 4; i++) {
      const p = new THREE.Group(); p.position.set(0, -0.085, zs[i]); g.add(p);
      const f1 = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.0095, ls[i] * 0.5, 4, 10), mat)); f1.position.y = -ls[i] * 0.28; p.add(f1);
      const p2 = new THREE.Group(); p2.position.y = -ls[i] * 0.55; p.add(p2);
      const f2 = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.0088, ls[i] * 0.4, 4, 10), mat)); f2.position.y = -ls[i] * 0.22; p2.add(f2);
      fingers.push([p, p2]);
    }
    const th = new THREE.Group(); th.position.set(-sx * 0.006, -0.03, 0.035); th.rotation.set(0.6, 0, -sx * 0.5); g.add(th);
    const t1 = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.035, 4, 10), mat)); t1.position.y = -0.025; th.add(t1);
    return { group: g, fingers, thumb: th };
  }

  buildFace(skin, hairMat) {
    const s = this.spec, F = this.face, R = 0.122;
    const headGeo = sculptHead(R, s.headShape ?? {});
    const head = shade(new THREE.Mesh(headGeo, skin.face)); F.add(head); this.headMesh = head;
    head.updateMatrixWorld(true);
    const ray = new THREE.Raycaster();
    const surf = (x, y, dir = 'z') => {
      if (dir === 'z') ray.set(V(x, y, 0.5), V(0, 0, -1)); else ray.set(V(dir === 'x+' ? 0.5 : -0.5, y, x), V(dir === 'x+' ? -1 : 1, 0, 0));
      const h = ray.intersectObject(head)[0]; return h ? h.point : V(x, y, 0.1);
    };
    // eyes
    const eyeTex = T.eye(s.iris ?? '#4a2e1a', this.seed);
    const eyeMat = new THREE.MeshPhysicalMaterial({ map: eyeTex, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.02, sheen: 0 });
    const re = 0.0225, ey = 0.024; this.eyes = [];
    for (const sx of [1, -1]) {
      const sp = surf(sx * 0.044, ey);
      const eg = new THREE.Group(); eg.position.set(sx * 0.044, ey, sp.z - re * 0.42); F.add(eg);
      const ball = new THREE.Mesh(new THREE.SphereGeometry(re, 32, 24), eyeMat); eg.add(ball);
      const up = new THREE.Mesh(new THREE.SphereGeometry(re * 1.12, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2), skin.lid); eg.add(up); shade(up, { cast: false });
      const lash = new THREE.Mesh(new THREE.TorusGeometry(re * 1.12, 0.0019, 6, 32, Math.PI), new THREE.MeshStandardMaterial({ color: '#120c08', roughness: 0.8 }));
      lash.rotation.x = Math.PI / 2; up.add(lash);
      const lo = new THREE.Mesh(new THREE.SphereGeometry(re * 1.09, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), skin.lid); eg.add(lo); shade(lo, { cast: false });
      // soft eye-bag under lower lid
      const bag = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.026, 4, 10), skin.plain); bag.rotation.z = Math.PI / 2; bag.position.set(0, -re * 1.05, re * 0.55); eg.add(bag);
      this.eyes.push({ g: eg, ball, up, lo, sx });
    }
    // brows
    this.brows = [];
    const browMat = new THREE.MeshPhysicalMaterial({ color: s.browColor ?? s.hairColor ?? '#1b1410', roughness: 0.7, sheen: 0.6, sheenColor: new THREE.Color('#6a5a4a') });
    const bt = s.browThick ?? 1;
    for (const sx of [1, -1]) {
      const sp = surf(sx * 0.046, ey + 0.036);
      const bg = new THREE.Group(); bg.position.set(sx * 0.046, ey + 0.036, sp.z + 0.002); F.add(bg);
      const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8 - 0.5; pts.push(V(u * 0.05, -u * u * 0.03 + 0.004, -Math.abs(u + sx * 0.1) * 0.012 - u * sx * 0.014)); }
      const tube = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.0062 * bt, 8);
      // taper: shrink outer end
      const bp = tube.attributes.position;
      const bm = new THREE.Mesh(tube, browMat); bm.scale.set(1, 1, 0.55); bg.add(bm);
      bg.rotation.y = sx * 0.28;
      this.brows.push({ g: bg, sx, base: bg.position.clone() });
    }
    // nose
    const nose = new THREE.Group(); F.add(nose);
    const ns = s.nose ?? 1;
    const nb = surf(0, -0.005), ntip = surf(0, -0.028);
    const bridge = shade(new THREE.Mesh(new THREE.CapsuleGeometry(0.009 * ns, 0.032, 6, 14), skin.plain)); bridge.position.set(0, 0.0, nb.z + 0.004 * ns); bridge.rotation.x = -0.35; nose.add(bridge);
    const tip = shade(new THREE.Mesh(new THREE.SphereGeometry(0.0155 * ns, 24, 18), skin.plain)); tip.scale.set(1, 0.9, 1); tip.position.set(0, -0.026, ntip.z + 0.016 * ns); nose.add(tip);
    for (const sx of [1, -1]) { const w = shade(new THREE.Mesh(new THREE.SphereGeometry(0.0095 * ns, 18, 14), skin.plain)); w.scale.set(1, 0.85, 1); w.position.set(sx * 0.0145 * ns, -0.034, ntip.z + 0.004); nose.add(w); }
    const nost = new THREE.MeshStandardMaterial({ color: '#3a1d15', roughness: 1 });
    for (const sx of [1, -1]) { const n = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 10, 8), nost); n.scale.set(1.3, 0.6, 1); n.position.set(sx * 0.009 * ns, -0.042, ntip.z + 0.011 * ns); nose.add(n); }
    // ears
    for (const sx of [1, -1]) {
      const sp = surf(-0.005, 0.0, sx > 0 ? 'x+' : 'x-');
      const ear = shade(new THREE.Mesh(new THREE.SphereGeometry(0.03, 20, 16), skin.plain)); ear.scale.set(0.42, 1.05, 0.72); ear.position.set(sp.x + sx * 0.006, 0.0, -0.008); ear.rotation.y = sx * 0.35; F.add(ear);
      const inner = new THREE.Mesh(new THREE.SphereGeometry(0.018, 16, 12), skin.lid); inner.scale.set(0.3, 1, 0.6); inner.position.set(sp.x + sx * 0.013, 0.0, -0.004); inner.rotation.y = sx * 0.35; F.add(inner);
    }
    // mouth
    const my = -0.07; const mp = surf(0, my);
    this.mouth = new THREE.Group(); this.mouth.position.set(0, my, mp.z - 0.004); F.add(this.mouth);
    this.cavity = new THREE.Mesh(new THREE.SphereGeometry(0.02, 20, 14), new THREE.MeshStandardMaterial({ color: '#2a0d0c', roughness: 0.9 })); this.cavity.position.z = -0.006; this.mouth.add(this.cavity);
    this.teeth = new THREE.Mesh(new RoundedBoxGeometry(0.03, 0.009, 0.012, 2, 0.003), new THREE.MeshPhysicalMaterial({ color: '#f1ece2', roughness: 0.25, clearcoat: 0.5 })); this.teeth.position.set(0, 0.003, -0.001); this.mouth.add(this.teeth);
    this.lipMat = new THREE.MeshPhysicalMaterial({ color: s.lipColor ?? '#a35f55', roughness: 0.4, sheen: 0.5, sheenColor: new THREE.Color('#ff9a8a'), clearcoat: 0.3 });
    this.upLip = new THREE.Mesh(undefined, this.lipMat); this.loLip = new THREE.Mesh(undefined, this.lipMat); this.mouth.add(this.upLip, this.loLip);
    this.cheeks = [];
    for (const sx of [1, -1]) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.02, 18, 14), skin.plain); const cp = surf(sx * 0.05, -0.05); c.position.set(sx * 0.05, -0.05, cp.z - 0.027); c.visible = false; F.add(c); this.cheeks.push({ m: c, base: c.position.clone(), sx }); }
    // chin
    const cp = surf(0, -0.118); const chin = shade(new THREE.Mesh(new THREE.SphereGeometry(0.03, 20, 16), skin.plain)); chin.scale.set(1.2, 0.8, 0.7); chin.position.set(0, -0.112, cp.z - 0.022); F.add(chin); this.chin = chin; this.chinBase = chin.position.clone();
    this.updateMouth(0, 0, 0, 0);

    // mustache
    this.must = [];
    if (s.mustache) {
      const mm = new THREE.MeshPhysicalMaterial({ map: hairMat.map, normalMap: hairMat.normalMap, color: s.mustColor ?? '#4a3d35', roughness: 0.62, sheen: 0.7, sheenRoughness: 0.5, sheenColor: new THREE.Color('#6a5a4a'), side: THREE.DoubleSide });
      const big = s.mustache === 'big' ? 1 : 0.6;
      const base = surf(0, -0.05);
      const r = T.rng(this.seed + 40);
      for (const sx of [1, -1]) {
        const grp = new THREE.Group(); grp.position.set(0, -0.046, base.z + 0.003); F.add(grp);
        const geos = [mustacheSweep(sx, big, 0, this.seed), mustacheSweep(sx, big * 0.92, 1, this.seed + 1)];
        const mesh = shade(new THREE.Mesh(mergeGeometries(geos), mm)); grp.add(mesh);
        this.must.push({ g: grp, sx });
      }
      const mid = shade(new THREE.Mesh(new THREE.SphereGeometry(0.012, 16, 12), mm)); mid.scale.set(1.2, 0.9 + big * 0.2, 0.9); mid.position.set(0, -0.049, base.z + 0.004); F.add(mid);
    }
    if (s.beard) {
      const bm = new THREE.MeshPhysicalMaterial({ color: s.beard, roughness: 0.8, sheen: 1, sheenColor: new THREE.Color('#ddd') });
      const beard = shade(new THREE.Mesh(regionOf(headGeo, R, u => Math.min(-0.3 - u.y, u.z + 0.2, Math.max(Math.abs(u.x) - 0.3, -0.6 - u.y, 0.45 - u.z)), 1.03, 0), bm)); F.add(beard);
    }

    // hair
    const hs = s.hair ?? 'short';
    let region;
    const earCut = u => Math.max(0, 0.3 - Math.hypot((Math.abs(u.x) - 0.95) * 1.2, u.y - 0.02, (u.z + 0.05) * 1.2));
    if (hs === 'short') region = u => { const fr = ss(-0.2, 0.8, u.z); const line = 0.5 * fr - 0.55 * (1 - fr) + 0.12 * u.x * u.x * fr; return (u.y - line) - earCut(u) * 1.5; };
    else if (hs === 'bald') region = u => Math.min(0.42 - 0.22 * ss(-1, 0, u.z) - u.y, u.y + 0.45, 0.2 - u.z) - earCut(u) * 1.5;
    else if (hs === 'slick') region = u => { const fr = ss(-0.2, 0.8, u.z); const line = 0.56 * fr - 0.55 * (1 - fr) + 0.1 * u.x * u.x * fr; return (u.y - line) - earCut(u) * 1.5; };
    if (region) {
      const hg = regionOf(headGeo, R, region, hs === 'bald' ? 1.025 : 1.035, hs === 'slick' ? 0.09 : hs === 'bald' ? 0 : 0.07);
      const hm = shade(new THREE.Mesh(hg, hairMat)); F.add(hm); this.hairMesh = hm;
    }
    if (s.glasses) {
      const gm = new THREE.MeshPhysicalMaterial({ color: s.glasses, roughness: 0.3, metalness: 0.4, clearcoat: 1 });
      const lens = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.02, transmission: 1, thickness: 0.002, transparent: true, opacity: 0.25, envMapIntensity: 2 });
      for (const sx of [1, -1]) {
        const e = this.eyes.find(e => e.sx === sx).g.position;
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0028, 8, 32), gm); rim.scale.set(1.15, 0.85, 1); rim.position.set(sx * 0.046, e.y - 0.002, e.z + 0.026); F.add(rim);
        const l = new THREE.Mesh(new THREE.CircleGeometry(0.026, 24), lens); l.scale.copy(rim.scale); l.position.copy(rim.position); F.add(l);
        const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.11, 6), gm); arm.rotation.x = Math.PI / 2; arm.position.set(sx * 0.098, e.y, e.z - 0.03); F.add(arm);
      }
      const br = new THREE.Mesh(new THREE.TorusGeometry(0.01, 0.0025, 6, 12, Math.PI), gm); br.position.set(0, this.eyes[0].g.position.y + 0.004, this.eyes[0].g.position.z + 0.027); F.add(br);
    }
  }

  updateMouth(open, smile, w, pout) {
    const key = [open, smile, w, pout].map(v => Math.round(v * 40)).join(',');
    if (key === this.mouthCache) return; this.mouthCache = key;
    const W = 0.022 * (1 + w * 0.25 + smile * 0.12 - pout * 0.25);
    const cy = smile * 0.011, o = open * 0.028;
    const zc = -0.012 - smile * 0.004;
    const up = new THREE.QuadraticBezierCurve3(V(-W, cy, zc), V(0, 0.003 + o * 0.15, 0.006 + pout * 0.006), V(W, cy, zc));
    const lo = new THREE.QuadraticBezierCurve3(V(-W, cy, zc), V(0, -0.004 - o - Math.max(0, -smile) * 0.002 + smile * 0.004, 0.005 + pout * 0.008), V(W, cy, zc));
    this.upLip.geometry?.dispose(); this.loLip.geometry?.dispose();
    this.upLip.geometry = new THREE.TubeGeometry(up, 14, 0.0042, 6);
    this.loLip.geometry = new THREE.TubeGeometry(lo, 14, 0.0058, 6);
    this.cavity.scale.set(W / 0.02 * 0.9, Math.max(0.05, o / 0.02 * 0.62), 0.6);
    this.cavity.position.y = -o * 0.45;
    this.teeth.visible = o > 0.004; this.teeth.scale.x = W / 0.022;
  }

  // ---------------------------------------------------------------- per-frame
  apply(p, t, talk = 0) {
    const G = this.group, H = this.spec.height ?? 1;
    G.position.set(p.px, p.py, p.pz); G.rotation.y = p.ry;
    const ph = this.phase;
    const breath = Math.sin(t * 2 * Math.PI / 3.8 + ph[0]);
    // hips / legs
    const sit = p.sit;
    this.hips.position.set(0, THREE.MathUtils.lerp(0.94, 0.56, sit) + p.bounce * Math.abs(Math.sin(t * 9)) * 0.02, THREE.MathUtils.lerp(0, -0.06, sit));
    for (const L of this.legs) {
      L.thigh.rotation.set(-1.55 * sit, 0, L.sx * p.legSpread * (0.6 + sit));
      L.knee.rotation.x = 1.55 * sit + p.kneeExtra;
      L.foot.rotation.x = 0;
    }
    // spine
    const shakeW = p.shake * Math.sin(t * 15);
    this.spine.rotation.set(p.lean + breath * 0.006 + shakeW * 0.025, p.twist, Math.sin(t * 0.7 + ph[1]) * 0.008);
    this.chest.scale.set(1 + breath * 0.006, 1, 1 + breath * 0.01);
    // arms
    for (const side of ['l', 'r']) {
      const A = this.arms[side], sx = A.sx;
      let fwd = p[side + 'Fwd'], out = p[side + 'Out'], tw = p[side + 'Tw'], elb = p[side + 'Elb'], curl = p[side + 'Curl'];
      if (side === 'r') { fwd += shakeW * 0.22; elb += shakeW * 0.12; }
      if (p.fidget > 0) { elb += Math.sin(t * 6 + (sx > 0 ? 0 : 1.7)) * 0.04 * p.fidget; tw += Math.sin(t * 3.3 + sx) * 0.12 * p.fidget; }
      if (side === 'r' && p.scribble > 0) { fwd += Math.sin(t * 22) * 0.025 * p.scribble; tw += Math.sin(t * 17) * 0.06 * p.scribble; }
      fwd += p.shrug * 0.05; out += p.shrug * 0.12;
      A.sh.position.y = 0.5 + p.shrug * 0.03;
      A.sh.rotation.set(-fwd, tw * sx, sx * out);
      A.el.rotation.set(-elb, 0, 0);
      A.wr.rotation.set(0, 0, -sx * 0.12);
      A.hand.fingers.forEach(([a, b], i) => {
        const c = curl + (p.fidget > 0 ? Math.sin(t * 8 + i * 1.3) * 0.25 * p.fidget : 0);
        a.rotation.z = -sx * c * 1.1; b.rotation.z = -sx * c * 1.2;
      });
      A.hand.thumb.rotation.z = -sx * (0.5 + curl * 0.4);
    }
    // head / look
    G.updateMatrixWorld(true);
    let yaw = p.headYaw, pitch = p.headPitch;
    let eyeYaw = 0, eyePitch = 0;
    if (p.lookW > 0) {
      const hp = new THREE.Vector3(); this.neck.getWorldPosition(hp); hp.y += 0.22 * H;
      const tgt = new THREE.Vector3(p.lookX, p.lookY, p.lookZ).sub(hp);
      const inv = new THREE.Quaternion(); this.chest.getWorldQuaternion(inv); inv.invert(); tgt.applyQuaternion(inv);
      const ly = Math.atan2(tgt.x, tgt.z), lp = Math.atan2(tgt.y, Math.hypot(tgt.x, tgt.z));
      const hw = 1 - p.eyeOnly;
      yaw += clamp(ly, -1.2, 1.2) * 0.75 * p.lookW * hw; pitch += clamp(lp, -0.7, 0.6) * 0.7 * p.lookW * hw;
      eyeYaw = clamp(ly * p.lookW - yaw + p.headYaw, -0.45, 0.45); eyePitch = clamp(lp * p.lookW - pitch + p.headPitch, -0.35, 0.35);
    }
    const nod = p.nod * Math.sin(t * 7) * 0.06 + talk * Math.sin(t * 9.5 + ph[2]) * 0.025;
    const idleY = Math.sin(t * 0.53 + ph[3]) * 0.03 + Math.sin(t * 1.31 + ph[1]) * 0.012;
    const idleP = Math.sin(t * 0.71 + ph[2]) * 0.015;
    this.neck.rotation.set(-(pitch * 0.35), yaw * 0.3, 0);
    this.head.rotation.set(-(pitch * 0.65) - nod + idleP + p.gulp * 0.04, yaw * 0.7 + idleY, p.headRoll + Math.sin(t * 0.43 + ph[0]) * 0.015);
    // face
    const blink = this.blinkAt(t);
    const open = clamp(p.eyeOpen * (1 - blink), 0, 1.6);
    const sq = p.squint + Math.max(0, p.smile) * 0.25;
    for (const e of this.eyes) {
      e.ball.rotation.set(-eyePitch, eyeYaw, 0);
      e.up.rotation.x = THREE.MathUtils.lerp(0.22, -0.55, Math.min(open, 1)) - Math.max(0, open - 1) * 0.9 + eyePitch * 0.3;
      e.lo.rotation.x = 0.55 - sq * 0.4 + (1 - Math.min(1, open)) * -0.1 - eyePitch * 0.15;
    }
    for (const b of this.brows) {
      const sx = b.sx;
      b.g.position.set(b.base.x - sx * p.browIn * 0.005, b.base.y + p.browUp * 0.011 - p.browIn * 0.006 + p.browSad * 0.002 - sq * 0.003, b.base.z);
      b.g.rotation.z = sx * (p.browIn * 0.3 - p.browSad * 0.34);
    }
    const mo = clamp(p.jaw + talk * 0.75, 0, 1.2);
    this.updateMouth(mo, p.smile, 0, p.pout);
    for (const c of this.cheeks) { const k = Math.max(0, p.smile); c.m.position.set(c.base.x + c.sx * k * 0.003, c.base.y + k * 0.005, c.base.z + k * 0.005); c.m.scale.setScalar(1 + k * 0.08); }
    this.chin.position.set(0, this.chinBase.y - mo * 0.012, this.chinBase.z + p.pout * 0.004);
    for (const m of this.must) m.g.rotation.z = -m.sx * (p.mustDroop * 0.22 - Math.max(0, p.smile) * 0.14 + Math.max(0, -p.smile) * 0.08) + m.sx * mo * 0.03;
    for (const m of this.must) m.g.position.y = -0.046 + Math.max(0, p.smile) * 0.003 - mo * 0.002;
    // neck gulp
    this.neck.children[0].scale.set(1 + p.gulp * 0.06, 1, 1 + p.gulp * 0.1);
  }

  blinkAt(t) {
    for (const b of this.blinks) { if (b > t) break; const d = t - b; if (d < 0.16) return Math.sin(d / 0.16 * Math.PI); }
    return 0;
  }

  headWorld(out = new THREE.Vector3()) { return this.face.getWorldPosition(out); }
  handWorld(side = 'r', out = new THREE.Vector3()) { return this.arms[side].hand.group.getWorldPosition(out); }
}

// timeline evaluation: keys = [{t, b, ...values}] sorted; returns blended values at time t
export function evalTrack(keys, t) {
  let v = { ...DEFAULTS };
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i]; if (k.t > t) break;
    const tn = i + 1 < keys.length ? Math.min(keys[i + 1].t, t) : t;
    const b = k.b ?? 0.35, u = clamp((tn - k.t) / Math.max(b, 1e-6), 0, 1); const a = b <= 0 ? 1 : k.ease === 'linear' ? u : k.ease === 'walk' ? walkEase(u) : k.ease === 'out' ? 1 - Math.pow(1 - u, 2) : k.ease === 'in' ? u * u : ease(u);
    const nv = { ...v };
    for (const key in k.vals) { const target = k.vals[key]; nv[key] = typeof target === 'number' && !k.snap?.includes(key) ? v[key] + (target - v[key]) * a : target; }
    v = nv;
  }
  return v;
}
const ease = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
// 'walk': steady speed with short speed-up / slow-down ramps (a person setting off and stopping)
const walkEase = (u, r = 0.15) => u < r ? u * u / (2 * r * (1 - r)) : u > 1 - r ? 1 - (1 - u) * (1 - u) / (2 * r * (1 - r)) : (u - r / 2) / (1 - r);
