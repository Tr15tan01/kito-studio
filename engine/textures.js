// Procedural textures (canvas). Everything is generated in code: no image files.
import * as THREE from 'three';

// deterministic RNG so every render is identical
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

export function tex(c, { repeat = [1, 1], srgb = true, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso; t.needsUpdate = true; return t;
}

// value-noise field helper
function noiseFill(ctx, w, h, r, base, amp, size = 1, alpha = 1) {
  const img = ctx.getImageData(0, 0, w, h), d = img.data;
  for (let y = 0; y < h; y += size) for (let x = 0; x < w; x += size) {
    const n = (r() - 0.5) * amp;
    for (let yy = 0; yy < size && y + yy < h; yy++) for (let xx = 0; xx < size && x + xx < w; xx++) {
      const i = ((y + yy) * w + (x + xx)) * 4;
      d[i] = Math.max(0, Math.min(255, d[i] + n * alpha)); d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n * alpha)); d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n * alpha));
    }
  }
  ctx.putImageData(img, 0, 0);
}

// height canvas -> normal map texture
export function normalFromHeight(hc, strength = 2, repeat = [1, 1]) {
  const w = hc.width, h = hc.height, src = hc.getContext('2d').getImageData(0, 0, w, h).data;
  const out = canvas(w, h), octx = out.getContext('2d'), img = octx.createImageData(w, h), d = img.data;
  const H = (x, y) => src[(((y + h) % h) * w + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const dx = (H(x + 1, y) - H(x - 1, y)) * strength, dy = (H(x, y + 1) - H(x, y - 1)) * strength;
    const l = Math.hypot(dx, dy, 1), i = (y * w + x) * 4;
    d[i] = (-dx / l * 0.5 + 0.5) * 255; d[i + 1] = (dy / l * 0.5 + 0.5) * 255; d[i + 2] = (1 / l * 0.5 + 0.5) * 255; d[i + 3] = 255;
  }
  octx.putImageData(img, 0, 0);
  return tex(out, { repeat, srgb: false });
}

export function fabric(color = '#f2b705', seed = 3) {
  const w = 256, c = canvas(w, w), x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = color; x.fillRect(0, 0, w, w);
  noiseFill(x, w, w, r, 0, 18, 1);
  const hc = canvas(w, w), hx = hc.getContext('2d'); hx.fillStyle = '#808080'; hx.fillRect(0, 0, w, w);
  for (let i = 0; i < w; i += 4) { hx.fillStyle = i % 8 ? '#9a9a9a' : '#6a6a6a'; hx.fillRect(0, i, w, 2); hx.fillStyle = i % 8 ? 'rgba(70,70,70,.5)' : 'rgba(170,170,170,.5)'; hx.fillRect(i, 0, 2, w); }
  noiseFill(hx, w, w, r, 0, 40, 2);
  return { map: tex(c, { repeat: [6, 6] }), normalMap: normalFromHeight(hc, 3, [6, 6]) };
}

export function skin(base = '#c98d6b', opts = {}) {
  const { stubble = 0, blush = 0.25, seed = 7, age = 0.3 } = opts;
  const W = 1024, H = 512, c = canvas(W, H), x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = base; x.fillRect(0, 0, W, H);
  // face front is u=0.25 on a three.js sphere
  const fx = W * 0.25;
  const blob = (cx, cy, rx, ry, col) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, rx); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.save(); x.translate(cx, cy); x.scale(1, ry / rx); x.translate(-cx, -cy); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, rx, 0, 7); x.fill(); x.restore(); };
  blob(fx - 70, H * 0.58, 70, 50, `rgba(215,90,80,${blush})`);
  blob(fx + 70, H * 0.58, 70, 50, `rgba(215,90,80,${blush})`);
  blob(fx, H * 0.54, 40, 40, `rgba(210,95,85,${blush * 1.2})`);
  blob(fx, H * 0.3, 160, 60, `rgba(255,230,200,0.12)`); // forehead sheen
  blob(fx - 50, H * 0.47, 34, 18, `rgba(90,50,60,${0.10 + age * 0.15})`); // under-eye
  blob(fx + 50, H * 0.47, 34, 18, `rgba(90,50,60,${0.10 + age * 0.15})`);
  noiseFill(x, W, H, r, 0, 10, 2);
  if (stubble > 0) {
    // soft 5-o'clock shadow + very fine dots
    blob(fx, H * 0.76, 150, 60, `rgba(70,70,90,${0.2 * stubble})`);
    blob(fx, H * 0.66, 60, 18, `rgba(70,70,90,${0.16 * stubble})`);
    for (let i = 0; i < 9000 * stubble; i++) {
      const a = (r() - 0.5) * 2, u = fx + a * 150, v = H * (0.64 + r() * 0.2);
      if (v < H * (0.63 + 0.07 * a * a)) continue;
      x.fillStyle = `rgba(35,28,30,${0.08 + r() * 0.12})`; x.fillRect(u, v, 1, 1);
    }
  }
  return tex(c);
}

