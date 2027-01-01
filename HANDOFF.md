# Handoff: start here in a fresh context

The single current handoff. Keep it short and current: replace old state instead of stacking it. History is in `docs/archive/` (the long pre-v9.7 handoff is `docs/archive/HANDOFF_2026-12-21_before_v9.7.md`) and `CHANGELOG.md`. Then read `PROJECT_STATE.md` (architecture and roadmap) and `QUICKSTART.md` (commands).

**Live build (GitHub Pages, from `main`):** https://swagatamsarkar.github.io/prime-time-cricket/

Sego is a hobbyist who plays on a MacBook Air M2 and reports by hand-play. He works directly in this folder in VS Code. Repo `SwagatamSarkar/prime-time-cricket` (local folder `prime-time-cricket`). Read a file before you overwrite it, and do not delete anything he has not asked about.

## State (2027-01-01): v9.12.0, hands-on lessons
- **Learn to play** replaces the how-to-play cards: `src/modes/lessons.js` (pure judging, tested) and `src/game/flow/lessons.js` (runs a step in the nets). Engine `v0.27.0`.
- Not checked on a real phone.

## Before it: v9.11.0, the polish pass (merged)
- Polish pass, display only, engine `v0.26.0` (details in `CHANGELOG.md`): intro over the ground, upright-phone intro fixes, one score bar (`#bug`), tighter laptop Broadcast view (`wideScreenZoom`, `src/camera/framing.js`), ground detail, the batter's settle (`settlePose`).
- Not checked on a real phone or by ear. The live build is still v9.10.1.

## Earlier state (2026-12-31): v9.10.1
- **v9.10.0** added the Prime Time Games intro (`src/intro.js`, `?intro=on` to force it); **v9.10.1** a home-screen icon (`public/`). Display only.

