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
import { ANIME_EXPR } from './anime.js';
Object.assign(EXPR, ANIME_EXPR);
for (const k in DEF2D) if (!(k in DEFAULTS)) DEFAULTS[k] = DEF2D[k];
import * as SETS from './sets.js';
import { scheduleAll, envelope, renderOffline } from './audio.js';

const ease = (x, k = 'inout') => k === 'linear' ? x : k === 'out' ? 1 - Math.pow(1 - x, 3) : k === 'in' ? x * x * x : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const isNarr = who => who === 'narr' || who === 'night';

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
    if (!changed) { let t2 = 0; shots.forEach(s => { for (const x of s.say) { const end = x[0] + (durs[x[1]] ?? 1.5) + 0.2; if (!isNarr(ep.dialogue[x[1]].who) && !ep.dialogue[x[1]].inner && end > s.dur) { s.dur = +end.toFixed(2); changed = true; } } t2 += s.dur; }); }
    if (!changed) break;
  }
  return { ...ep, shots };
}

export function compile(ep) {
  const out = { ...ep, shots: [], lines: [], sfx: [], music: [], cards: [], props: [], tracks: {}, musicTracks: ep.tracks ?? [] };
  let t = 0;
  for (const s of ep.shots) {
    const shot = { ...s, t }; out.shots.push(shot); if (s.id) (out.shotT ??= {})[s.id] = t;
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
      if (k.pose) Object.assign(vals, { sit: 0, phone: 0, phoneFace: 0, papers: 0, fist: 0, scribble: 0, fidget: 0, mug: 0, pillow: 0, blanket: 0 }, POSES[k.pose], POSES2D[k.pose]);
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
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, vig: { value: 0.35 }, grain: { value: 0.035 }, warm: { value: 0.0 }, fade: { value: 0 }, lift: { value: 0.02 }, sat: { value: 1.08 }, mono: { value: 0 }, tint: { value: new THREE.Vector3(1, 1, 1) }, tintK: { value: 0 }, contrast: { value: 1 }, wave: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float time, vig, grain, warm, fade, lift, sat, mono, tintK, contrast, wave; uniform vec3 tint; varying vec2 vUv;
  float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))+time*37.0)*43758.5453); }
  void main(){ vec2 uv=vUv;
    if (wave>0.0) { float r=length((uv-0.5)*vec2(0.5625,1.0)); uv+=vec2(sin(uv.y*34.0+time*9.0), cos(uv.x*22.0+time*7.0))*0.011*wave + (uv-0.5)*sin(r*60.0-time*14.0)*0.012*wave; }
    vec4 c=texture2D(tDiffuse,uv); vec3 col=c.rgb;
    if (wave>0.0) { vec3 b=(texture2D(tDiffuse,uv+vec2(0.006,0.0)*wave).rgb+texture2D(tDiffuse,uv-vec2(0.006,0.0)*wave).rgb+texture2D(tDiffuse,uv+vec2(0.0,0.004)*wave).rgb+texture2D(tDiffuse,uv-vec2(0.0,0.004)*wave).rgb)*0.25; col=mix(col,b,wave); }
    float l=dot(col,vec3(.299,.587,.114)); col=mix(vec3(l),col,sat);
    col=col*(1.0-lift)+lift*vec3(0.06,0.05,0.08);
    col+=warm*vec3(0.05,0.015,-0.04);
    col=mix(col, col*tint, tintK); col=(col-0.5)*contrast+0.5;
    float lm=dot(col,vec3(.299,.587,.114)); vec3 imp=lm>0.32?vec3(1.0,0.97,0.95):vec3(0.06,0.0,0.03); imp=mix(imp, vec3(0.9,0.05,0.12), step(0.12,lm)*step(lm,0.32)); col=mix(col,imp,mono);
    vec2 d=vUv-0.5; d.x*=0.5625; float v=1.0-dot(d,d)*vig*3.2; col*=clamp(v,0.0,1.0);
    col+=(h(vUv*vec2(1080.,1920.))-0.5)*grain;
    if (wave>0.0) { float g=dot(col,vec3(.299,.587,.114)); col=mix(col, vec3(g)*vec3(0.95,0.92,1.08), 0.55*wave); col=mix(col, vec3(0.93,0.9,1.0), 0.45*wave*wave); }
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
    const want = ep.sets ?? ['office', 'showroom', 'street'], B = { office: SETS.buildOffice, showroom: SETS.buildShowroom, street: SETS.buildStreet, home: SETS.buildHome, night: SETS.buildNight };
    this.sets = {}; for (const k of want) this.sets[k] = B[k]();
    for (const [k, s] of Object.entries(this.sets)) {
      s.environment = this.envTex; s.environmentIntensity = ({ office: 0.55, showroom: 0.9, street: 0.45, home: 0.3, night: 0.12 }[k] ?? 0.5) * (ep.look?.env ?? 1);
      s.background = new THREE.Color(s.userData.bg ?? '#000');
    }
    this.actors = {};
    for (const [name, spec] of Object.entries(ep.cast)) this.actors[name] = (spec.style === 'toon' || spec.style === 'anime') ? new Toon({ name, ...spec }) : new Character({ name, ...spec });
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
      <div class="card top"></div><div class="card mid"></div><div class="card fin"><div class="fen"></div><div class="fka"></div><div class="brand">KITO</div></div><div class="card phr"></div>
      <canvas class="fxc" width="1080" height="1920"></canvas><div class="card ttl"><div class="t1"></div><div class="t2"></div><div class="t3"></div><div class="site"></div></div><div class="pill"><div class="pe"></div><div class="pk"></div></div>
      <div class="cap"><div class="en"></div><div class="ka"></div></div><div class="flash"></div>`;
    if (this.src.theme) this.root.classList.add('theme-' + this.src.theme);
    o.querySelector('.brand').textContent = this.src.brand ?? 'KITO';
    this.fxc = o.querySelector('.fxc').getContext('2d'); this.cardTtl = o.querySelector('.card.ttl'); this.pill = o.querySelector('.pill');
    this.root.appendChild(o); this.ov = o;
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
    this.trackData = {}; this.trackBufs = {};
    await Promise.all((this.src.tracks ?? []).map(async tr => {
      try { const r = await fetch(`${base}/../${tr.file}`); if (!r.ok) throw new Error(r.status); const ab = await r.arrayBuffer(); this.trackData[tr.file] = ab.slice(0); this.trackBufs[tr.file] = await tmp.decodeAudioData(ab); }
      catch (e) { console.warn('music track missing', tr.file, e); }
    }));
    if (this.src.autoFit) { const d = {}; for (const id in this.voices) d[id] = this.voices[id].buffer.duration; this.ep = compile(fitShots(this.src, d)); }
    this.ep.trackBufs = this.trackBufs; this.ep.trackData = this.trackData;
  }

  // ------------------------------------------------------------ evaluation at time t
  shotAt(t) { const s = this.ep.shots; for (let i = s.length - 1; i >= 0; i--) if (t >= s[i].t) return s[i]; return s[0]; }

  talkAmp(who, t) {
    for (const L of this.ep.lines) {
      if (L.who !== who || L.inner) continue; const v = this.voices[L.id]; const d = v?.buffer?.duration ?? 1.4;
      if (t >= L.t && t < L.t + d) { if (!v) return 0.5 + 0.5 * Math.sin(t * 18); const i = Math.floor((t - L.t) * 60); return v.env[i] ?? 0; }
    }
    return 0;
  }

  speakAmt(who, t) {
    let m = 0;
    for (const L of this.ep.lines) { if (L.who !== who || L.inner) continue; const d = this.voices[L.id]?.buffer?.duration ?? 1.4; m = Math.max(m, clamp(Math.min(t - L.t + 0.15, L.t + d + 0.35 - t) / 0.35, 0, 1)); }
    return m;
  }

  propsAt(t) {
    // replay prop events up to t (deterministic)
    const st = { mono: 0, jolt: [], impact: [], attach: { kitoPhone: 'none', bossPhone: 'none' }, screen: { kitoPhone: 'home', bossPhone: 'call' }, sign: 0, flash: 0, freshener: 0, door: 0, curtain: 0, lights: 0, brake: 0, drive: null };
    for (const p of this.ep.props) {
      if (p.t > t) break;
      if (p.kind === 'attach') { const [obj, to] = p.name.split('>'); st.attach[obj] = to; }
      if (p.kind === 'screen') { const [obj, state] = p.name.split('>'); st.screen[obj] = state; st.screenT = p.t; }
      if (p.kind === 'sign') st.sign = clamp((t - p.t) / (p.arg ?? 1), 0, 1);
      if (p.kind === 'door') { const from = st.door; st.door = from + (+p.name - from) * ease(clamp((t - p.t) / (p.arg ?? 0.5), 0, 1)); }
      if (p.kind === 'flash') st.flash = Math.max(0, 1 - (t - p.t) / (p.arg ?? 0.25));
      if (p.kind === 'curtain') { const from = st.curtain; st.curtain = from + (+p.name - from) * ease(clamp((t - p.t) / (p.arg ?? 1), 0, 1)); }
      if (p.kind === 'lights') st.lights = +p.name;
      if (p.kind === 'inv' && t - p.t < (p.arg ?? 0.1)) st.mono = 1;
      if (p.kind === 'jolt' && t - p.t < 1.2) st.jolt.push([p.t, p.arg ?? 1]);
      if (p.kind === 'impact' && t - p.t < 0.45) st.impact.push([p.t, p.name, p.arg]);
      if ((p.kind === 'hit' || p.kind === 'smear' || p.kind === 'puff') && t - p.t < (p.arg?.dur ?? (p.kind === 'puff' ? 0.6 : 0.3))) (st.wfx ??= []).push(p);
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
      if (shot.rim) v.rim = shot.rim; if (shot.rimK !== undefined) v.rimK = shot.rimK;
      A.apply(v, t, this.talkAmp(name, t));
      if (A.isToon) A.mesh.material.color.set(shot.tint ?? set.userData.toonTint ?? '#ffffff');
    }
    if (set.userData.setMood) set.userData.setMood(shot.mood ?? 0);
    if (set.userData.update) set.userData.update(t, shot, t - shot.t);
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
    this.grade.uniforms.fade.value = phrC ? 0.93 : fin ? clamp((t - fin.t) / 0.6, 0, 0.62) : 0;
    this.grade.uniforms.sat.value = shot.sat ?? this.ep.look?.sat ?? 1.08;
    this.grade.uniforms.mono.value = ps.mono;
    { const u = t - shot.t; let w = 0; if (shot.dreamIn) w = Math.max(w, 1 - u / shot.dreamIn); if (shot.dreamOut) w = Math.max(w, (u - (shot.dur - shot.dreamOut)) / shot.dreamOut); this.grade.uniforms.wave.value = clamp(w, 0, 1); } this.grade.uniforms.contrast.value = shot.contrast ?? this.ep.look?.contrast ?? 1;
    const tc = shot.grade ? new THREE.Color(shot.grade) : null; this.grade.uniforms.tintK.value = tc ? (shot.gradeK ?? 1) : 0; if (tc) this.grade.uniforms.tint.value.set(tc.r, tc.g, tc.b);
    const ttl = this.cardAt(t, 'title'); if (ttl) this.grade.uniforms.fade.value = Math.max(this.grade.uniforms.fade.value, clamp((t - ttl.t) / 0.5, 0, 0.94));
    if (shot.fadeOut) this.grade.uniforms.fade.value = Math.max(this.grade.uniforms.fade.value, clamp((t - (shot.t + shot.dur - shot.fadeOut)) / shot.fadeOut, 0, 1));
    this.grade.uniforms.vig.value = this.ep.look?.vig ?? 0.35; this.grade.uniforms.grain.value = this.ep.look?.grain ?? 0.035;
    if (this.ep.look?.warm !== undefined && shot.warm === undefined) this.grade.uniforms.warm.value = this.ep.look.warm[shot.set] ?? 0;
    this.composer.render();
    this.drawOverlay(t, ps);
  }

  placeCamera(shot, lt) {
    const c = shot.cam, k = ease(clamp(lt, 0, 1), c.ease ?? 'inout');
    const lerp3 = (a, b) => new THREE.Vector3(...a).lerp(new THREE.Vector3(...(b ?? a)), k);
    let p = lerp3(c.p ?? [0, 0, 0], c.p2 ?? c.p ?? [0, 0, 0]), l = lerp3(c.l, c.l2);
    if (c.orbit) { const o = c.orbit, a = o.a0 + (o.a1 - o.a0) * k; p = new THREE.Vector3(o.c[0] + Math.sin(a) * o.r, o.y ?? o.c[1], o.c[2] + Math.cos(a) * o.r); }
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
    let jx = 0, jy = 0, jr = 0;
    for (const [t0, amp] of this.propsAt(t).jolt) { const u = t - t0, e = Math.exp(-u * 9) * amp; jx += Math.sin(u * 61) * 0.03 * e; jy += Math.sin(u * 47 + 1) * 0.03 * e; jr += Math.sin(u * 53 + 2) * 0.02 * e; }
    if (jx || jy) { this.camera.translateX(jx); this.camera.translateY(jy); }
    this.camera.rotateZ(n(0.7, 3) * 0.003 * sh + THREE.MathUtils.lerp(c.roll ?? 0, c.roll2 ?? c.roll ?? 0, k) + jr);
    this.camera.fov = THREE.MathUtils.lerp(c.fov ?? 35, c.fov2 ?? c.fov ?? 35, k); this.camera.updateProjectionMatrix();
    this.lookPoint = l;
  }

  cardAt(t, style) { return this.ep.cards.find(c => c.style === style && t >= c.t && t < c.t + c.dur); }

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
      if (pe.dataset.k !== 'p' + ph.t) { pe.dataset.k = 'p' + ph.t; pe.innerHTML = `<div class="ph">${ph.en}</div><div class="phk">${ph.ka}</div>` + ph.items.map(([e, k]) => `<div class="it"><div class="ie">${e}</div><div class="ik">${k}</div></div>`).join('') + ((ph.site ?? this.ep.site) ? `<div class="site">${ph.site ?? this.ep.site}</div>` : ''); this.phrItems = [...pe.querySelectorAll('.it')]; }
      pe.style.opacity = clamp((t - ph.t) / 0.35, 0, 1) * clamp((ph.t + ph.dur - t) / 0.3, 0, 1);
      this.phrItems.forEach((el, i) => { const a = clamp((t - ph.t - 0.35 - i * 0.22) / 0.3, 0, 1); el.style.opacity = a; el.style.transform = `translateY(${(1 - ease(a, 'out')) * 24}px)`; });
    }
    setCard(this.cardTop, top, 'top' + top?.t); setCard(this.cardMid, mid, 'mid' + mid?.t); setCard(this.cardFin, fin, 'fin' + fin?.t);
    this.flash.style.opacity = ps.flash;
    this.drawFx(t, this.shotAt(t), ps);
    // phrase pill: the key English phrase of a line, with Georgian, while it is spoken
    let pl = null; for (const L of this.ep.lines) { if (!L.phrase) continue; const d = this.voices[L.id]?.buffer?.duration ?? 1.5; if (t >= L.t && t < L.t + d + 0.7) pl = { ...L, d }; }
    if (!pl) { this.pill.style.opacity = 0; this.pill.dataset.k = ''; } else {
      if (this.pill.dataset.k !== pl.id) { this.pill.dataset.k = pl.id; this.pill.querySelector('.pe').textContent = pl.phrase[0]; this.pill.querySelector('.pk').textContent = pl.phrase[1]; }
      const a = clamp((t - pl.t) / 0.2, 0, 1) * clamp((pl.t + pl.d + 0.7 - t) / 0.25, 0, 1); this.pill.style.opacity = a; this.pill.style.transform = `translateX(-50%) scale(${0.85 + 0.15 * ease(clamp((t - pl.t) / 0.25, 0, 1), 'out')})`;
    }
    const tt = this.cardAt(t, 'title'), te = this.cardTtl;
    if (!tt) { te.style.opacity = 0; te.dataset.k = ''; } else {
      if (te.dataset.k !== 't' + tt.t) { te.dataset.k = 't' + tt.t; te.querySelector('.t1').textContent = tt.en; te.querySelector('.t2').textContent = tt.sub ?? ''; te.querySelector('.t3').textContent = tt.ka ?? ''; te.querySelector('.site').textContent = tt.site ?? this.ep.site ?? ''; }
      const u = t - tt.t, fl = u < 0.6 ? (Math.sin(u * 70) > 0.2 || u > 0.45 ? 1 : 0.25) : 1; te.style.opacity = clamp(u / 0.15, 0, 1) * clamp((tt.t + tt.dur - t) / 0.3, 0, 1) * fl;
    }
  }

  // anime overlays drawn on a 2D canvas over the frame: rain, speed lines, impact bursts, wind dust, letterbox bars
  drawFx(t, shot, ps) {
    const x = this.fxc, W = 1080, H = 1920; x.clearRect(0, 0, W, H);
    const hs = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
    const rain = shot.rain ?? this.ep.rain ?? 0, rs = shot.rainSpeed ?? 1;
    if (rain > 0) {
      x.strokeStyle = 'rgba(200,215,255,.32)'; x.lineWidth = 2; x.beginPath();
      const N = Math.round(rain * 260), tr = this.ep._rainT ??= {}; const T0 = shot.t, base = (shot.rainT0 ?? 0) + (T0 * 1) + (t - T0) * rs;
      for (let i = 0; i < N; i++) { const sx = hs(i) * (W + 200) - 100, sp = 2200 + hs(i + 9) * 900, y = ((hs(i + 3) * H + base * sp) % (H + 200)) - 100, len = (40 + hs(i + 5) * 50) * Math.min(1, 0.25 + rs); x.moveTo(sx, y); x.lineTo(sx - len * 0.12, y + len); }
      x.stroke();
    }
    const dust = shot.dust ?? 0;
    if (dust > 0) { x.fillStyle = 'rgba(255,190,200,.5)'; for (let i = 0; i < 60 * dust; i++) { const y = hs(i + 40) * H, xx = ((hs(i + 70) * W + (t * (500 + hs(i) * 600)) * (shot.dustDir ?? 1)) % (W + 100) + W + 100) % (W + 100) - 50; x.fillRect(xx, y + Math.sin(t * 3 + i) * 20, 3 + hs(i + 1) * 5, 2); } }
    const L = shot.lines;
    if (L) {
      const k = L.k ?? 1, fr = Math.floor(t * 15), cx = (L.cx ?? 0.5) * W, cy = (L.cy ?? 0.45) * H;
      x.fillStyle = L.color ?? 'rgba(255,255,255,.75)';
      if ((L.type ?? 'radial') === 'radial') {
        for (let i = 0; i < 90 * k; i++) { const a = hs(i + fr * 0.37) * Math.PI * 2, w = 0.004 + hs(i * 3 + fr) * 0.012, r0 = 380 + hs(i + fr * 7) * 260, r1 = 1500;
          x.beginPath(); x.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); x.lineTo(cx + Math.cos(a - w) * r0, cy + Math.sin(a - w) * r0 * 1.2); x.lineTo(cx + Math.cos(a + w) * r0, cy + Math.sin(a + w) * r0 * 1.2); x.closePath(); x.fill(); }
      } else {
        const dir = L.dir ?? 1;
        for (let i = 0; i < 40 * k; i++) { const y = hs(i + fr * 0.13) * H, len = 200 + hs(i * 7 + fr) * 500, xx = hs(i * 3 + fr * 0.71) * W, th = 2 + hs(i + 2) * 5; x.globalAlpha = 0.3 + hs(i + 4) * 0.5; x.fillRect(dir > 0 ? xx - len : xx, y, len, th); }
        x.globalAlpha = 1;
      }
    }
    for (const [t0, pos, scale] of ps.impact) { // starburst at the hit point
      const u = (t - t0) / 0.45, [px, py] = (pos ?? '0.5,0.45').split(',').map(Number), cx = px * W, cy = py * H, R = (260 + 380 * u) * (scale ?? 1);
      x.save(); x.globalAlpha = 1 - u; x.fillStyle = '#fff'; x.beginPath();
      for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2, rr = i % 2 ? R * (0.35 + hs(i + t0) * 0.2) : R; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
      x.closePath(); x.fill(); x.globalAlpha = (1 - u) * 0.9; x.fillStyle = '#ff2f6a'; x.beginPath(); x.arc(cx, cy, R * 0.22, 0, 7); x.fill(); x.restore();
    }
    // fight fx anchored to an actor (anime-fight style): hit = spark ring + spikes + flecks, smear = motion arc in the
    // fighter's colour, puff = dust at the feet. arg: { h (m above feet), dx (m to screen-right), r, a0, a1 (deg, 0 = right, 90 = down), size, col, dur, dir }
    for (const p of ps.wfx ?? []) {
      const A = this.actors[p.name]; if (!A?.group.visible) continue; const o = p.arg ?? {};
      const cam = this.camera, right = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
      const wp = A.group.position.clone().add(right.clone().multiplyScalar(o.dx ?? 0)); wp.y += o.h ?? (p.kind === 'puff' ? 0.05 : 1.3);
      const pr = q => { const v = q.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z]; };
      const [cx, cy, cz] = pr(wp); if (cz > 1) continue; const ppm = Math.abs(pr(wp.clone().add(up))[1] - cy);
      const dur = o.dur ?? (p.kind === 'puff' ? 0.6 : 0.3), u = clamp((t - p.t) / dur, 0, 1), sz = (o.size ?? 1) * ppm;
      x.save();
      if (p.kind === 'hit') {
        const R = sz * (0.18 + 0.45 * ease(u, 'out')), seed = p.t * 13.7;
        x.globalAlpha = 1 - u * u; x.fillStyle = '#fff'; x.beginPath(); x.arc(cx, cy, R * 0.55 * (1 - u * 0.6), 0, 7); x.fill();
        x.strokeStyle = '#fff'; x.lineWidth = Math.max(2, sz * 0.025 * (1 - u)); x.beginPath(); x.arc(cx, cy, R * 1.05, 0, 7); x.stroke();
        x.fillStyle = o.col ?? '#ff3d6e'; x.globalAlpha = (1 - u) * 0.85; x.beginPath(); x.arc(cx, cy, R * 0.3 * (1 - u * 0.5), 0, 7); x.fill();
        x.strokeStyle = '#fff'; x.globalAlpha = 1 - u;
        for (let i = 0; i < 16; i++) { const a = hs(i + seed) * 6.283, r0 = R * (0.9 + hs(i * 3 + seed) * 0.3), r1 = r0 + sz * (0.12 + hs(i * 5 + seed) * 0.35) * (0.4 + u); x.lineWidth = 1.5 + hs(i + 7 + seed) * 3; x.beginPath(); x.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); x.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); x.stroke(); }
        x.fillStyle = o.col ?? '#ff3d6e';
        for (let i = 0; i < 10; i++) { const a = hs(i * 9 + seed) * 6.283, rr = R + sz * u * (0.3 + hs(i + seed) * 0.6); x.fillRect(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr + u * u * sz * 0.2, 3 + hs(i + 2) * 4, 3 + hs(i + 3) * 4); }
      } else if (p.kind === 'smear') {
        const r = (o.r ?? 0.6) * ppm, a0 = (o.a0 ?? -60) * Math.PI / 180, a1 = (o.a1 ?? 60) * Math.PI / 180, sweep = ease(clamp(u * 2.2, 0, 1), 'out'), tail = ease(clamp(u * 1.6 - 0.45, 0, 1), 'in');
        const aH = a0 + (a1 - a0) * sweep, aT = a0 + (a1 - a0) * tail, N = 26, w = (o.w ?? 0.16) * ppm;
        if (Math.abs(aH - aT) > 0.01) {
          x.globalAlpha = 0.95 * (1 - u * 0.5); x.fillStyle = o.col ?? '#ff3d6e'; x.beginPath();
          for (let i = 0; i <= N; i++) { const a = aT + (aH - aT) * i / N, k = Math.sin(Math.PI * Math.pow(i / N, 0.7)); x.lineTo(cx + Math.cos(a) * (r + w * k * 0.5), cy + Math.sin(a) * (r + w * k * 0.5)); }
          for (let i = N; i >= 0; i--) { const a = aT + (aH - aT) * i / N, k = Math.sin(Math.PI * Math.pow(i / N, 0.7)); x.lineTo(cx + Math.cos(a) * (r - w * k * 0.5), cy + Math.sin(a) * (r - w * k * 0.5)); }
          x.closePath(); x.fill();
          x.globalAlpha = 0.7 * (1 - u); x.strokeStyle = '#fff'; x.lineWidth = Math.max(1.5, w * 0.12); x.beginPath();
          for (let i = 0; i <= N; i++) { const a = aT + (aH - aT) * i / N; x.lineTo(cx + Math.cos(a) * (r + w * 0.18), cy + Math.sin(a) * (r + w * 0.18)); } x.stroke();
          for (let j = 1; j <= 2; j++) { x.globalAlpha = 0.35 * (1 - u) / j; x.strokeStyle = o.col ?? '#ff3d6e'; x.lineWidth = 2; x.beginPath(); for (let i = 0; i <= N; i++) { const a = aT + (aH - aT) * i / N; x.lineTo(cx + Math.cos(a) * (r - w * 0.6 * j), cy + Math.sin(a) * (r - w * 0.6 * j)); } x.stroke(); }
        }
      } else if (p.kind === 'puff') {
        const dir = o.dir ?? 0, seed = p.t * 7.1;
        for (let i = 0; i < 7; i++) { const k = (i - 3) / 3, rr = sz * (0.12 + 0.16 * ease(u, 'out')) * (0.6 + hs(i + seed) * 0.6);
          const px = cx + (k * 0.35 + dir * 0.5 * ease(u, 'out') * (0.5 + hs(i * 2 + seed))) * sz * 0.8, py = cy - rr * 0.5 - u * sz * 0.08 * hs(i + 4 + seed);
          x.globalAlpha = 0.5 * (1 - u); const gr = x.createRadialGradient(px, py, 0, px, py, rr); gr.addColorStop(0, i % 2 ? 'rgba(214,204,228,.9)' : 'rgba(170,160,188,.85)'); gr.addColorStop(0.55, i % 2 ? 'rgba(200,190,215,.55)' : 'rgba(150,140,170,.5)'); gr.addColorStop(1, 'rgba(150,140,170,0)'); x.fillStyle = gr; x.beginPath(); x.arc(px, py, rr, 0, 7); x.fill(); }
      }
      x.restore();
    }
    const bars = shot.bars ?? 0;
    if (bars > 0) { const bh = 170 * bars; x.fillStyle = '#000'; x.fillRect(0, 0, W, bh); x.fillRect(0, H - bh, W, bh); }
    if (shot.redVig) { const g = x.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.7); g.addColorStop(0, 'rgba(120,0,20,0)'); g.addColorStop(1, `rgba(120,0,25,${shot.redVig})`); x.fillStyle = g; x.fillRect(0, 0, W, H); }
  }

  // reference-style captions: 1-3 words at a time, big and centered; the full Georgian sentence underneath
  chunksOf(line) {
    if (line._chunks) return line._chunks;
    const words = line.en.split(' '), max = isNarr(line.who) ? 2 : 3, out = [];
    if (!isNarr(line.who) && words.length <= 4) out.push(words);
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
      this.cap.dataset.who = line.who; this.cap.dataset.inner = line.inner ? 1 : ''; this.chunkT0 = line.t + c.a * line.d * 0.96; this.cap.classList.add('chunks');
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
