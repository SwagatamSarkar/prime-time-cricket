// The hands-on lessons: runs one step at a time inside the nets. Judging is in src/modes/lessons.js (pure). A lesson keeps no run
// log, writes no record or save, and puts the ball machine and hint settings back as it found them.
import { $ } from '../hud/hud.js';
import { S } from '../state.js';
import { batSgn, coach, menu, sound } from '../context.js';
import { goMenu } from './matchflow.js';
import { startPractice } from './practice.js';
import { LESSONS_KEY, Lesson, STEPS, goalOf, normalizeProgress, stepsFor } from '../../modes/lessons.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const isTouch = () => document.body.classList.contains('touch-only');
export const lessonsPassed = () => { try { return normalizeProgress(window.localStorage.getItem(LESSONS_KEY)); } catch { return []; } };
function markPassed(id) { const p = lessonsPassed(); if (p.includes(id)) return; try { window.localStorage.setItem(LESSONS_KEY, JSON.stringify({ passed: [...p, id] })); } catch { /* storage may be off */ } }

// what the lesson teaches: the control it rings
const TEACH = { cue: '#cue', defend: '#tDefend', stance: '#tStance, #stance', strip: '#tStrip', pace: '#tPace', ball: '#tSpin', release: '#tRelease, #meter', pick: '#bowlpanel' };
let facts = {}, listOpen = false, html = '', finished = false;

function hold(on) { S.lessonHold = !!on; if (!on) S.last = performance.now(); }
const holding = () => listOpen || !!(S.lesson && S.lesson.step.role === 'quiz' && !S.lesson.passed);

/** From the menu or the list: start the step in the right nets. */
export function startLesson(id) {
  const prev = S.lessonSaved;
  endLesson();
  const step = STEPS.find((s) => s.id === id) || STEPS[0];
  S.lessonNext = step.id;
  S.lessonSaved = prev || { machine: S.practiceMachine, force: S.practiceForce, hints: coach.enabled, runLog: S.lastRunLog };
  S.practiceMachine = { pace: 'slow', line: 'middle', length: 'good', type: 'straight' };
  S.practiceForce = 'auto';
  coach.enabled = false;
  const saved = S.lastRunLog;
  startPractice({ ...menu.config, difficulty: 'easy' }, step.role === 'bowl' ? 'bowl' : 'bat');
  S.runLog = null; S.lastRunLog = saved; // a lesson is not a run: nothing is logged or saved
}
/** The nets are up (called by showNets). */
export function activateLesson() {
  if (!S.lessonNext) return;
  S.lesson = new Lesson(S.lessonNext); S.lessonNext = null; facts = {}; listOpen = false; finished = false; html = '';
  document.body.classList.add('lesson');
  hold(holding());
  renderLesson();
}
/** Leaving the nets (called by hideNets): put everything back. */
export function endLesson() {
  if (!S.lesson) return;
  S.lesson = null; listOpen = false; finished = false; html = '';
  hold(false);
  document.body.classList.remove('lesson');
  for (const el of document.querySelectorAll('.teach')) el.classList.remove('teach');
  const was = S.lessonSaved;
  if (was && !S.lessonNext) { S.practiceMachine = was.machine; S.practiceForce = was.force; coach.enabled = was.hints; S.lessonSaved = null; }
  const card = $('lesson'); card.classList.remove('show', 'list', 'ask'); card.innerHTML = '';
}

export function lessonFact(o) { if (S.lesson) Object.assign(facts, o); }
function settle(v) {
  const L = S.lesson;
  if (L.passed) { markPassed(L.step.id); sound.cheer(0.5); }
  else if (v && v.ok) sound.ui(true);
  renderLesson();
}
/** One ball is over: judge it. */
export function lessonBall(o) {
  const L = S.lesson; if (!L || L.passed || L.step.id === 'bowler' || L.step.role === 'quiz') { facts = {}; return; }
  const f = { ...facts, swung: !!S.swing.used, loft: S.swing.loft, defend: S.swing.defend, advance: S.swing.advance, stance: S.stance,
    aim: S.swing.aim ? (S.swing.aim * batSgn() > 0 ? 'off' : 'leg') : null, noBall: !!S.noBallNow, wide: o.extra === 'wide' };
  facts = {};
  settle(L.ball(f));
}
/** A bowler was chosen. */
export function lessonBowler(type) { const L = S.lesson; if (L && L.step.id === 'bowler' && !L.passed) settle(L.ball({ bowlerType: type })); }