## Earlier state (2026-12-29): v9.9.1, engine `v0.24.0`
- **v9.9.1** (display only, from Sego's play test): portrait scoreboard strip, run-up side round the wicket, bareheaded bowlers, keeper cap when back, delivery action, man of the match (`src/match/motm.js`). Merged in PR #60. Not checked on a real phone.
- `tools/bowlshots.cjs` draws the bowler without a body in the early run-up frames; the game itself draws them fully (checked 2026-12-29).
- **v9.9.0** (display and sound only): every figure on the shared engine rig with planted feet (`src/players/footwork.js`), portrait phones show the pitch in the middle of the screen until the ball is hit (`?pfov=NN`, default 30; tilts to mid-pitch when bowling), CC0 recordings for bat, gloves and crowd. 15 fingerprints identical. Sego approved the portrait frames (2026-12-29) and asked for the merge; release goes through the pull request's checks.
- **Owed for v9.9:** `docs/HANDPLAY_v9.9.md` (nothing was tried on a real phone or Xbox; the new sounds were picked by waveform, not by ear).
- **Sego's rule (2026-12-29):** never drop figure detail on the Standard or High tiers. Lighter figures (outfielders only) are for Low.
- **Left alone:** the bowler's leap and delivery stride still slide a little; `figure/motion.js` is not used (cricket has its own cross-fade and turn ease); frame time is not measured (draw calls halved, triangles doubled).
- **Freeze (Sego, 2026-12-21):** lifted for v9.9 only. After it, the game settles again: cutscenes and key remapping wait for feedback (`PROJECT_STATE.md`).
- **v9.7.0 contents** (details in `CHANGELOG.md`; checklist `docs/HANDPLAY_v9.7.md`; display only, 15 fingerprints identical): flags and bunting round the stand rim, red blinking lights on the floodlight towers, a warm city glow on the horizon at night, faint floodlight beams (desktop only); a ball-tracking line on the last-ball replay after a bowled or an lbw (an lbw also projects the path to the stumps); colour-blind cues (chart marker shapes, release-meter zone textures; always on); housekeeping (the `floodshadows` switch removed, `padcheck` in CI, this handoff trimmed). v9.7.0 is merged to `main` (PR #54) and tagged `v9.7.0`. After it, **v9.8.0 portrait play** (display only, PR #55, tagged `v9.8.0`; v9.8.1 fixes the splash text): see `CHANGELOG.md`; not yet verified on a real phone.
- **Owed from Sego (ask first, "no" and "unsure" rows come before new work):** his three `L` readings for the v9.6 High tier on a production build (Standard, High, High with `__cricket.dbg.v8off = { dof: true }`; drop the depth of field if High is under 60 fps with it and fine without); hand-play of `docs/HANDPLAY_v9.4.md`, `HANDPLAY_v9.5.md`, `HANDPLAY_v9.6.md` and `HANDPLAY_v9.7.md`; whether v9.4 is confirmed (then delete the `retune93` and `bowldisc` switches). Hand-played so far: v9.6 patch fixes, a DRS overturn, the Whites kit and the extra night shadows look good.
- **Not checked on a real phone or Xbox (built and checked only in emulation):** the top-right Menu, Pause and Full row against the scoreboard, the worm on the over card, the Defend latch, tap-on-pads flick, the DRS Review button, one-line scoreboard strip, batter cards clear of Defend and Stance, "Leave?" red for 4 s, Add to Home Screen fullscreen on iPhone, the Daily and share-link screens, frame rate and the softened crowd bed (he has not heard it yet). Xbox: a real pad's layout, WebGL speed on Low, audio unlock (the Press-A-for-sound card is built), the "3D graphics are not available" Edge retry (ask for the line it prints). Ask for the phone checklist before new phone work; both phone sizes: `ONLY=overlap node tools/mobile.cjs`.
- **Open notes (ask for a repro, do not guess):** pace still easy to hit on Medium on a phone (parked: measure pace v spin boundary share for the bot batter on two seeds, and suspect Tap Assist and swipe recognition before the sim); an innings card shown mid-batting (which card? the code shows the splash only on ball 1; `tools/overstart.cjs` showed none; likely the bowler intro card or the "New batter" card; he wants one innings card at the start of an innings); the keeper "crab walk" from the outfield (exact moment first, then `keeper.walk` in `src/game/view/frame.js`); he says he has never won a DRS appeal (which review? `UMPIRE_LEAN` and `UMPIRE_SIGMA` stay without his word); the `?toon` outline (about 540 extra draw calls, left off); the intro glitch of 2026-12-15 (bowler running with only shoes visible, seen once: ask for ground, camera and batting side); ground flicker (`?plain` turns off `wearOut`); less marker time after a no-ball.
- **Balance:** v9.4 tuned AI batting (Medium about 8.85 an over and 19.6% boundaries, Hard about 9.65; Easy untouched); known low: Hard sixes (about 4.5%, target 6%) and Hard wickets against pace. His boundary rate records itself (home record panel); read it after about 120 balls before any retune. Share links and the daily match carry setup and seed only; a seed repeats exactly only with the same settings and build.
- **Layout leftovers at 390 px high (CSS alone could not fix):** transient broadcast cards (the innings title card, "New batter") can still overlap the scoreboard; the live wagon card can sit over the result card; the result card and nets panel scroll rather than fit.
- **Known intermittent:** `ONLY=touch node tools/mobile.cjs` sometimes logs "a plain pointer press was logged" while the replay still matches (cause unexplained); a Broadcast determinism run has failed once in a while and passed on rerun. Run browser tools one at a time and **never with a short timeout**: `ONLY=touch node tools/mobile.cjs` takes about 6.5 minutes, the whole `tools/mobile.cjs` about 8 to 10, smoke about 6. A run killed by a timeout prints `PROBLEM touch crashed: page.evaluate: Target page, context or browser has been closed`; that is the kill, not a crash (confirmed 2026-12-24: unthrottled it passes, on `main` too).
- **Known gaps:** a swing that misses and hits the pad shows the LBW call only, with no timing; one in about nine forced overthrows is not thrown back before the next ball; a tied tournament knockout you play gets a winner from the seed unless the match plays its own super over; no tournament awards or player stats; `tools/balance.cjs` once hung (run it with a time limit); replaying a bug report with `?replay=last` adds that match to the record again.
- **Not yet hand-played by Sego:** v8.33 tournament flow end to end, a league played through, 20 teams in Quick match, the new grounds, sim 5 and 10, the overthrow, save code, a series, byes, keeper wide step, challenge targets, commentary ticker and crowd audio, the flyover on a real phone, landmarks and skylines at most grounds, M2 frame times with the v8.30 scenery.
- v8.20 decisions: AI plays both sides in a sim; a sim starts only by a logged input, and anything that waits for the user in a match must also be answered while `simming` is set. Series: he picks the ground per match; overs and difficulty may change between matches, teams may not; it stops once decided; an unfinished match restarts from the toss. Saved in `localStorage` only: settings, record (`cricket-record-v5`), challenges, series, tournament, last match log, tutorial seen. The `-----BEGIN CRICKET LOG` marker and `window.__cricket` keep their old names on purpose.

## Where the touch and pad code is
Pure `src/batting/touchshot.js` (`touchFlags`, `TAP_ASSIST`), `src/batting/gesture.js`, `src/core/touch.js`; game side `src/game/input/touchact.js` (shared by live touch and replay in `src/game/flow/results.js` `deliverReplay`) and `touchlayer.js` (pointer layer, button row, the `sync` loop that sets `t-bat`, `t-aim`, `t-play`, `t-review`); `src/game/view/layout.js`; CSS at the end of `index.html` scoped to `body.touch-only`; `?touch` forces touch mode on a desktop. Menu, Pause, Stance, Field and Review dispatch the real keys, so they are logged and replay like keys. Xbox pad: `src/core/pad.js`, `src/game/input/padlayer.js`, `padnav.js`, `padlabels.js`, `padsound.js`, `body.pad-on` CSS.

**Decided 2026-12-20 (Sego): lighter checks per release.** Looks and audio only (nothing the sim reads): `npm test`, `npm run build`, Broadcast-size frames of what changed, and `node tools/smoke.cjs` once at the end. Gameplay, timing or sim changes: the full set (tests, build, fingerprints, determinism at Quick and Broadcast, balance on two seeds, smoke). If unsure whether a change touches the sim, run the full set. Visual polish stays a priority: each release should carry visible changes.

Offered, not yet answered: a PR review agent on GitHub (advised: wait until friends send feedback).

## Working rules (from Sego)
- **Ask scope questions before building**, and ask for his hand-play notes before retuning anything.
- One feature branch per release, handoff edits included. Commit and push it; he raises and merges the PR. Never push or merge `main` unless he asks.
- Version bump and docs pass when he asks: `src/core/version.js`, `package.json`, the first two `"version"` lines of `package-lock.json`, `CHANGELOG.md`, `README.md`, `QUICKSTART.md`, `PROJECT_STATE.md`, this file. (For v8.34 he chose only HANDOFF, CHANGELOG, version files and PROJECT_STATE, plus the README link to `docs/PLAYTEST.md`.)
- Gates for code moves and sim changes: `node tools/fingerprints.cjs` (15 must match; `WRITE=1` only for an intended change; `V8OFF=x` runs them with a switch off to prove it restores the reference) and `node tools/balancecheck.cjs` (seeds 3 and 11), both after `npm run build && npx vite preview --port 5199`; never rebuild `dist` while they run.
- Per release: the lighter checks decided 2026-12-20 (see "Decided 2026-12-20" above): looks-only releases run tests, build, frames and one smoke; sim or timing changes run the full set. Say plainly what was not verified.
- Sim changes run on sim time, keep replays matching, pass determinism, get a `V8OFF=` switch and are re-measured with `tools/balance.cjs` on two seeds. Visual randomness (`Math.random`) never uses the sim's `rand`.

## Decisions already made (do not re-ask)
- Graphics are generated in code. Third-party files must be CC0, listed in `ASSET_MANIFEST.md` and credited in `public/assets/CREDITS.md`; recorded sounds were added on Sego's request (2026-12-29).
- Figures come from `@prime-time/engine`; a change to how a player is built is made there, released and tagged, then pinned here (v9.9).
- 72 fictional grounds as data; leagues are International plus Indian, Australian, English (county names), Caribbean, South African and New Zealand T20 (the internal id of the Indian one is still `ipl`); all franchises and players fictional.
- Licence: all rights reserved, because he has other games in mind (Sego, 2026-12-13; replaces PolyForm Noncommercial, which v8.17.0 shipped with). He withdrew that v8.17.0 licence too (2026-12-13, in v8.20's `LICENSE`).
- Fielding and running stay AI-controlled. Keyboard on laptops, Casual touch controls on phones (v8.36; v9.0 added Menu, Pause, Stance, Field, Full and Review buttons). The only phone mode for the rollout is Casual; full controls on phones come later. Phone play works in landscape and portrait (portrait play, v9.8.0, display only; the rotate card is gone).
- Xbox and phones start on Low (Sego, 2026-12-17); a phone's Low renders up to 1.5 pixel ratio. The bug report includes the full user agent (it stays local).
- No effects on/off switches and no published hardware requirements (Sego, 2026-12-13: ignore both).
- Fatigue and workload are dropped. Pitch wear is off by default (Sego, 2026-12-13).
- Cut scenes show players only from far (Sego, 2026-12-13): the player graphics do not hold up close.
- The "Get ready" card dismisses itself (Sego, 2026-12-13).
- Camera mode is sim-affecting and logged in the event log.
- DRS plays fine (2026-12-11): leave `UMPIRE_LEAN` / `UMPIRE_SIGMA`.

## Hand-play status
- Fine: intro, helmet size, replay and timing readout, the ball in the hands, a leg bye (2026-12-13).
- Not yet played: a series through, the save code, byes, the challenges; the franchise leagues, the sixteen v8.12 grounds, the H-panel ball marker.
- Fine: v8.15 and v8.14 (2026-12-13), tutorial, DRS, v8.2 and v8.3, left-handers (v8.9), menu (v8.8), umpire and keeper fixes.
- Never confirmed: commentary ticker, crowd audio, HUD quick fixes, nets hints, intro cards, v8.10 and v8.11 looks.
- Open notes, ask for a repro: **intro glitch (2026-12-15, seen once, not reproducible):** during the intro, in the middle of the pitch, something like the bowler running with only the shoes visible; I looked at the code (bowler is held at `bowlerStart` in the intro, off stage at y=-60 only in menu/toss) and found nothing; ask for ground, camera, and which side bats if it shows again. Difficulty on the scoreboard (end of the Overs line, since v8.22) was noted as missing, then he saw it and said ignore.
- Open notes, ask for a repro: ground flicker (where, which ground; `?plain` turns off the `wearOut` texture); less marker time after a no-ball (free-hit ball? which pace?).
- Parked by him: the chasing AI not slogging. Hard AI boundary share was unparked 2026-12-12.

## Tools and hooks
- **Balance:** `npm run build && npx vite preview --port 5199`, then `PORT=5199 DIFFS=medium SEED=3 node tools/balance.cjs 30` (about 2 minutes; identical for the same build, about +-2 points of noise after a sim change; the test bot bowls and bats, so do not tune against its own batting, which hits about a third of balls for four or six). Never rebuild `dist` while a run uses it. Stop the preview server you started, by its process id.
- **Determinism:** `OVERS=2 PORT=5199 node tools/determinism.cjs` (`CAM=classic|broadcast|switch`, `PACE=quick|normal|relaxed|broadcast`). Run it at Quick and at Broadcast after changes to pacing or timing.
- **Contact sheets** (all need the preview server and `npx playwright install chromium`): `tools/batshots.cjs` (shots, footwork, moods, and the v8.2 mistimed shots: `driveEarly`, `driveLate`, `topEdge`, `toeEnd`, `missEarly` and so on; pass `front` as the camera), `tools/bowlshots.cjs` (actions, reactions; the first frame of each sheet is a tool glitch), `tools/poses.cjs` and `tools/fieldshots.cjs` (fielders), `tools/venues.cjs` (grounds), `tools/shots.cjs`.
- **Phone pass (v8.34):** `OUT=dir node tools/mobile.cjs` (`ONLY=landscape|portrait`): an emulated touch iPhone at 844x390 and 390x844 walks the menu screens, the toss, bowling, the result card and the nets, checks that the game runs in portrait, touch-scroll, panel fit and errors, and writes a screenshot per step. Needs the preview server. Emulated: it says nothing about touch feel, frame rate or memory.
- **Headless autoplay:** `dbg.noRender = true`, `dbg.fixedDt = 0.02`, `dbg.stepsPerTick = 80`, `dbg.autoplay = true`, `dbg.skipIntro = true`, `dbg.toss = { userWins: true, decision: 'bat' | 'bowl' }`, then `__cricket.start({...})`; Playwright flags `--use-gl=swiftshader --enable-unsafe-swiftshader --no-sandbox`. Rendered runs are slow (4 to 17 fps): use short matches and poll for state. When the user bowls, the test bot picks line, length, pace and ball itself; `dbg.bowlPlan = { line, length, pace, ball }` fixes them.
- **Hooks:** `__cricket.dbg` (`catchLog`, `spills`, `noGapAI`, `aiTune`, `v8off`, `hitT`, `skipIntro`, `autoplay`, `toss`, `bowlPlan`), `.aiFieldReason`, `.fieldNow`, `.aiProfile`, `.aiCaptain`, `.batters`, `.strikerRig`, `.bowlerAnim`, `.bowlerPose`, `.lastRating`, `dbg.trailHow` (v9.7: forces the replay's ball-tracking line on any ball, e.g. `'lbw'`), `.pitchReport`, `.condMul`, `.setupNow`, `.setupHist`. More in `QUICKSTART.md`.
- macOS: `sed -i` needs a suffix argument; use Python for multi-line edits.
- `V8OFF` switches (comma list for `tools/balance.cjs`; `dbg.v8off` in the page): `autoready,brace,breakscene,byerun,catchmove,charts,commentary,drs,elev,field,fit,flyover,gather,gfx,introhold,keeper,learn,lefty,loftcarry,menace,mishit,mistime,newshots,partnership,placement,post,powerplay,relcost,release,ritual,setup,sixcam,throw,timing,turnback,turnease,umpire,wear,retune93,bowldisc,sixnudge,soundfeel,balllook,grassfx,secondary,screenfinish,dof,nonside`.
- Balance noise is large for wicket counts (+-15 on 30 matches): compare two seeds before believing a difference.
- Do not use `sleep` in the shell here (it is blocked).

## Pitfalls
- Balance noise is bigger than it looks: runs of the same code differed by up to 0.7 RR and 3 boundary points on AI batting, so compare two seeds and ignore differences inside that. `tools/balance.cjs` now prints `risky` and `turned` (v8.3).
- Long runs: launch with `nohup bash -c '...' &` writing to a file in the scratchpad plus a `DONE` line, then a Monitor on that line; the task-complete notice only means the launcher shell exited. A fixed `?seed=` repeats matches in a loop, so use `tools/balance.cjs` for samples.
- `window.__cricket.camOverride` does not move the Broadcast camera, so close-up screenshots of the bowler failed; `tools/bowlshots.cjs` drives the rig directly and does not show the ball. A real-game close-up still needs a new hook.
- The ball mesh is drawn in the bowler's hand during the run-up (v8.2, `IN_HAND_SCALE`) and blends onto the sim path at release; the sim's release point is fixed at (0.2, 2.1, -9.5) and must not move.
- When replacing a block of PROJECT_STATE or any doc by `index()` ranges, check what sits inside the range: a v8.2 edit once deleted the v8.5 checklist.
- Short balls reach the bat at only about 0.75 m, so use the pitching point (`pitchLen`), not height at the bat, to tell lengths apart.
- The home camera is 7 m behind the stumps, so anything behind the batter is off-screen; `hitCameraTarget` in `src/camera/framing.js` handles the hit camera.
- Effects (hit-stop, slow-mo, shake) are off in headless autoplay; `dbg.fx = true` forces them for screenshots. A rendered screenshot run needs `dbg.skipIntro = true`. Test the intro path of bowl-first matches with `skipIntro` off (v7.7.5 froze there).
- A landmark id must be in `LANDMARK_IDS` and the `BUILD` table in `backdrop.js` or it is silently skipped; surfaces closer than about 10 cm at 300 m z-fight.
- Wall-clock timers in play must use `simAfter` / `simNow()`.
- Run `node --check src/main.js` after every edit.
- Autoplay runs cannot be replayed (the bot's inputs are not logged): test replays with real key events, as `tools/determinism.cjs` does. In a fresh browser profile the how-to-play cards take every key and freeze the game: add `?notutorial`.
- During the flyover any key or tap is consumed (`press` only jumps to the play view), so a script needs two presses to skip the intro. A Playwright click on a toss button that is disappearing waits 30 s unless given a short timeout.
- Challenges are one innings with no toss; one with a target gets a made-up first innings, so code that reads `match.innings[].log` must allow for it.
- A new way to open, close or pause something during play must be logged (`logInput`), or bug-report replays drift. A new setting that survives from one match to the next and changes the sim goes in `env.carry` (`beginRun`).
- Change `state` only with `setState`; a new transition needs a line in `src/core/states.js`, or the smoke run fails.
- Never set `rotation.y` alone on a node a replay may have restored (use `squareUp`).
- `deliveriesBowled` is already 1 when `endIntro` runs: test "first ball" with `<= 1`.
- Check `git ls-files test/` before adding a test file, so none is overwritten.
- For ground screenshots use `tools/venues.cjs` (`IDS=a,b`, pass an existing output folder); it waits for the run-up. A screenshot taken right after `__cricket.start` is black.
- `tools/balance.cjs` counts a match as unfinished after 240 s of wall time: do not run other browser work beside it.
- A headless match passes the result cut scene in a few frames; catch it from `dbg.afterTick`, not by polling.
- A deploy waits for the browser checks (about 12 minutes); a newer push to `main` cancels the older run.
- A failed Pages deploy needs a fresh run (Run workflow on `main`), never "Re-run jobs".
- Use `?quality=standard` for screenshots; `?flat` is the look A/B switch.
