import {
  SCALE_TYPES, scaleRoots, scaleNotes, scaleSlug, stepPattern, MAJOR_FINGERING, diatonicChords, keySignature,
  relativeMinor, relativeMajor, ascendingMidis, pretty, slugNote, spokenNote, parseNote, spell,
} from '../public/assets/js/theory.mjs';
import { page, esc, faqHtml, faqLd } from './layout.mjs';
import { kbdFigure, noteChips, joinNames, sidebarTools } from './common.mjs';
import { linkChordSymbol, prettySym } from './chords.mjs';

export function scaleUrl(root, type) {
  return `/scales/${scaleSlug(root, type)}/`;
}

export function findScalePage(root, typeSlug) {
  const type = SCALE_TYPES.find((t) => t.slug === typeSlug);
  const pc = parseNote(root).pc;
  const r = scaleRoots(type).find((x) => parseNote(x).pc === pc);
  return r ? { root: r, url: scaleUrl(r, type), type } : null;
}

const DEGREE_NAMES = ['tonic', 'supertonic', 'mediant', 'subdominant', 'dominant', 'submediant', 'leading tone'];

export function buildScalePages() {
  const pages = [];
  for (const type of SCALE_TYPES) for (const root of scaleRoots(type)) pages.push(scalePage(root, type));
  pages.push(scaleIndex());
  return pages;
}

function scalePage(root, type) {
  const notes = scaleNotes(root, type);
  const name = `${pretty(root)} ${type.name}`;
  const path = scaleUrl(root, type);
  const up = ascendingMidis([...notes, notes[0]], 4);
  const down = [...up].reverse();
  const pattern = stepPattern(type);
  const chords = diatonicChords(root, type);
  const isMajor = type.slug === 'major';
  const isMinor = type.slug === 'natural-minor';
  const fing = isMajor ? MAJOR_FINGERING[root] : null;
  const ks = isMajor ? keySignature(root) : isMinor ? keySignature(relativeMajor(root)) : null;
  const rel = isMajor ? findScalePage(relativeMinor(root), 'natural-minor') : isMinor ? findScalePage(relativeMajor(root), 'major') : null;
  const ksText = ks ? (ks.sharps.length ? `${ks.sharps.length} sharp${ks.sharps.length > 1 ? 's' : ''} (${ks.sharps.map(pretty).join(', ')})`
    : ks.flats.length ? `${ks.flats.length} flat${ks.flats.length > 1 ? 's' : ''} (${ks.flats.map(pretty).join(', ')})` : 'no sharps or flats') : '';

  const faqs = [
    [`What notes are in the ${name} scale?`, `The ${name} scale has ${notes.length} notes: ${joinNames(notes)}, then back to ${pretty(root)}.`],
    [`What is the step pattern of the ${type.name} scale?`, `Using W for a whole step and H for a half step, the ${type.name} scale follows the pattern ${pattern.join(' – ')}.`],
  ];
  if (ks) faqs.push([`How many sharps or flats does ${name} have?`, `${name} has ${ksText}.`]);
  if (rel) faqs.push([`What is the relative ${isMajor ? 'minor' : 'major'} of ${name}?`, `The relative ${isMajor ? 'minor' : 'major'} of ${name} is <a href="${rel.url}">${pretty(rel.root)} ${rel.type.name}</a>. Both scales share exactly the same notes and key signature.`]);
  if (fing) faqs.push([`What is the fingering for ${name}?`, `Right hand: ${fing.rh}. Left hand: ${fing.lh} (one octave, ascending).`]);

  const others = SCALE_TYPES.filter((t) => t !== type).map((t) => findScalePage(root, t.slug)).filter(Boolean);
  const sameType = scaleRoots(type).filter((r) => r !== root);

  const body = `<div class="page-grid"><article>
<span class="eyebrow">Piano scale</span>
<h1>${esc(name)} Scale on Piano <span class="muted" style="font-size:.55em;display:block;margin-top:.3rem">${esc(spokenNote(root))} ${esc(type.name)}</span></h1>
<p class="lead">The <strong>${esc(name)}</strong> scale contains the notes <strong>${joinNames(notes)}</strong>. ${esc(type.desc)}</p>
${kbdFigure({ midis: up, names: [...notes, notes[0]], title: `${name} scale on a piano keyboard`, buttons: [['Play ascending', 'seq'], ['Play descending', 'seq', down]], caption: 'Tap any key to hear it. Highlighted keys show one octave of the scale.' })}
<h2 id="notes">Notes of the ${esc(name)} scale</h2>
${noteChips(notes, notes.length === 7 ? DEGREE_NAMES : [])}
<p><strong>Step pattern:</strong> ${pattern.map((p) => `<code>${p}</code>`).join(' ')} — where <code>W</code> is a whole step (two keys apart) and <code>H</code> is a half step (neighbouring keys).</p>
${ks ? `<p><strong>Key signature:</strong> ${esc(ksText)}.${rel ? ` <strong>Relative ${isMajor ? 'minor' : 'major'}:</strong> <a href="${rel.url}">${pretty(rel.root)} ${esc(rel.type.name)}</a>.` : ''}</p>` : ''}
<h2 id="fingering">${esc(name)} scale fingering</h2>
${fing ? `<div class="table-wrap"><table><thead><tr><th>Hand</th><th>Fingering (one octave up)</th></tr></thead><tbody>
<tr><td>Notes</td><td>${[...notes, notes[0]].map(pretty).join(' &nbsp; ')}</td></tr>
<tr><td>Right hand</td><td>${fing.rh.split(' ').join(' &nbsp; ')}</td></tr>
<tr><td>Left hand</td><td>${fing.lh.split(' ').join(' &nbsp; ')}</td></tr>
</tbody></table></div>
<p>1 = thumb, 5 = pinky. The key moment is the <strong>thumb crossing</strong>: tuck the thumb under the hand smoothly instead of jumping. Practise each hand separately and slowly with the <a href="/tools/metronome/">metronome</a> before putting hands together.</p>`
    : `<p>There is no single "official" fingering for every ${esc(type.name)} scale, but these rules work well:</p>
<ul><li>Avoid putting your thumb on a black key whenever possible.</li>
<li>Cross the thumb under after a group of three or four fingers, landing on a white key.</li>
<li>${notes.length < 7 ? 'Because this scale has fewer than seven notes, fingers 1–2–3 and 1–2–3–4 groups (or 1–2–3 / 1–2) usually fit neatly.' : `Start from the fingering of the related major or minor scale and adjust only where the altered notes fall.`}</li>
<li>Practise slowly with a <a href="/tools/metronome/">metronome</a> and keep the same fingering every time, so it becomes automatic.</li></ul>`}
${chords.length ? `<h2 id="chords">Chords in ${esc(name)}</h2>
<p>Building a triad on each note of the scale (using only scale notes) gives the diatonic chords. These are the chords that naturally "belong" together in this key.</p>
<div class="table-wrap"><table><thead><tr><th>Degree</th><th>Triad</th><th>Seventh chord</th><th>Notes</th></tr></thead><tbody>
${chords.map((c) => `<tr><td>${esc(c.roman)}</td><td>${linkChordSymbol(c.triad)}</td><td>${c.seventh ? linkChordSymbol(c.seventh) : '—'}</td><td>${c.triadNotes.map(pretty).join(' – ')}</td></tr>`).join('')}
</tbody></table></div>
${isMajor || isMinor ? `<p>Try them in a progression with the <a href="/tools/chord-progression-generator/">chord progression generator</a>.</p>` : ''}` : ''}
<h2 id="practice">How to practise this scale</h2>
<ol><li>Play it hands separately, one octave, at a slow tempo (around 60 BPM, one note per click).</li>
<li>Say the note names out loud as you play — it builds the link between the keys and the theory.</li>
<li>Extend to two octaves once the thumb crossing feels smooth.</li>
<li>Play hands together, then try it in thirds or sixths for variety.</li>
<li>Improvise a short melody using only these notes to train your ear to its colour.</li></ol>
<h2 id="related">Related scales</h2>
<h3>Other scales starting on ${pretty(root)}</h3>
<ul class="chips">${others.map((p) => `<li><a href="${p.url}">${esc(pretty(p.root))} ${esc(p.type.name)}</a></li>`).join('')}</ul>
<h3>${esc(type.name[0].toUpperCase() + type.name.slice(1))} scale in other keys</h3>
<ul class="chips">${sameType.map((r) => `<li><a href="${scaleUrl(r, type)}">${esc(pretty(r))} ${esc(type.name)}</a></li>`).join('')}</ul>
${faqHtml(faqs)}
</article>
<aside>
<div class="side-box"><h2>${esc(name)} at a glance</h2><ul>
<li><strong>Notes:</strong> ${notes.map(pretty).join(', ')}</li>
<li><strong>Pattern:</strong> ${pattern.join('-')}</li>
${ks ? `<li><strong>Key signature:</strong> ${esc(ksText)}</li>` : ''}
${rel ? `<li><strong>Relative ${isMajor ? 'minor' : 'major'}:</strong> <a href="${rel.url}">${pretty(rel.root)}</a></li>` : ''}
</ul></div>
${sidebarTools}
</aside></div>`;

  return {
    path,
    html: page({
      title: `${name} Scale on Piano – Notes, Fingering & Chords`,
      description: `Learn the ${name} scale on piano: notes ${notes.map(pretty).join(', ')}, step pattern, fingering, keyboard diagram with sound${chords.length ? ' and the chords in the key' : ''}.`,
      path, body,
      crumbs: [['Home', '/'], ['Scales', '/scales/'], [`${name}`, path]],
      jsonld: [faqLd(faqs)],
    }),
    priority: isMajor || isMinor ? 0.8 : 0.6,
  };
}

