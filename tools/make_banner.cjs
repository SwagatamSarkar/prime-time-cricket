// Promotional banner (1280x640 JPEG, under 300 KB): a live Broadcast-camera night frame from the game with the title, a tagline and the copyright
// line drawn over it. Everything is generated here: the picture is the game itself, the text is drawn in the browser's own system font (no font
// file, stock photo or third-party art is used) and no real team, club or player name appears (the scoreboard shows the fictional sides).
// Usage: node tools/make_banner.cjs   (needs `npm run build && npx vite preview --port 5199`)
// Writes docs/banner.jpg (the README header) and the same bytes to public/og.jpg (the link-preview image; see ASSET_MANIFEST.md).
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..');
const W = 1280, H = 640, MAX_BYTES = 300 * 1024;
const CFG = { user: 'IND', opp: 'AUS', overs: 5, difficulty: 'medium', crowd: 'full', marker: 'off', pace: 'quick', motion: 'full', venue: 'kolkata', time: 'night' };
const FONT = 'system-ui, -apple-system, "Segoe UI", Helvetica, Arial, sans-serif';

const overlay = (frame) => `<!doctype html><meta charset="utf-8"><style>
  html,body{margin:0;width:${W}px;height:${H}px;overflow:hidden;background:#000;font-family:${FONT};color:#fff}
  .bg{position:absolute;inset:0;background:url(${frame}) center/cover}
  .scrim{position:absolute;inset:0;background:linear-gradient(90deg,rgba(3,8,24,0) 38%,rgba(3,8,24,.58) 70%,rgba(3,8,24,.78) 100%),linear-gradient(0deg,rgba(3,8,24,.7) 0,rgba(3,8,24,0) 26%)}
  .box{position:absolute;right:56px;top:176px;width:600px;text-align:right;text-shadow:0 4px 22px rgba(0,0,0,.7)}
  .t1{font-size:104px;line-height:.95;font-weight:900;font-style:italic;letter-spacing:-2px}
  .t2{font-size:104px;line-height:.95;font-weight:900;font-style:italic;letter-spacing:-2px;color:#7be0a0}
  .rule{height:5px;width:150px;margin:22px 0 20px auto;background:#ffd23f;border-radius:3px}
  .tag{font-size:30px;line-height:1.25;font-weight:600;color:#eef6f0}
  .cr{position:absolute;right:56px;bottom:22px;font-size:15px;color:rgba(255,255,255,.78);letter-spacing:.3px}
</style><div class="bg"></div><div class="scrim"></div>
<div class="box"><div class="t1">Prime Time</div><div class="t2">Cricket</div><div class="rule"></div><div class="tag">T20 cricket in your browser,<br>presented like a TV broadcast.</div></div>
<div class="cr">© Sego, all rights reserved</div>`;

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox'] });
  const game = await browser.newPage({ viewport: { width: W, height: H } });
  game.on('pageerror', (e) => { console.log('PAGEERROR', e.message); process.exitCode = 1; });
  await game.goto(`http://localhost:${process.env.PORT || 5199}/?nosplash&notutorial&quality=standard&seed=5`);
  await game.waitForFunction(() => window.__cricket && window.__cricket.menu);
  await game.evaluate((cfg) => { const c = window.__cricket; c.dbg.skipIntro = true; c.dbg.toss = { userWins: true, decision: 'bat' }; c.start(cfg); }, CFG);
  await game.waitForFunction(() => window.__cricket.state === 'bowling', null, { timeout: 90000, polling: 'raf' });
  await game.evaluate(() => { // hold the ball in the air, keep the scoreboard and speed, hide the rest of the HUD and every debug-looking label
    window.__cricket.dbg.paused = true;
    document.querySelectorAll('#topright, #hintkey, #bowlcard, #cards, #cue, #radar, #stance, #timing, #banner, #controls, #lower, #overcard, #splash2, #delivery').forEach((e) => { e.style.display = 'none'; });
  });
  await game.waitForTimeout(2500);
  const frame = 'data:image/png;base64,' + (await game.screenshot({ type: 'png' })).toString('base64');
  await game.close();

  const page = await browser.newPage({ viewport: { width: W, height: H } });
  await page.setContent(overlay(frame));
  let jpg = null;
  for (const q of [92, 88, 84, 80, 76, 72, 68]) { jpg = await page.screenshot({ type: 'jpeg', quality: q }); if (jpg.length < MAX_BYTES) break; }
  await browser.close();
  if (jpg.length >= MAX_BYTES) throw new Error(`banner is ${jpg.length} bytes, over the ${MAX_BYTES} cap`);
  for (const out of ['docs/banner.jpg', 'public/og.jpg']) {
    fs.mkdirSync(path.dirname(path.join(ROOT, out)), { recursive: true });
    fs.writeFileSync(path.join(ROOT, out), jpg);
  }
  console.log(`wrote docs/banner.jpg and public/og.jpg (${W}x${H}, ${(jpg.length / 1024).toFixed(0)} KB)`);
})().catch((e) => { console.error(e); process.exit(1); });
