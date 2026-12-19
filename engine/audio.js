// Score, sound design and dialogue playback. Pure Web Audio synthesis (no music files).
// Works with a live AudioContext and with an OfflineAudioContext (for MP4 export).
import { rng } from './textures.js';

const NOTE = n => { // 'F3' -> Hz
  const m = /^([A-G])(#|b)?(-?\d)$/.exec(n); const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  return 440 * Math.pow(2, (base + (+m[3] + 1) * 12 - 69) / 12);
};

function noiseBuf(ctx) {
  if (ctx._noise) return ctx._noise;
  const b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = b.getChannelData(0), r = rng(99);
  for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1;
  return ctx._noise = b;
}
function brownBuf(ctx) {
  if (ctx._brown) return ctx._brown;
  const b = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate), d = b.getChannelData(0), r = rng(98); let last = 0;
  for (let i = 0; i < d.length; i++) { last = (last + 0.02 * (r() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
  return ctx._brown = b;
}
function impulse(ctx, sec = 2.2, decay = 3) {
  const len = ctx.sampleRate * sec, b = ctx.createBuffer(2, len, ctx.sampleRate), r = rng(7);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (r() * 2 - 1) * Math.pow(1 - i / len, decay); }
  return b;
}

// ---------------------------------------------------------------- instruments
function env(g, when, a, peak, d, sus = 0.0001) { g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(peak, when + a); g.gain.exponentialRampToValueAtTime(Math.max(sus, 0.0001), when + a + d); }
const I = {
  pluck(ctx, out, when, f, dur = 0.25, vel = 0.3) {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'triangle'; o2.type = 'sawtooth'; o.frequency.value = f; o2.frequency.value = f * 1.002;
    const g2 = ctx.createGain(); g2.gain.value = 0.18;
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(f * 8, when); lp.frequency.exponentialRampToValueAtTime(f * 1.5, when + dur); lp.Q.value = 2;
    env(g, when, 0.004, vel, dur);
    o.connect(lp); o2.connect(g2).connect(lp); lp.connect(g).connect(out);
    o.start(when); o2.start(when); o.stop(when + dur + 0.1); o2.stop(when + dur + 0.1);
  },
  marimba(ctx, out, when, f, dur = 0.5, vel = 0.25) {
    for (const [mul, v, d] of [[1, 1, dur], [4, 0.25, dur * 0.25], [10, 0.05, 0.03]]) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f * mul;
      env(g, when, 0.003, vel * v, d); o.connect(g).connect(out); o.start(when); o.stop(when + d + 0.1);
    }
  },
  glock(ctx, out, when, f, dur = 1.4, vel = 0.12) {
    for (const [mul, v] of [[1, 1], [2.76, 0.35], [5.4, 0.12]]) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f * mul;
      env(g, when, 0.002, vel * v, dur / mul); o.connect(g).connect(out); o.start(when); o.stop(when + dur + 0.1);
    }
  },
  bass(ctx, out, when, f, dur = 0.35, vel = 0.35) {
    const o = ctx.createOscillator(), s = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'triangle'; s.type = 'sine'; o.frequency.value = f; s.frequency.value = f / 2;
    lp.type = 'lowpass'; lp.frequency.value = 700; env(g, when, 0.006, vel, dur);
    o.connect(lp); s.connect(lp); lp.connect(g).connect(out); o.start(when); s.start(when); o.stop(when + dur + 0.1); s.stop(when + dur + 0.1);
  },
  pad(ctx, out, when, fs, dur = 2, vel = 0.06) {
    const lp = ctx.createBiquadFilter(), g = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.value = 1400; lp.Q.value = 0.5;
    g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(vel, when + Math.min(0.6, dur * 0.3)); g.gain.setValueAtTime(vel, when + dur * 0.8); g.gain.linearRampToValueAtTime(0.0001, when + dur + 0.4);
    lp.connect(g).connect(out);
    for (const f of fs) for (const det of [-6, 6]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det; o.connect(lp); o.start(when); o.stop(when + dur + 0.5); }
  },
  bassoon(ctx, out, when, f, dur = 0.3, vel = 0.22) {
    const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 1.01, when); o.frequency.linearRampToValueAtTime(f * 0.985, when + dur);
    lp.type = 'lowpass'; lp.frequency.value = 650; lp.Q.value = 4; env(g, when, 0.02, vel, dur);
    o.connect(lp).connect(g).connect(out); o.start(when); o.stop(when + dur + 0.1);
  },
  cello(ctx, out, when, f, dur = 1.5, vel = 0.12) {
    const lp = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    lp.type = 'lowpass'; lp.frequency.value = 1100; lp.Q.value = 1; lfo.frequency.value = 5.2; lg.gain.value = f * 0.006;
    g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(vel, when + 0.25); g.gain.setValueAtTime(vel, when + dur * 0.75); g.gain.linearRampToValueAtTime(0.0001, when + dur + 0.3);
    lp.connect(g).connect(out); lfo.connect(lg);
    for (const det of [-4, 4]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = det; lg.connect(o.frequency); o.connect(lp); o.start(when); o.stop(when + dur + 0.4); }
    lfo.start(when); lfo.stop(when + dur + 0.4);
  },
  shaker(ctx, out, when, vel = 0.05) {
    const n = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf(ctx); hp.type = 'highpass'; hp.frequency.value = 7000;
    env(g, when, 0.005, vel, 0.06); n.connect(hp).connect(g).connect(out); n.start(when, (when * 7.3) % 1.5); n.stop(when + 0.12);
  },
  snap(ctx, out, when, vel = 0.1) {
    const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf(ctx); bp.type = 'bandpass'; bp.frequency.value = 2200; bp.Q.value = 3;
    env(g, when, 0.001, vel, 0.05); n.connect(bp).connect(g).connect(out); n.start(when, (when * 3.1) % 1.5); n.stop(when + 0.1);
  },
  uke(ctx, out, when, fs, vel = 0.07, down = true) { // quick strum of plucked nylon strings
    const order = down ? fs : [...fs].reverse();
    order.forEach((f, i) => {
      const w = when + i * 0.014, o = ctx.createOscillator(), o2 = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain(), g2 = ctx.createGain();
      o.type = 'triangle'; o2.type = 'square'; o.frequency.value = f; o2.frequency.value = f * 2.001; g2.gain.value = 0.08;
      lp.type = 'lowpass'; lp.frequency.setValueAtTime(f * 6, w); lp.frequency.exponentialRampToValueAtTime(f * 1.3, w + 0.3); lp.Q.value = 1.2;
      env(g, w, 0.003, vel, 0.42); o.connect(lp); o2.connect(g2).connect(lp); lp.connect(g).connect(out); o.start(w); o2.start(w); o.stop(w + 0.55); o2.stop(w + 0.55);
    });
  },
  clap(ctx, out, when, vel = 0.09) {
    for (const d of [0, 0.011, 0.023]) { const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf(ctx); bp.type = 'bandpass'; bp.frequency.value = 1300; bp.Q.value = 1.1; env(g, when + d, 0.001, vel, d === 0.023 ? 0.14 : 0.03); n.connect(bp).connect(g).connect(out); n.start(when + d, ((when + d) * 5.7) % 1.5); n.stop(when + d + 0.2); }
  },
  keys(ctx, out, when, fs, dur = 1.6, vel = 0.05) { // soft electric piano chord with tremolo (lo-fi)
    const lp = ctx.createBiquadFilter(), g = ctx.createGain(), trem = ctx.createOscillator(), tg = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.value = 1500;
    trem.frequency.value = 4.2; tg.gain.value = vel * 0.25; trem.connect(tg).connect(g.gain);
    g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(vel, when + 0.02); g.gain.exponentialRampToValueAtTime(vel * 0.35, when + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    lp.connect(g).connect(out); trem.start(when); trem.stop(when + dur + 0.05);
    fs.forEach((f, i) => { for (const [m, v] of [[1, 1], [2, 0.18], [3.01, 0.05]]) { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'sine'; o.frequency.value = f * m; o.detune.value = (i - 1.5) * 3; og.gain.value = v; o.connect(og).connect(lp); o.start(when + i * 0.012); o.stop(when + dur + 0.05); } });
  },
  hat(ctx, out, when, vel = 0.03, open = false) {
    const n = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf(ctx); hp.type = 'highpass'; hp.frequency.value = 8000;
    env(g, when, 0.001, vel, open ? 0.22 : 0.04); n.connect(hp).connect(g).connect(out); n.start(when, (when * 9.1) % 1.5); n.stop(when + 0.3);
  },
  snare(ctx, out, when, vel = 0.12, tone = 190) {
    const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf(ctx); bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 0.7;
    env(g, when, 0.001, vel, 0.16); n.connect(bp).connect(g).connect(out); n.start(when, (when * 4.3) % 1.5); n.stop(when + 0.25);
    const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.setValueAtTime(tone, when); o.frequency.exponentialRampToValueAtTime(tone * 0.6, when + 0.08); env(og, when, 0.001, vel * 0.8, 0.09); o.connect(og).connect(out); o.start(when); o.stop(when + 0.15);
  },
  taiko(ctx, out, when, vel = 0.5, f = 70) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(f * 2.2, when); o.frequency.exponentialRampToValueAtTime(f, when + 0.06);
    env(g, when, 0.002, vel, 0.45); o.connect(g).connect(out); o.start(when); o.stop(when + 0.6);
    const n = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), ng = ctx.createGain(); n.buffer = noiseBuf(ctx); lp.type = 'lowpass'; lp.frequency.value = 700; env(ng, when, 0.001, vel * 0.5, 0.12); n.connect(lp).connect(ng).connect(out); n.start(when, (when * 2.7) % 1.5); n.stop(when + 0.2);
  },
  sawBass(ctx, out, when, f, dur = 0.18, vel = 0.16) {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o2.type = 'square'; o.frequency.value = f; o2.frequency.value = f / 2;
    lp.type = 'lowpass'; lp.frequency.setValueAtTime(1400, when); lp.frequency.exponentialRampToValueAtTime(260, when + dur); lp.Q.value = 6; env(g, when, 0.003, vel, dur);
    o.connect(lp); o2.connect(lp); lp.connect(g).connect(out); o.start(when); o2.start(when); o.stop(when + dur + 0.05); o2.stop(when + dur + 0.05);
  },
  stab(ctx, out, when, fs, dur = 0.22, vel = 0.05) { // staccato strings / brass stab
    const lp = ctx.createBiquadFilter(), g = ctx.createGain(); lp.type = 'lowpass'; lp.frequency.value = 2600; env(g, when, 0.008, vel, dur); lp.connect(g).connect(out);
    for (const f of fs) for (const d of [-8, 8]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = d; o.connect(lp); o.start(when); o.stop(when + dur + 0.05); }
  },
  thump(ctx, out, when, vel = 0.35, f = 55) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(f * 1.8, when); o.frequency.exponentialRampToValueAtTime(f, when + 0.08);
    env(g, when, 0.003, vel, 0.25); o.connect(g).connect(out); o.start(when); o.stop(when + 0.35);
  },
};

