import {
  CHORD_TYPES, MAJOR_ROOTS, MINOR_ROOTS, chordRoots, chordNotes, chordSymbol, chordSlug, chordMidis, inversions,
  ascendingMidis, INTERVAL_NAMES, keysContainingChord, pretty, slugNote, spokenNote, parseNote, spell,
} from '../public/assets/js/theory.mjs';
import { page, esc, faqHtml, faqLd } from './layout.mjs';
import { kbdFigure, noteChips, joinNames, sidebarTools } from './common.mjs';

const ALL_ROOTS = ['C', 'C#', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'Ab', 'A', 'Bb', 'B'];
const HUB_ROOTS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

export function chordUrl(root, type) {
  return `/chords/${chordSlug(root, type)}/`;
}

/** Find the chord page for a root (any spelling) + type, using the enharmonic the site uses. */
export function findChordPage(root, type) {
  const pc = parseNote(root).pc;
  const r = chordRoots(type).find((x) => parseNote(x).pc === pc);
  return r ? { root: r, url: chordUrl(r, type) } : null;
}

const SUFFIX_TO_TYPE = { '': 'major', m: 'minor', dim: 'diminished', aug: 'augmented', '7': '7', maj7: 'major-7', m7: 'minor-7', m7b5: 'half-diminished', dim7: 'diminished-7' };
export function linkChordSymbol(sym) {
  const m = sym.match(/^([A-G](?:##|bb|#|b)?)(.*)$/);
  if (!m) return esc(sym);
  const t = CHORD_TYPES.find((x) => x.slug === SUFFIX_TO_TYPE[m[2]]);
  if (!t) return esc(prettySym(sym));
  const p = findChordPage(m[1], t);
  return p ? `<a href="${p.url}">${esc(prettySym(sym))}</a>` : esc(prettySym(sym));
}

export function prettySym(sym) {
  const m = sym.match(/^([A-G](?:##|bb|#|b)?)(.*)$/);
  if (!m) return sym;
  return pretty(m[1]) + m[2].replace('b5', '♭5').replace('#5', '♯5');
}

function fingering(n) {
  if (n === 3) return { rh: '1 – 3 – 5', lh: '5 – 3 – 1' };
  if (n === 4) return { rh: '1 – 2 – 3 – 5', lh: '5 – 3 – 2 – 1' };
  return null;
}

function chordTitle(root, type) {
  return `${prettySym(chordSymbol(root, type))} Piano Chord`;
}

export function buildChordPages() {
  const pages = [];
  for (const type of CHORD_TYPES) {
    for (const root of chordRoots(type)) {
      pages.push(chordPage(root, type));
    }
  }
  // root hubs
  for (const root of HUB_ROOTS) pages.push(rootHub(root));
  pages.push(chordIndex());
  return pages;
}

function chordPage(root, type) {
  const notes = chordNotes(root, type);
  const sym = prettySym(chordSymbol(root, type));
  const full = `${pretty(root)} ${type.name}`;
  const spoken = `${spokenNote(root)} ${type.name}`;
  const midis = chordMidis(root, type, 4).map((m) => (m >= 72 && type.iv.length < 5 ? m : m)); // keep close position
  const ivNames = type.iv.map(([s, d]) => INTERVAL_NAMES[`${s},${d}`] || `${s} semitones`);
  const path = chordUrl(root, type);
  const fing = fingering(notes.length);
  const keys = keysContainingChord(root, type);
  const invs = inversions(notes).slice(0, type.iv.length >= 5 ? 1 : notes.length);
  const invLabels = ['Root position', '1st inversion', '2nd inversion', '3rd inversion'];

  const enh = ALL_ROOTS.filter((r) => r !== root && parseNote(r).pc === parseNote(root).pc);
  const enhNote = enh.length
    ? ` On the keyboard it is the same as <strong>${pretty(enh[0])}${type.symbol}</strong> (an enharmonic spelling), so if you see that name, play exactly the same keys.`
    : '';

  const faqs = [
    [`What notes are in the ${sym} chord?`, `The ${full} chord (${sym}) is made of ${notes.length} notes: ${joinNames(notes)}.`],
    [`How do you play ${sym} on the piano?`, fing
      ? `Place your right-hand fingers ${fing.rh} on ${joinNames(notes)}, starting from ${pretty(root)}. With the left hand use fingers ${fing.lh}.`
      : `Play the root ${pretty(notes[0])} and the 7th ${pretty(notes[3])} with your left hand, and the ${pretty(notes[1])}, ${pretty(notes[2])} and ${pretty(notes[4])} with your right hand. Spreading the notes between both hands makes this ${notes.length}-note chord easy to reach.`],
    [`What is the formula of a ${type.name} chord?`, `A ${type.name} chord is built from the ${ivNames.join(', ')} above the root. In ${pretty(root)}, that gives ${joinNames(notes)}.`],
  ];
  if (keys.length) {
    faqs.push([`Which keys contain the ${sym} chord?`, `${sym} appears naturally in these major keys: ${keys.map((k) => `${pretty(k.key)} major (as ${k.roman})`).join(', ')}.`]);
  }
  if (type.slug === 'major' || type.slug === 'minor') {
    const other = CHORD_TYPES.find((t) => t.slug === (type.slug === 'major' ? 'minor' : 'major'));
    const op = findChordPage(root, other);
    faqs.push([`What is the difference between ${pretty(root)} major and ${pretty(root)} minor?`,
      `Only the third changes. ${pretty(root)} major uses ${pretty(spell(root, 4, 3))} (a major third), while ${pretty(root)} minor uses ${pretty(spell(root, 3, 3))} (a minor third). Root and fifth stay the same.${op ? ` See the <a href="${op.url}">${pretty(op.root)} ${other.name} chord</a>.` : ''}`]);
  }

  const sameRoot = CHORD_TYPES.filter((t) => t !== type).map((t) => findChordPage(root, t) && { t, p: findChordPage(root, t) }).filter(Boolean);
  const sameType = chordRoots(type).filter((r) => r !== root);

  const body = `<div class="page-grid"><article>
<span class="eyebrow">Piano chord</span>
<h1>${esc(sym)} Piano Chord <span class="muted" style="font-size:.55em;display:block;margin-top:.3rem">${esc(spoken)}</span></h1>
<p class="lead">The <strong>${esc(full)}</strong> chord (${esc(sym)}) contains the notes <strong>${joinNames(notes)}</strong>. ${esc(type.desc)}${enhNote}</p>
${kbdFigure({ midis, names: notes, title: `${sym} chord on a piano keyboard`, caption: 'Tap any key to hear it. Highlighted keys show the chord in root position.' })}
<h2 id="notes">Notes and formula</h2>
${noteChips(notes, ivNames)}
<div class="table-wrap"><table><thead><tr><th>Note</th><th>Interval from root</th><th>Semitones</th></tr></thead><tbody>
${notes.map((n, i) => `<tr><td><strong>${pretty(n)}</strong></td><td>${esc(ivNames[i])}</td><td>${type.iv[i][0]}</td></tr>`).join('')}
</tbody></table></div>
<h2 id="fingering">How to play ${esc(sym)} (fingering)</h2>
${fing ? `<div class="table-wrap"><table><thead><tr><th>Hand</th><th>Fingers</th><th>Notes</th></tr></thead><tbody>
<tr><td>Right hand</td><td>${fing.rh}</td><td>${notes.map(pretty).join(' – ')}</td></tr>
<tr><td>Left hand</td><td>${fing.lh}</td><td>${notes.map(pretty).join(' – ')}</td></tr>
</tbody></table></div>
<p>Finger numbers: 1 = thumb, 2 = index, 3 = middle, 4 = ring, 5 = pinky. Keep your wrist level and your fingers curved, and press all keys at the same time so the chord sounds as one. If the stretch feels uncomfortable, try one of the inversions below — they are often easier to reach and smoother to move between.</p>`
    : `<p>Five-note chords are usually split between the hands. A common voicing: the <strong>left hand</strong> plays the root ${pretty(notes[0])} and the 7th ${pretty(notes[3])} (fingers 5 and 1 or 5 and 2), while the <strong>right hand</strong> plays ${pretty(notes[1])}, ${pretty(notes[2])} and ${pretty(notes[4])} (fingers 1, 2 and 4). Jazz pianists often leave out the 5th (${pretty(notes[2])}) altogether — it adds little colour and frees a finger.</p>`}
<h2 id="inversions">${type.iv.length >= 5 ? 'Voicing' : `${esc(sym)} inversions`}</h2>
${type.iv.length >= 5 ? `<p>Because it has five notes, ${esc(sym)} is rarely played in one hand in close position. Use the split-hand voicing above, or drop the 5th and play the remaining four notes as a compact right-hand shape over a bass note.</p>`
    : `<p>An inversion keeps the same notes but puts a different one at the bottom. Inversions let you move between chords with minimal hand movement, which is the secret to smooth-sounding accompaniment.</p>
${invs.map((inv, i) => {
      const ms = ascendingMidis(inv, 4);
      return `<h3>${invLabels[i]}: ${inv.map(pretty).join(' – ')}</h3>${kbdFigure({ midis: ms, names: inv, title: `${sym} ${invLabels[i]}`, buttons: [['Play', 'chord']] })}`;
    }).join('')}`}
${keys.length ? `<h2 id="keys">Keys that contain ${esc(sym)}</h2>
<p>${esc(sym)} is a diatonic chord (it uses only notes of the scale) in these major keys:</p>
<div class="table-wrap"><table><thead><tr><th>Key</th><th>Function</th></tr></thead><tbody>
${keys.map((k) => `<tr><td><a href="/scales/${slugNote(k.key)}-major/">${pretty(k.key)} major</a></td><td>${esc(k.roman)} chord</td></tr>`).join('')}
</tbody></table></div>` : ''}
<h2 id="related">Related chords</h2>
<h3>Other ${pretty(root)} chords</h3>
<ul class="chips">${sameRoot.map(({ t, p }) => `<li><a href="${p.url}">${esc(prettySym(p.root + t.symbol))}</a></li>`).join('')}</ul>
<h3>${esc(type.name[0].toUpperCase() + type.name.slice(1))} chords in other keys</h3>
<ul class="chips">${sameType.map((r) => `<li><a href="${chordUrl(r, type)}">${esc(prettySym(r + type.symbol))}</a></li>`).join('')}</ul>
${faqHtml(faqs)}
</article>
<aside>
<div class="side-box"><h2>${esc(sym)} at a glance</h2><ul>
<li><strong>Notes:</strong> ${notes.map(pretty).join(', ')}</li>
<li><strong>Type:</strong> ${esc(type.name)}</li>
<li><strong>Symbol:</strong> ${esc(sym)}</li>
<li><strong>Number of notes:</strong> ${notes.length}</li>
</ul></div>
${sidebarTools}
</aside></div>`;

  return {
    path,
    html: page({
      title: `${sym} Piano Chord – ${full} Notes, Fingering & Inversions`,
      description: `How to play the ${sym} (${full}) chord on piano: notes ${notes.map(pretty).join(', ')}, keyboard diagram with sound, fingering for both hands, inversions and related chords.`,
      path,
      body,
      crumbs: [['Home', '/'], ['Chords', '/chords/'], [`${pretty(root)} chords`, `/chords/${slugNote(hubRootFor(root))}/`], [sym, path]],
      jsonld: [faqLd(faqs.map(([q, a]) => [q, a]))],
    }),
    priority: type.slug === 'major' || type.slug === 'minor' || type.slug === '7' ? 0.8 : 0.6,
  };
}

function hubRootFor(root) {
  const pc = parseNote(root).pc;
  return HUB_ROOTS.find((r) => parseNote(r).pc === pc);
}

function rootHub(root) {
  const path = `/chords/${slugNote(root)}/`;
  const rows = CHORD_TYPES.map((t) => {
    const p = findChordPage(root, t);
    const notes = chordNotes(p.root, t);
    return `<tr><td><a href="${p.url}"><strong>${esc(prettySym(p.root + t.symbol))}</strong></a></td><td>${esc(t.name)}</td><td>${notes.map(pretty).join(' – ')}</td></tr>`;
  }).join('');
  const minorAlt = MINOR_ROOTS.find((r) => r !== root && parseNote(r).pc === parseNote(root).pc);
  const body = `<span class="eyebrow">Chord library</span>
<h1>All ${pretty(root)} Piano Chords${minorAlt ? ` (and ${pretty(minorAlt)})` : ''}</h1>
<p class="lead">Every common chord built on ${pretty(root)}${minorAlt ? ` / ${pretty(minorAlt)}` : ''}, with its notes. Click a chord to see it on an interactive keyboard, hear it, and learn the fingering and inversions.</p>
<div class="table-wrap"><table><thead><tr><th>Chord</th><th>Type</th><th>Notes</th></tr></thead><tbody>${rows}</tbody></table></div>
<h2>Chords on other roots</h2>
<ul class="chips">${HUB_ROOTS.map((r) => `<li><a href="/chords/${slugNote(r)}/"${r === root ? ' aria-current="page"' : ''}>${pretty(r)}</a></li>`).join('')}</ul>
<p>Not sure which chord you need? Use the <a href="/tools/chord-finder/">chord finder</a> to try any root and chord type instantly.</p>`;
  return {
    path,
    html: page({
      title: `${pretty(root)} Piano Chords – All ${pretty(root)} Chord Types With Notes`,
      description: `All ${pretty(root)} piano chords in one place: major, minor, 7th, maj7, m7, diminished, augmented, sus and 9th chords, with notes and interactive diagrams.`,
      path, body, crumbs: [['Home', '/'], ['Chords', '/chords/'], [`${pretty(root)} chords`, path]],
    }),
    priority: 0.7,
  };
}

function chordIndex() {
  const path = '/chords/';
  const sections = CHORD_TYPES.map((t) => `<h3 id="${t.slug}">${esc(t.name[0].toUpperCase() + t.name.slice(1))} chords</h3>
<p class="muted" style="margin-bottom:.4rem">${esc(t.desc)}</p>
<ul class="chips">${chordRoots(t).map((r) => `<li><a href="${chordUrl(r, t)}">${esc(prettySym(r + t.symbol))}</a></li>`).join('')}</ul>`).join('');
  const body = `<span class="eyebrow">Chord library</span>
<h1>Piano Chords Chart</h1>
<p class="lead">A complete library of ${CHORD_TYPES.length * 12} piano chords. Every chord page shows the notes on an interactive keyboard you can hear, the fingering for both hands, all inversions, and the keys the chord belongs to.</p>
<div class="btn-row"><a class="btn" href="/tools/chord-finder/">Open the chord finder</a><a class="btn ghost" href="/learn/">Learn chord basics</a></div>
<h2>Browse by root note</h2>
<ul class="chips">${HUB_ROOTS.map((r) => `<li><a href="/chords/${slugNote(r)}/">${pretty(r)} chords</a></li>`).join('')}</ul>
<h2>Browse by chord type</h2>
${sections}
<h2>How chords are built</h2>
<p>Most chords are built by stacking thirds. A <strong>triad</strong> has three notes — root, third and fifth. Whether the third is major (4 semitones) or minor (3 semitones), and whether the fifth is perfect, diminished or augmented, decides the chord's character. Add a seventh on top and you get the four-note <strong>seventh chords</strong> that colour jazz, soul and pop. Add a ninth for even richer sounds.</p>
<p>The quickest way to learn them is to pick one chord type — say, minor — and play it on every root, listening to how the shape changes between white and black keys.</p>`;
  return {
    path,
    html: page({ title: 'Piano Chords Chart – Every Chord With Notes, Fingering & Sound', description: `Free piano chord chart with ${CHORD_TYPES.length * 12} chords: major, minor, 7th, maj7, m7, diminished, augmented, sus, 6th and 9th chords in all 12 keys, with interactive diagrams.`, path, body, crumbs: [['Home', '/'], ['Chords', path]] }),
    priority: 0.9,
  };
}

export { HUB_ROOTS };
