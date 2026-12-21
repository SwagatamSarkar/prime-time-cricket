# v9.7 Polish, part three: hand-play checklist

For Sego. Play the v9.7 build on a laptop (`npm run build && npm run preview`, not the dev server, for anything about frame rate). Everything here is display only; the sim, replays and the 15 fingerprints are untouched. After v9.7 the game is **frozen** (no new features) while you play and friends try it, so please note anything odd, even small.

Result key: yes / no / unsure, plus a note.

| # | What to look for | Result |
| --- | --- | --- |
| 1 | **Flags and bunting** (any ground with stands, at dusk or night, or look up at the rim in a six replay): flag poles with waving flags and strings of pennants round the top of the stands. Pleasant, not busy? Do they ever sit in front of the big screen in a way that annoys you? | |
| 2 | **Tower lights:** at dusk and night, small red lights blink slowly on top of the floodlight towers (steady with Settings, Motion: Reduced). | |
| 3 | **City glow:** at night, a warm orange glow low on the horizon behind the skyline at big-city grounds (Mumbai, Dubai); a gentler one at smaller towns; none in the rain. Subtle, or too weak or too strong? | |
| 4 | **Floodlight beams:** at night, faint cones of light from the tower heads toward the pitch. Nice, or does it look like dirt or fog over the field? | |
| 5 | **Ball tracking:** bowl or bat until a wicket is **bowled** or **lbw** (a Yorker at the stumps helps); the automatic replay, or `R` afterwards, draws a blue line along the ball's path to the stumps or pad; for an lbw the line carries on in amber to the stumps. Does it start with the delivery and end where the ball did? Does it vanish when the replay ends? Nothing for caught, run out or an ordinary ball. | |
| 6 | **Colour-blind cues:** the wagon wheel and pitch map (result card, pause panel) mark shots by shape as well as colour (dot ring, run disc, four square, six diamond, wicket cross); the release meter's gold zone is striped with pale edges and the green zone outlined. Readable? (If you can, ask a colour-blind friend.) | |
| 7 | **Frame rate on the M2** (`L` overlay, production build): the same moment at a night ground with and without the beams in view: ___ fps. Anything dropped compared with v9.6? | |
| 8 | **Phone pass:** `node tools/mobile.cjs` against the preview server (CI runs it on the PR). The beams are off on phones; the flags, lights and glow stay. | |

**Still owed (your "no" and "unsure" rows come before new work):** your three `L` readings for the v9.6 High tier (Standard, High, High with `__cricket.dbg.v8off = { dof: true }`; drop the depth of field if High is under 60 fps with it); the rest of `docs/HANDPLAY_v9.6.md`, `HANDPLAY_v9.5.md` and `HANDPLAY_v9.4.md`; whether v9.4 is confirmed (then the `retune93` and `bowldisc` switches go).