// ---------------------------------------------------------------- score
const PROG = {
  happy: [['F2', ['F3', 'A3', 'C4']], ['D2', ['D3', 'F3', 'A3']], ['G2', ['G3', 'Bb3', 'D4']], ['C2', ['C3', 'E3', 'Bb3']]],
  dream: [['F2', ['F3', 'A3', 'C4', 'E4']], ['A2', ['E3', 'G3', 'C4', 'A3']], ['Bb2', ['F3', 'A3', 'D4', 'Bb3']], ['C2', ['E3', 'G3', 'C4', 'D4']]],
  sad: [['D2', ['D3', 'F3', 'A3']], ['Bb1', ['D3', 'F3', 'Bb3']], ['G1', ['D3', 'G3', 'Bb3']], ['A1', ['C#3', 'E3', 'A3']]],
};
const BRIGHT = [['C3', ['C4', 'E4', 'G4', 'C5']], ['G2', ['B3', 'D4', 'G4', 'B4']], ['A2', ['A3', 'C4', 'E4', 'A4']], ['F2', ['A3', 'C4', 'F4', 'A4']]];
const BMEL = ['E5', 'G5', 'A5', 'G5', 'E5', 'D5', 'C5', null, 'D5', 'E5', 'G5', 'E5', 'D5', null, 'B4', null,
  'C5', 'E5', 'A5', 'G5', 'E5', null, 'C5', 'D5', 'C5', 'A4', 'C5', null, 'D5', 'E5', 'C5', null];
const MELODY = ['C5', 'A4', 'F4', 'A4', 'Bb4', 'A4', 'G4', 'F4', 'D5', 'C5', 'A4', 'F4', 'E4', 'G4', 'C5', 'Bb4'];

