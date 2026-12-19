// "anime" look for Toon cutouts (set `style: 'anime'` on a character; used by English After Dark).
// Adult proportions, almond eyes with irises, spiky hair, cel shading, a neon rim light, real legs with IK feet
// and fight poses. Drawn in meters, y up, authored facing screen-right (face: 1); face: -1 mirrors.
// Look options: skin, hair ('messy' | 'fade' | 'beanie' | 'cap'), hairColor, hairShine, iris, top ('hoodie' | 'track' |
// 'puffer' | 'leather'), topColor, stripe, teeColor, pants, shoes, phones (headphone color), phonesAccent, beard,
// earring, chain, rim (rim-light color), hatColor, scar.
// Actor keys: face, turn (0 front … 1 three-quarter), bend (upper body lean toward face), tilt (whole body, screen
// radians), crouch, stance, rfx/rfy/lfx/lfy (foot targets), phones (0 on ears, 1 neck, 2 in hand, 3 falling),
// phFall, fistBig, reflect (guys in the pupil), hand (0 open, 1 fist, 2 point), pockets, wind, rimK, rimSide, smirk.
const OL = '#16121d';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rad = d => d * Math.PI / 180;
const A0 = { ra1: 6, ra2: 2, la1: 6, la2: 2, bend: 0, crouch: 0, stance: 0.12, rfx: 0, rfy: 0, lfx: 0, lfy: 0, pockets: 0, hand: 0, fistBig: 0, tilt: 0 };
const G = { ra1: 28, ra2: -150, la1: 40, la2: -118, hand: 1, crouch: 0.12, stance: 0.2, bend: 0.06 }; // fighting guard
export const ANIME_POSES = {
  aStand: { ...A0 },
  aPockets: { ...A0, ra1: 16, ra2: -34, la1: 16, la2: -34, pockets: 1 },
  aHoldPhones: { ...A0, ra1: 10, ra2: -96, la1: 16, la2: -34, pockets: 0 },
  aPocketPhones: { ...A0, ra1: 10, ra2: -96, la1: 16, la2: -34, pockets: 0.6 },
  aPutOn: { ...A0, ra1: 150, ra2: 175, la1: 150, la2: 175 },
  aAdjust: { ...A0, ra1: 14, ra2: -150, la1: 14, la2: -150, hand: 1 },
  aGuard: { ...A0, ...G },
  aDodge: { ...A0, ...G, bend: -0.55, crouch: 0.18, rfx: -0.22, lfx: 0.05, ra1: 40, ra2: -60, la1: 50, la2: -40 },
  aJab: { ...A0, ...G, la1: 90, la2: 90, ra1: 25, ra2: -150, bend: 0.16, lfx: 0.12 },
  aCross: { ...A0, ...G, ra1: -84, ra2: -90, la1: 30, la2: -130, bend: 0.26, rfx: -0.12, lfx: 0.16 },
  aHook: { ...A0, ...G, ra1: -70, ra2: -150, la1: 30, la2: -130, bend: 0.2 },
  aSweep: { ...A0, ra1: 70, ra2: 40, la1: -10, la2: -60, hand: 1, crouch: 0.62, bend: 0.32, stance: 0.16, lfx: 0.72, lfy: 0.04, rfx: -0.08 },
  aKick: { ...A0, ...G, bend: -0.38, lfx: 0.7, lfy: 0.95, rfx: -0.05, crouch: 0.05 },
  aFlyKick: { ...A0, ra1: 80, ra2: 100, la1: 60, la2: 20, hand: 1, bend: -0.25, lfx: 0.66, lfy: 0.62, rfx: -0.02, rfy: 0.42, crouch: 0.05 },
  aJumpTuck: { ...A0, ra1: 50, ra2: -120, la1: 50, la2: -120, hand: 1, rfx: -0.05, rfy: 0.4, lfx: 0.08, lfy: 0.45, crouch: 0.1 },
  aPunchCam: { ...A0, ...G, ra1: 10, ra2: 5, la1: 30, la2: -130, fistBig: 1, bend: 0.1 },
  aCharge: { ...A0, ra1: -30, ra2: -110, la1: 60, la2: -20, hand: 1, bend: 0.38, crouch: 0.12, rfx: -0.3, rfy: 0.12, lfx: 0.25 },
  aThrow: { ...A0, ra1: -88, ra2: -85, la1: 40, la2: -60, hand: 1, bend: 0.3, rfx: -0.2, lfx: 0.22, crouch: 0.08 },
  aHit: { ...A0, ra1: 120, ra2: 160, la1: 95, la2: 140, hand: 0, bend: -0.6, crouch: 0.05, rfx: -0.12, lfx: 0.25, lfy: 0.15 },
  aFly: { ...A0, ra1: 150, ra2: 175, la1: 130, la2: 160, bend: -0.3, rfx: 0.2, rfy: 0.25, lfx: 0.35, lfy: 0.15 },
  aDown: { ...A0, ra1: 150, ra2: 160, la1: 100, la2: 120, rfx: 0.05, lfx: 0.2, lfy: 0.12 },
  // more fight poses (side-view combo fight)
  aBlock: { ...A0, ...G, ra1: 48, ra2: 166, la1: 58, la2: 172, bend: -0.12, crouch: 0.18, stance: 0.24 },
  aUpper: { ...A0, ...G, ra1: -55, ra2: -165, la1: 30, la2: -130, bend: -0.12, crouch: 0.05, rfx: -0.1, lfx: 0.14 },
  aHighKick: { ...A0, ...G, bend: -0.55, lfx: 0.62, lfy: 1.28, rfx: -0.1, crouch: 0.02, la1: 60, la2: -60, ra1: 20, ra2: -140 },
  aKnee: { ...A0, ...G, bend: 0.12, lfx: 0.2, lfy: 0.62, rfx: -0.08, crouch: 0.02 },
  aLand: { ...A0, ra1: 60, ra2: 40, la1: -20, la2: -40, hand: 1, crouch: 0.55, bend: 0.4, stance: 0.3 },
  aSlide: { ...A0, ...G, bend: -0.25, crouch: 0.3, stance: 0.34, rfx: -0.15, lfx: 0.2 },
  aPoint: { ...A0, ra1: 14, ra2: -40, la1: 82, la2: 86, hand: 2, bend: 0.06 },
  aArmsOut: { ...A0, ra1: 46, ra2: 62, la1: 46, la2: 62, bend: 0.05 },
  aChest: { ...A0, ra1: 22, ra2: -28, la1: 22, la2: -28, bend: -0.05, stance: 0.16, hand: 1 },
  aCrossed: { ...A0, ra1: 14, ra2: -112, la1: 14, la2: -118 },
  aLean: { ...A0, ra1: 16, ra2: -34, la1: 30, la2: -40, pockets: 0.6, bend: -0.04, stance: 0.15 },
  aShrug: { ...A0, ra1: 36, ra2: 64, la1: 36, la2: 64 },
};
export const ANIME_EXPR = {
  calm: { smile: 0.04, browUp: 0, browIn: 0, browSad: 0, eyeOpen: 0.74, squint: 0.05, jaw: 0, smirk: 0 },
  smirk: { smile: 0.22, browUp: 0.05, browIn: 0, browSad: 0, eyeOpen: 0.7, squint: 0.15, jaw: 0, smirk: 0.7 },
  softSmile: { smile: 0.35, browUp: 0.1, browIn: 0, browSad: 0, eyeOpen: 0.66, squint: 0.2, jaw: 0, smirk: 0.25 },
  intense: { smile: -0.05, browUp: 0, browIn: 0.75, browSad: 0, eyeOpen: 0.82, squint: 0.3, jaw: 0, smirk: 0 },
  tough: { smile: -0.12, browUp: 0, browIn: 0.55, browSad: 0, eyeOpen: 0.86, squint: 0.2, jaw: 0, smirk: 0 },
  sneer: { smile: 0.12, browUp: 0.1, browIn: 0.5, browSad: 0, eyeOpen: 0.8, squint: 0.25, jaw: 0, smirk: 0.8 },
  angry: { smile: -0.3, browUp: 0, browIn: 1, browSad: 0, eyeOpen: 1.0, squint: 0.1, jaw: 0.25, smirk: 0 },
  shout: { smile: -0.2, browUp: 0.1, browIn: 0.9, browSad: 0, eyeOpen: 1.05, squint: 0, jaw: 0.6, smirk: 0 },
  pain: { smile: -0.4, browUp: 0.2, browIn: 0.4, browSad: 0.9, eyeOpen: 0.1, squint: 0.6, jaw: 0.55, smirk: 0 },
  blank: { smile: 0, browUp: 0.15, browIn: 0, browSad: 0, eyeOpen: 0.86, squint: 0, jaw: 0, smirk: 0 },
  puzzled: { smile: -0.08, browUp: 0.35, browIn: 0.3, browSad: 0.1, eyeOpen: 0.9, squint: 0.05, jaw: 0, smirk: 0 },
  bored: { smile: -0.05, browUp: 0, browIn: 0.1, browSad: 0.1, eyeOpen: 0.6, squint: 0.1, jaw: 0, smirk: 0.15 },
};
export const ANIME_DEF = { face: 1, turn: 0, bend: 0, tilt: 0, crouch: 0, stance: 0.12, rfx: 0, rfy: 0, lfx: 0, lfy: 0, phones: 0, phFall: 0, fistBig: 0, reflect: 0, hand: 0, pockets: 0, wind: 0, rimK: 0.85, rimSide: 1, smirk: 0 };