export function hair(color = '#1d1612', seed = 11) {
  const W = 512, H = 256, c = canvas(W, H), x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = color; x.fillRect(0, 0, W, H);
  const hc = canvas(W, H), hx = hc.getContext('2d'); hx.fillStyle = '#777'; hx.fillRect(0, 0, W, H);
  for (let i = 0; i < 5000; i++) {
    const px = r() * W, py = r() * H, l = 6 + r() * 16, a = Math.PI / 2 + (r() - 0.5) * 0.5;
    const s = r(); x.strokeStyle = s > 0.5 ? 'rgba(255,240,220,.045)' : 'rgba(0,0,0,.12)'; x.lineWidth = 1;
    x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke();
    hx.strokeStyle = s > 0.5 ? '#bbb' : '#333'; hx.beginPath(); hx.moveTo(px, py); hx.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); hx.stroke();
  }
  return { map: tex(c), normalMap: normalFromHeight(hc, 1.6) };
}

export function eye(iris = '#4a2e1a', seed = 5) {
  const W = 512, H = 256, c = canvas(W, H), x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = '#f4efe9'; x.fillRect(0, 0, W, H);
  // veins & edge shading
  const g0 = x.createLinearGradient(0, 0, W, 0); g0.addColorStop(0, 'rgba(200,120,120,.25)'); g0.addColorStop(0.25, 'rgba(0,0,0,0)'); g0.addColorStop(0.5, 'rgba(200,120,120,.25)'); x.fillStyle = g0; x.fillRect(0, 0, W, H);
  const cx = W * 0.25, cy = H * 0.5, R = 40;
  const g = x.createRadialGradient(cx, cy, 6, cx, cy, R);
  g.addColorStop(0, '#000'); g.addColorStop(0.32, '#050302'); g.addColorStop(0.36, iris); g.addColorStop(0.8, iris); g.addColorStop(0.95, '#120a05'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.save(); x.translate(cx, cy); x.scale(1, 2); x.beginPath(); x.arc(0, 0, R, 0, 7); x.restore(); x.fill();
  x.save(); x.translate(cx, cy); x.scale(1, 2);
  for (let i = 0; i < 90; i++) { const a = r() * 7; x.strokeStyle = `rgba(${r() > .5 ? '200,150,90' : '20,10,5'},.35)`; x.beginPath(); x.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); x.lineTo(Math.cos(a) * 36, Math.sin(a) * 36); x.stroke(); }
  x.restore();
  return tex(c, { aniso: 4 });
}

export function wood(c1 = '#6b4226', c2 = '#4a2b17', seed = 21, rep = [1, 1]) {
  const W = 512, H = 512, c = canvas(W, H), x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = c1; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 220; i++) {
    const y0 = r() * H; x.strokeStyle = i % 3 ? `rgba(0,0,0,${0.05 + r() * 0.1})` : c2; x.globalAlpha = i % 3 ? 1 : 0.25; x.lineWidth = 1 + r() * 3;
    x.beginPath(); for (let px = 0; px <= W; px += 16) x.lineTo(px, y0 + Math.sin(px * 0.01 + i) * 6 + Math.sin(px * 0.043 + i * 2) * 2); x.stroke();
  }
  x.globalAlpha = 1; noiseFill(x, W, H, r, 0, 12, 2);
  return tex(c, { repeat: rep });
}