function scheduleMood(ctx, out, mood, t0, t1, at, from, intensity = 1, ep0 = 0) {
  const S = (t) => at + (t - from); // timeline time -> ctx time
  const ok = (t, d = 0) => t >= from && t < t1 && t + d >= t0;
  const r = rng(Math.floor(t0 * 100));
  if (mood === 'bright' || mood === 'brightSoft') { // the series theme: ukulele, glockenspiel, kick + clap, warm bass (118 bpm)
    const soft = mood === 'brightSoft', beat = 60 / 118, bar = beat * 4, iv = intensity;
    const b0 = Math.floor(t0 / bar); // keep the phrase position stable across cuts
    for (let t = b0 * bar, b = b0; t < t1; t += bar, b++) {
      if (t + bar <= t0) continue;
      const [root, ch] = BRIGHT[b % 4], R = NOTE(root);
      const strum = [0, 1, 1.5, 2.5, 3, 3.5];
      strum.forEach((k, i) => { const tt = t + k * beat; if (tt >= t0 && ok(tt)) I.uke(ctx, out, S(tt), ch.map(NOTE), (k % 1 ? 0.04 : 0.065) * iv * (soft ? 0.8 : 1), i % 2 === 0); });
      for (const [k, m, d] of [[0, 1, 0.45], [1.5, 1, 0.2], [2, 1.5, 0.4], [3.5, 2, 0.2]]) { const tt = t + k * beat; if (tt >= t0 && ok(tt)) I.bass(ctx, out, S(tt), R * m, d, 0.3 * iv); }
      if (!soft) {
        for (const k of [0, 2, 2.5]) { const tt = t + k * beat; if (tt >= t0 && ok(tt)) I.thump(ctx, out, S(tt), 0.32 * iv, 52); }
        for (const k of [1, 3]) { const tt = t + k * beat; if (tt >= t0 && ok(tt)) I.clap(ctx, out, S(tt), 0.07 * iv); }
      }
      for (let e = 0; e < 8; e++) { const tt = t + e * beat / 2; if (tt >= t0 && ok(tt)) I.shaker(ctx, out, S(tt), (e % 2 ? 0.03 : 0.014) * iv); }
      for (let e = 0; e < 8; e++) { const n = BMEL[(b % 4) * 8 + e]; const tt = t + e * beat / 2; if (n && tt >= t0 && ok(tt)) I.glock(ctx, out, S(tt), NOTE(n), 0.9, (soft ? 0.05 : 0.075) * iv); }
    }
  } else if (mood === 'happy' || mood === 'proud') {
    const beat = 60 / 112, bar = beat * 4;
    for (let t = t0, b = 0; t < t1; t += bar, b++) {
      const [root, ch] = PROG.happy[b % 4];
      const fifth = NOTE(root) * 1.5;
      if (ok(t)) I.bass(ctx, out, S(t), NOTE(root), 0.32, 0.32 * intensity);
      if (ok(t + beat * 2)) I.bass(ctx, out, S(t + beat * 2), fifth, 0.3, 0.26 * intensity);
      if (ok(t + beat * 2.5) && b % 2) I.bass(ctx, out, S(t + beat * 2.5), NOTE(root) * 2, 0.2, 0.18 * intensity);
      for (const k of [1, 3]) if (ok(t + beat * k)) ch.forEach(n => I.pluck(ctx, out, S(t + beat * k), NOTE(n), 0.16, 0.07 * intensity));
      for (let e = 0; e < 8; e++) { const tt = t + e * beat / 2; if (ok(tt)) I.shaker(ctx, out, S(tt), (e % 2 ? 0.035 : 0.018) * intensity); }
      for (const k of [1, 3]) if (ok(t + beat * k)) I.snap(ctx, out, S(t + beat * k), 0.06 * intensity);
      // marimba motif (call & response)
      for (let e = 0; e < 8; e++) {
        if ((b % 2 === 1 && e > 3) || r() < 0.25) continue; const tt = t + e * beat / 2;
        if (ok(tt)) I.marimba(ctx, out, S(tt), NOTE(MELODY[(b * 4 + e) % MELODY.length]), 0.3, 0.14 * intensity);
      }
      if (mood === 'proud' && ok(t)) I.pad(ctx, out, S(t), ch.map(NOTE), bar * 0.9, 0.025);
    }
  } else if (mood === 'dream') {
    const beat = 60 / 84, bar = beat * 4;
    for (let t = t0, b = 0; t < t1; t += bar, b++) {
      const [root, ch] = PROG.dream[b % 4];
      if (ok(t, bar)) I.pad(ctx, out, S(Math.max(t, from)), ch.map(NOTE), Math.min(bar, t1 - Math.max(t, from)), 0.05);
      if (ok(t)) I.bass(ctx, out, S(t), NOTE(root), 1.2, 0.26);
      for (let e = 0; e < 8; e++) { const tt = t + e * beat / 2, n = ch[[0, 1, 2, 3, 2, 1, 2, 3][e] % ch.length]; if (ok(tt)) I.glock(ctx, out, S(tt), NOTE(n) * 2, 1.2, 0.07); }
    }
  } else if (mood === 'tense') {
    if (ok(Math.max(t0, from), 1)) { const ts = Math.max(t0, from); I.pad(ctx, out, S(ts), [NOTE('D2'), NOTE('A2'), NOTE('D3')], t1 - ts, 0.05); }
    for (let t = t0 + 0.1; t < t1; t += 0.95) { if (ok(t)) I.thump(ctx, out, S(t), 0.4); if (ok(t + 0.22)) I.thump(ctx, out, S(t + 0.22), 0.25); }
  } else if (mood === 'awkward') {
    const notes = ['D3', 'C#3', 'C3', 'B2', 'Bb2', 'A2'];
    const beat = 60 / 66;
    for (let t = t0 + 0.2, k = 0; t < t1; t += beat * 2, k++) {
      if (ok(t)) I.bassoon(ctx, out, S(t), NOTE(notes[k % notes.length]), 0.26, 0.2);
      if (k % 2 === 0 && ok(t + beat)) I.pluck(ctx, out, S(t + beat), NOTE(notes[k % notes.length]) * 2, 0.12, 0.05);
    }
    const ts = Math.max(t0, from); if (t1 > ts) I.pad(ctx, out, S(ts), [NOTE('A5'), NOTE('D6')], t1 - ts, 0.008);
  } else if (mood === 'sad') {
    const beat = 60 / 60, bar = beat * 4; const mel = ['A3', 'F3', 'E3', 'D3', 'A3', 'G3', 'F3', 'E3'];
    for (let t = t0, b = 0; t < t1; t += bar, b++) {
      const [root, ch] = PROG.sad[b % 4];
      if (ok(t, bar)) I.pad(ctx, out, S(Math.max(t, from)), ch.map(NOTE), Math.min(bar, t1 - Math.max(t, from)), 0.035);
      for (let k = 0; k < 2; k++) { const tt = t + k * bar / 2; if (ok(tt)) I.cello(ctx, out, S(tt), NOTE(mel[(b * 2 + k) % mel.length]), Math.min(bar / 2, t1 - tt) * 0.95, 0.1); }
      if (ok(t)) I.bass(ctx, out, S(t), NOTE(root), 2.5, 0.2);
    }
  } else if (mood === 'sting') {
    if (ok(t0)) { I.pad(ctx, out, S(t0), [NOTE('D2'), NOTE('F2'), NOTE('A2'), NOTE('D3')], Math.max(0.5, t1 - t0), 0.08); I.thump(ctx, out, S(t0), 0.6, 45); I.cello(ctx, out, S(t0), NOTE('D2'), Math.max(0.5, t1 - t0), 0.15); }
  } else if (mood === 'lofi' || mood === 'lofiSoft') { // dark urban lo-fi hip-hop, 82 bpm, swung
    const beat = 60 / 82, bar = beat * 4, soft = mood === 'lofiSoft', iv = intensity, b0 = Math.floor(t0 / bar);
    const CH = [['A1', ['A3', 'C4', 'E4', 'G4', 'B4']], ['F1', ['F3', 'A3', 'C4', 'E4']], ['D2', ['D3', 'F3', 'A3', 'C4', 'E4']], ['E1', ['E3', 'G#3', 'B3', 'D4']]];
    for (let t = b0 * bar, b = b0; t < t1; t += bar, b++) {
      if (t + bar <= t0) continue;
      const [root, ch] = CH[b % 4];
      for (const k of [0, 2.5]) { const tt = t + k * beat; if (tt >= t0 && ok(tt)) I.keys(ctx, out, S(tt), ch.map(NOTE), k ? beat * 1.4 : beat * 2.4, (k ? 0.03 : 0.045) * iv); }
      for (const [k, d] of [[0, 1.2], [1.75, 0.5], [2.5, 1.1]]) { const tt = t + k * beat; if (tt >= t0 && ok(tt)) I.bass(ctx, out, S(tt), NOTE(root) * 2, d, 0.24 * iv); }
      if (!soft) {
        for (const k of [0, 1.75, 2.5]) { const tt = t + k * beat; if (tt >= t0 && ok(tt)) I.thump(ctx, out, S(tt), 0.36 * iv, 50); }
        for (const k of [1, 3]) { const tt = t + k * beat + 0.02; if (tt >= t0 && ok(tt)) I.snare(ctx, out, S(tt), 0.07 * iv, 170); }
        for (let e = 0; e < 8; e++) { const tt = t + e * beat / 2 + (e % 2 ? beat * 0.09 : 0); if (tt >= t0 && ok(tt)) I.hat(ctx, out, S(tt), (e % 2 ? 0.014 : 0.022) * iv); }
      }
      for (let e = 0; e < 6; e++) { const tt = t + r() * bar; if (tt >= t0 && ok(tt)) I.snap(ctx, out, S(tt), 0.012); } // vinyl crackle
    }
  } else if (mood === 'chill' || mood === 'chillSoft') { // warm, mellow lo-fi: maj7 chords, soft keys melody, lazy swung beat, 76 bpm
    const beat = 60 / 76, bar = beat * 4, soft = mood === 'chillSoft', iv = intensity, b0 = Math.floor(t0 / bar);
    const CH = [['F1', ['F3', 'A3', 'C4', 'E4', 'G4']], ['E1', ['E3', 'G3', 'B3', 'D4']], ['D1', ['D3', 'F3', 'A3', 'C4', 'E4']], ['C1', ['C3', 'E3', 'G3', 'B3', 'D4']]];
    const MEL = [['E5', 0, 'D5', 1, 'C5', 1.5, 'A4', 2.5], ['B4', 0.5, 'D5', 1.5, 'G4', 3], ['A4', 0, 'C5', 1, 'E5', 2, 'D5', 3], ['G4', 0.5, 'E4', 1.5, 'D4', 2.5]];
    for (let t = b0 * bar, b = b0; t < t1; t += bar, b++) {
      if (t + bar <= t0) continue;
      const [root, ch] = CH[b % 4];
      for (const k of [0, 2.5]) { const tt = t + k * beat; if (tt >= t0 && ok(tt)) I.keys(ctx, out, S(tt), ch.map(NOTE), k ? beat * 1.5 : beat * 2.6, (k ? 0.04 : 0.06) * iv); }
      const m = MEL[b % 4]; if (b % 8 >= 4 || !soft) for (let i = 0; i < m.length; i += 2) { const tt = t + m[i + 1] * beat + (m[i + 1] % 1 ? beat * 0.08 : 0); if (tt >= t0 && ok(tt)) I.glock(ctx, out, S(tt), NOTE(m[i]), 1.1, 0.045 * iv); }
      for (const [k, d] of [[0, 1.6], [2.5, 1.2]]) { const tt = t + k * beat; if (tt >= t0 && ok(tt)) I.bass(ctx, out, S(tt), NOTE(root) * 2, d, 0.2 * iv); }
      if (!soft) {
        for (const k of [0, 2.25]) { const tt = t + k * beat; if (tt >= t0 && ok(tt)) I.thump(ctx, out, S(tt), 0.3 * iv, 52); }
        for (const k of [1, 3]) { const tt = t + k * beat + 0.03; if (tt >= t0 && ok(tt)) I.snap(ctx, out, S(tt), 0.05 * iv); }
        for (let e = 0; e < 8; e++) { const tt = t + e * beat / 2 + (e % 2 ? beat * 0.12 : 0); if (tt >= t0 && ok(tt)) I.shaker(ctx, out, S(tt), (e % 2 ? 0.012 : 0.02) * iv); }
      }
      for (let e = 0; e < 5; e++) { const tt = t + r() * bar; if (tt >= t0 && ok(tt)) I.snap(ctx, out, S(tt), 0.008); } // vinyl crackle
    }
  } else if (mood === 'riser') { // build into the fantasy: rising noise + pitch + heartbeat
    const ts = Math.max(t0, from), d = Math.max(0.3, t1 - ts);
    if (t1 > ts) {
      const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf(ctx); n.loop = true; bp.type = 'bandpass'; bp.Q.value = 2;
      bp.frequency.setValueAtTime(300, S(ts)); bp.frequency.exponentialRampToValueAtTime(6000, S(ts) + d); g.gain.setValueAtTime(0.0001, S(ts)); g.gain.exponentialRampToValueAtTime(0.25 * intensity, S(ts) + d);
      n.connect(bp).connect(g).connect(out); n.start(S(ts)); n.stop(S(ts) + d + 0.02);
      const o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(110, S(ts)); o.frequency.exponentialRampToValueAtTime(880, S(ts) + d); og.gain.setValueAtTime(0.0001, S(ts)); og.gain.exponentialRampToValueAtTime(0.05, S(ts) + d);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800; o.connect(lp).connect(og).connect(out); o.start(S(ts)); o.stop(S(ts) + d + 0.02);
      for (let tt = t0 + 0.1; tt < t1; tt += 0.62) if (ok(tt)) { I.thump(ctx, out, S(tt), 0.45, 48); if (ok(tt + 0.16)) I.thump(ctx, out, S(tt + 0.16), 0.3, 44); }
    }
  } else if (mood === 'action' || mood === 'actionSlow') { // intense anime fight score, 152 bpm (actionSlow: half-time, for slow motion)
    const slow = mood === 'actionSlow', beat = 60 / 152 * (slow ? 2 : 1), bar = beat * 4, iv = intensity, b0 = Math.floor((t0 - (ep0 ?? 0)) / bar);
    const PR = [['D2', ['D4', 'F4', 'A4']], ['Bb1', ['D4', 'F4', 'Bb4']], ['C2', ['E4', 'G4', 'C5']], ['A1', ['C#4', 'E4', 'A4']]];
    for (let t = t0, b = 0; t < t1; t += bar, b++) {
      const [root, ch] = PR[b % 4], R = NOTE(root);
      for (let e = 0; e < 8; e++) { const tt = t + e * beat / 2; if (ok(tt)) I.sawBass(ctx, out, S(tt), R * (e % 4 === 3 ? 1.5 : 1) * 2, beat * 0.45, 0.13 * iv); }
      for (const k of [0, 0.75, 1.5, 2, 3, 3.5]) { const tt = t + k * beat; if (ok(tt)) I.taiko(ctx, out, S(tt), (k % 2 === 0 ? 0.55 : 0.35) * iv, k % 2 ? 90 : 62); }
      for (const k of [1, 3]) { const tt = t + k * beat; if (ok(tt)) I.snare(ctx, out, S(tt), 0.14 * iv, 210); }
      for (let e = 0; e < 16; e++) { const tt = t + e * beat / 4; if (ok(tt)) I.hat(ctx, out, S(tt), (e % 4 === 2 ? 0.03 : 0.015) * iv); }
      for (const k of [0, 1.5, 3]) { const tt = t + k * beat; if (ok(tt)) I.stab(ctx, out, S(tt), ch.map(NOTE), k ? 0.14 : 0.3, (k ? 0.03 : 0.05) * iv); }
      if (b % 2 === 0 && ok(t)) I.cello(ctx, out, S(t), R * 4, bar * 1.9, 0.06 * iv);
    }
  } else if (mood === 'button') { // tiny comedic ending: two soft notes
    if (ok(t0)) I.marimba(ctx, out, S(t0), NOTE('A4'), 0.4, 0.18);
    if (ok(t0 + 0.35)) I.marimba(ctx, out, S(t0 + 0.35), NOTE('D4'), 0.8, 0.2);
    if (ok(t0 + 0.35)) I.bass(ctx, out, S(t0 + 0.35), NOTE('D2'), 1.2, 0.25);
  }
}

