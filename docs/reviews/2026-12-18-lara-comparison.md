# Outside review, 2026-12-18: Prime Time Cricket v9.3.0 against Brian Lara International Cricket 2005

An outside comparison, recorded here with where each suggestion went. The plan itself is in `PROJECT_STATE.md` ("v9.5 polish roadmap", "Next items", "Known gaps"). Read this file when you start one of these items, not on every resume. Written 2026-12-20 against v9.4 and the reordered v9.5 plan; the review itself was made on v9.3.0.

## Comparison
| Area | Lara 2005 | Prime Time v9.3.0 | Edge |
| --- | --- | --- | --- |
| Bowling depth | simple | pace, line, length, spin, swing, release meter, setup | Prime Time |
| Batting shot variety | fewer shots | many shots with timing tiers and footwork | Prime Time |
| AI | fixed | adapts to the player; three difficulty levels | Prime Time |
| Number of venues | real grounds, fewer | 72 fictional grounds | Prime Time |
| Weather and sky variety | limited | weather, time of day, sky variety | Prime Time |
| Platform reach | console and PC | any browser, Casual touch, gamepad in Edge | Prime Time |
| Visual detail of players and stadiums | authored, motion-captured models; real grounds | generated in code: small heads, no real helmets, stiff animation; crowd without heads or empty seats; thin stadium structure | Lara |
| Audio and commentary | large voiced commentary team, umpire and crowd audio | text ticker; mix untuned | Lara |
| Formats | Test, ODI, Double Wicket | T20-style only | Lara (out of scope) |
| Licensing | real players and teams | fictional on purpose | Lara (out of scope) |
| Multiplayer | up to four local players | single player | Lara |
| Fielding and running control | some user control | AI-controlled, on purpose | Lara (out of scope) |
| Match-sim depth | fuller | partnership tracking only; no best stand on the result card, tournament awards, wet pitch, rain delay or DLS | Lara |

Corrected note: Lara leads on visual detail of players and venues; Prime Time leads on number of venues, weather and sky variety.

## Checked against the code (2026-12-20)
- Partnership tracking already exists (`src/match/partnership.js`, v8.3); only the best stand on the result card is missing.
- Whites kit, impact feel, secondary motion, screen finish, skyline haze and lit windows, stadium structure, local two-player and rain delay with DLS already had roadmap or backlog entries.
- The review's cost estimates were not re-measured. Its note that third-party assets may now be acceptable is not adopted: HANDOFF still says code-generated assets only, and Sego will not spend money (2026-12-20). Player-look work is about shapes, materials and animation, not swapping the character base.

## Where each suggestion went
| # | Gap (cost) | Where |
| --- | --- | --- |
| 1 | Best stand on the result card, plus partnership tracking (S) | Tracking exists. Best stand: v9.5, after the laptop extras (`PROJECT_STATE.md`, v9.5 build order) |
| 2 | Walk-on for new batters (S) | v9.6, with item 12 (cutscene upgrades, walk-out); idea backlog line "walk-on for new batters" |
| 3 | Stadium haze and lit windows (S) | v9.6 item 6 (skyline and ground depth); "Stadiums" line in the backlog |
| 4 | Whites kit, sleeve, trouser and number detail (S to M) | Whites kit: v9.5 item 11 (last in v9.5). Sleeve, trouser and number detail: part of item 11 for the kit, otherwise player look (gap 11) |
| 5 | Impact feel, secondary motion, screen finish (M) | Impact feel: v9.5 item 1 (done). Secondary motion, screen finish: v9.6 items 2 and 3 |
| 6 | Crowd with heads, shoulders and empty seats (M) | Known gaps; not scheduled |
| 7 | Appeal and umpire sounds, richer chants, audio mix tuning (M) | Sound feel is v9.5 item 7 (done: glove thump, six swell); appeal and umpire sounds, chants, mix tuning: not scheduled |
| 8 | Stadium structure: stairways, columns, roof trusses, a landmark per ground (M per ground) | "Stadiums" line in the backlog; not scheduled |
| 9 | Tournament awards and player stats; rain delay, wet pitch, DLS (M) | Known gaps; v10 (tournament and career items) and the "Weather" backlog line |
| 10 | Local two-player (M) | v10 list ("Local two-player mode") |
| 11 | Players' look: one bending body, smaller heads, real helmets (M to L) | Known gaps; `?toon` compared and left off (v9.5 item 8); not scheduled |
| 12 | Bowler, batter and fielder animation overhaul (L) | v9.6 item 2 covers secondary motion only; the full overhaul is not scheduled; licensed clips dropped (item 10) |
| 13 | High quality tier (2 to 4 sessions) | v9.9 High quality tier, unchanged |
| 14 | Recorded or synthesised commentary voice (L, depends on assets) | Not scheduled; needs assets, and Sego will not spend money |
| D1 | Licensed real players and teams | Dropped: fictional names stay (Decisions already made) |
| D2 | Test and ODI formats | Dropped: out of scope |
| D3 | User fielding and running control | Dropped: stays AI-controlled (Decisions already made) |
