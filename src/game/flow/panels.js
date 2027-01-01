// Split out of main.js (v8.32): help panel, bug report and pause.
import { badChanges, chartNames, innings, errorLog, helpMarkerNow, holdLower, keys, perfEl, perfStats, sessionStats } from '../context.js';
import { S } from '../state.js';
import { $ } from '../hud/hud.js';
import { formatReport } from '../../core/bugreport.js';
import { BUILD_ID, VERSION_LABEL } from '../../core/version.js';
import { mountCharts } from '../../hud/chartpanel.js';
import { overTotals } from '../../hud/overchart.js';
import { togglePause } from '../../menu/screens.js';

export function helpTab(t) {
  document.querySelectorAll('#help .htabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === t));
  document.querySelectorAll('#help .pane').forEach((p) => p.classList.toggle('on', p.dataset.pane === t));
}
export function setHelp(on) {
  S.helpOpen = on;
  if (on) { syncHelpMarker(); $('helpReportNote').textContent = 'Something wrong? Press this while it is on screen.'; $('helpReportText').hidden = true; }
  $('help').classList.toggle('open', on);
  // open on the tab that matches what you are doing: nets, bowling, or batting
  if (on && document.body.classList.contains('pad-on')) helpTab('pad'); // v9.2: on an Xbox the panel opens on the pad page
  else if (on) helpTab(S.state === 'menu' ? 'bat' : S.practiceOn ? (S.practiceMode === 'bowl' ? 'bowl' : 'bat') : S.state === 'aim' || S.state === 'pick' || !S.userBatting ? 'bowl' : 'bat');
}
export function toggleHelp() { setHelp(!S.helpOpen); }
export function syncHelpMarker() { document.querySelectorAll('#helpMarker button').forEach((b) => { const on = b.dataset.v === helpMarkerNow(); b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); }); }
// "Copy bug report" in the H panel. The sim is stopped while the panel is open, so the report is of the moment H was pressed.
export function reportText() {
  const log = S.runLog ? { ...S.runLog.toJSON(), ticks: S.simTick } : S.lastRunLog ? S.lastRunLog.toJSON() : null;
  const errors = [...errorLog, ...badChanges.slice(-3).map((c) => `unlisted state change ${c.from} -> ${c.to} at tick ${c.tick}`)];
  return formatReport({
    version: VERSION_LABEL, build: BUILD_ID, when: new Date().toISOString(), browser: navigator.userAgent,
    screen: `${window.innerWidth}x${window.innerHeight} @${window.devicePixelRatio}`, graphics: `${S.qualitySetting} (${S.tier})`,
    device: {
      avgMs: sessionStats.avg, p99Ms: sessionStats.percentile(99), frames: sessionStats.count, tier: S.tier, tierStart: S.tierStart, tierChanges: S.tierChanges,
      pixelRatio: S.renderer.getPixelRatio(), dpr: window.devicePixelRatio, screen: `${screen.width}x${screen.height}`, window: `${window.innerWidth}x${window.innerHeight}`,
      touch: navigator.maxTouchPoints > 0 || 'ontouchstart' in window, gamepad: !!(navigator.getGamepads && [...navigator.getGamepads()].some(Boolean)),
    },
    query: location.search, state: S.state, tick: S.simTick, camera: S.camMode, errors,
  }, log);
}
export async function copyReport() {
  const note = $('helpReportNote'), box = $('helpReportText');
  box.hidden = true; note.textContent = 'Copying...';
  const text = reportText();
  try {
    // Safari only allows a clipboard write started by the click itself, so it is handed the text as a promise.
    if (window.ClipboardItem) await navigator.clipboard.write([new ClipboardItem({ 'text/plain': text.then((s) => new Blob([s], { type: 'text/plain' })) })]);
    else await navigator.clipboard.writeText(await text);
    note.textContent = 'Copied. Paste it into a message and say what went wrong.';
  } catch {
    box.value = await text; box.hidden = false; box.focus(); box.select(); box.scrollTop = 0;
    note.textContent = 'The browser would not copy it. Copy the text below by hand.';
  }
}
function pauseCharts() { // v8.4: this innings so far, plus the innings already played
  const done = S.match && !S.challenge ? S.match.innings.map((inn) => ({ label: inn.log.teamId, balls: inn.log.charts || [], overs: inn.log.overs, maxOvers: inn.log.maxOvers, batNames: inn.log.batNames || [], bowlNames: inn.log.bowlNames || [] })) : [];
  const now = (S.match && S.battingTeam && S.chartBalls.length) ? [{ label: `${S.battingTeam.id} now`, balls: S.chartBalls, overs: overTotals(innings.history, innings.ballsPerOver), maxOvers: innings.maxOvers, ...chartNames() }] : [];
  mountCharts($('pCharts'), [...done, ...now], { keep: false });
}
export function setPaused(on) {
  S.paused = on;
  $('pause').classList.toggle('open', on);
  if (on && !S.practiceOn && S.state !== 'menu') pauseCharts(); else $('pCharts').innerHTML = '';
  if (on) { for (const k of Object.keys(keys)) keys[k] = false; }
}
export function togglePauseKey() { setPaused(togglePause(S.paused, S.state)); }
export function setPerf(on) { S.perfOn = on; if (perfEl) perfEl.classList.toggle('show', on); if (on) perfStats.reset(); }