const shade = (hex, k) => { // k < 0 darker, > 0 lighter
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = v => Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k);
  return `rgb(${f(r)},${f(g)},${f(b)})`;
};
function ik(hx, hy, fx, fy, L1, L2, dir) {
  let dx = fx - hx, dy = fy - hy, d = Math.hypot(dx, dy); const dm = L1 + L2 - 1e-4;
  if (d > dm) { fx = hx + dx / d * dm; fy = hy + dy / d * dm; d = dm; }
  d = Math.max(d, 1e-3);
  const a = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), ang = Math.atan2(dy, dx) + dir * a;
  return [[hx + Math.cos(ang) * L1, hy + Math.sin(ang) * L1], [fx, fy]];
}
function hash(n) { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }

// T: the Toon, x: 2D context (already windowed), X0/Y0: canvas pixel of the ground point, PPM: pixels per meter
export function drawAnime(T, x, p, lx, ly, X0, Y0, PPM) {
  const s = T.spec, t = T.t, back = T.back;
  const fsign = p.face >= 0 ? 1 : -1, fs = fsign * Math.max(Math.abs(p.face), 0.06);
  const turn = clamp(p.turn, 0, 1), sp = p.speak ?? 0, rimC = p.rim ?? s.rim ?? '#7fd8ff';
  const llx = lx * fsign; // look direction in local (mirrored) space
  x.save(); x.translate(X0, Y0); x.scale(PPM, -PPM);
  x.lineCap = 'round'; x.lineJoin = 'round';
  if (p.tilt) { x.translate(0, 0.95); x.rotate(p.tilt); x.translate(0, -0.95); }
  x.scale(fs, 1);
  const rimSide = (p.rimSide ?? 1) * fsign;
  const rim = (path, w = 0.012) => { // thin neon edge light inside a shape, on the rim side
    if (!(p.rimK > 0.02)) return;
    x.save(); path(); x.clip(); x.translate(-rimSide * w * 0.9, -w * 0.25); path();
    x.strokeStyle = rimC; x.globalAlpha = clamp(p.rimK, 0, 1); x.lineWidth = w * 1.6; x.stroke(); x.restore();
  };

  // ------------------------------------------------ skeleton
  const walk = p.walk ?? 0, ph = t * 7.2;
  const bob = Math.sin(t * 2 * Math.PI / 3.6 + T.ph[0]) * 0.004 + walk * Math.abs(Math.cos(ph)) * 0.022 + (p.bounce ?? 0) * Math.abs(Math.sin(t * 9)) * 0.02;
  const breath = Math.sin(t * 2 * Math.PI / 3.9 + T.ph[2]) * 0.004;
  const hipY = 0.93 - p.crouch * 0.42 + bob, shY = hipY + 0.5 + breath, headY = shY + 0.175;
  const side3q = turn > 0.45 && !back;
  const strideK = side3q ? 1 : 0.25, liftK = side3q ? 0.6 : 1;
  const feet = {
    r: [-p.stance + p.rfx + Math.sin(ph) * 0.2 * walk * strideK, p.rfy + Math.max(0, Math.cos(ph)) * 0.07 * walk * liftK],
    l: [p.stance + p.lfx - Math.sin(ph) * 0.2 * walk * strideK, p.lfy + Math.max(0, -Math.cos(ph)) * 0.07 * walk * liftK],
  };
  const legs = {};
  for (const [side, sx] of [['r', -1], ['l', 1]]) {
    const h = [sx * 0.085 * (1 - 0.35 * turn), hipY];
    const [k, f] = ik(h[0], h[1], feet[side][0], feet[side][1] + 0.07, 0.45, 0.44, side3q ? 1 : sx);
    legs[side] = { h, k, f };
  }
  const bendA = -p.bend; // rotate upper body about the hips (toward face)
  const sw = 0.235 * (1 - 0.24 * turn), hw = 0.215 * (1 - 0.2 * turn), hemY = hipY - 0.06;
  const top = s.topColor ?? '#1f1e25', topD = shade(top, -0.35), topL = shade(top, 0.14);

  // ------------------------------------------------ arms (angles like the 2D toon: 0 = down, + = outward)
  const arm = {};
  for (const [side, sx] of [['r', -1], ['l', 1]]) {
    let a1 = p[side + 'a1'], a2 = p[side + 'a2'];
    const free = p.pockets < 0.5 && p.fistBig < 0.3;
    if (free) { const g = side === 'l' ? 1 : 0.6; a1 += sp * g * (Math.sin(t * 2.3 + T.ph[0] + sx) * 4 + 3); a2 += sp * g * (Math.sin(t * 3.1 + T.ph[1] + sx) * 9 - 5); }
    if (walk > 0 && p.pockets < 0.5) { a1 += Math.sin(ph + (sx > 0 ? 0 : Math.PI)) * 14 * walk; }
    a1 += Math.sin(t * 0.9 + T.ph[2] + sx) * 1.2; a2 += Math.sin(t * 1.1 + T.ph[0] - sx) * 1.5;
    const d = a => [sx * Math.sin(rad(a)), -Math.cos(rad(a))];
    const S = [sx * sw * 0.9, shY - 0.05], d1 = d(a1), d2 = d(a2);
    const E = [S[0] + d1[0] * 0.28, S[1] + d1[1] * 0.28], H = [E[0] + d2[0] * 0.26, E[1] + d2[1] * 0.26];
    arm[side] = { S, E, H, d2, sx };
  }
  if (p.pockets > 0.5) for (const side of ['r', 'l']) { const A = arm[side]; A.H = [A.sx * 0.1, hemY + 0.11]; A.E = [A.sx * (sw + 0.03), (A.S[1] + A.H[1]) / 2 + 0.02]; }

  // ------------------------------------------------ draw helpers
  const sleeveW = s.top === 'puffer' ? 0.13 : s.top === 'hoodie' ? 0.112 : 0.095;
  const drawLeg = (L, far) => {
    const pc = far ? shade(s.pants ?? '#2a2b31', -0.3) : (s.pants ?? '#2a2b31');
    const path = () => { x.beginPath(); x.moveTo(...L.h); x.lineTo(...L.k); x.lineTo(...L.f); };
    path(); x.strokeStyle = OL; x.lineWidth = 0.145; x.stroke(); x.strokeStyle = pc; x.lineWidth = 0.125; x.stroke();
    if (s.pantsStripe) { path(); x.strokeStyle = s.pantsStripe; x.lineWidth = 0.014; x.stroke(); }
    // fold shading at the knee
    x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 0.008; x.beginPath(); x.moveTo(L.k[0] - 0.03, L.k[1] + 0.03); x.lineTo(L.k[0] + 0.025, L.k[1] - 0.01); x.stroke();
    // sneaker
    const len = 0.075 + 0.075 * (side3q ? 1 : 0.2), [fx, fy] = L.f;
    const fwd = side3q ? 1 : (L.h[0] > 0 ? 0.25 : -0.25);
    x.save(); x.translate(fx + fwd * 0.04, fy - 0.035);
    x.beginPath(); x.ellipse(0, 0.02, len, 0.05, 0, 0, 7); x.fillStyle = far ? shade(s.shoes ?? '#dcdce2', -0.3) : (s.shoes ?? '#dcdce2'); x.fill(); x.strokeStyle = OL; x.lineWidth = 0.011; x.stroke();
    x.beginPath(); x.moveTo(-len * 0.95, -0.005); x.lineTo(len * 0.95, -0.005); x.strokeStyle = s.shoeSole ?? '#f6f6f6'; x.lineWidth = 0.02; x.stroke();
    x.beginPath(); x.moveTo(-len, -0.018); x.lineTo(len, -0.018); x.strokeStyle = OL; x.lineWidth = 0.008; x.stroke();
    x.restore();
  };
  const drawArm = (A, far) => {
    const c = far ? topD : top;
    const path = () => { x.beginPath(); x.moveTo(...A.S); x.lineTo(...A.E); x.lineTo(...A.H); };
    path(); x.strokeStyle = OL; x.lineWidth = sleeveW + 0.018; x.stroke(); x.strokeStyle = c; x.lineWidth = sleeveW; x.stroke();
    if (s.top === 'track') { path(); x.strokeStyle = s.stripe ?? '#f4f4f4'; x.lineWidth = 0.016; x.stroke(); }
    if (s.top === 'puffer') { x.strokeStyle = 'rgba(0,0,0,.28)'; x.lineWidth = 0.007; for (const u of [0.35, 0.7]) { const q = [A.S[0] + (A.E[0] - A.S[0]) * u, A.S[1] + (A.E[1] - A.S[1]) * u]; x.beginPath(); x.arc(q[0], q[1], sleeveW * 0.45, 0, 7); x.stroke(); } }
    if (s.top === 'leather') { path(); x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 0.02; x.stroke(); }
    // cuff
    const cu = [A.H[0] - A.d2[0] * 0.045, A.H[1] - A.d2[1] * 0.045];
    x.beginPath(); x.moveTo(cu[0] - A.d2[0] * 0.02, cu[1] - A.d2[1] * 0.02); x.lineTo(cu[0] + A.d2[0] * 0.01, cu[1] + A.d2[1] * 0.01);
    x.strokeStyle = OL; x.lineWidth = sleeveW + 0.012; x.stroke(); x.strokeStyle = far ? shade(top, -0.45) : topD; x.lineWidth = sleeveW - 0.006; x.stroke();
  };
  const skin = s.skin ?? '#f0cfb6', skinD = shade(skin, -0.16);
  const drawHand = (A, kind, far) => {
    if (p.pockets > 0.5) return;
    const [hx, hy] = [A.H[0] + A.d2[0] * 0.035, A.H[1] + A.d2[1] * 0.035], ang = Math.atan2(A.d2[1], A.d2[0]);
    x.save(); x.translate(hx, hy); x.rotate(ang);
    x.fillStyle = far ? skinD : skin; x.strokeStyle = OL; x.lineWidth = 0.009;
    if (kind >= 1) { // fist
      x.beginPath(); x.roundRect ? x.roundRect(-0.035, -0.04, 0.085, 0.08, 0.025) : x.rect(-0.035, -0.04, 0.085, 0.08); x.fill(); x.stroke();
      x.strokeStyle = 'rgba(40,20,20,.5)'; x.lineWidth = 0.006; for (const k of [-0.015, 0.012]) { x.beginPath(); x.moveTo(0.03, k); x.lineTo(0.048, k); x.stroke(); }
      if (kind >= 1.5) { x.fillStyle = far ? skinD : skin; x.strokeStyle = OL; x.lineWidth = 0.009; x.beginPath(); x.roundRect ? x.roundRect(0.03, -0.035, 0.09, 0.026, 0.012) : x.rect(0.03, -0.035, 0.09, 0.026); x.fill(); x.stroke(); }
    } else {
      x.beginPath(); x.ellipse(0.025, 0, 0.05, 0.036, 0, 0, 7); x.fill(); x.stroke();
      x.beginPath(); x.ellipse(0.012, 0.03, 0.03, 0.013, 0.6, 0, 7); x.fill(); x.stroke();
    }
    x.restore();
  };
  const torsoPath = () => {
    const puff = s.top === 'puffer' ? 0.025 : 0, wv = p.wind * 0.02;
    x.beginPath();
    x.moveTo(-0.075, shY + 0.035);
    x.quadraticCurveTo(-sw * 0.95 - puff, shY + 0.03, -sw - puff, shY - 0.06);
    x.quadraticCurveTo(-sw - 0.015 - puff, (shY + hemY) / 2, -hw - puff, hemY + 0.04);
    x.lineTo(-hw - puff + wv * Math.sin(t * 13), hemY);
    x.quadraticCurveTo(0, hemY - 0.012 + wv * Math.sin(t * 11 + 1), hw + puff + wv * Math.sin(t * 12 + 2), hemY);
    x.lineTo(hw + puff, hemY + 0.04);
    x.quadraticCurveTo(sw + 0.015 + puff, (shY + hemY) / 2, sw + puff, shY - 0.06);
    x.quadraticCurveTo(sw * 0.95 + puff, shY + 0.03, 0.075, shY + 0.035);
    x.closePath();
  };
  const drawTorso = () => {
    torsoPath(); x.fillStyle = top; x.fill();
    x.save(); torsoPath(); x.clip();
    // cel shade on the side away from the key light (screen-left key)
    const shs = fsign; x.fillStyle = 'rgba(0,0,0,.22)'; x.beginPath(); x.moveTo(shs * 0.07, shY + 0.1); x.quadraticCurveTo(shs * 0.03, (shY + hemY) / 2, shs * 0.09, hemY - 0.02); x.lineTo(shs * 0.4, hemY - 0.02); x.lineTo(shs * 0.4, shY + 0.1); x.closePath(); x.fill();
    if (back) { x.fillStyle = topD; x.fillRect(-0.4, hemY - 0.02, 0.8, 0.06); x.strokeStyle = 'rgba(0,0,0,.3)'; x.lineWidth = 0.007; x.beginPath(); x.moveTo(0, shY - 0.2); x.lineTo(0, hemY + 0.1); x.stroke(); }
    else if (s.top === 'hoodie' || !s.top) {
      x.fillStyle = topD; x.fillRect(-0.4, hemY - 0.02, 0.8, 0.065);               // ribbed hem
      x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 0.007;
      for (const k of [-0.12, 0.13]) { x.beginPath(); x.moveTo(k, shY - 0.12); x.quadraticCurveTo(k * 1.2, shY - 0.25, k * 0.8, shY - 0.33); x.stroke(); } // folds
      x.fillStyle = topL; x.fillRect(-sw, shY - 0.07, 0.06, 0.012);
    } else if (s.top === 'track') {
      x.strokeStyle = s.stripe ?? '#f4f4f4'; x.lineWidth = 0.016; for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(sx * 0.11, shY + 0.04); x.lineTo(sx * (sw + 0.02), shY - 0.06); x.stroke(); }
      x.strokeStyle = OL; x.lineWidth = 0.008; x.beginPath(); x.moveTo(0.005, shY + 0.03); x.lineTo(0.005, hemY); x.stroke();
      x.strokeStyle = '#c9c9cf'; x.lineWidth = 0.004; x.beginPath(); x.moveTo(0.005, shY + 0.03); x.lineTo(0.005, hemY); x.stroke();
      x.fillStyle = topD; x.fillRect(-0.4, hemY - 0.02, 0.8, 0.05);
    } else if (s.top === 'puffer') {
      x.strokeStyle = 'rgba(0,0,0,.3)'; x.lineWidth = 0.008;
      for (let yy = hemY + 0.08; yy < shY - 0.02; yy += 0.095) { x.beginPath(); x.moveTo(-0.4, yy); x.quadraticCurveTo(0, yy - 0.02, 0.4, yy); x.stroke(); }
      x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 0.02; for (let yy = hemY + 0.12; yy < shY - 0.02; yy += 0.095) { x.beginPath(); x.moveTo(-0.18, yy); x.lineTo(-0.05, yy); x.stroke(); }
      x.strokeStyle = OL; x.lineWidth = 0.007; x.beginPath(); x.moveTo(0, shY + 0.05); x.lineTo(0, hemY); x.stroke();
    } else if (s.top === 'leather') {
      x.fillStyle = s.teeColor ?? '#ecebe6'; x.beginPath(); x.moveTo(-0.075, shY + 0.04); x.lineTo(0.075, shY + 0.04); x.lineTo(0.09, hemY); x.lineTo(-0.09, hemY); x.closePath(); x.fill();
      x.strokeStyle = OL; x.lineWidth = 0.008; for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(sx * 0.075, shY + 0.04); x.lineTo(sx * 0.13, shY - 0.12); x.lineTo(sx * 0.09, hemY); x.stroke(); }
      x.fillStyle = 'rgba(255,255,255,.14)'; x.fillRect(-sw + 0.03, shY - 0.3, 0.025, 0.22);
      if (s.chain) { x.strokeStyle = s.chain; x.lineWidth = 0.007; x.beginPath(); x.arc(0, shY + 0.07, 0.07, -2.4, -0.7); x.stroke(); }
    }
    x.restore();
    rim(torsoPath, 0.012);
    torsoPath(); x.strokeStyle = OL; x.lineWidth = 0.012; x.stroke();
  };
  const drawPocket = () => {
    if (s.top !== 'hoodie' && s.top) return;
    x.beginPath(); x.moveTo(-0.13, hemY + 0.065); x.lineTo(-0.1, hemY + 0.2); x.lineTo(0.1, hemY + 0.2); x.lineTo(0.13, hemY + 0.065); x.closePath();
    x.fillStyle = shade(top, -0.08); x.fill(); x.strokeStyle = 'rgba(0,0,0,.6)'; x.lineWidth = 0.008; x.stroke();
    x.strokeStyle = 'rgba(0,0,0,.6)'; for (const sx of [-1, 1]) { x.beginPath(); x.moveTo(sx * 0.1, hemY + 0.2); x.lineTo(sx * 0.13, hemY + 0.065); x.stroke(); }
  };
  const drawHoodCollar = () => {
    if (s.top !== 'hoodie' && s.top) {
      if (s.top === 'track' || s.top === 'puffer') { x.beginPath(); x.moveTo(-0.085, shY + 0.03); x.lineTo(-0.075, shY + 0.1); x.quadraticCurveTo(0, shY + 0.075, 0.075, shY + 0.1); x.lineTo(0.085, shY + 0.03); x.quadraticCurveTo(0, shY + 0.0, -0.085, shY + 0.03); x.closePath(); x.fillStyle = s.top === 'puffer' ? topL : top; x.fill(); x.strokeStyle = OL; x.lineWidth = 0.009; x.stroke(); }
      return;
    }
    // hood bunched around the neck + drawstrings
    x.beginPath(); x.moveTo(-0.15, shY + 0.02); x.quadraticCurveTo(-0.16, shY + 0.11, -0.09, shY + 0.12); x.quadraticCurveTo(0, shY + 0.06, 0.09, shY + 0.12); x.quadraticCurveTo(0.16, shY + 0.11, 0.15, shY + 0.02); x.quadraticCurveTo(0, shY - 0.05, -0.15, shY + 0.02); x.closePath();
    x.fillStyle = topL; x.fill(); x.strokeStyle = OL; x.lineWidth = 0.01; x.stroke();
    x.beginPath(); x.moveTo(-0.07, shY + 0.07); x.quadraticCurveTo(0, shY + 0.01, 0.07, shY + 0.07); x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 0.008; x.stroke();
    const wv = p.wind * 0.06;
    for (const sx of [-1, 1]) {
      const sx0 = sx * 0.04, sy0 = shY + 0.03, ex = sx0 + wv * (0.7 + 0.3 * Math.sin(t * 14 + sx)) + sx * 0.005, ey = sy0 - 0.17 + Math.abs(wv) * 0.6;
      x.beginPath(); x.moveTo(sx0, sy0); x.quadraticCurveTo(sx0 + wv * 0.3, sy0 - 0.09, ex, ey); x.strokeStyle = s.strings ?? '#d9d9de'; x.lineWidth = 0.008; x.stroke();
      x.fillStyle = '#9a9aa2'; x.fillRect(ex - 0.006, ey - 0.025, 0.012, 0.025);
    }
  };
  const drawBackHood = () => { // back view: hood lying on the shoulders
    x.beginPath(); x.moveTo(-0.16, shY + 0.03); x.quadraticCurveTo(-0.19, shY - 0.12, -0.05, shY - 0.2); x.quadraticCurveTo(0, shY - 0.23, 0.05, shY - 0.2); x.quadraticCurveTo(0.19, shY - 0.12, 0.16, shY + 0.03); x.quadraticCurveTo(0, shY + 0.07, -0.16, shY + 0.03); x.closePath();
    x.fillStyle = topL; x.fill(); x.strokeStyle = OL; x.lineWidth = 0.01; x.stroke();
    x.strokeStyle = 'rgba(0,0,0,.4)'; x.lineWidth = 0.008; x.beginPath(); x.moveTo(0, shY - 0.03); x.lineTo(0, shY - 0.2); x.stroke();
  };

  // ------------------------------------------------ order of layers
  for (const side of side3q ? ['l', 'r'] : ['r', 'l']) drawLeg(legs[side], side3q && side === 'l');
  x.save(); x.translate(0, hipY); x.rotate(bendA); x.translate(0, -hipY);
  const farArm = side3q ? ['l'] : back ? ['r', 'l'] : [];
  for (const side of farArm) { drawArm(arm[side], side3q); drawHand(arm[side], p.hand, side3q); }
  // head transform
  const nod = (p.nod ?? 0) * Math.sin(t * 7) * 0.012 + T.talk * Math.sin(t * 9 + T.ph[1]) * 0.003 + sp * Math.sin(t * 2.6 + T.ph[0]) * 0.003;
  const roll = (p.headRoll ?? 0) + Math.sin(t * 0.5 + T.ph[2]) * 0.012 - llx * 0.03 + sp * Math.sin(t * 1.7 + T.ph[1]) * 0.03;
  const hxw = llx * 0.008 + turn * 0.012, R = 0.125;
  const headTf = () => { x.translate(hxw, headY - nod); x.rotate(-roll * (back ? -1 : 1)); x.scale(R, R); };
  // neck
  x.fillStyle = skinD; x.beginPath(); x.moveTo(-0.04 + hxw, headY - 0.06); x.lineTo(-0.045, shY); x.lineTo(0.045, shY); x.lineTo(0.04 + hxw, headY - 0.06); x.closePath(); x.fill(); x.strokeStyle = OL; x.lineWidth = 0.009; x.stroke();
  if (!back) { x.save(); headTf(); drawHairBack(x, s, p, t, llx, turn, rim); x.restore(); }
  drawTorso();
  if (back) { if (s.top === 'hoodie' || !s.top) drawBackHood(); }
  else drawHoodCollar();
  const phSt = Math.round(p.phones);
  if (s.phones && phSt === 1) drawPhonesNeck(x, s, shY);
  x.save(); headTf();
  if (back) drawHeadBack(x, s, p, t);
  else drawHead(x, T, s, p, t, llx, ly, turn, rim);
  if (s.phones && phSt === 0) drawPhonesOn(x, s, back, turn, llx);
  x.restore();
  const nearArm = side3q ? ['r'] : back ? [] : ['r', 'l'];
  for (const side of nearArm) drawArm(arm[side], false);
  if (p.pockets > 0.5 && !back) drawPocket();
  for (const side of nearArm) drawHand(arm[side], side === 'l' ? p.hand : (p.hand >= 1.5 ? 1 : p.hand), false);
  if (s.phones && phSt === 2 && !back) { const A = arm.r; x.save(); x.translate(A.H[0] + A.d2[0] * 0.03, A.H[1] + A.d2[1] * 0.03 - 0.02); drawPhonesLoose(x, s, 0.9); x.restore(); }
  if (p.fistBig > 0.02 && !back) drawBigFist(x, s, p, shY, top, t);
  x.restore(); // bend
  if (s.phones && phSt === 3) { // falling headphones (slow motion), in body space
    const u = clamp(p.phFall, 0, 1), y0 = headY + 0.02, yy = y0 + (0.06 - y0) * u * u + Math.sin(u * Math.PI) * 0.12;
    x.save(); x.translate(-0.12 - u * 0.25, yy); x.rotate(u * 2.6); drawPhonesLoose(x, s, 1.05); x.restore();
  }
  x.restore();
}