// ---------------------------------------------------------------- SFX
export const SFX = {
  ding(ctx, out, w) { I.glock(ctx, out, w, NOTE('E6'), 1.0, 0.18); I.glock(ctx, out, w + 0.12, NOTE('B6'), 1.2, 0.15); },
  ring(ctx, out, w, dur = 2) { const seq = ['E5', 'B5', 'E6', 'G#6', 'E6', 'B5']; for (let t = 0; t < dur; t += 1.1) seq.forEach((n, i) => { if (t + i * 0.09 < dur) I.marimba(ctx, out, w + t + i * 0.09, NOTE(n), 0.25, 0.2); }); },
  scribble(ctx, out, w, dur = 1.1) {
    const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf(ctx); n.loop = true; bp.type = 'bandpass'; bp.frequency.value = 3800; bp.Q.value = 2.5;
    g.gain.setValueAtTime(0.0001, w); const r = rng(5);
    for (let t = 0; t < dur; t += 0.05) g.gain.linearRampToValueAtTime(0.015 + r() * 0.04, w + t);
    g.gain.linearRampToValueAtTime(0.0001, w + dur + 0.05);
    n.connect(bp).connect(g).connect(out); n.start(w); n.stop(w + dur + 0.1);
  },
  thunk(ctx, out, w) { I.thump(ctx, out, w, 0.7, 60); const n = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf(ctx); lp.type = 'lowpass'; lp.frequency.value = 900; env(g, w, 0.002, 0.25, 0.15); n.connect(lp).connect(g).connect(out); n.start(w); n.stop(w + 0.3); },
  whoosh(ctx, out, w, dur = 0.55) {
    const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf(ctx); bp.type = 'bandpass'; bp.Q.value = 1.5;
    bp.frequency.setValueAtTime(300, w); bp.frequency.exponentialRampToValueAtTime(3500, w + dur * 0.6); bp.frequency.exponentialRampToValueAtTime(800, w + dur);
    g.gain.setValueAtTime(0.0001, w); g.gain.exponentialRampToValueAtTime(0.35, w + dur * 0.55); g.gain.exponentialRampToValueAtTime(0.0001, w + dur);
    n.connect(bp).connect(g).connect(out); n.start(w); n.stop(w + dur + 0.05);
  },
  gulp(ctx, out, w) { for (const [d, f0, f1] of [[0, 240, 120], [0.11, 180, 90]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(f0, w + d); o.frequency.exponentialRampToValueAtTime(f1, w + d + 0.09); env(g, w + d, 0.005, 0.25, 0.1); o.connect(g).connect(out); o.start(w + d); o.stop(w + d + 0.15); } },
  hangup(ctx, out, w) { for (const [d, f] of [[0, 620], [0.16, 480], [0.32, 380]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f; env(g, w + d, 0.005, 0.08, 0.12); o.connect(g).connect(out); o.start(w + d); o.stop(w + d + 0.2); } },
  pickup(ctx, out, w) { const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf(ctx); bp.type = 'bandpass'; bp.frequency.value = 1500; env(g, w, 0.002, 0.15, 0.05); n.connect(bp).connect(g).connect(out); n.start(w); n.stop(w + 0.1); },
  handshake(ctx, out, w, dur = 1.4) { for (let t = 0; t < dur; t += 0.42) { const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf(ctx); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 0.8; env(g, w + t, 0.02, 0.12, 0.15); n.connect(bp).connect(g).connect(out); n.start(w + t, t); n.stop(w + t + 0.25); } },
  tick(ctx, out, w, dur = 2) { for (let t = 0; t < dur; t += 1) { I.snap(ctx, out, w + t, 0.05); } },
  sparkle(ctx, out, w) { ['C6', 'E6', 'G6', 'C7'].forEach((n, i) => I.glock(ctx, out, w + i * 0.06, NOTE(n), 0.9, 0.06)); },
  scratch(ctx, out, w) { // soft "music stops" tape-stop
    const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(220, w); o.frequency.exponentialRampToValueAtTime(40, w + 0.45);
    lp.type = 'lowpass'; lp.frequency.value = 900; env(g, w, 0.01, 0.1, 0.45); o.connect(lp).connect(g).connect(out); o.start(w); o.stop(w + 0.5);
  },
  horn(ctx, out, w) { for (const f of [392, 494]) { const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'square'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = 1200; env(g, w, 0.01, 0.025, 0.35); o.connect(lp).connect(g).connect(out); o.start(w); o.stop(w + 0.45); } },
  bird(ctx, out, w) { for (let i = 0; i < 3; i++) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(3200, w + i * 0.12); o.frequency.exponentialRampToValueAtTime(4800, w + i * 0.12 + 0.06); env(g, w + i * 0.12, 0.005, 0.02, 0.06); o.connect(g).connect(out); o.start(w + i * 0.12); o.stop(w + i * 0.12 + 0.1); } },
};

Object.assign(SFX, {
  engine(ctx, out, w, dur = 3) { // engine rumble that winds down as the car stops
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o2.type = 'square';
    o.frequency.setValueAtTime(62, w); o.frequency.linearRampToValueAtTime(38, w + dur); o2.frequency.setValueAtTime(31, w); o2.frequency.linearRampToValueAtTime(19, w + dur);
    lp.type = 'lowpass'; lp.frequency.value = 260; g.gain.setValueAtTime(0.0001, w); g.gain.linearRampToValueAtTime(0.09, w + 0.3); g.gain.setValueAtTime(0.09, w + dur * 0.7); g.gain.linearRampToValueAtTime(0.0001, w + dur + 0.4);
    o.connect(lp); o2.connect(lp); lp.connect(g).connect(out); o.start(w); o2.start(w); o.stop(w + dur + 0.5); o2.stop(w + dur + 0.5);
    const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g2 = ctx.createGain(); n.buffer = noiseBuf(ctx); n.loop = true; bp.type = 'bandpass'; bp.frequency.value = 500; bp.Q.value = 0.7;
    g2.gain.setValueAtTime(0.0001, w); g2.gain.linearRampToValueAtTime(0.05, w + 0.3); g2.gain.linearRampToValueAtTime(0.0001, w + dur); n.connect(bp).connect(g2).connect(out); n.start(w); n.stop(w + dur + 0.1);
  },
  cardoor(ctx, out, w) { I.thump(ctx, out, w, 0.55, 70); const n = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf(ctx); lp.type = 'lowpass'; lp.frequency.value = 1400; env(g, w, 0.002, 0.3, 0.12); n.connect(lp).connect(g).connect(out); n.start(w); n.stop(w + 0.25); I.snap(ctx, out, w + 0.03, 0.06); },
  crickets(ctx, out, w, dur = 4) { const r = rng(11); for (let t = 0; t < dur; t += 0.42 + r() * 0.3) for (let k = 0; k < 3; k++) { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 4300 + r() * 300; env(g, w + t + k * 0.045, 0.004, 0.012, 0.03); o.connect(g).connect(out); o.start(w + t + k * 0.045); o.stop(w + t + k * 0.045 + 0.06); } },
  dog(ctx, out, w) { for (const d of [0, 0.32]) { const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(420, w + d); o.frequency.exponentialRampToValueAtTime(230, w + d + 0.12); lp.type = 'lowpass'; lp.frequency.value = 1500; env(g, w + d, 0.005, 0.03, 0.12); o.connect(lp).connect(g).connect(out); o.start(w + d); o.stop(w + d + 0.2); } },
  paper(ctx, out, w) { const n = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf(ctx); hp.type = 'highpass'; hp.frequency.value = 2500; g.gain.setValueAtTime(0.0001, w); const r = rng(4); for (let t = 0; t < 0.35; t += 0.03) g.gain.linearRampToValueAtTime(0.02 + r() * 0.06, w + t); g.gain.linearRampToValueAtTime(0.0001, w + 0.4); n.connect(hp).connect(g).connect(out); n.start(w); n.stop(w + 0.45); },
  sip(ctx, out, w) { const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf(ctx); bp.type = 'bandpass'; bp.frequency.setValueAtTime(900, w); bp.frequency.linearRampToValueAtTime(1600, w + 0.3); bp.Q.value = 4; env(g, w, 0.05, 0.05, 0.25); n.connect(bp).connect(g).connect(out); n.start(w); n.stop(w + 0.4); },
  brake(ctx, out, w) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(2300, w); o.frequency.linearRampToValueAtTime(2050, w + 0.35); env(g, w, 0.04, 0.012, 0.3); o.connect(g).connect(out); o.start(w); o.stop(w + 0.45); },
  pillow(ctx, out, w) { const n = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf(ctx); lp.type = 'lowpass'; lp.frequency.value = 600; env(g, w, 0.01, 0.25, 0.2); n.connect(lp).connect(g).connect(out); n.start(w); n.stop(w + 0.3); },
});

