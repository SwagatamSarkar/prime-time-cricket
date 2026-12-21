// v9.5: the extra floodlit shadows, same frozen frame with and without (V8OFF=floodshadows), at Broadcast size. Needs `npm run build && npx vite preview --port 5199`. NOTE v9.7: the floodshadows switch was removed, so the "without" frame no longer works.
// Usage: OUT=dir node tools/nightshots.cjs   env: PORT, VENUE (default london), TIMES (default night,dusk), CAM=broadcast|classic
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.env.OUT || 'nightshots'; fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
  for (const time of (process.env.TIMES || 'night,dusk').split(',')) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
    await page.addInitScript((cam) => { try { localStorage.setItem('cricket-camera', cam); } catch {} }, process.env.CAM || 'broadcast');
    await page.goto(`http://localhost:${process.env.PORT || 5199}/?nosplash&notutorial&quality=standard&seed=5`);
    await page.waitForFunction(() => window.__cricket && window.__cricket.menu, null, { timeout: 120000 });
    await page.evaluate(([venue, time]) => {
      const c = window.__cricket; c.dbg.skipIntro = true; c.dbg.autoplay = true; c.dbg.toss = { userWins: true, decision: 'bat' };
      c.start({ user: 'IND', opp: 'AUS', overs: 2, time, difficulty: 'medium', crowd: 'low', marker: 'off', pace: 'normal', motion: 'full', venue });
    }, [process.env.VENUE || 'london', time]);
    await page.waitForFunction(() => window.__cricket.state === 'bowling', null, { timeout: 180000, polling: 'raf' });
    await page.waitForTimeout(250);
    await page.evaluate(() => { window.__cricket.dbg.paused = true; });
    await page.waitForTimeout(400);
    for (const look of ['before', 'after']) {
      await page.evaluate((look) => { const d = window.__cricket.dbg; d.v8off = look === 'before' ? { floodshadows: 1 } : {}; window.__cricket.render(0); }, look);
      await page.screenshot({ path: `${OUT}/${time}-${look}.png` });
      console.log('saved', time, look);
    }
    await page.close();
  }
  await browser.close();
})();