// ------------------------------------------------ head (local units: head radius = 1, y up)
function facePath(x, f) {
  const sx = v => v * (1 - 0.1 * Math.abs(f)) + f * 0.1;
  x.beginPath();
  x.moveTo(sx(-0.8), 0.15);
  x.bezierCurveTo(sx(-0.8), -0.25, sx(-0.62), -0.62, sx(-0.38) + f * 0.05, -0.86);
  x.quadraticCurveTo(f * 0.2, -1.04, sx(0.38) + f * 0.05, -0.86);
  x.bezierCurveTo(sx(0.62), -0.62, sx(0.8), -0.25, sx(0.8), 0.15);
  x.arc(f * 0.08, 0.15, 0.8, 0, Math.PI, false);
  x.closePath();
}
function drawHead(x, T, s, p, t, llx, ly, turn, rim) {
  const f = clamp(llx * 0.75 + turn * 0.85, -1, 1), fx = f * 0.24, fy = clamp(ly, -1, 1) * 0.08;
  const skin = s.skin ?? '#f0cfb6', skinD = shade(skin, -0.17);
  // ears
  x.fillStyle = skin; x.strokeStyle = OL; x.lineWidth = 0.045;
  for (const sd of [-1, 1]) { if (sd * f > 0.55) continue; const ex = sd * (0.8 - 0.1 * Math.abs(f)) + f * 0.1; x.beginPath(); x.ellipse(ex, -0.05, 0.13, 0.2, sd * 0.15, 0, 7); x.fill(); x.stroke(); if (s.earring && sd < 0) { x.fillStyle = s.earring; x.beginPath(); x.arc(ex - 0.02, -0.25, 0.05, 0, 7); x.fill(); x.fillStyle = skin; } }
  facePath(x, f); x.fillStyle = skin; x.fill();
  x.save(); facePath(x, f); x.clip();
  const shs = Math.sign(p.face || 1) * 1; // key light from screen-left -> shade on screen-right (local +x when facing right)
  x.fillStyle = skinD; x.beginPath(); x.moveTo(shs * 0.42 + fx * 0.6, 0.6); x.bezierCurveTo(shs * 0.5 + fx, 0.0, shs * 0.4 + fx, -0.6, shs * 0.08 + fx, -1.1); x.lineTo(shs * 1.2, -1.1); x.lineTo(shs * 1.2, 0.6); x.closePath(); x.fill();
  x.fillStyle = 'rgba(120,70,70,.18)'; x.beginPath(); x.ellipse(fx * 0.5, 0.42, 0.9, 0.16, 0, 0, 7); x.fill(); // hair shadow on the forehead
  if (s.beard) { x.fillStyle = s.beard; x.globalAlpha = 0.45; x.beginPath(); x.moveTo(-0.85, -0.25); x.quadraticCurveTo(-0.55, -0.55, f * 0.2 - 0.25, -0.5); x.quadraticCurveTo(f * 0.2, -0.45, f * 0.2 + 0.25, -0.5); x.quadraticCurveTo(0.55, -0.55, 0.85, -0.25); x.lineTo(0.85, -1.2); x.lineTo(-0.85, -1.2); x.closePath(); x.fill(); x.globalAlpha = 1; }
  x.restore();
  rim(() => facePath(x, f), 0.04);
  facePath(x, f); x.strokeStyle = OL; x.lineWidth = 0.055; x.stroke();
  // ---- eyes
  const blink = T.blinkAt(t), open = clamp(p.eyeOpen * (1 - blink) * (1 - p.squint * 0.35), 0, 1.4);
  for (const sd of [-1, 1]) {
    const far = sd * f > 0.15, wk = far ? 1 - 0.38 * Math.abs(f) : 1 + 0.05 * Math.abs(f);
    const cx = sd * 0.33 * (1 - 0.15 * Math.abs(f)) + fx, cy = 0.0 + fy, w = 0.165 * wk, h = 0.1 * open, inner = cx - sd * w, outer = cx + sd * w;
    const browY = cy + 0.24 + p.browUp * 0.08 - p.browIn * 0.05;
    // brows (tapered)
    x.fillStyle = s.browColor ?? shade(s.hairColor ?? '#15131b', 0.05);
    const bi = [inner - sd * 0.02, browY - p.browIn * 0.07 + p.browSad * 0.05], bo = [outer + sd * 0.05, browY + 0.03 - p.browSad * 0.06 + p.browIn * 0.02 + (sd > 0 ? (p.brow1 ?? 0) * 0.08 : 0)];
    x.beginPath(); x.moveTo(bi[0], bi[1] + 0.035); x.quadraticCurveTo((bi[0] + bo[0]) / 2, (bi[1] + bo[1]) / 2 + 0.06, bo[0], bo[1]); x.quadraticCurveTo((bi[0] + bo[0]) / 2, (bi[1] + bo[1]) / 2 + 0.0, bi[0], bi[1] - 0.025); x.closePath(); x.fill();
    if (s.scar && sd < 0) { x.strokeStyle = skin; x.lineWidth = 0.03; x.beginPath(); x.moveTo(cx - 0.02, browY + 0.08); x.lineTo(cx + 0.04, browY - 0.06); x.stroke(); }
    if (open < 0.12) { // closed
      x.strokeStyle = OL; x.lineWidth = 0.045; x.beginPath(); x.moveTo(inner, cy + 0.01); x.quadraticCurveTo(cx, cy - 0.06, outer, cy + 0.03); x.stroke(); continue;
    }
    const upper = () => { x.moveTo(inner, cy - h * 0.15); x.bezierCurveTo(cx - sd * w * 0.4, cy + h * 1.25, cx + sd * w * 0.45, cy + h * 1.2, outer, cy + h * 0.35); };
    const eyePath = () => { x.beginPath(); upper(); x.bezierCurveTo(cx + sd * w * 0.6, cy - h * 0.85, cx - sd * w * 0.3, cy - h * 0.95, inner, cy - h * 0.15); x.closePath(); };
    eyePath(); x.fillStyle = '#f3eff4'; x.fill();
    x.save(); eyePath(); x.clip();
    const ir = Math.min(w * 0.56, 0.088), ix = cx + clamp(llx, -1, 1) * w * 0.32 * (far ? 0.6 : 1), iy = cy - h * 0.12 + clamp(ly, -1, 1) * h * 0.3;
    const g = x.createLinearGradient(0, iy + ir, 0, iy - ir); g.addColorStop(0, shade(s.iris ?? '#3a3440', -0.45)); g.addColorStop(1, shade(s.iris ?? '#3a3440', 0.28));
    x.fillStyle = g; x.beginPath(); x.ellipse(ix, iy, ir * 0.86, ir, 0, 0, 7); x.fill();
    x.fillStyle = shade(s.iris ?? '#3a3440', -0.7); x.beginPath(); x.ellipse(ix, iy, ir * 0.42, ir * 0.5, 0, 0, 7); x.fill();
    if (p.reflect > 0.05) { // three silhouettes reflected in the pupil
      x.globalAlpha = clamp(p.reflect, 0, 1);
      x.fillStyle = 'rgba(255,90,140,.55)'; x.beginPath(); x.ellipse(ix, iy - ir * 0.1, ir * 0.8, ir * 0.36, 0, 0, 7); x.fill();
      x.fillStyle = '#07060a';
      for (const [dx, sc] of [[-0.42, 0.85], [0, 1], [0.42, 0.9]]) { const bx = ix + dx * ir, by = iy - ir * 0.2, k = ir * 0.18 * sc; x.beginPath(); x.arc(bx, by + k * 1.6, k * 0.62, 0, 7); x.fill(); x.beginPath(); x.moveTo(bx - k * 1.1, by - k * 0.6); x.quadraticCurveTo(bx, by + k * 1.5, bx + k * 1.1, by - k * 0.6); x.closePath(); x.fill(); }
      x.globalAlpha = 1;
    }
    x.fillStyle = 'rgba(255,255,255,.95)'; x.beginPath(); x.arc(ix - ir * 0.32, iy + ir * 0.38, ir * 0.24, 0, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,.7)'; x.beginPath(); x.arc(ix + ir * 0.35, iy - ir * 0.42, ir * 0.1, 0, 7); x.fill();
    x.beginPath(); upper(); x.strokeStyle = 'rgba(70,40,80,.35)'; x.lineWidth = 0.07; x.stroke(); // lid shadow
    x.restore();
    // lash line, outer flick, lower lid, crease
    x.beginPath(); upper(); x.strokeStyle = OL; x.lineWidth = 0.055; x.stroke();
    x.fillStyle = OL; x.beginPath(); x.moveTo(outer - sd * 0.04, cy + h * 0.5); x.lineTo(outer + sd * 0.05, cy + h * 0.25); x.lineTo(outer - sd * 0.02, cy + h * 0.1); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(outer - sd * 0.01, cy + h * 0.1); x.bezierCurveTo(cx + sd * w * 0.6, cy - h * 0.85, cx, cy - h * 0.95, cx - sd * w * 0.2, cy - h * 0.9); x.strokeStyle = 'rgba(22,18,29,.7)'; x.lineWidth = 0.02; x.stroke();
    x.beginPath(); x.moveTo(cx - sd * w * 0.2, cy + h * 1.3 + 0.045); x.quadraticCurveTo(cx + sd * w * 0.4, cy + h * 1.35 + 0.06, outer - sd * 0.01, cy + h * 0.6 + 0.04); x.strokeStyle = 'rgba(22,18,29,.45)'; x.lineWidth = 0.016; x.stroke();
  }
  // ---- nose
  const nx = fx * 1.25 + 0.015;
  x.strokeStyle = shade(skin, -0.45); x.lineWidth = 0.028; x.beginPath(); x.moveTo(nx + 0.03, -0.18); x.lineTo(nx + 0.06, -0.36); x.lineTo(nx - 0.02, -0.39); x.stroke();
  // ---- mouth
  const mo = clamp((p.jaw ?? 0) + T.talk * 0.9, 0, 1.2), mx = fx * 1.15, my = -0.64 + fy * 0.5, mw = 0.15 + Math.max(0, p.smile) * 0.05;
  const sm = (p.smirk ?? 0);
  if (mo > 0.1) {
    x.beginPath(); x.moveTo(mx - mw * 0.9, my + 0.01 + sm * 0.03); x.quadraticCurveTo(mx, my + 0.03, mx + mw * 0.9, my + 0.01 + sm * 0.07);
    x.quadraticCurveTo(mx + mw * 0.3, my - mo * 0.16, mx, my - mo * 0.17); x.quadraticCurveTo(mx - mw * 0.4, my - mo * 0.15, mx - mw * 0.9, my + 0.01 + sm * 0.03); x.closePath();
    x.fillStyle = '#5c2230'; x.fill(); x.strokeStyle = OL; x.lineWidth = 0.03; x.stroke();
    if (mo > 0.45) { x.fillStyle = '#f2eeee'; x.fillRect(mx - mw * 0.55, my - 0.03, mw * 1.1, 0.035); }
    if (mo > 0.6) { x.fillStyle = '#c45a68'; x.beginPath(); x.ellipse(mx, my - mo * 0.13, mw * 0.4, mo * 0.035, 0, 0, 7); x.fill(); }
  } else {
    const c = p.smile * 0.08;
    x.beginPath(); x.moveTo(mx - mw, my + c * 0.6 + sm * 0.0); x.quadraticCurveTo(mx, my - c, mx + mw, my + c * 0.6 + sm * 0.09);
    x.strokeStyle = OL; x.lineWidth = 0.032; x.stroke();
    x.beginPath(); x.moveTo(mx - mw * 0.3, my - 0.1); x.lineTo(mx + mw * 0.3, my - 0.1); x.strokeStyle = 'rgba(120,60,60,.25)'; x.lineWidth = 0.025; x.stroke();
  }
  drawHairFront(x, s, p, t, f, rim);
}
function hairPathMessy(x, f, wind, t, seed) {
  const cx = f * 0.12, r = 0.93, cy = 0.22;
  x.beginPath(); x.moveTo(cx - 0.9, -0.1);
  // up the left side with a few outward tufts
  const N = 14;
  for (let i = 0; i <= N; i++) {
    const a = Math.PI * (1.08 - i / N * 1.16), spike = i % 2 ? 0.09 + hash(seed + i) * 0.1 : 0;
    const wv = wind * 0.06 * Math.sin(t * 10 + i);
    x.lineTo(cx + Math.cos(a) * (r + spike) + wv, cy + Math.sin(a) * (r + spike) * 0.95);
  }
  x.lineTo(cx + 0.9, -0.1);
  // bangs across the forehead, right to left: jagged locks
  const L = 9;
  for (let i = 0; i <= L; i++) {
    const u = 1 - i / L, bx = cx + (u - 0.5) * 1.72 + f * 0.12;
    const tipY = 0.05 + hash(seed * 3 + i) * 0.17 + Math.abs(u - 0.5) * 0.2, rootY = 0.52 + hash(seed + 9 + i) * 0.08;
    const wv = wind * 0.05 * Math.sin(t * 11 + i * 1.7);
    if (i > 0) x.lineTo(bx + 0.06 + wv, rootY);
    x.lineTo(bx + (hash(seed + i * 7) - 0.4) * 0.1 + wv * 1.6, tipY);
  }
  x.closePath();
}
function drawHairBack(x, s, p, t, llx, turn, rim) {
  const hc = s.hairColor ?? '#15131b', f = clamp(llx * 0.75 + turn * 0.85, -1, 1);
  if (s.hair === 'messy' || !s.hair) {
    const path = () => { x.beginPath(); const N = 16;
      for (let i = 0; i <= N; i++) { const a = Math.PI * (1.25 - i / N * 1.5), sp = i % 2 ? 0.1 + hash(i + 31) * 0.06 : 0, wv = p.wind * 0.05 * Math.sin(t * 9 + i); x.lineTo(f * 0.06 + Math.cos(a) * (0.98 + sp) + wv, 0.16 + Math.sin(a) * (0.98 + sp)); }
      x.lineTo(0.6, -0.55); x.lineTo(-0.6, -0.55); x.closePath(); };
    path(); x.fillStyle = shade(hc, -0.2); x.fill(); rim?.(path, 0.035); path(); x.strokeStyle = OL; x.lineWidth = 0.05; x.stroke();
  }
}
function drawHairFront(x, s, p, t, f, rim) {
  const hc = s.hairColor ?? '#15131b', hs = s.hairShine ?? shade(hc, 0.25);
  x.strokeStyle = OL; x.lineWidth = 0.05;
  if (s.hair === 'messy' || !s.hair) {
    const path = () => hairPathMessy(x, f, p.wind, t, s.seed ?? 5);
    path(); x.fillStyle = hc; x.fill();
    x.save(); path(); x.clip();
    x.strokeStyle = hs; x.lineWidth = 0.07; x.globalAlpha = 0.9;
    for (const [a0, a1, rr] of [[2.0, 2.35, 0.66], [2.5, 2.75, 0.7], [1.35, 1.7, 0.64]]) { x.beginPath(); x.arc(f * 0.12, 0.22, rr, a0, a1); x.stroke(); }
    x.globalAlpha = 1; x.strokeStyle = 'rgba(0,0,0,.35)'; x.lineWidth = 0.025;
    for (let i = 0; i < 6; i++) { const bx = f * 0.12 + (i / 5 - 0.5) * 1.3; x.beginPath(); x.moveTo(bx, 0.75); x.quadraticCurveTo(bx + 0.05, 0.45, bx + 0.02 + (hash(i + 2) - 0.5) * 0.1, 0.18); x.stroke(); }
    x.restore();
    path(); x.strokeStyle = OL; x.lineWidth = 0.05; x.stroke();
    // side locks in front of the ears
    x.fillStyle = hc;
    for (const sd of [-1, 1]) { if (sd * f > 0.6) continue; const bx = sd * (0.8 - 0.1 * Math.abs(f)) + f * 0.1; x.beginPath(); x.moveTo(bx - sd * 0.02, 0.35); x.lineTo(bx + sd * 0.06, -0.28); x.lineTo(bx - sd * 0.14, 0.05); x.lineTo(bx - sd * 0.18, 0.3); x.closePath(); x.fill(); x.stroke(); }
  } else if (s.hair === 'fade') {
    const path = () => { x.beginPath(); x.moveTo(-0.84 + f * 0.1, 0.3); x.quadraticCurveTo(-0.8, 1.0, f * 0.1, 1.02); x.quadraticCurveTo(0.8, 1.0, 0.84 + f * 0.1, 0.3); for (let i = 0; i <= 8; i++) { const u = 1 - i / 8; x.lineTo(f * 0.1 + (u - 0.5) * 1.66, 0.42 + (i % 2) * 0.06 + Math.abs(u - 0.5) * 0.12); } x.closePath(); };
    x.save(); facePath(x, f); x.clip(); x.fillStyle = 'rgba(20,18,26,.32)'; for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(sd * 0.85 + f * 0.1, 0.25, 0.32, 0.4, 0, 0, 7); x.fill(); } x.restore();
    path(); x.fillStyle = hc; x.fill(); rim(path, 0.035); path(); x.stroke();
    x.strokeStyle = hs; x.lineWidth = 0.05; x.beginPath(); x.arc(f * 0.1, 0.3, 0.6, 1.9, 2.5); x.stroke();
  } else if (s.hair === 'beanie') {
    const hcol = s.hatColor ?? '#6f6f78';
    x.fillStyle = hc; for (const sd of [-1, 1]) { if (sd * f > 0.6) continue; x.beginPath(); x.moveTo(sd * 0.82 + f * 0.1, 0.4); x.lineTo(sd * 0.86 + f * 0.1, 0.05); x.lineTo(sd * 0.66 + f * 0.1, 0.28); x.closePath(); x.fill(); x.stroke(); }
    const dome = () => { x.beginPath(); x.moveTo(-0.92 + f * 0.1, 0.42); x.bezierCurveTo(-0.95, 1.35, 0.95, 1.35, 0.92 + f * 0.1, 0.42); x.closePath(); };
    dome(); x.fillStyle = hcol; x.fill(); rim(dome, 0.06); dome(); x.stroke();
    const band = () => { x.beginPath(); x.moveTo(-0.97 + f * 0.1, 0.24); x.quadraticCurveTo(f * 0.1, 0.32, 0.97 + f * 0.1, 0.24); x.lineTo(0.95 + f * 0.1, 0.56); x.quadraticCurveTo(f * 0.1, 0.64, -0.95 + f * 0.1, 0.56); x.closePath(); };
    band(); x.fillStyle = shade(hcol, -0.12); x.fill(); band(); x.stroke();
    x.save(); band(); x.clip(); x.strokeStyle = 'rgba(0,0,0,.3)'; x.lineWidth = 0.025; for (let k = -0.9; k <= 0.95; k += 0.11) { x.beginPath(); x.moveTo(k + f * 0.1, 0.2); x.lineTo(k + f * 0.1, 0.7); x.stroke(); } x.restore();
  } else if (s.hair === 'cap') {
    const hcol = s.hatColor ?? '#1d2b4a';
    x.fillStyle = hc; for (const sd of [-1, 1]) { if (sd * f > 0.6) continue; x.beginPath(); x.moveTo(sd * 0.84 + f * 0.1, 0.45); x.lineTo(sd * 0.85 + f * 0.1, 0.0); x.lineTo(sd * 0.62 + f * 0.1, 0.3); x.closePath(); x.fill(); x.stroke(); }
    const dome = () => { x.beginPath(); x.moveTo(-0.9 + f * 0.1, 0.4); x.bezierCurveTo(-0.92, 1.3, 0.92, 1.3, 0.9 + f * 0.1, 0.4); x.quadraticCurveTo(f * 0.1, 0.5, -0.9 + f * 0.1, 0.4); x.closePath(); };
    dome(); x.fillStyle = hcol; x.fill(); rim(dome, 0.06); dome(); x.stroke();
    // backwards cap: the strap opening sits on the forehead
    x.fillStyle = hc; x.beginPath(); x.moveTo(-0.22 + f * 0.12, 0.47); x.quadraticCurveTo(f * 0.12, 0.72, 0.22 + f * 0.12, 0.47); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,.18)'; x.lineWidth = 0.04; x.beginPath(); x.moveTo(f * 0.1, 0.52); x.lineTo(f * 0.1, 1.08); x.stroke();
  }
}
function drawHeadBack(x, s, p, t) {
  const hc = s.hairColor ?? '#15131b', skin = s.skin ?? '#f0cfb6';
  x.fillStyle = skin; x.strokeStyle = OL; x.lineWidth = 0.045; for (const sd of [-1, 1]) { x.beginPath(); x.ellipse(sd * 0.8, -0.05, 0.13, 0.2, 0, 0, 7); x.fill(); x.stroke(); }
  const skull = () => { x.beginPath(); x.arc(0, 0.12, 0.82, 0, 7); };
  if (s.hair === 'messy' || !s.hair) {
    const path = () => { x.beginPath(); const N = 18; for (let i = 0; i <= N; i++) { const a = Math.PI * (-0.42 + i / N * 1.84), sp = i % 2 ? 0.14 + hash(i + 3) * 0.08 : 0, wv = p.wind * 0.05 * Math.sin(t * 10 + i); x.lineTo(Math.cos(a) * (0.93 + sp) + wv, 0.18 + Math.sin(a) * (0.95 + sp)); } x.lineTo(0.3, -0.75); x.lineTo(0.1, -0.6); x.lineTo(-0.05, -0.82); x.lineTo(-0.2, -0.62); x.lineTo(-0.35, -0.74); x.closePath(); };
    path(); x.fillStyle = hc; x.fill(); x.save(); path(); x.clip(); x.strokeStyle = s.hairShine ?? shade(hc, 0.25); x.lineWidth = 0.07; x.beginPath(); x.arc(0, 0.2, 0.62, 1.8, 2.5); x.stroke(); x.restore(); path(); x.stroke();
  } else {
    skull(); x.fillStyle = s.hair === 'fade' ? shade(hc, 0.15) : (s.hatColor ?? '#555'); x.fill(); x.stroke();
    if (s.hair === 'cap') { x.fillStyle = s.hatColor ?? '#1d2b4a'; x.beginPath(); x.ellipse(0, 0.35, 0.75, 0.22, 0, 0, 7); x.fill(); x.stroke(); }
  }
}
// ------------------------------------------------ headphones
function cup(x, s, cx, cy, w, h) {
  x.fillStyle = s.phones; x.strokeStyle = OL; x.lineWidth = 0.04;
  x.beginPath(); x.ellipse(cx, cy, w, h, 0, 0, 7); x.fill(); x.stroke();
  x.strokeStyle = s.phonesAccent ?? '#8be3ff'; x.lineWidth = 0.035; x.beginPath(); x.ellipse(cx, cy, w * 0.6, h * 0.65, 0, 0, 7); x.stroke();
}
function drawPhonesOn(x, s, back, turn, llx) {
  const f = clamp(llx * 0.75 + turn * 0.85, -1, 1);
  x.strokeStyle = OL; x.lineWidth = 0.17; x.beginPath(); x.arc(f * 0.08, 0.12, 0.98, 0.12, Math.PI - 0.12); x.stroke();
  x.strokeStyle = s.phones; x.lineWidth = 0.12; x.stroke();
  x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 0.03; x.beginPath(); x.arc(f * 0.08, 0.12, 0.99, 1.9, 2.4); x.stroke();
  for (const sd of [-1, 1]) { if (sd * f > 0.6) continue; const k = 1 + (sd * f < 0 ? Math.abs(f) * 0.15 : -Math.abs(f) * 0.3); cup(x, s, sd * (0.88 - 0.08 * Math.abs(f)) + f * 0.1, -0.02, 0.17 * k, 0.26); }
}
function drawPhonesNeck(x, s, shY) {
  x.strokeStyle = OL; x.lineWidth = 0.03; x.beginPath(); x.arc(0, shY + 0.1, 0.1, Math.PI + 0.3, -0.3); x.stroke();
  for (const sd of [-1, 1]) { x.save(); x.translate(sd * 0.1, shY + 0.07); x.scale(0.125, 0.125); cup(x, s, 0, 0, 0.3, 0.38); x.restore(); }
}
function drawPhonesLoose(x, s, k) {
  x.save(); x.scale(0.125 * k, 0.125 * k);
  x.strokeStyle = OL; x.lineWidth = 0.17; x.beginPath(); x.arc(0, 0.25, 0.62, 0.25, Math.PI - 0.25); x.stroke(); x.strokeStyle = s.phones; x.lineWidth = 0.11; x.stroke();
  cup(x, s, -0.62, 0.02, 0.2, 0.28); cup(x, s, 0.62, 0.02, 0.2, 0.28);
  x.restore();
}
function drawBigFist(x, s, p, shY, top, t) {
  const k = clamp(p.fistBig, 0, 3), cx = 0.04, cy = shY - 0.12, sc = 0.4 + k * 0.75, sk = s.skin ?? '#f0cfb6', skD = shade(sk, -0.2), skL = shade(sk, 0.18);
  x.save(); x.translate(cx, cy); x.scale(sc, sc);
  x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 0.008;   // speed streaks around the fist
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + 0.3, r0 = 0.15 + hash(i + Math.floor(t * 12)) * 0.05; x.beginPath(); x.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); x.lineTo(Math.cos(a) * (r0 + 0.12), Math.sin(a) * (r0 + 0.12)); x.stroke(); }
  // sleeve + wrist behind the fist (foreshortened forearm)
  x.fillStyle = shade(top, -0.2); x.strokeStyle = OL; x.lineWidth = 0.009; x.beginPath(); x.ellipse(-0.01, -0.06, 0.12, 0.1, 0.2, 0, 7); x.fill(); x.stroke();
  x.fillStyle = shade(top, -0.55); x.beginPath(); x.ellipse(-0.005, -0.05, 0.085, 0.07, 0.2, 0, 7); x.fill();
  // back of the hand / palm block
  x.fillStyle = skD; x.beginPath(); x.roundRect ? x.roundRect(-0.09, -0.07, 0.18, 0.12, 0.05) : x.rect(-0.09, -0.07, 0.18, 0.12); x.fill(); x.stroke();
  // four curled fingers (middle phalanges facing the camera), slightly arched row
  const fw = 0.044;
  for (let i = 0; i < 4; i++) {
    const fx = -0.09 + i * fw + fw / 2, fy = 0.0 + Math.sin((i + 0.5) / 4 * Math.PI) * 0.012, h = 0.085 - Math.abs(i - 1.5) * 0.006;
    x.fillStyle = sk; x.beginPath(); x.roundRect ? x.roundRect(fx - fw / 2, fy - h / 2, fw, h, 0.018) : x.rect(fx - fw / 2, fy - h / 2, fw, h); x.fill(); x.strokeStyle = OL; x.lineWidth = 0.008; x.stroke();
    x.fillStyle = skL; x.beginPath(); x.ellipse(fx - 0.004, fy + h * 0.28, fw * 0.28, h * 0.12, 0, 0, 7); x.fill();       // knuckle highlight
    x.strokeStyle = 'rgba(90,40,40,.55)'; x.lineWidth = 0.005; x.beginPath(); x.moveTo(fx - fw * 0.3, fy - h * 0.12); x.lineTo(fx + fw * 0.3, fy - h * 0.12); x.stroke(); // finger joint crease
  }
  // thumb folded across the front, below the fingers
  x.fillStyle = sk; x.strokeStyle = OL; x.lineWidth = 0.009;
  x.beginPath(); x.moveTo(-0.1, -0.04); x.quadraticCurveTo(-0.07, -0.085, 0.0, -0.075); x.quadraticCurveTo(0.045, -0.07, 0.045, -0.052); x.quadraticCurveTo(0.04, -0.035, -0.01, -0.038); x.quadraticCurveTo(-0.06, -0.035, -0.1, -0.04); x.closePath(); x.fill(); x.stroke();
  x.fillStyle = skL; x.beginPath(); x.ellipse(0.025, -0.055, 0.012, 0.006, 0, 0, 7); x.fill();                     // thumbnail
  x.restore();
}
