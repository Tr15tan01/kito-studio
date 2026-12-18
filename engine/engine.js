// KITO episode engine: compiles a shot-based episode script into a timeline and plays it.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Character, evalTrack, POSES, EXPR, DEFAULTS } from './character.js';
import { Toon, POSES2D, DEF2D } from './toon.js';
for (const k in DEF2D) if (!(k in DEFAULTS)) DEFAULTS[k] = DEF2D[k];
import * as SETS from './sets.js';
import { scheduleAll, envelope, renderOffline } from './audio.js';

const ease = (x, k = 'inout') => k === 'linear' ? x : k === 'out' ? 1 - Math.pow(1 - x, 3) : k === 'in' ? x * x * x : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
// off-screen narrators: 'narr' (Kito) plus any listed in the episode (e.g. 'night' in English After Dark)
const isNarr = (ep, who) => who === 'narr' || (ep.narrators ?? []).includes(who);

// ---------------------------------------------------------------- compile the authoring format
// auto-fit: given real voice durations, lengthen shots / delay lines so no two lines overlap
export function fitShots(ep, durs, gap = 0.15) {
  const shots = ep.shots.map(s => ({ ...s, say: (s.say ?? []).map(x => [...x]) }));
  for (let pass = 0; pass < 60; pass++) {
    let t = 0; const L = [];
    shots.forEach((s, i) => { for (const x of s.say) L.push({ si: i, x, t: t + x[0], d: durs[x[1]] ?? 1.5 }); t += s.dur; });
    L.sort((a, b) => a.t - b.t); let changed = false;
    for (let j = 1; j < L.length; j++) {
      const A = L[j - 1], B = L[j], o = A.t + A.d + gap - B.t; if (o <= 0.01) continue;
      if (A.si === B.si) B.x[0] += o; else shots[B.si - 1].dur += o;
      changed = true; break;
    }
    // the last line of a shot that is followed by a shot of another speaker should end inside its shot
    if (!changed) { let t2 = 0; shots.forEach(s => { for (const x of s.say) { const end = x[0] + (durs[x[1]] ?? 1.5) + 0.2; if (!isNarr(ep, ep.dialogue[x[1]].who) && end > s.dur) { s.dur = +end.toFixed(2); changed = true; } } t2 += s.dur; }); }
    if (!changed) break;
  }
  return { ...ep, shots };
}

export function compile(ep) {
  const out = { ...ep, shots: [], lines: [], sfx: [], music: [], cards: [], props: [], tracks: {} };
  let t = 0;
  for (const s of ep.shots) {
    const shot = { ...s, t }; out.shots.push(shot);
    for (const [at, id, extra] of s.say ?? []) { const L = ep.dialogue[id]; out.lines.push({ id, t: t + at, ...L, ...(extra || {}) }); }
    for (const [who, keys] of Object.entries(s.do ?? {})) {
      const tr = out.tracks[who] ??= [];
      for (const [at, k] of keys) tr.push({ t: t + at, set: s.set, ...k });
    }
    for (const [at, fx, arg] of s.fx ?? []) {
      const [kind, name] = fx.split(':');
      if (kind === 'sfx') out.sfx.push({ t: t + at, name, dur: arg });
      else if (kind === 'music') out.music.push({ t: t + at, mood: name, intensity: arg });
      else if (kind === 'card') out.cards.push({ t: t + at, ...ep.cards[name], dur: arg ?? ep.cards[name].dur });
      else out.props.push({ t: t + at, kind, name, arg });
    }
    t += s.dur;
  }
  out.duration = t;
  out.lines.sort((a, b) => a.t - b.t); out.music.sort((a, b) => a.t - b.t);
  // turn actor keys into blendable value tracks
  for (const who in out.tracks) {
    out.tracks[who].sort((a, b) => a.t - b.t);
    out.tracks[who] = out.tracks[who].map(k => {
      const vals = {}; const snap = [];
      if (k.pose) Object.assign(vals, { sit: 0, phone: 0, phoneFace: 0, papers: 0, fist: 0, scribble: 0, fidget: 0, mug: 0, pillow: 0, blanket: 0, cup: 0, sipping: 0, pocket: 0, glass: 0, garment: 0 }, POSES[k.pose], POSES2D[k.pose]);
      if (k.expr) Object.assign(vals, { brow1: 0, eyeL: 1, eyeR: 1 }, EXPR[k.expr]);
      if (k.place) { const [x, y, z, ry] = k.place; Object.assign(vals, { px: x, py: y, pz: z, ry }); snap.push('px', 'py', 'pz', 'ry'); }
      if (k.look !== undefined) { if (k.look === null) vals.lookW = 0; else if (Array.isArray(k.look)) Object.assign(vals, { lookX: k.look[0], lookY: k.look[1], lookZ: k.look[2], lookW: 1 }); else vals.lookW = 1; }
      for (const key in k) if (!['t', 'b', 'set', 'pose', 'expr', 'place', 'look'].includes(key)) vals[key] = k[key];
      return { t: k.t, b: k.b ?? (k.place ? 0 : 0.35), vals, snap, set: k.set, lookAt: typeof k.look === 'string' ? k.look : undefined };
    });
  }
  return out;
}