Object.assign(SFX, {
  step(ctx, out, w, dur = 2, rate = 0.5) { // wet footsteps
    for (let t = 0; t < dur; t += rate) {
      I.thump(ctx, out, w + t, 0.12, 80);
      const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf(ctx); bp.type = 'bandpass'; bp.frequency.value = 3000 + (t * 1000) % 900; bp.Q.value = 0.8;
      env(g, w + t + 0.01, 0.004, 0.05, 0.11); n.connect(bp).connect(g).connect(out); n.start(w + t, (t * 3.3) % 1.5); n.stop(w + t + 0.2);
    }
  },
  carpass(ctx, out, w, dur = 3) {
    const n = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = brownBuf(ctx); n.loop = true; lp.type = 'lowpass'; lp.frequency.setValueAtTime(300, w); lp.frequency.linearRampToValueAtTime(1200, w + dur * 0.5); lp.frequency.linearRampToValueAtTime(250, w + dur);
    g.gain.setValueAtTime(0.0001, w); g.gain.exponentialRampToValueAtTime(0.18, w + dur * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, w + dur); n.connect(lp).connect(g).connect(out); n.start(w); n.stop(w + dur + 0.05);
    const h = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), hg = ctx.createGain(); h.buffer = noiseBuf(ctx); h.loop = true; hp.type = 'highpass'; hp.frequency.value = 3000; hg.gain.setValueAtTime(0.0001, w); hg.gain.exponentialRampToValueAtTime(0.03, w + dur * 0.5); hg.gain.exponentialRampToValueAtTime(0.0001, w + dur); h.connect(hp).connect(hg).connect(out); h.start(w); h.stop(w + dur + 0.05);
  },
  phonesOff(ctx, out, w) {
    const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf(ctx); bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = 1; g.gain.setValueAtTime(0.0001, w); g.gain.linearRampToValueAtTime(0.06, w + 0.06); g.gain.linearRampToValueAtTime(0.0001, w + 0.25); n.connect(bp).connect(g).connect(out); n.start(w); n.stop(w + 0.3);
    I.snap(ctx, out, w + 0.22, 0.06);
  },
  swish(ctx, out, w) { SFX.whoosh(ctx, out, w, 0.22); },
  hit(ctx, out, w) { I.thump(ctx, out, w, 0.8, 85); I.snap(ctx, out, w, 0.25); const n = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf(ctx); lp.type = 'lowpass'; lp.frequency.value = 2400; env(g, w, 0.001, 0.4, 0.09); n.connect(lp).connect(g).connect(out); n.start(w, (w * 3) % 1.5); n.stop(w + 0.15); },
  bigHit(ctx, out, w) { SFX.hit(ctx, out, w); I.thump(ctx, out, w + 0.01, 0.9, 42); const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(90, w); o.frequency.exponentialRampToValueAtTime(28, w + 0.9); env(g, w, 0.003, 0.5, 0.9); o.connect(g).connect(out); o.start(w); o.stop(w + 1); },
  boom(ctx, out, w) { // deep cinematic impact with a long tail
    const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.setValueAtTime(70, w); o.frequency.exponentialRampToValueAtTime(22, w + 2.2); env(g, w, 0.005, 0.9, 2.4); o.connect(g).connect(out); o.start(w); o.stop(w + 2.6);
    const n = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), ng = ctx.createGain(); n.buffer = brownBuf(ctx); lp.type = 'lowpass'; lp.frequency.setValueAtTime(1800, w); lp.frequency.exponentialRampToValueAtTime(120, w + 2); env(ng, w, 0.002, 0.6, 2.2); n.connect(lp).connect(ng).connect(out); n.start(w); n.stop(w + 2.4);
    I.snap(ctx, out, w, 0.3);
  },
  thud(ctx, out, w) { I.thump(ctx, out, w, 0.7, 58); const n = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noiseBuf(ctx); lp.type = 'lowpass'; lp.frequency.value = 600; env(g, w, 0.002, 0.3, 0.2); n.connect(lp).connect(g).connect(out); n.start(w); n.stop(w + 0.3); },
  wind(ctx, out, w, dur = 2) {
    const n = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain(); n.buffer = noiseBuf(ctx); n.loop = true; bp.type = 'bandpass'; bp.frequency.value = 700; bp.Q.value = 1.4;
    lfo.frequency.value = 0.7; lg.gain.value = 350; lfo.connect(lg).connect(bp.frequency); g.gain.setValueAtTime(0.0001, w); g.gain.linearRampToValueAtTime(0.13, w + 0.4); g.gain.setValueAtTime(0.13, w + dur - 0.4); g.gain.linearRampToValueAtTime(0.0001, w + dur);
    n.connect(bp).connect(g).connect(out); n.start(w); n.stop(w + dur + 0.05); lfo.start(w); lfo.stop(w + dur + 0.05);
  },
  heartbeat(ctx, out, w, dur = 2) { for (let t = 0; t < dur; t += 0.8) { I.thump(ctx, out, w + t, 0.5, 45); I.thump(ctx, out, w + t + 0.17, 0.32, 42); } },
  tzzt(ctx, out, w) { const o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = 120; lp.type = 'lowpass'; lp.frequency.value = 2400; g.gain.setValueAtTime(0.0001, w); for (let k = 0; k < 6; k++) { g.gain.setValueAtTime(k % 2 ? 0.0001 : 0.05, w + k * 0.05); } g.gain.setValueAtTime(0.03, w + 0.3); g.gain.linearRampToValueAtTime(0.0001, w + 0.6); o.connect(lp).connect(g).connect(out); o.start(w); o.stop(w + 0.65); },
});

