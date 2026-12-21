# v9.6 Polish: hand-play checklist

For Sego. Play on the v9.6 branch build on a laptop (`npm run build && npm run preview` for the frame-rate rows; the dev server is slower and not a fair reading). Everything below is display only unless noted; the sim, replays and the 15 fingerprints are unchanged. Looks and motion need your eyes.

Result key: yes / no / unsure, plus a note.

**Already confirmed by you on 2026-12-21:** the patch fixes show up; a DRS review overturned a decision; the Whites kit; the extra night shadows (v9.5 rows 7 and 10).

| # | What to look for | Result |
| --- | --- | --- |
| 1 | **Patch fixes** (not itemised yet): the innings card does not replay mid-innings; the menu card is reachable on a short phone with the Back header pinned; Home/Away/Alt kit picker for both sides; NO BALL and FREE HIT banners small, high and brief; Sim 5, Sim 10 and Sim innings need a second tap (the O/J/K/I keys stay instant); the timing readout shows on a miss and on a pad hit; replaying a bug report does not double-count the match in your record. | seen working (2026-12-21), not itemised |
| 2 | **Secondary motion:** the batter's body swings a little past the end of a shot and settles; the bowler after release; fielders and the keeper when they stop or turn; the shirt hem trails and flutters when a fielder runs. Subtle, never a wobble. Reduced motion should turn it all off. | |
| 3 | **Non-striker side:** he stands on the opposite side of the stumps from the bowler: a left-armer over the wicket and a right-armer round the wicket (these used to put both on one side). Between overs he side-steps across rather than jumping. Runs still start and finish at the right ends. | |
| 4 | **Floodlit landmarks at night:** the Edinburgh castle, the Singapore sky deck and London's clock tower used to vanish in the dark; now they are lit. Look at any of them at night. | |
| 5 | **Night windows:** the towers at Dubai, Johannesburg and Mumbai (and any ground with buildings) have warm amber windows, not cool blue-white. Pleasant, not too bright? | |
| 6 | **Screen finish** (Settings, Quality, **High**, Broadcast camera): sunlit grass a touch warmer and shadows a touch cooler; the far stands and skyline soften a little in wide shots, such as a six; players, the ball and the boundary fielders stay sharp. | |
| 7 | **High frame rate on the M2** (`L` overlay, production build, the same moment each time): write the three numbers: Standard ___ fps / High ___ fps / High with `__cricket.dbg.v8off = { dof: true }` ___ fps. If High is under 60 with the depth of field and fine without it, the depth of field goes and the grade stays. (Earlier dev-build readings: High 47 fps by day, 41.7 at night, mid-six.) | |
| 8 | **Shadows:** only players, the ball, the bat and the stumps cast real shadows now. Do the pavilion roofs and boundary cushions look fine without theirs? | |
| 9 | **Banner and link preview:** the README header image; after the deploy, the link preview (`og.jpg`) when the page is pasted into a chat. | |
| 10 | **Phone pass:** run `node tools/mobile.cjs` against the preview server (the kit picker, the pinned Back header and the short-screen menu are phone-layout changes that were not run here). | |

Still owed from before (your "no" and "unsure" rows come before new work): the rest of `docs/HANDPLAY_v9.5.md` and all of `docs/HANDPLAY_v9.4.md`; which card shows mid-innings while batting (a screenshot helps); pace still easy to hit on Medium on a phone.