export function plaster(color = '#e9e2d6', seed = 31, rep = [2, 2]) {
  const W = 512, c = canvas(W, W), x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = color; x.fillRect(0, 0, W, W); noiseFill(x, W, W, r, 0, 10, 4); noiseFill(x, W, W, r, 0, 6, 1);
  return tex(c, { repeat: rep });
}

export function carpet(color = '#5b6470', seed = 41, rep = [6, 6]) {
  const W = 256, c = canvas(W, W), x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = color; x.fillRect(0, 0, W, W); noiseFill(x, W, W, r, 0, 40, 1); noiseFill(x, W, W, r, 0, 14, 8);
  return tex(c, { repeat: rep });
}

export function tiles(color = '#d9d6d0', grout = '#b8b3aa', n = 4, seed = 51, rep = [8, 8]) {
  const W = 512, c = canvas(W, W), x = c.getContext('2d'), r = rng(seed), s = W / n;
  x.fillStyle = grout; x.fillRect(0, 0, W, W);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = Math.floor((r() - 0.5) * 12); x.fillStyle = color; x.fillRect(i * s + 2, j * s + 2, s - 4, s - 4); x.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${Math.abs(v) / 120})`; x.fillRect(i * s + 2, j * s + 2, s - 4, s - 4); }
  noiseFill(x, W, W, r, 0, 8, 2);
  return tex(c, { repeat: rep });
}

export function asphalt(seed = 61, rep = [4, 30]) {
  const W = 512, c = canvas(W, W), x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = '#3b3b3d'; x.fillRect(0, 0, W, W); noiseFill(x, W, W, r, 0, 50, 1); noiseFill(x, W, W, r, 0, 16, 16);
  return tex(c, { repeat: rep });
}

export function leather(color = '#2a2522', seed = 71, rep = [3, 3]) {
  const W = 256, c = canvas(W, W), x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = color; x.fillRect(0, 0, W, W); noiseFill(x, W, W, r, 0, 14, 1);
  const hc = canvas(W, W), hx = hc.getContext('2d'); hx.fillStyle = '#888'; hx.fillRect(0, 0, W, W);
  for (let i = 0; i < 900; i++) { hx.fillStyle = r() > .5 ? '#666' : '#aaa'; hx.beginPath(); hx.arc(r() * W, r() * W, 1 + r() * 3, 0, 7); hx.fill(); }
  return { map: tex(c, { repeat: rep }), normalMap: normalFromHeight(hc, 1.5, rep) };
}

// a facade texture: pastel Tbilisi-style houses with windows and wooden balconies
export function facade(seed = 81, wall = '#d9b48f', floors = 4, cols = 4, opts = {}) {
  const W = 512, H = 512, c = canvas(W, H), x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = wall; x.fillRect(0, 0, W, H); noiseFill(x, W, H, r, 0, 14, 3);
  const fh = H / floors, cw = W / cols;
  for (let f = 0; f < floors; f++) for (let k = 0; k < cols; k++) {
    const wx = k * cw + cw * 0.25, wy = f * fh + fh * 0.2, ww = cw * 0.5, wh = fh * 0.55;
    x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(wx - 4, wy - 4, ww + 8, wh + 8);
    const lit = r() < (opts.lit ?? 0.25);
    const g = x.createLinearGradient(0, wy, 0, wy + wh); g.addColorStop(0, lit ? '#ffe2a8' : '#6d8aa3'); g.addColorStop(1, lit ? '#f2b05a' : '#2c3d4d');
    x.fillStyle = g; x.fillRect(wx, wy, ww, wh);
    x.fillStyle = '#efe9df'; x.fillRect(wx + ww / 2 - 2, wy, 4, wh); x.fillRect(wx, wy + wh * 0.4, ww, 4);
    if (opts.arch) { x.fillStyle = wall; x.beginPath(); x.moveTo(wx - 4, wy - 4); x.lineTo(wx + ww + 4, wy - 4); x.lineTo(wx + ww + 4, wy + 10); x.quadraticCurveTo(wx + ww / 2, wy - 18, wx - 4, wy + 10); x.fill(); }
  }
  if (opts.balcony) for (let f = 1; f < floors; f++) {
    const by = f * fh + fh * 0.62; x.fillStyle = '#6b4a2e'; x.fillRect(W * 0.05, by, W * 0.9, fh * 0.38);
    x.fillStyle = '#8a6440'; for (let i = 0; i < 60; i++) x.fillRect(W * 0.05 + i * W * 0.015, by + 6, 3, fh * 0.32);
    x.fillStyle = '#4b331f'; x.fillRect(W * 0.05, by, W * 0.9, 6);
  }
  return tex(c);
}

// gradient sky with optional hills / city silhouette (painted backdrop)
export function backdrop({ top = '#7fb2e5', mid = '#f5d7a8', bottom = '#f0b27a', hills = true, city = true, seed = 91, sun = null, tower = true } = {}) {
  const W = 2048, H = 1024, c = canvas(W, H), x = c.getContext('2d'), r = rng(seed);
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(0.62, mid); g.addColorStop(1, bottom);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  if (sun) { const sg = x.createRadialGradient(sun[0] * W, sun[1] * H, 0, sun[0] * W, sun[1] * H, 300); sg.addColorStop(0, 'rgba(255,250,225,1)'); sg.addColorStop(0.08, 'rgba(255,240,200,.9)'); sg.addColorStop(1, 'rgba(255,200,140,0)'); x.fillStyle = sg; x.fillRect(0, 0, W, H); }
  for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(255,255,255,.18)'; const cx = r() * W, cy = H * (0.1 + r() * 0.3); for (let k = 0; k < 7; k++) { x.beginPath(); x.ellipse(cx + k * 40 - 120, cy + Math.sin(k) * 10, 90 + r() * 60, 18 + r() * 10, 0, 0, 7); x.fill(); } }
  if (hills) {
    for (let layer = 0; layer < 3; layer++) {
      const base = H * (0.55 + layer * 0.07), col = ['#9fb3b8', '#7f948f', '#62786b'][layer];
      x.fillStyle = col; x.beginPath(); x.moveTo(0, H);
      for (let px = 0; px <= W; px += 20) x.lineTo(px, base - Math.sin(px * 0.002 + layer * 2) * 70 - Math.sin(px * 0.007 + layer) * 25);
      x.lineTo(W, H); x.fill();
    }
    if (tower) { // TV tower silhouette on the ridge
      const tx = W * 0.72, ty = H * 0.47; x.strokeStyle = '#596a66'; x.lineWidth = 6;
      x.beginPath(); x.moveTo(tx - 30, ty + 60); x.lineTo(tx, ty - 150); x.lineTo(tx + 30, ty + 60); x.stroke();
      x.lineWidth = 3; for (let k = 0; k < 6; k++) { x.beginPath(); x.moveTo(tx - 25 + k * 4, ty + 40 - k * 30); x.lineTo(tx + 25 - k * 4, ty + 40 - k * 30); x.stroke(); }
      x.beginPath(); x.moveTo(tx, ty - 150); x.lineTo(tx, ty - 220); x.stroke();
    }
  }
  if (city) {
    for (let i = 0; i < 260; i++) {
      const bx = r() * W, bw = 20 + r() * 50, bh = 20 + r() * 70, by = H * (0.74 + r() * 0.16);
      const pal = ['#e7cfa9', '#d9a67c', '#efe3cf', '#c88f6b', '#bfc7c1', '#e1b98e'];
      x.fillStyle = pal[Math.floor(r() * pal.length)]; x.fillRect(bx, by - bh, bw, bh + 200);
      x.fillStyle = 'rgba(150,60,40,.85)'; x.beginPath(); x.moveTo(bx - 3, by - bh); x.lineTo(bx + bw / 2, by - bh - 12); x.lineTo(bx + bw + 3, by - bh); x.fill();
      x.fillStyle = 'rgba(60,70,80,.5)'; for (let k = 0; k < 3; k++) x.fillRect(bx + 4 + k * (bw / 3), by - bh + 8, 5, 7);
    }
    x.fillStyle = 'rgba(255,230,200,.18)'; x.fillRect(0, H * 0.7, W, H * 0.3);
  }
  return tex(c);
}

// text on a canvas: for signs, documents, phone screens
export function label(w, h, draw) { const c = canvas(w, h); draw(c.getContext('2d'), w, h); return { canvas: c, texture: tex(c) }; }
