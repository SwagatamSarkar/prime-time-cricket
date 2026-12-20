// v9.5 item 11: the Whites kit at Broadcast size. Needs `npm run build && npx vite preview --port 5199`.
// Usage: OUT=dir node tools/whitesshots.cjs   env: PORT, PAIRS (default IND:AUS,CAN:UAE,ENG:USA), TIMES (day,night), CAMS (broadcast,classic)
// Writes <user>-<opp>-<time>-<cam>-<kit>.png, where kit is plain or whites, from the same frozen moment of the run-up.
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = process.env.OUT || 'whitesshots'; fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
  for (const cam of (process.env.CAMS || 'broadcast,classic').split(','))
    for (const time of (process.env.TIMES || 'day,night').split(','))
      for (const pair of (process.env.PAIRS || 'IND:AUS,CAN:UAE,ENG:USA').split(',')) {
        const [user, opp] = pair.split(':');
        for (const kit of (process.env.KITS || 'plain,whites').split(',')) {
          const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
          page.on('pageerror', (e) => console.log('PAGEERROR', e.message));
          await page.addInitScript((cam) => { try { localStorage.setItem('cricket-camera', cam); } catch {} }, cam);
          await page.goto(`http://localhost:${process.env.PORT || 5199}/?nosplash&notutorial&quality=standard&seed=5`);
          await page.waitForFunction(() => window.__cricket && window.__cricket.menu, null, { timeout: 120000 });
          await page.evaluate(([user, opp, time, kit]) => {
            const c = window.__cricket; c.dbg.skipIntro = true; c.dbg.autoplay = true; c.dbg.toss = { userWins: true, decision: 'bat' };
            c.start({ user, opp, overs: 2, time, difficulty: 'medium', crowd: 'low', marker: 'off', pace: 'normal', motion: 'full', venue: 'london', whites: kit === 'whites' ? 'on' : 'off' });
          }, [user, opp, time, kit]);
          await page.waitForFunction(() => window.__cricket.state === 'bowling', null, { timeout: 180000, polling: 'raf' });
          await page.waitForTimeout(250);
          await page.evaluate(() => { window.__cricket.dbg.paused = true; });
          await page.waitForTimeout(400);
          await page.screenshot({ path: `${OUT}/${user}-${opp}-${time}-${cam}-${kit}.png` });
          console.log('saved', user, opp, time, cam, kit);
          await page.close();
        }
      }
  await browser.close();
})();
