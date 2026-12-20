// v9.5 item 1: Broadcast-size frames at the contact of the first six, nudge off / on / reduced motion. Needs `npm run build && npx vite preview --port 5199`.
// Usage: OUT=dir node tools/impactshots.cjs   env: PORT, SEED, CAM=broadcast|classic. Real-time effects, so frames differ a little run to run; the numbers printed are the effect state at the frame.
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.env.OUT || 'impactshots'; fs.mkdirSync(OUT, { recursive: true });
const CAM = process.env.CAM || 'broadcast';
(async () => {
  for (const variant of ['off', 'on', 'reduced']) {
    const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
    await page.goto(`http://localhost:${process.env.PORT || 5199}/?nosplash&notutorial&quality=standard&seed=${process.env.SEED || 7}`);
    await page.waitForFunction(() => window.__cricket && window.__cricket.menu, null, { timeout: 120000 });
    await page.evaluate(([v, cam]) => {
      const d = window.__cricket.dbg; d.fx = true; d.autoplay = true; d.skipIntro = true; d.toss = { userWins: true, decision: 'bat' };
      if (v === 'off') d.v8off = { sixnudge: 1 };
      window.__cricket.start({ user: 'IND', opp: 'AUS', overs: 5, time: 'day', difficulty: 'easy', venue: 'london', weather: 'clear', camera: cam, pace: 'quick', crowd: 'off', marker: 'auto', motion: v === 'reduced' ? 'reduced' : 'full' }, { seed: 7 });
    }, [variant, CAM]);
    let shot = false; const t0 = Date.now();
    while (!shot && Date.now() - t0 < 420000) {
      const n = await page.evaluate(() => (window.__cricket.dbg.hits || []).filter((h) => h.six).length);
      if (n > 0) { await page.screenshot({ path: `${OUT}/${CAM}-${variant}.png` }); shot = true; console.log(variant, 'six frame taken after', Math.round((Date.now() - t0) / 1000), 's'); }
      else await page.waitForTimeout(40);
    }
    if (!shot) console.log(variant, 'no six within the time limit');
    await browser.close();
  }
})();
