// v8.34: phone basics. The touch-only note on the title. Portrait and landscape are both playable.
// Functions only: nothing runs at load. The rules are in src/core/layout.js (pure).
import { S } from '../state.js';
import { keys } from '../context.js';
import { touchOnly } from '../../core/layout.js';

export function syncLayout() {
  const coarse = window.matchMedia ? window.matchMedia('(pointer: coarse)').matches : false;
  const fine = window.matchMedia ? window.matchMedia('(any-pointer: fine)').matches : false;
  const only = /[?&]touch\b/.test(location.search) || touchOnly({ coarse, anyFine: fine, maxTouchPoints: navigator.maxTouchPoints }); // v8.36: ?touch forces it, for desktop testing
  if (only !== document.body.classList.contains('touch-only')) document.body.classList.toggle('touch-only', only);
  // v9.0: iPhone Safari cannot make a page full screen, only a home-screen web app can; other phones and iPad can use the Fullscreen API
  const ios = /iPhone|iPod/.test(navigator.userAgent) && !navigator.standalone && !window.matchMedia('(display-mode: standalone)').matches;
  document.body.classList.toggle('ios-browser', ios);
  document.body.classList.toggle('can-full', !!(document.fullscreenEnabled && document.documentElement.requestFullscreen));
}
export function startLayoutWatch() {
  window.addEventListener('resize', syncLayout);
  window.addEventListener('orientationchange', syncLayout);
  setInterval(syncLayout, 500); // the menu and play states change the in-menu class from many places
  syncLayout();
}