function scaleIndex() {
  const path = '/scales/';
  const sections = SCALE_TYPES.map((t) => `<h3 id="${t.slug}">${esc(t.name[0].toUpperCase() + t.name.slice(1))} scales</h3>
<p class="muted" style="margin-bottom:.4rem">${esc(t.desc)}</p>
<ul class="chips">${scaleRoots(t).map((r) => `<li><a href="${scaleUrl(r, t)}">${esc(pretty(r))} ${esc(t.name)}</a></li>`).join('')}</ul>`).join('');
  const body = `<span class="eyebrow">Scale library</span>
<h1>Piano Scales</h1>
<p class="lead">${SCALE_TYPES.length * 12} scales in every key — major, minor, modes, pentatonic and blues. Each page shows the notes on a keyboard you can play, the step pattern, fingering and the chords that belong to the scale.</p>
<div class="btn-row"><a class="btn" href="/tools/scale-finder/">Open the scale finder</a><a class="btn ghost" href="/tools/circle-of-fifths/">Circle of fifths</a></div>
${sections}`;
  return {
    path,
    html: page({ title: 'Piano Scales – All Major, Minor, Modes & Blues Scales', description: 'Free piano scale library: major, natural/harmonic/melodic minor, Dorian, Phrygian, Lydian, Mixolydian, Locrian, pentatonic and blues scales in all 12 keys with fingering.', path, body, crumbs: [['Home', '/'], ['Scales', path]] }),
    priority: 0.9,
  };
}
