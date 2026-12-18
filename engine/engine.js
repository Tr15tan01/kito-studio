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
import { Toon, POSES2D, DEF2D, strideOf } from './toon.js';
for (const k in DEF2D) if (!(k in DEFAULTS)) DEFAULTS[k] = DEF2D[k];
import * as SETS from './sets.js';
import { buildTbilisi } from './city.js';
import { ExtraUI } from './ui.js';
import { scheduleAll, envelope, renderOffline } from './audio.js';

const isNarr = (ep, who) => who === 'narr' || who === ep.narrator;
const ease = (x, k = 'inout') => k === 'linear' ? x : k === 'out' ? 1 - Math.pow(1 - x, 3) : k === 'in' ? x * x * x : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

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
      else if (kind === 'card') out.cards.push({ t: t + at, ...ep.cards[name], dur: arg === 'shot' ? s.dur - at : arg ?? ep.cards[name].dur });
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
      if (k.pose) Object.assign(vals, { sit: 0, phone: 0, phoneFace: 0, papers: 0, fist: 0, scribble: 0, fidget: 0, cup: 0, cupR: 0, palm: 0, pocket: 0, trolley: 0, mug: 0, pillow: 0, blanket: 0 }, POSES[k.pose], POSES2D[k.pose]);
      if (k.expr) Object.assign(vals, { brow1: 0, eyeL: 1, eyeR: 1 }, EXPR[k.expr]);
      if (k.place) { const [x, y, z, ry] = k.place; Object.assign(vals, { px: x, py: y, pz: z, ry }); snap.push('px', 'py', 'pz', 'ry'); }
      if (k.look !== undefined) { if (k.look === null) vals.lookW = 0; else if (Array.isArray(k.look)) Object.assign(vals, { lookX: k.look[0], lookY: k.look[1], lookZ: k.look[2], lookW: 1 }); else vals.lookW = 1; }
      for (const key in k) if (!['t', 'b', 'ease', 'set', 'pose', 'expr', 'place', 'look'].includes(key)) vals[key] = k[key];
      return { t: k.t, b: k.b ?? (k.place ? 0 : 0.35), ease: k.ease, vals, snap, set: k.set, lookAt: typeof k.look === 'string' ? k.look : undefined };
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
    // build only the sets this episode uses
    const builders = { office: SETS.buildOffice, showroom: SETS.buildShowroom, street: SETS.buildStreet, home: SETS.buildHome, tbilisi: buildTbilisi };
    const used = new Set([...ep.shots.map(s => s.set), ...(ep.sets ?? [])]); this.sets = {};
    for (const k of used) this.sets[k] = builders[k](ep);
    for (const [k, s] of Object.entries(this.sets)) {
      s.environment = s.userData.env ?? this.envTex; s.environmentIntensity = ({ office: 0.55, showroom: 0.9, street: 0.45, home: 0.3 }[k] ?? s.userData.envI ?? 0.5) * (ep.look?.env ?? 1);
      if (!s.background) s.background = new THREE.Color(s.userData.bg ?? '#000');
    }
    this.actors = {};
    for (const [name, spec] of Object.entries(ep.cast)) this.actors[name] = spec.style === 'toon' ? new Toon({ name, limbs: ep.limbs, ...spec }) : new Character({ name, ...spec });
    this.toon = Object.values(this.actors).some(a => a.isToon);
    if (ep.look?.toonTint) for (const A of Object.values(this.actors)) if (A.isToon) A.mesh.material.color.set(ep.look.toonTint);
    if (ep.look?.noFog) for (const s of Object.values(this.sets)) s.fog = null;
    if (ep.look?.light) for (const s of Object.values(this.sets)) s.traverse(o => { if (o.isLight) o.intensity *= ep.look.light; });
    // phones
    this.objs = { kitoPhone: SETS.phone(), bossPhone: SETS.phone() };
    SETS.drawPhone(this.objs.kitoPhone, 'home'); SETS.drawPhone(this.objs.bossPhone, 'call');
    // hand + pen rig for the signature insert (re-uses Kito's materials)
    const k = this.actors.kito, rig = this.sets.showroom?.userData.handRig;
    if (!rig) { }
    else if (k?.isToon) rig.add(toonHand(k.spec));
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
      <div class="cap"><div class="en"></div><div class="ka"></div></div><div class="flash"></div>`;
    this.root.appendChild(o); this.ov = o;
    if (this.ep.theme) for (const [k, v] of Object.entries(this.ep.theme)) this.root.style.setProperty(k, v);
    if (this.ep.brand) o.querySelector('.brand').textContent = this.ep.brand;
    this.ui = new ExtraUI(o, this.ep);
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

  speakK(who, t) { // smooth 0..1 "is talking" window
    for (const L of this.ep.lines) { if (L.who !== who) continue; const d = this.voices[L.id]?.buffer?.duration ?? 1.4; if (t >= L.t - 0.3 && t < L.t + d + 0.3) return clamp((t - L.t + 0.3) / 0.4, 0, 1) * clamp((L.t + d + 0.3 - t) / 0.4, 0, 1); }
    return 0;
  }
  speakAmt(who, t) {
    let m = 0;
    for (const L of this.ep.lines) { if (L.who !== who) continue; const d = this.voices[L.id]?.buffer?.duration ?? 1.4; m = Math.max(m, clamp(Math.min(t - L.t + 0.15, L.t + d + 0.35 - t) / 0.35, 0, 1)); }
    return m;
  }

  propsAt(t) {
    // replay prop events up to t (deterministic)
    const st = { attach: { kitoPhone: 'none', bossPhone: 'none' }, screen: { kitoPhone: 'home', bossPhone: 'call' }, sign: 0, flash: 0, freshener: 0, door: 0, curtain: 0, lights: 0, brake: 0, drive: null };
    for (const p of this.ep.props) {
      if (p.t > t) break;
      if (p.kind === 'attach') { const [obj, to] = p.name.split('>'); st.attach[obj] = to; }
      if (p.kind === 'screen') { const [obj, state] = p.name.split('>'); st.screen[obj] = state; st.screenT = p.t; }
      if (p.kind === 'sign') st.sign = clamp((t - p.t) / (p.arg ?? 1), 0, 1);
      if (p.kind === 'door') { const from = st.door; st.door = from + (+p.name - from) * ease(clamp((t - p.t) / (p.arg ?? 0.5), 0, 1)); }
      if (p.kind === 'flash') st.flash = Math.max(0, 1 - (t - p.t) / (p.arg ?? 0.25));
      if (p.kind === 'curtain') { const from = st.curtain; st.curtain = from + (+p.name - from) * ease(clamp((t - p.t) / (p.arg ?? 1), 0, 1)); }
      if (p.kind === 'lights') st.lights = +p.name;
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
    set.userData.update?.({ t, lt: t - shot.t, shot, ep: this.ep, actors: this.actors });
    // actors
    for (const [name, A] of Object.entries(this.actors)) {
      const tr = this.ep.tracks[name] ?? [];
      let curSet = null; for (const k of tr) { if (k.t > t) break; if (k.set) curSet = k.set; }
      const show = curSet === shot.set && !(shot.hide ?? []).includes(name);
      if (show) { if (A.group.parent !== set) set.add(A.group); A.group.visible = true; } else { A.group.visible = false; continue; }
      const v = evalTrack(tr, t);
      if (v.hidden > 0.5) { A.group.visible = false; continue; }
      if (v.ride && set.userData[v.ride]) { const o = set.userData[v.ride].position; v.px += o.x; v.py += o.y; v.pz += o.z; }
      // dynamic look targets ('cam' or an actor name)
      let la; for (const k of tr) { if (k.t > t) break; if (k.vals.lookW !== undefined) la = k.lookAt; }
      if (la === 'cam') { this.placeCamera(shot, lt); const c = this.camera.position; v.lookX = c.x; v.lookY = c.y; v.lookZ = c.z; }
      else if (la && this.actors[la]) { const p = this.actors[la].headWorld(new THREE.Vector3()); v.lookX = p.x; v.lookY = p.y; v.lookZ = p.z; }
      if (A.isToon) { // velocity inside the shot, for the walk cycle
        const t1 = Math.max(shot.t, t - 0.05), t2 = Math.min(shot.t + shot.dur - 1e-3, t + 0.05);
        if (t2 - t1 > 0.02) { const a = evalTrack(tr, t1), b = evalTrack(tr, t2); v.vx = (b.px - a.px) / (t2 - t1); v.vz = (b.pz - a.pz) / (t2 - t1); if (Math.hypot(v.vx, v.vz) > 20) v.vx = v.vz = 0; } else v.vx = v.vz = 0;
        // gait cycles since the shot began: integrate speed / stride, so planted feet do not slide
        const G = A._gait ?? (A._gait = {});
        if (G.shot !== shot) {
          G.shot = shot; G.dt = 1 / 60; G.cyc = [0]; let prev = evalTrack(tr, shot.t), c = 0;
          const n = Math.ceil(shot.dur / G.dt);
          for (let i = 1; i <= n; i++) {
            const cur = evalTrack(tr, Math.min(shot.t + i * G.dt, shot.t + shot.dur - 1e-3)), vv = Math.hypot(cur.px - prev.px, cur.pz - prev.pz) / G.dt;
            const run = cur.run ?? 0, slow = cur.slow ?? 1, walk = Math.max(cur.walk ?? 0, run);
            c += (vv > 20 ? 0 : vv > 0.06 ? vv / strideOf(A.spec, vv, run, slow) : walk * 0.8 * slow) * G.dt; G.cyc.push(c); prev = cur;
          }
        }
        { const f = Math.max(0, (t - shot.t) / G.dt), i = Math.min(G.cyc.length - 2, Math.floor(f)), w = f - i; v.cyc = G.cyc[i] + (G.cyc[i + 1] - G.cyc[i]) * w; }
      }
      v.speak = this.speakAmt(name, t);
      A.apply(v, t, this.talkAmp(name, t), this.speakK(name, t));
      if (A.isToon) A.mesh.material.color.set(shot.tint ?? set.userData.toonTint ?? this.ep.look?.toonTint ?? '#ffffff');
    }
    // car interior mode
    const carObj = set.userData.car; if (carObj) { SETS.setInterior(carObj, !!shot.interior, shot.glass); if (shot.carGlass !== undefined) carObj.userData.glass.material.opacity = shot.carGlass; }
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
    set.userData.afterCamera?.(this.camera, t, shot);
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
    this.grade.uniforms.vig.value = this.ep.look?.vig ?? 0.35; this.grade.uniforms.grain.value = this.ep.look?.grain ?? 0.035;
    if (this.ep.look?.warm !== undefined && shot.warm === undefined) this.grade.uniforms.warm.value = this.ep.look.warm[shot.set] ?? 0;
    this.composer.render();
    this.drawOverlay(t, ps);
  }

  placeCamera(shot, lt) {
    const c = shot.cam, k = ease(clamp(lt, 0, 1), c.ease ?? 'inout');
    const lerp3 = (a, b) => new THREE.Vector3(...a).lerp(new THREE.Vector3(...(b ?? a)), k);
    let p, l;
    if (c.orbit) { // circle around a point: { c:[x,y,z], r, r2, h, h2, a, a2 (radians) }
      const o = c.orbit, a = o.a + ((o.a2 ?? o.a) - o.a) * k, r = o.r + ((o.r2 ?? o.r) - o.r) * k, h = o.h + ((o.h2 ?? o.h) - o.h) * k;
      p = new THREE.Vector3(o.c[0] + Math.sin(a) * r, o.c[1] + h, o.c[2] + Math.cos(a) * r); l = lerp3(c.l ?? o.c, c.l2);
    } else { p = lerp3(c.p, c.p2); l = lerp3(c.l, c.l2); }
    let frame = null;
    if (c.rel && this.actors[c.rel]) {
      const A = this.actors[c.rel]; const head = A.headWorld(new THREE.Vector3());
      const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), A.group.rotation.y);
      p = p.applyQuaternion(q).add(head); l = l.applyQuaternion(q).add(head);
    } else if (c.obj) {
      const set = this.sets[shot.set]; const ob = c.obj === 'kitoPhone' ? this.objs.kitoPhone : set.userData[c.obj]; if (c.objRot === false) { ob.updateMatrixWorld(true); const w = new THREE.Vector3().setFromMatrixPosition(ob.matrixWorld); p.add(w); l.add(w); } else {
      ob.updateMatrixWorld(true); p = ob.localToWorld(p); l = ob.localToWorld(l); }
    }
    // handheld drift
    const sh = c.shake ?? 1, t = this.t;
    const n = (f, ph) => Math.sin(t * f + ph) * 0.6 + Math.sin(t * f * 2.13 + ph * 1.7) * 0.4;
    this.camera.position.copy(p);
    this.camera.position.x += n(0.9, 1) * 0.004 * sh; this.camera.position.y += n(1.1, 2) * 0.003 * sh;
    this.camera.up.set(0, 1, 0); this.camera.lookAt(l);
    this.camera.rotateZ(n(0.7, 3) * 0.003 * sh + (c.roll ?? 0));
    this.camera.fov = THREE.MathUtils.lerp(c.fov ?? 35, c.fov2 ?? c.fov ?? 35, k); this.camera.far = this.sets[shot.set]?.userData.far ?? 400; this.camera.updateProjectionMatrix();
    this.lookPoint = l;
  }

  cardAt(t, style) { return this.ep.cards.find(c => c.style === style && t >= c.t && t < c.t + c.dur); }

  drawOverlay(t, ps) {
    // dialogue captions: English (word highlight) + Georgian underneath
    let line = null;
    // a short line stays up long enough to read its Georgian sentence (until the next line starts)
    const Ls = this.ep.lines;
    for (let i = 0; i < Ls.length; i++) {
      const L = Ls[i]; if (L.nocap) continue; const d = this.voices[L.id]?.buffer?.duration ?? L.dur ?? 1.5, next = Ls[i + 1]?.t ?? Infinity;
      const read = Math.max(d + 0.35, Math.min(next - L.t - 0.06, 1.3 + (L.ka?.length ?? 0) * 0.045, d + 2.2));
      if (t >= L.t - 0.05 && t < L.t + read) line = { ...L, d };
    }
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
    // end card: the episode's useful phrases, English + Georgian, revealed one by one
    const phr = this.cardAt(t, 'phrases');
    if (!phr) { this.cardPhr.style.opacity = 0; this.cardPhr.dataset.k = ''; }
    else {
      if (this.cardPhr.dataset.k !== 'p' + phr.t) {
        this.cardPhr.dataset.k = 'p' + phr.t; const esc = v => v.replace(/</g, '&lt;');
        this.cardPhr.innerHTML = `<div class="ph">${esc(phr.en)}<small>${esc(phr.ka)}</small></div>` + phr.items.map(([en, ka]) => `<div class="pi"><div class="pe">${esc(en)}</div><div class="pk">${esc(ka)}</div></div>`).join('');
        this.phrItems = [...this.cardPhr.querySelectorAll('.pi')];
      }
      this.cardPhr.style.opacity = clamp((t - phr.t) / 0.3, 0, 1) * clamp((phr.t + phr.dur - t) / 0.3, 0, 1);
      this.phrItems.forEach((el, i) => { const a = ease(clamp((t - phr.t - 0.3 - i * 0.22) / 0.3, 0, 1), 'out'); el.style.opacity = a; el.style.transform = `translateY(${(1 - a) * 24}px)`; });
    }
    setCard(this.cardTop, top, 'top' + top?.t); setCard(this.cardMid, mid, 'mid' + mid?.t); setCard(this.cardFin, fin, 'fin' + fin?.t);
    this.flash.style.opacity = ps.flash;
    this.ui.draw(t, this.ep.cards);
  }

  // reference-style captions: 1-3 words at a time, big and centered; the full Georgian sentence underneath
  chunksOf(line) {
    if (line._chunks) return line._chunks;
    const words = line.en.split(' '), nar = isNarr(this.ep, line.who), max = nar ? 2 : 3, out = [];
    if (!nar && words.length <= 4) out.push(words);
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
      this.cap.dataset.who = line.who; this.chunkT0 = line.t + c.a * line.d * 0.96; this.cap.classList.add('chunks');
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
