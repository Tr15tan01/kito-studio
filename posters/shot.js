const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + process.argv[2]); await p.waitForLoadState('networkidle'); await p.evaluate(() => document.fonts.ready);
  console.log(await p.evaluate(() => [document.fonts.check('900 40px Montserrat'), document.fonts.check('800 40px "Noto Sans Georgian"', 'ქ')]));
  await p.screenshot({ path: process.argv[3], type: 'png' }); await b.close(); })();
