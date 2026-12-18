// quick look: node tools/stills.js <series/episode> <outdir> <t1,t2,...|shots> [scale]
// "shots" = one frame in the middle of every shot. Writes s_<t>.jpg files.
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const [ep, out, list, sc] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: +(sc || 0.5) });
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') console.log('LOG', m.text()); });
  await p.goto('http://localhost:8765/index.html?render=1&ep=' + ep);
  await p.waitForFunction(() => window.KITO?.ready, null, { timeout: 300000 });
  let ts = list === 'shots' ? await p.evaluate(() => KITO.ep.ep.shots.map(s => +(s.t + s.dur * (s.at ?? 0.6)).toFixed(2))) : list.split(',').map(Number);
  console.log('duration', await p.evaluate(() => KITO.duration));
  let i = 0;
  for (const t of ts) { const t0 = Date.now(); await p.evaluate(t => KITO.frame(t), t); await p.screenshot({ path: `${out}/s_${String(i++).padStart(2, '0')}_${t.toFixed(2)}.jpg`, type: 'jpeg', quality: 85 }); console.log('t', t, Date.now() - t0, 'ms'); }
  await b.close();
})();
