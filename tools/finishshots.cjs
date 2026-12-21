// v9.6 screen finish: the same Broadcast frame at Standard, High and High without the depth of field, plus draw calls and render time for each.
// Usage: node tools/finishshots.cjs <outdir>   env: TIMES (default day,night), VENUE   (needs `npm run build && npx vite preview --port 5199`)
// Software graphics: the milliseconds are only a relative signal; judge real frame time on the M2 with the L overlay.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const out = process.argv[2] || 'finishshots';
fs.mkdirSync(out, { recursive: true });
const VARIANTS = [['standard', 'standard', ''], ['high', 'high', ''], ['high-nodof', 'high', 'dof'], ['high-off', 'high', 'screenfinish']];
(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
  for (const time of (process.env.TIMES || 'day,night').split(',')) {
    for (const [name, quality, off] of VARIANTS) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      page.on('pageerror', (e) => { console.log('PAGEERROR', e.message); process.exitCode = 1; });
      page.on('console', (m) => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 200)); });
      await page.addInitScript(() => { try { localStorage.setItem('cricket-camera', 'broadcast'); } catch {} });
      await page.goto(`http://localhost:${process.env.PORT || 5199}/?nosplash&notutorial&quality=${quality}&seed=5`);
      await page.waitForFunction(() => window.__cricket && window.__cricket.menu);
      await page.evaluate(([venue, time, off]) => {
        const c = window.__cricket; c.dbg.skipIntro = true; c.dbg.toss = { userWins: true, decision: 'bat' };
        if (off) c.dbg.v8off = Object.fromEntries(off.split(',').map((k) => [k, true]));
        c.start({ user: 'IND', opp: 'AUS', overs: 5, difficulty: 'medium', crowd: 'full', marker: 'off', pace: 'quick', motion: 'full', venue, time });
      }, [process.env.VENUE || 'london', time, off]);
      await page.evaluate(() => new Promise((res) => { const f = () => { if (window.__cricket.state === 'bowling') { window.__cricket.dbg.paused = true; res(); } else requestAnimationFrame(f); }; f(); })); // pause on the exact frame
      await page.evaluate(() => { document.querySelectorAll('#hud, #topright, #hintkey').forEach((e) => { e.style.display = 'none'; }); });
      await page.waitForTimeout(2500);
      const m = await page.evaluate(() => {
        const gl = window.__cricket.glContext; let n = 0; const names = ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced'], orig = {};
        for (const k of names) { orig[k] = gl[k]; gl[k] = function (...a) { n++; return orig[k].apply(this, a); }; }
        window.__cricket.render(0.016); const calls = n; n = 0;
        const t0 = performance.now(); for (let i = 0; i < 20; i++) { window.__cricket.render(0.016); gl.finish(); } const ms = (performance.now() - t0) / 20;
        for (const k of names) gl[k] = orig[k];
        return { calls, ms: +ms.toFixed(1) };
      });
      console.log(`${time} ${name.padEnd(11)} draw calls ${m.calls}   render ${m.ms} ms`);
      await page.screenshot({ path: path.join(out, `${time}-${name}.png`) });
      await page.close();
    }
  }
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
