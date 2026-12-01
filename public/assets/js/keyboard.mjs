// SVG piano keyboard renderer. Returns an SVG string (works in Node and in the browser).
const BLACK = new Set([1, 3, 6, 8, 10]);
const WHITE_W = 24;
const WHITE_H = 120;
const BLACK_W = 14;
const BLACK_H = 76;
// offset of black key centre relative to the left edge of the white key it follows
const BLACK_OFFSET = { 1: 0.62, 3: 0.72, 6: 0.6, 8: 0.68, 10: 0.76 };

export function isBlack(m) {
  return BLACK.has(((m % 12) + 12) % 12);
}

/**
 * @param {object} o
 * @param {number} o.start first MIDI note (should be a white key)
 * @param {number} o.end last MIDI note (inclusive, should be a white key)
 * @param {Object<number,string>} [o.labels] midi -> label shown on highlighted key
 * @param {number[]} [o.highlight] midis to highlight
 * @param {number[]} [o.secondary] midis to highlight with the secondary colour
 * @param {string} [o.title] accessible title
 * @param {boolean} [o.interactive] add data-midi attributes for click handling
 */
export function renderKeyboard(o) {
  const hl = new Set(o.highlight || []);
  const sec = new Set(o.secondary || []);
  const labels = o.labels || {};
  const whites = [];
  const blacks = [];
  let x = 0;
  for (let m = o.start; m <= o.end; m++) {
    if (!isBlack(m)) {
      whites.push({ m, x });
      x += WHITE_W;
    } else {
      const off = BLACK_OFFSET[m % 12] ?? 0.66;
      blacks.push({ m, x: x - WHITE_W + WHITE_W * off - BLACK_W / 2 + WHITE_W * 0.35 });
    }
  }
  const width = x;
  const attrs = (m) => (o.interactive ? ` data-midi="${m}" tabindex="-1"` : '');
  let s = `<svg class="kbd" viewBox="0 0 ${width} ${WHITE_H + 2}" role="img" aria-label="${esc(o.title || 'Piano keyboard')}" xmlns="http://www.w3.org/2000/svg">`;
  for (const w of whites) {
    const cls = hl.has(w.m) ? 'w on' : sec.has(w.m) ? 'w on2' : 'w';
    s += `<rect class="${cls}" x="${w.x + 0.5}" y="0.5" width="${WHITE_W - 1}" height="${WHITE_H}" rx="3"${attrs(w.m)}/>`;
    if (labels[w.m] != null) {
      s += `<text class="lbl" x="${w.x + WHITE_W / 2}" y="${WHITE_H - 10}" text-anchor="middle">${esc(labels[w.m])}</text>`;
    }
  }
  for (const b of blacks) {
    const cls = hl.has(b.m) ? 'b on' : sec.has(b.m) ? 'b on2' : 'b';
    s += `<rect class="${cls}" x="${b.x}" y="0.5" width="${BLACK_W}" height="${BLACK_H}" rx="2"${attrs(b.m)}/>`;
    if (labels[b.m] != null) {
      s += `<text class="lbl lb" x="${b.x + BLACK_W / 2}" y="${BLACK_H - 8}" text-anchor="middle">${esc(labels[b.m])}</text>`;
    }
  }
  s += '</svg>';
  return s;
}

function esc(t) {
  return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Choose a keyboard range (white-key aligned) that covers the given midis with some margin.
export function rangeFor(midis, minOctaves = 2) {
  let lo = Math.min(...midis);
  let hi = Math.max(...midis);
  lo = lo - (lo % 12); // C below
  hi = hi - (hi % 12) + 11; // B above
  if (hi - lo + 1 < minOctaves * 12) hi = lo + minOctaves * 12 - 1;
  return { start: lo, end: hi };
}
