// The on-screen Sim buttons. Sim 5 / 10 overs / innings need a second tap within 3 s, so a stray touch beside Pause can't throw away an innings.
// The O / J / K / I keys stay instant (replays and tools rely on that).
export function wireSimButtons({ $, sound, requestSim }) {
  const arm = { id: '', timer: 0 };
  const disarm = () => {
    clearTimeout(arm.timer);
    if (arm.id) { const b = $(arm.id); b.classList.remove('arm'); b.innerHTML = b.dataset.label; }
    arm.id = '';
  };
  for (const [id, mode] of [['simOver', 'over'], ['simFive', 'five'], ['simTen', 'ten'], ['simInn', 'innings']]) {
    $(id).addEventListener('click', (e) => {
      const b = e.currentTarget; b.blur(); // blur: Space must not press it again
      if (mode !== 'over') {
        if (arm.id !== id) {
          disarm(); sound.ui();
          b.dataset.label = b.innerHTML; b.classList.add('arm'); b.textContent = 'Tap again to confirm'; arm.id = id;
          arm.timer = setTimeout(disarm, 3000);
          return;
        }
        disarm();
      }
      sound.ui(); requestSim(mode);
    });
  }
}