const GRADE = {
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, vig: { value: 0.35 }, grain: { value: 0.035 }, warm: { value: 0.0 }, fade: { value: 0 }, lift: { value: 0.02 }, sat: { value: 1.08 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time, vig, grain, warm, fade, lift, sat; varying vec2 vUv;
  float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))+time*37.0)*43758.5453); }
  void main(){ vec4 c=texture2D(tDiffuse,vUv); vec3 col=c.rgb;
    float l=dot(col,vec3(.299,.587,.114)); col=mix(vec3(l),col,sat);
    col=col*(1.0-lift)+lift*vec3(0.06,0.05,0.08);
    col+=warm*vec3(0.05,0.015,-0.04);
    vec2 d=vUv-0.5; d.x*=0.5625; float v=1.0-dot(d,d)*vig*3.2; col*=clamp(v,0.0,1.0);
    col+=(h(vUv*vec2(1080.,1920.))-0.5)*grain;
    col=mix(col,vec3(0.0),fade);
    gl_FragColor=vec4(col,1.0); }`,
};

// ---------------------------------------------------------------- the player
export class Episode {
  constructor(root, ep, opts = {}) {
    this.root = root; this.src = ep; this.ep = compile(ep); this.opts = opts;
    this.W = opts.width ?? 1080; this.H = opts.height ?? 1920;
    this.t = 0; this.playing = false; this.voices = {}; this.env = {};
    this.initRenderer(); this.initWorld(); this.initOverlay();
  }

  initRenderer() {
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: !!this.opts.capture, powerPreference: 'high-performance' });
    r.setPixelRatio(this.opts.pixelRatio ?? 1); r.setSize(this.W, this.H, false);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.0; r.outputColorSpace = THREE.SRGBColorSpace;
    r.domElement.className = 'gl'; this.root.appendChild(r.domElement);
    this.camera = new THREE.PerspectiveCamera(35, this.W / this.H, 0.02, 400);
    this.composer = new EffectComposer(r, new THREE.WebGLRenderTarget(this.W, this.H, { type: THREE.HalfFloatType, samples: 4 }));
    this.renderPass = new RenderPass(new THREE.Scene(), this.camera); this.composer.addPass(this.renderPass);
    this.bokeh = new BokehPass(new THREE.Scene(), this.camera, { focus: 1, aperture: 0.002, maxblur: 0.008 }); this.composer.addPass(this.bokeh);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(this.W / 2, this.H / 2), 0.22, 0.6, 0.88); this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.grade = new ShaderPass(GRADE); this.composer.addPass(this.grade);
    const pm = new THREE.PMREMGenerator(r); this.envTex = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  }

  initWorld() {
    const ep = this.ep;
    const want = ep.sets ?? ['office', 'showroom', 'street'], B = { office: SETS.buildOffice, showroom: SETS.buildShowroom, street: SETS.buildStreet, home: SETS.buildHome, room: SETS.buildRoom, bakery: SETS.buildBakery };
    this.sets = {}; for (const k of want) this.sets[k] = B[k]();
    for (const [k, s] of Object.entries(this.sets)) {
      s.environment = this.envTex; s.environmentIntensity = ({ office: 0.55, showroom: 0.9, street: 0.45, home: 0.3, room: 0.35, bakery: 0.45 }[k] ?? 0.5) * (ep.look?.env ?? 1);
      s.background = new THREE.Color(s.userData.bg ?? '#000');
    }
    this.actors = {};
    for (const [name, spec] of Object.entries(ep.cast)) this.actors[name] = spec.style === 'toon' ? new Toon({ name, ...spec }) : new Character({ name, ...spec });
    this.toon = Object.values(this.actors).some(a => a.isToon);
    if (ep.look?.noFog) for (const s of Object.values(this.sets)) s.fog = null;
    if (ep.look?.light) for (const s of Object.values(this.sets)) s.traverse(o => { if (o.isLight) o.intensity *= ep.look.light; });
    // phones
    this.objs = { kitoPhone: SETS.phone(), bossPhone: SETS.phone() };
    SETS.drawPhone(this.objs.kitoPhone, 'home'); SETS.drawPhone(this.objs.bossPhone, 'call');
    // hand + pen rig for the signature insert (re-uses Kito's materials)
    const k = this.actors.kito, rig = this.sets.showroom?.userData.handRig;
    if (!rig) { } else if (k?.isToon) rig.add(toonHand(k.spec));
    else if (k) {
      const fore = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.25, 8, 20), k.topMat); fore.position.set(0.03, 0.28, -0.13); fore.rotation.x = 0.9; fore.rotation.z = -0.3;
      const hand = k.buildHand(-1, k.skin.plain); hand.group.position.set(0.012, 0.13, -0.02); hand.group.rotation.set(0.9, 0.3, -0.3);
      hand.fingers.forEach(([a, b]) => { a.rotation.z = 0.9; b.rotation.z = 1.0; });
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.05, 0.045, 20), new THREE.MeshPhysicalMaterial({ color: '#3a3a3c', roughness: 0.9 })); cuff.position.set(0.02, 0.18, -0.06); cuff.rotation.x = 0.9; cuff.rotation.z = -0.3;
      rig.add(fore, hand.group, cuff); rig.traverse(o => { if (o.isMesh) o.castShadow = true; });
    }
  }

  initOverlay() {
    const o = document.createElement('div'); o.className = 'ov'; o.innerHTML = `
      <div class="card top"></div><div class="card mid"></div><div class="card fin"><div class="fen"></div><div class="fka"></div><div class="brand">${this.ep.brand ?? 'KITO'}</div></div><div class="card phr"></div>
      <div class="card ttl"><div class="t1"></div><div class="t2"></div></div><div class="card slang"><div class="se"></div><div class="sk"></div></div><div class="card sub"><div class="sk"></div></div>
      <div class="aura"><div class="al">AURA</div><div class="ad"></div></div>
      <div class="cap"><div class="en"></div><div class="ka"></div></div><div class="flash"></div>`;
    this.root.appendChild(o); this.ov = o; if (this.ep.theme) this.root.classList.add(this.ep.theme);
    this.cardTtl = o.querySelector('.card.ttl'); this.cardSlang = o.querySelector('.card.slang'); this.cardSub = o.querySelector('.card.sub'); this.auraEl = o.querySelector('.aura'); this.auraD = o.querySelector('.aura .ad');
    this.capEn = o.querySelector('.en'); this.capKa = o.querySelector('.ka'); this.cap = o.querySelector('.cap');
    this.cardTop = o.querySelector('.card.top'); this.cardMid = o.querySelector('.card.mid'); this.cardFin = o.querySelector('.card.fin'); this.flash = o.querySelector('.flash'); this.cardPhr = o.querySelector('.card.phr');
  }

  async loadVoices(base, onProgress) {
    const ids = [...new Set(this.ep.lines.map(l => l.id))]; let n = 0;
    const AC = window.AudioContext || window.webkitAudioContext; const tmp = new OfflineAudioContext(1, 44100, 44100);
    this.voiceData = {};
    await Promise.all(ids.map(async id => {
      try {
        const r = await fetch(`${base}/${id}.mp3`); const ab = await r.arrayBuffer(); this.voiceData[id] = ab.slice(0);
        const buf = await tmp.decodeAudioData(ab); this.voices[id] = { buffer: buf, env: envelope(buf) };
      } catch (e) { console.warn('voice missing', id, e); }
      onProgress?.(++n / ids.length);
    }));
    if (this.src.autoFit) { const d = {}; for (const id in this.voices) d[id] = this.voices[id].buffer.duration; this.ep = compile(fitShots(this.src, d)); }
  }

  // ------------------------------------------------------------ evaluation at time t
  shotAt(t) { const s = this.ep.shots; for (let i = s.length - 1; i >= 0; i--) if (t >= s[i].t) return s[i]; return s[0]; }

  talkAmp(who, t) {
    for (const L of this.ep.lines) {
      if (L.who !== who) continue; const v = this.voices[L.id]; const d = v?.buffer?.duration ?? 1.4;
      if (t >= L.t && t < L.t + d) { if (!v) return 0.5 + 0.5 * Math.sin(t * 18); const i = Math.floor((t - L.t) * 60); return v.env[i] ?? 0; }
    }
    return 0;
  }

  speakAmt(who, t) {
    let m = 0;
    for (const L of this.ep.lines) { if (L.who !== who) continue; const d = this.voices[L.id]?.buffer?.duration ?? 1.4; m = Math.max(m, clamp(Math.min(t - L.t + 0.15, L.t + d + 0.35 - t) / 0.35, 0, 1)); }
    return m;
  }

  propsAt(t) {
    // replay prop events up to t (deterministic)
    const st = { attach: { kitoPhone: 'none', bossPhone: 'none' }, screen: { kitoPhone: 'home', bossPhone: 'call' }, sign: 0, flash: 0, freshener: 0, door: 0, curtain: 0, lights: 0, brake: 0, drive: null, aura: null, slideA: 0, slideN: -1 };
    for (const p of this.ep.props) {
      if (p.t > t) break;
      if (p.kind === 'attach') { const [obj, to] = p.name.split('>'); st.attach[obj] = to; }
      if (p.kind === 'screen') { const [obj, state] = p.name.split('>'); st.screen[obj] = state; st.screenT = p.t; }
      if (p.kind === 'sign') st.sign = clamp((t - p.t) / (p.arg ?? 1), 0, 1);
      if (p.kind === 'door') { const from = st.door; st.door = from + (+p.name - from) * ease(clamp((t - p.t) / (p.arg ?? 0.5), 0, 1)); }
      if (p.kind === 'flash') st.flash = Math.max(0, 1 - (t - p.t) / (p.arg ?? 0.25));
      if (p.kind === 'curtain') { const from = st.curtain; st.curtain = from + (+p.name - from) * ease(clamp((t - p.t) / (p.arg ?? 1), 0, 1)); }
      if (p.kind === 'lights') st.lights = +p.name;
      if (p.kind === 'aura') { // aura counter: a number (rolls there in arg seconds), 'off', 'blank' or 'spin'
        const prev = st.aura;
        if (p.name === 'off') st.aura = null;
        else if (p.name === 'blank' || p.name === 'spin') st.aura = { ...(prev ?? { v: 0 }), mode: p.name, t0: p.t };
        else { const from = prev?.v ?? +p.name, to = +p.name, D = p.arg ?? 0.7, u = clamp((t - p.t) / D, 0, 1); st.aura = { v: Math.round(from + (to - from) * ease(u, 'out')), rolling: u < 1 && from !== to, dir: Math.sign(to - from), t0: p.t, up: to > from }; }
      }
      if (p.kind === 'slideA' || p.kind === 'slideN') { const [a, b] = p.name.split('>').map(Number); st[p.kind] = b === undefined ? a : a + (b - a) * clamp((t - p.t) / (p.arg ?? 0.7), 0, 1); }
      if (p.kind === 'drive') { // car rolls from x0 to x1 (car's local +x), braking to a stop, with nose dive and rebound
        const [x0, x1] = p.name.split('>').map(Number), D = p.arg ?? 3, u = clamp((t - p.t) / D, 0, 1), dx = x1 - x0;
        const x = x0 + dx * (1 - (1 - u) * (1 - u)), dec = 2 * Math.abs(dx) / (D * D);
        const after = Math.max(0, t - p.t - D), dive = Math.min(0.022, dec * 0.006);
        const pitch = u < 1 ? dive * clamp(u * 6, 0, 1) : dive * Math.exp(-after * 4.5) * Math.cos(after * 11);
        st.drive = { x, dist: x - x0, pitch }; st.brake = u > 0.25 && after < 0.6 ? 1 : 0;
      }
    }
    return st;
  }

  attachPoint(spec, set) {
    if (spec === 'none') return null;
    if (spec === 'mount') return { parent: set.userData.car?.userData.mount, pos: [0, 0.02, 0], rot: [0, -Math.PI / 2, 0] };
    const [who, side] = spec.split('.'); const a = this.actors[who]; if (!a || a.isToon) return null;
    const sx = side === 'l' ? 1 : -1;
    return { parent: a.arms[side].hand.group, pos: [sx * -0.022, -0.085, 0.012], rot: [0, sx * Math.PI / 2, Math.PI] };
  }

  frame(t) {
    t = clamp(t, 0, this.ep.duration - 1e-3); this.t = t;
    const shot = this.shotAt(t), set = this.sets[shot.set];
    const lt = (t - shot.t) / shot.dur;
    // actors
    for (const [name, A] of Object.entries(this.actors)) {
      const tr = this.ep.tracks[name] ?? [];
      let curSet = null; for (const k of tr) { if (k.t > t) break; if (k.set) curSet = k.set; }
      const show = curSet === shot.set && !(shot.hide ?? []).includes(name);
      if (show) { if (A.group.parent !== set) set.add(A.group); A.group.visible = true; } else { A.group.visible = false; continue; }
      const v = evalTrack(tr, t);
      // dynamic look targets ('cam' or an actor name)
      let la; for (const k of tr) { if (k.t > t) break; if (k.vals.lookW !== undefined) la = k.lookAt; }
      if (la === 'cam') { this.placeCamera(shot, lt); const c = this.camera.position; v.lookX = c.x; v.lookY = c.y; v.lookZ = c.z; }
      else if (la && this.actors[la]) { const p = this.actors[la].headWorld(new THREE.Vector3()); v.lookX = p.x; v.lookY = p.y; v.lookZ = p.z; }
      v.speak = this.speakAmt(name, t);
      A.apply(v, t, this.talkAmp(name, t));
      if (A.isToon) A.mesh.material.color.set(shot.tint ?? set.userData.toonTint ?? '#ffffff');
    }
    // car interior mode
    const carObj = set.userData.car; if (carObj) SETS.setInterior(carObj, !!shot.interior, shot.glass);
    if (carObj?.userData.freshener) carObj.userData.freshener.rotation.z = Math.sin(t * 1.7) * 0.08;
    // props
    const ps = this.propsAt(t);
    for (const id of ['kitoPhone', 'bossPhone']) {
      const ob = this.objs[id], ap = this.attachPoint(ps.attach[id], set);
      if (!ap?.parent) { ob.visible = false; continue; }
      if (ob.parent !== ap.parent) ap.parent.add(ob);
      ob.visible = true; ob.position.set(...ap.pos); ob.rotation.set(...ap.rot);
      SETS.drawPhone(ob, ps.screen[id], t - (ps.screenT ?? 0));
    }
    if (this.sets.office?.userData.door) this.sets.office.userData.door.rotation.y = -ps.door * 1.45;
    if (this.objs.kitoPhone && !this.actors.kito) this.objs.kitoPhone.visible = false;
    if (set.userData.setCurtain) set.userData.setCurtain(ps.curtain);
    if (carObj?.userData.setLights) {
      carObj.userData.setLights(!!ps.lights, ps.brake);
      const b = set.userData.carBase;
      if (b) { carObj.position.set(b[0] + (ps.drive ? ps.drive.x : 0), b[1], b[2]); SETS.poseCar(carObj, ps.drive?.dist ?? 0, ps.drive?.pitch ?? 0); }
    }
    const sp = this.sets.showroom?.userData ?? {};
    if (shot.set === 'showroom') {
      SETS.drawContract(sp.sigPaper, ps.sign);
      const [u, v] = SETS.sigPoint(ps.sign);
      sp.pen.position.set((90 + u * 420) / 600 * 0.3 - 0.15, 1.03 + (ps.sign > 0 && ps.sign < 1 ? 0 : 0.02), -(0.2 - (600 + v * 120) / 800 * 0.4));
      sp.pen.rotation.set(-0.5, 0, 0.35);
    }
    if (carObj?.userData.contract) SETS.drawContract(carObj.userData.contract, 1);
    if (shot.page && set.userData.page2) SETS.drawPage(set.userData.page2, shot.page);
    const U = set.userData;
    if (U.inserts) for (const [id, ob] of Object.entries(U.inserts)) ob.visible = (shot.show ?? []).includes(id);
    if (shot.notes && U.inserts?.[shot.notes.id]) { const n = shot.notes, ob = U.inserts[n.id], sc = Array.isArray(n.scroll) ? n.scroll[0] + (n.scroll[1] - n.scroll[0]) * ease(clamp((lt * shot.dur - (n.at ?? 0)) / (n.dur ?? shot.dur), 0, 1)) : (n.scroll ?? 0);
      SETS.drawNotes(ob.userData.lab, ob.userData.who, sc, n.hl ?? -1); }
    if (U.setClock && shot.clock) { const [h0, m0, h1, m1] = shot.clock, a = h0 * 60 + m0, b = (h1 ?? h0) * 60 + (m1 ?? m0), k = clamp((lt * shot.dur - 0.3) / 1.2, 0, 1), v = Math.round(a + (b - a) * ease(k)); U.setClock(Math.floor(v / 60), v % 60); }
    if (U.setTablePhones) U.setTablePhones(ps.slideA, ps.slideN);
    if (U.named) for (const [nm, ob] of Object.entries(U.named)) ob.visible = !(shot.hideObj ?? []).includes(nm);
    if (U.ovenLight) U.ovenLight.intensity = 10 + Math.sin(t * 7.3) * 1.2 + Math.sin(t * 13.1) * 0.8;
    if (U.neon) U.neon.material.opacity = shot.neonFlicker ? (Math.sin(t * 40) > -0.6 ? 1 : 0.35) : 1;
    // camera + post
    this.placeCamera(shot, lt);
    this.camera.updateMatrixWorld(true);
    for (const A of Object.values(this.actors)) if (A.isToon && A.group.visible) A.render(this.camera);
    const sc = set; this.renderPass.scene = sc; this.bokeh.scene = sc; this.bokeh.camera = this.camera;
    this.renderer.toneMappingExposure = (shot.exposure ?? sc.userData.exposure ?? 1) * (typeof this.ep.look?.exposure === 'object' ? (this.ep.look.exposure[shot.set] ?? 1) : (this.ep.look?.exposure ?? 1));
    this.bloom.enabled = (this.ep.look?.bloom ?? 1) > 0;
    this.grade.uniforms.lift.value = this.ep.look?.lift ?? 0.02;
    const dof = this.ep.look?.noDof ? 0 : (shot.dof ?? 0); this.bokeh.enabled = dof > 0;
    if (dof > 0) { this.bokeh.uniforms.focus.value = this.camera.position.distanceTo(this.lookPoint); this.bokeh.uniforms.aperture.value = dof * 0.001; this.bokeh.uniforms.maxblur.value = 0.012; }
    const fin = this.cardAt(t, 'final'), phrC = this.cardAt(t, 'phrases');
    this.grade.uniforms.time.value = t; this.grade.uniforms.warm.value = shot.warm ?? (shot.set === 'street' ? 0.6 : shot.set === 'office' ? 0.25 : 0);
    const ttl = this.cardAt(t, 'title');
    this.grade.uniforms.fade.value = phrC ? 0.93 : ttl ? 0.9 * clamp((t - ttl.t) / 0.15, 0, 1) * clamp((ttl.t + ttl.dur - t) / 0.2, 0, 1) : fin ? clamp((t - fin.t) / 0.6, 0, 0.62) : 0;
    this.grade.uniforms.sat.value = shot.sat ?? this.ep.look?.sat ?? 1.08;
    this.grade.uniforms.vig.value = this.ep.look?.vig ?? 0.35; this.grade.uniforms.grain.value = this.ep.look?.grain ?? 0.035;
    if (this.ep.look?.warm !== undefined && shot.warm === undefined) this.grade.uniforms.warm.value = this.ep.look.warm[shot.set] ?? 0;
    this.composer.render();
    this.drawOverlay(t, ps);
  }

  placeCamera(shot, lt) {
    const c = shot.cam, k = ease(clamp(lt, 0, 1), c.ease ?? 'inout');
    const lerp3 = (a, b) => new THREE.Vector3(...a).lerp(new THREE.Vector3(...(b ?? a)), k);
    let p = lerp3(c.p, c.p2), l = lerp3(c.l, c.l2);
    let frame = null;
    if (c.rel && this.actors[c.rel]) {
      const A = this.actors[c.rel]; const head = A.headWorld(new THREE.Vector3());
      const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), A.group.rotation.y);
      p = p.applyQuaternion(q).add(head); l = l.applyQuaternion(q).add(head);
    } else if (c.obj) {
      const set = this.sets[shot.set]; const ob = c.obj === 'kitoPhone' ? this.objs.kitoPhone : set.userData[c.obj];
      ob.updateMatrixWorld(true); p = ob.localToWorld(p); l = ob.localToWorld(l);
    }
    // handheld drift
    const sh = c.shake ?? 1, t = this.t;
    const n = (f, ph) => Math.sin(t * f + ph) * 0.6 + Math.sin(t * f * 2.13 + ph * 1.7) * 0.4;
    this.camera.position.copy(p);
    this.camera.position.x += n(0.9, 1) * 0.004 * sh; this.camera.position.y += n(1.1, 2) * 0.003 * sh;
    this.camera.up.set(0, 1, 0); this.camera.lookAt(l);
    this.camera.rotateZ(n(0.7, 3) * 0.003 * sh + (c.roll ?? 0));
    this.camera.fov = THREE.MathUtils.lerp(c.fov ?? 35, c.fov2 ?? c.fov ?? 35, k); this.camera.updateProjectionMatrix();
    this.lookPoint = l;
  }

  cardAt(t, style) { return this.ep.cards.findLast(c => c.style === style && t >= c.t && t < c.t + c.dur); }  // newest wins when cards overlap

  drawOverlay(t, ps) {
    // dialogue captions: English (word highlight) + Georgian underneath
    let line = null;
    for (const L of this.ep.lines) { if (L.nocap) continue; const d = this.voices[L.id]?.buffer?.duration ?? L.dur ?? 1.5; if (t >= L.t - 0.05 && t < L.t + d + 0.35) line = { ...L, d }; }
    if (line && line.en && this.ep.captions === 'chunks') this.drawChunks(t, line);
    else if (line && line.en) {
      const key = line.id;
      if (this.capKey !== key) {
        this.capKey = key; const words = line.en.split(' ');
        this.capEn.innerHTML = words.map(w => `<span>${w.replace(/</g, '&lt;')}</span>`).join(' ');
        this.capKa.textContent = line.ka; this.capWords = [...this.capEn.children];
        this.cap.dataset.who = line.who; this.capT0 = line.t;
      }
      const prog = clamp((t - line.t) / (line.d * 0.92), 0, 1); const lens = this.capWords.map(w => w.textContent.length + 2); const tot = lens.reduce((a, b) => a + b, 0);
      let acc = 0; const pos = prog * tot; this.capWords.forEach((w, i) => { const on = pos >= acc; acc += lens[i]; w.className = on ? (pos < acc ? 'now' : 'said') : ''; });
      const age = t - line.t; this.cap.style.opacity = 1; this.cap.style.transform = `translateY(${(1 - ease(clamp(age / 0.18, 0, 1), 'out')) * 14}px) scale(${0.96 + 0.04 * ease(clamp(age / 0.18, 0, 1), 'out')})`;
    } else { this.cap.style.opacity = 0; this.capKey = null; this.capKaKey = null; }
    // cards
    const top = this.cardAt(t, 'hook'), mid = this.cardAt(t, 'time'), fin = this.cardAt(t, 'final');
    const setCard = (el, c, key) => {
      if (!c) { el.style.opacity = 0; el.dataset.k = ''; return; }
      if (el.dataset.k !== key) { el.dataset.k = key; if (el === this.cardFin) { el.querySelector('.fen').textContent = c.en; el.querySelector('.fka').textContent = c.ka; } else el.innerHTML = `<div class="cen">${c.en.split(' ').map(w => `<span>${w}</span>`).join(' ')}</div><div class="cka">${c.ka}</div>`; }
      const a = clamp((t - c.t) / 0.25, 0, 1) * clamp((c.t + c.dur - t) / 0.2, 0, 1); el.style.opacity = a; el.style.transform = `scale(${0.94 + 0.06 * ease(clamp((t - c.t) / 0.3, 0, 1), 'out')})`;
    };
    const ph = this.cardAt(t, 'phrases'), pe = this.cardPhr;
    if (!ph) { pe.style.opacity = 0; pe.dataset.k = ''; } else {
      if (pe.dataset.k !== 'p' + ph.t) { pe.dataset.k = 'p' + ph.t; pe.innerHTML = `<div class="ph">${ph.en}</div><div class="phk">${ph.ka}</div>` + ph.items.map(([e, k]) => `<div class="it"><div class="ie">${e}</div><div class="ik">${k}</div></div>`).join(''); this.phrItems = [...pe.querySelectorAll('.it')]; }
      pe.style.opacity = clamp((t - ph.t) / 0.35, 0, 1) * clamp((ph.t + ph.dur - t) / 0.3, 0, 1);
      this.phrItems.forEach((el, i) => { const a = clamp((t - ph.t - 0.35 - i * 0.22) / 0.3, 0, 1); el.style.opacity = a; el.style.transform = `translateY(${(1 - ease(a, 'out')) * 24}px)`; });
    }
    setCard(this.cardTop, top, 'top' + top?.t); setCard(this.cardMid, mid, 'mid' + mid?.t); setCard(this.cardFin, fin, 'fin' + fin?.t);
    // neon title card (flickers on)
    const ttl = this.cardAt(t, 'title'), te = this.cardTtl;
    if (!ttl) te.style.opacity = 0; else {
      if (te.dataset.k !== 't' + ttl.t) { te.dataset.k = 't' + ttl.t; te.querySelector('.t1').innerHTML = ttl.en.split('|').map(w => `<span>${w}</span>`).join(''); te.querySelector('.t2').textContent = ttl.sub ?? ''; }
      const a = t - ttl.t, fl = a < 0.7 ? ([0.12, 0.2, 0.33, 0.4, 0.52].some(k => a > k && a < k + 0.05) ? 0.15 : a < 0.12 ? 0 : 1) : 1;
      te.style.opacity = fl * clamp((ttl.t + ttl.dur - t) / 0.2, 0, 1); te.querySelector('.t2').style.opacity = clamp((a - 0.6) / 0.25, 0, 1);
    }
    // slang pill (word = Georgian meaning), pops in
    const sl = this.cardAt(t, 'slang'), se = this.cardSlang;
    if (!sl) se.style.opacity = 0; else {
      if (se.dataset.k !== 's' + sl.t) { se.dataset.k = 's' + sl.t; se.querySelector('.se').textContent = sl.en; se.querySelector('.sk').textContent = sl.ka; }
      const a = clamp((t - sl.t) / 0.22, 0, 1); se.style.opacity = a * clamp((sl.t + sl.dur - t) / 0.25, 0, 1); se.style.transform = `translateX(-50%) scale(${0.7 + 0.3 * ease(a, 'out') + Math.sin(a * Math.PI) * 0.08})`;
    }
    // Georgian-only subtitle for phone screens
    const sb = this.cardAt(t, 'sub'), sbe = this.cardSub;
    if (!sb) sbe.style.opacity = 0; else { if (sbe.dataset.k !== 'b' + sb.t) { sbe.dataset.k = 'b' + sb.t; sbe.querySelector('.sk').textContent = sb.ka; } sbe.style.opacity = clamp((t - sb.t) / 0.2, 0, 1) * clamp((sb.t + sb.dur - t) / 0.2, 0, 1); }
    // AURA counter
    const au = ps.aura, ae = this.auraEl;
    if (!au) ae.style.opacity = 0; else {
      let txt, cls = '';
      if (au.mode === 'blank') txt = '– – – – –';
      else if (au.mode === 'spin') { const k = Math.floor(t * 30); txt = String(10000 + (k * 7919) % 89999).replace(/\B(?=(\d{3})+(?!\d))/g, ','); cls = 'spin'; }
      else { txt = (au.v < 0 ? '−' : '') + Math.abs(au.v).toLocaleString('en-US'); cls = au.v < 0 ? 'neg' : au.v >= 10000 ? 'max' : ''; if (au.rolling) cls += ' roll'; }
      if (this.auraTxt !== txt) { this.auraTxt = txt; this.auraD.innerHTML = [...txt].map(c => /[0-9]/.test(c) ? `<b>${c}</b>` : `<i>${c}</i>`).join(''); }
      ae.className = 'aura ' + cls; const a = clamp((t - (au.shown ?? 0)) / 0.3, 0, 1); ae.style.opacity = 1;
      const pop = clamp(1 - (t - au.t0) / 0.35, 0, 1); ae.style.transform = `translateX(-50%) scale(${1 + pop * 0.08 * (au.up ? 1 : 0.6)})`;
    }
    this.flash.style.opacity = ps.flash;
  }

  // reference-style captions: 1-3 words at a time, big and centered; the full Georgian sentence underneath
  chunksOf(line) {
    if (line._chunks) return line._chunks;
    const narr = isNarr(this.ep, line.who), words = line.en.split(' '), max = narr ? 2 : 3, out = [];
    if (!narr && words.length <= 4) out.push(words);
    else { let cur = []; for (const w of words) { cur.push(w); if (cur.length >= max || /[,.!?…]$/.test(w)) { out.push(cur); cur = []; } } if (cur.length) out.push(cur); }
    // merge a dangling single short word into the previous chunk
    const weights = out.map(c => c.join(' ').length + 3), tot = weights.reduce((a, b) => a + b, 0);
    let acc = 0; return line._chunks = out.map((c, i) => { const a = acc / tot; acc += weights[i]; return { text: c.join(' '), a, b: acc / tot }; });
  }
  drawChunks(t, line) {
    const ch = this.chunksOf(line), prog = clamp((t - line.t) / (line.d * 0.96), 0, 0.999);
    const i = Math.max(0, ch.findIndex(c => prog >= c.a && prog < c.b)), c = ch[i];
    const key = line.id + ':' + i;
    if (this.capKey !== key) {
      this.capKey = key; this.capEn.textContent = c.text.replace(/[,]$/, '');
      if (this.capKaKey !== line.id) { this.capKaKey = line.id; this.capKa.textContent = line.ka; }
      this.cap.dataset.who = isNarr(this.ep, line.who) ? 'narr' : line.who; this.chunkT0 = line.t + c.a * line.d * 0.96; this.cap.classList.add('chunks');
    }
    const age = Math.max(0, t - this.chunkT0), k = ease(clamp(age / 0.12, 0, 1), 'out');
    this.cap.style.opacity = 1; this.capEn.style.transform = `scale(${0.82 + 0.18 * k + Math.sin(k * Math.PI) * 0.06})`;
    this.cap.style.transform = 'none';
  }

  // ------------------------------------------------------------ live playback
  async play(from = 0) {
    this.stop();
    const AC = window.AudioContext || window.webkitAudioContext;
    this.ac = this.ac ?? new AC(); await this.ac.resume();
    const voices = {}; for (const id in this.voices) voices[id] = this.voices[id];
    const at = this.ac.currentTime + 0.08; this.audio = scheduleAll(this.ac, this.ep, voices, from, at);
    this.playing = true; this.startAt = at; this.from = from;
    const loop = () => {
      if (!this.playing) return;
      const t = this.from + (this.ac.currentTime - this.startAt);
      if (t >= this.ep.duration) { this.frame(this.ep.duration - 0.01); this.stop(); this.onEnd?.(); return; }
      this.frame(Math.max(this.from, t)); this.onTime?.(t);
      this.raf = requestAnimationFrame(loop);
    };
    loop();
  }
  stop() {
    this.playing = false; cancelAnimationFrame(this.raf);
    if (this.audio) { const m = this.audio.master; try { m.gain.setTargetAtTime(0, this.ac.currentTime, 0.02); setTimeout(() => m.disconnect(), 120); } catch (e) { } this.audio = null; }
  }
  async exportAudio() { return renderOffline(this.ep, this.voiceData); }
}

// flat 2D hand + sleeve for the signature insert, laid on the pen
function toonHand(spec) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512; const x = c.getContext('2d');
  x.lineCap = 'round'; x.strokeStyle = '#2e2019';
  x.lineWidth = 120; x.beginPath(); x.moveTo(128, 512); x.lineTo(128, 300); x.stroke();
  x.strokeStyle = spec.jacketColor ?? '#ffc61a'; x.lineWidth = 96; x.stroke();
  x.strokeStyle = '#2e2019'; x.lineWidth = 120; x.beginPath(); x.moveTo(128, 300); x.lineTo(128, 250); x.stroke(); x.strokeStyle = '#3a3a3c'; x.lineWidth = 96; x.stroke();
  x.fillStyle = '#fbf8f2'; x.strokeStyle = '#2e2019'; x.lineWidth = 14; x.beginPath(); x.ellipse(128, 160, 72, 88, 0, 0, 7); x.fill(); x.stroke();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.22), new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.05, toneMapped: false, side: THREE.DoubleSide }));
  m.position.set(0.02, 0.1, 0.0); m.rotation.set(-Math.PI / 2 + 0.5, 0, -0.35); // lies just above the paper, pointing back toward the signer
  const g = new THREE.Group(); g.add(m); return g;
}
