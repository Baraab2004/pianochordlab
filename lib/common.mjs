import { renderKeyboard, rangeFor } from '../public/assets/js/keyboard.mjs';
import { pretty, parseNote } from '../public/assets/js/theory.mjs';
import { esc } from './layout.mjs';

/** Keyboard figure with labels + play buttons. */
export function kbdFigure({ midis, names, title, buttons = [['Play chord', 'chord'], ['Arpeggio', 'arp']], minOctaves = 2, big = false, caption = '' }) {
  const { start, end } = rangeFor(midis, minOctaves);
  const labels = {};
  midis.forEach((m, i) => (labels[m] = names ? pretty(names[i]) : ''));
  const svg = renderKeyboard({ start, end, highlight: midis, labels, title, interactive: true });
  const btns = buttons
    .map(([label, mode, list]) => `<button class="btn ${mode === 'chord' ? '' : 'ghost'} small" type="button" data-play="${(list || midis).join(',')}" data-mode="${mode}">▶ ${esc(label)}</button>`)
    .join('');
  return `<figure class="card${big ? ' kbd-big' : ''}" data-kbd-scope style="margin:1rem 0 1.5rem">
<div class="kbd-wrap">${svg}</div>
${btns ? `<div class="btn-row">${btns}</div>` : ''}
${caption ? `<figcaption class="muted" style="font-size:.9rem">${caption}</figcaption>` : ''}
</figure>`;
}

export function noteChips(names, sub = []) {
  return `<ul class="notes">${names.map((n, i) => `<li>${esc(pretty(n))}${sub[i] ? `<small>${esc(sub[i])}</small>` : ''}</li>`).join('')}</ul>`;
}

export function joinNames(names) {
  const p = names.map(pretty);
  if (p.length <= 2) return p.join(' and ');
  return p.slice(0, -1).join(', ') + ' and ' + p[p.length - 1];
}

export function sameAs(a, b) {
  return parseNote(a).pc === parseNote(b).pc;
}

export const sidebarTools = `<div class="side-box"><h2>Free piano tools</h2><ul>
<li><a href="/tools/chord-finder/">🎹 Chord finder</a></li>
<li><a href="/tools/scale-finder/">🎼 Scale finder</a></li>
<li><a href="/tools/virtual-piano/">🎵 Virtual piano</a></li>
<li><a href="/tools/metronome/">⏱️ Metronome</a></li>
<li><a href="/tools/chord-progression-generator/">🔁 Progression generator</a></li>
<li><a href="/tools/ear-training/">👂 Ear training</a></li>
<li><a href="/tools/circle-of-fifths/">⭕ Circle of fifths</a></li>
</ul></div>`;
