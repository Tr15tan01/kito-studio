// frame-exact renderer: node render.js <outdir> <fps> <worker> <workers>
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [out, fps, w, W] = [process.argv[2], +process.argv[3], +process.argv[4], +process.argv[5]];
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8765/index.html?render=1&ep=' + (process.argv[6] || 'kito/the-raise'));
  await p.waitForFunction(() => window.KITO?.ready, null, { timeout: 180000 });
  const D = await p.evaluate(() => KITO.duration); const N = Math.floor(D * fps);
  if (w === 0) { const b64 = await p.evaluate(() => KITO.exportAudio()); fs.writeFileSync(out + '/audio.wav', Buffer.from(b64, 'base64')); console.log('audio done'); }
  for (let i = w; i < N; i += W) {
    const f = `${out}/f${String(i).padStart(5, '0')}.jpg`; if (fs.existsSync(f)) continue;
    await p.evaluate(t => KITO.frame(t), i / fps);
    await p.screenshot({ path: f + '.tmp.jpg', type: 'jpeg', quality: 97 }); fs.renameSync(f + '.tmp.jpg', f);
    if (i % 60 < W) console.log('frame', i, '/', N);
  }
  await b.close(); console.log('worker done', w);
})();