const AMB = {
  night: { lp: 220, gain: 0.05 }, living: { lp: 400, gain: 0.03 },
  city: { lp: 320, gain: 0.09 }, rain: { lp: 9000, hp: 3500, gain: 0.035, white: true }, fantasy: { lp: 120, gain: 0.12 },
  office: { lp: 500, gain: 0.05 }, showroom: { lp: 900, gain: 0.05 }, street: { lp: 260, gain: 0.12 }, car: { lp: 180, gain: 0.08 },
};

// voice envelope (for lip-sync), 60 samples per second
export function envelope(buf) {
  const d = buf.getChannelData(0), hop = Math.floor(buf.sampleRate / 60), out = new Float32Array(Math.ceil(d.length / hop)); let mx = 0;
  for (let i = 0; i < out.length; i++) { let s = 0; for (let j = i * hop; j < Math.min(d.length, (i + 1) * hop); j++) s += d[j] * d[j]; out[i] = Math.sqrt(s / hop); mx = Math.max(mx, out[i]); }
  for (let i = 0; i < out.length; i++) out[i] = Math.min(1, out[i] / (mx * 0.7));
  return out;
}

// schedule the whole soundtrack from timeline time `from`, mapped to ctx time `at`
export function scheduleAll(ctx, ep, voices, from = 0, at = ctx.currentTime + 0.05) {
  const master = ctx.createDynamicsCompressor(); master.threshold.value = -14; master.ratio.value = 3; master.attack.value = 0.01; master.release.value = 0.2;
  const mg = ctx.createGain(); mg.gain.value = 0.9; master.connect(mg).connect(ctx.destination);
  const rev = ctx.createConvolver(); rev.buffer = impulse(ctx); const rg = ctx.createGain(); rg.gain.value = 0.22; rev.connect(rg).connect(master);
  const music = ctx.createGain(); music.gain.value = 0.0001; music.connect(master); music.connect(rev);
  const gen = ctx.createGain(); gen.gain.value = 1; gen.connect(music);
  const sfx = ctx.createGain(); sfx.gain.value = 0.9; sfx.connect(master); const sfxRev = ctx.createGain(); sfxRev.gain.value = 0.25; sfx.connect(sfxRev).connect(rev);
  const voice = ctx.createGain(); voice.gain.value = 1.0; voice.connect(master); const vr = ctx.createGain(); vr.gain.value = 0.12; voice.connect(vr).connect(rev);
  const S = t => at + (t - from);
  const dur = ep.duration;
  // music segments + ducking
  const mus = ep.music;
  const mvol = ep.musicVol ?? 0.55, duck = ep.duck ?? 0.42;
  music.gain.setValueAtTime(mvol, S(Math.max(from, 0)));
  for (let i = 0; i < mus.length; i++) {
    const m = mus[i], t1 = i + 1 < mus.length ? mus[i + 1].t : dur;
    if (t1 <= from) continue;
    scheduleMood(ctx, gen, m.mood, m.t, t1, at, from, m.intensity ?? 1, m.t);
  }
  for (const L of ep.lines) {
    const d = voices[L.id]?.buffer?.duration ?? L.dur ?? 1.5; const a = L.t, b = L.t + d;
    if (b < from) continue;
    music.gain.setTargetAtTime(mvol * duck, S(Math.max(from, a - 0.1)), 0.06);
    music.gain.setTargetAtTime(mvol, S(Math.max(from, b + 0.05)), 0.25);
  }
  // external music files (episode `tracks`): mixed on the music bus (ducked under voices), optionally replacing the score
  for (const tr of ep.musicTracks ?? []) {
    const buf = ep.trackBufsFor?.(ctx)?.[tr.file] ?? ep.trackBufs?.[tr.file]; if (!buf) continue;
    const t0 = tr.at ?? ep.shotT?.[tr.from] ?? 0, off = tr.offset ?? 0;
    const t1 = Math.min(dur, tr.to !== undefined ? (typeof tr.to === 'number' ? tr.to : ep.shotT?.[tr.to] ?? dur) : t0 + (tr.dur ?? buf.duration - off));
    if (t1 <= from) continue;
    const fi = tr.fadeIn ?? 0.3, fo = tr.fadeOut ?? 0.8, v = tr.vol ?? 0.9;
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = !!tr.loop; const g = ctx.createGain();
    const a = Math.max(t0, from); g.gain.setValueAtTime(0.0001, S(a)); g.gain.linearRampToValueAtTime(v, S(Math.max(a, t0 + fi)) + 0.001); g.gain.setValueAtTime(v, S(Math.max(a, t1 - fo))); g.gain.linearRampToValueAtTime(0.0001, S(t1));
    src.connect(g).connect(tr.duck === false ? master : music); src.start(S(a), off + (a - t0)); src.stop(S(t1) + 0.05);
    if (tr.replace) { gen.gain.setValueAtTime(1, S(a)); gen.gain.linearRampToValueAtTime(0.0001, S(a) + fi); gen.gain.setValueAtTime(0.0001, S(t1) - fo); gen.gain.linearRampToValueAtTime(1, S(t1)); }
  }
  // sfx
  for (const e of ep.sfx) if (e.t >= from - 0.01 && SFX[e.name]) SFX[e.name](ctx, sfx, S(Math.max(e.t, from)), e.dur);
  // ambience beds by set
  let prev = null;
  for (const sh of ep.shots) {
    const a = Math.max(sh.t, from), b = sh.t + sh.dur; if (b <= from) continue;
    for (const kind of String(sh.amb ?? sh.set).split('+')) {
    const A = AMB[kind]; if (!A) continue;
    const n = ctx.createBufferSource(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = A.white ? noiseBuf(ctx) : brownBuf(ctx); n.loop = true; lp.type = 'lowpass'; lp.frequency.value = A.lp;
    let node = n; if (A.hp) { const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = A.hp; n.connect(hp); node = hp; }
    g.gain.setValueAtTime(0.0001, S(a)); g.gain.linearRampToValueAtTime(A.gain, S(a) + 0.05); g.gain.setValueAtTime(A.gain, S(b) - 0.05); g.gain.linearRampToValueAtTime(0.0001, S(b));
    node.connect(lp).connect(g).connect(sfx); n.start(S(a), (a * 1.7) % (A.white ? 1.5 : 3)); n.stop(S(b) + 0.05);
    }
  }
  // dialogue
  for (const L of ep.lines) {
    const v = voices[L.id]; if (!v?.buffer) continue;
    const d = v.buffer.duration; if (L.t + d <= from) continue;
    const src = ctx.createBufferSource(); src.buffer = v.buffer;
    let node = src;
    if (L.phone) { const hp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), sh2 = ctx.createWaveShaper(); hp.type = 'highpass'; hp.frequency.value = 380; lp.type = 'lowpass'; lp.frequency.value = 3200; const c = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; c[i] = Math.tanh(x * 2.2) * 0.8; } sh2.curve = c; node.connect(hp); hp.connect(lp); lp.connect(sh2); node = sh2; }
    if (L.inner) { const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; const ir = ctx.createGain(); ir.gain.value = 0.55; node.connect(lp); lp.connect(ir).connect(rev); node = lp; }
    const g = ctx.createGain(); g.gain.value = L.gain ?? 1; node.connect(g).connect(voice);
    const off = Math.max(0, from - L.t); src.start(S(Math.max(L.t, from)), off);
  }
  return { master: mg };
}

