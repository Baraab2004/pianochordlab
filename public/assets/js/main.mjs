// Site-wide behaviour: theme toggle, mobile menu, play buttons and clickable keyboards.
const root = document.documentElement;

const themeBtn = document.querySelector('[data-theme-toggle]');
if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    const cur = root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = cur === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
  });
}

const menuBtn = document.querySelector('[data-menu]');
if (menuBtn) {
  menuBtn.addEventListener('click', () => {
    const open = document.body.classList.toggle('nav-open');
    menuBtn.setAttribute('aria-expanded', String(open));
  });
}

let audio = null;
async function getAudio() {
  if (!audio) audio = await import('./audio.mjs');
  return audio;
}

function flash(svg, midis, ms = 900) {
  if (!svg) return;
  midis.forEach((m) => {
    const el = svg.querySelector(`[data-midi="${m}"]`);
    if (!el) return;
    el.classList.add('hit');
    setTimeout(() => el.classList.remove('hit'), ms);
  });
}

document.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-play]');
  if (btn) {
    const a = await getAudio();
    const midis = btn.dataset.play.split(',').map(Number);
    const mode = btn.dataset.mode || 'chord';
    const scope = btn.closest('[data-kbd-scope]');
    const svg = scope ? scope.querySelector('svg.kbd') : null;
    if (mode === 'seq') {
      midis.forEach((m, i) => setTimeout(() => flash(svg, [m], 300), i * 320));
      a.playSequence(midis);
    } else if (mode === 'arp') {
      a.playChord(midis, { arpeggio: 0.12 });
      flash(svg, midis, 1200);
    } else {
      a.playChord(midis);
      flash(svg, midis, 1200);
    }
    return;
  }
});

document.addEventListener('pointerdown', async (e) => {
  const key = e.target.closest('svg.kbd [data-midi]');
  if (!key || key.closest('[data-custom-kbd]')) return;
  const a = await getAudio();
  const m = Number(key.dataset.midi);
  a.playNote(m);
  key.classList.add('hit');
  setTimeout(() => key.classList.remove('hit'), 250);
});