function answer(review) { const L = S.lesson; if (!L || listOpen) return; const v = L.answer(review); if (!v) return; if (L.passed) hold(false); settle(v); }
function openList(on) { listOpen = on; hold(holding()); html = ''; renderLesson(); }
function next() {
  const list = stepsFor(isTouch()), i = list.findIndex((s) => s.id === S.lesson.step.id);
  if (i < 0 || i >= list.length - 1) { finished = true; renderLesson(); } else startLesson(list[i + 1].id);
}
function act(a, id) {
  sound.ui();
  if (a === 'list') openList(true);
  else if (a === 'close') openList(false);
  else if (a === 'go') startLesson(id);
  else if (a === 'next') next();
  else if (a === 'yes' || a === 'no') answer(a === 'yes');
  else if (a === 'quit') goMenu();
}
const btn = (a, label, more = '') => `<button type="button" data-a="${a}"${more}>${label}</button>`;

export function renderLesson() {
  const L = S.lesson, card = $('lesson'); if (!L) return;
  const touch = isTouch(), list = stepsFor(touch), n = Math.max(0, list.findIndex((s) => s.id === L.step.id)) + 1, step = L.step;
  let h;
  if (listOpen) {
    const done = lessonsPassed();
    h = `<small>Lessons · ${list.filter((s) => done.includes(s.id)).length} of ${list.length} passed</small><div class="llist">${list.map((s, i) => `<button type="button" data-a="go" data-id="${s.id}"${done.includes(s.id) ? ' class="ok"' : ''}>${i + 1}. ${esc(s.title)}</button>`).join('')}</div><div class="lbtns">${btn('close', 'Back')}${btn('quit', 'Leave')}</div>`;
  } else if (finished) {
    h = `<small>Lessons done</small><h3>You are ready</h3><div class="lbtns">${btn('list', 'Lessons')}${btn('quit', 'Menu')}</div>`;
  } else {
    const q = L.question, of = goalOf(step) > 1 ? ` <em>${L.count} of ${goalOf(step)}</em>` : '';
    const ask = q ? `<p class="lq">${esc(q.q)}</p><div class="lbtns">${btn('yes', touch ? 'Review' : 'Review (Y)')}${btn('no', touch ? 'No review' : 'No review (N)')}</div>` : '';
    const line = `<p class="ln">${esc(L.passed ? `${L.say}. Step passed.` : L.say)}</p>${L.tip ? `<p class="ltip">Tip: ${esc(L.tip)}</p>` : ''}`;
    h = `<small>Step ${n} of ${list.length}</small><h3>${esc(step.title)}${of}</h3><p>${esc(touch ? step.touch : step.keys)}</p>${ask}${line}<div class="lbtns">${L.passed ? btn('next', 'Next step', ' class="go"') : btn('next', 'Skip step')}${btn('list', 'Lessons')}${btn('quit', 'Leave')}</div>`;
  }
  card.classList.add('show'); card.classList.toggle('list', listOpen); card.classList.toggle('ask', !listOpen && !!L.question);
  if (h !== html) { card.innerHTML = h; html = h; }
  for (const el of document.querySelectorAll('.teach')) el.classList.remove('teach');
  const sel = !listOpen && !L.passed && TEACH[step.teach];
  if (sel) for (const el of document.querySelectorAll(sel)) el.classList.add('teach');
}

/** Keys while the drill is held for the list or a question. */
export function lessonKey(key) {
  const k = String(key).toLowerCase();
  if (listOpen) { if (k === 'escape') openList(false); return; }
  if (k === 'y') answer(true); else if (k === 'n') answer(false); else if (k === 'escape') goMenu();
}

export function initLessons() {
  const card = $('lesson');
  card.addEventListener('pointerdown', (e) => e.stopPropagation());
  card.addEventListener('click', (e) => { e.stopPropagation(); const b = e.target.closest('[data-a]'); if (b) { b.blur(); act(b.dataset.a, b.dataset.id); } });
}
/** The menu's "Learn to play": the first step not yet passed. */
export function startFromMenu() {
  const done = lessonsPassed(), list = stepsFor(isTouch());
  startLesson((list.find((s) => !done.includes(s.id)) || list[0]).id);
}