export async function renderOffline(ep, voiceData, sampleRate = 48000) {
  const ctx = new OfflineAudioContext(2, Math.ceil(ep.duration * sampleRate), sampleRate);
  const voices = {};
  for (const id in voiceData) voices[id] = { buffer: await ctx.decodeAudioData(voiceData[id].slice(0)) };
  const tb = {}; for (const f in ep.trackData ?? {}) tb[f] = await ctx.decodeAudioData(ep.trackData[f].slice(0));
  ep = { ...ep, trackBufs: tb };
  scheduleAll(ctx, ep, voices, 0, 0);
  const buf = await ctx.startRendering();
  return wav(buf);
}
function wav(buf) {
  const n = buf.length, ch = buf.numberOfChannels, out = new DataView(new ArrayBuffer(44 + n * ch * 2));
  const ws = (o, s) => { for (let i = 0; i < s.length; i++) out.setUint8(o + i, s.charCodeAt(i)); };
  ws(0, 'RIFF'); out.setUint32(4, 36 + n * ch * 2, true); ws(8, 'WAVE'); ws(12, 'fmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, ch, true);
  out.setUint32(24, buf.sampleRate, true); out.setUint32(28, buf.sampleRate * ch * 2, true); out.setUint16(32, ch * 2, true); out.setUint16(34, 16, true); ws(36, 'data'); out.setUint32(40, n * ch * 2, true);
  const cs = [...Array(ch)].map((_, c) => buf.getChannelData(c)); let o = 44;
  for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const v = Math.max(-1, Math.min(1, cs[c][i])); out.setInt16(o, v * 32767, true); o += 2; }
  return new Uint8Array(out.buffer);
}
