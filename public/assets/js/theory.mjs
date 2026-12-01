// PianoChordLab music theory core.
// Shared by the static site generator (Node) and the browser tools.

export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const LETTER_PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

// Root spellings. "Major-ish" chords/scales prefer flats for black keys,
// "minor-ish" ones prefer the spelling musicians actually use (C#m, G#m...).
export const MAJOR_ROOTS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
export const MINOR_ROOTS = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'G#', 'A', 'Bb', 'B'];

export function parseNote(name) {
  const letter = name[0].toUpperCase();
  const acc = name.slice(1);
  let alt = 0;
  for (const ch of acc) {
    if (ch === '#' || ch === '♯') alt += 1;
    else if (ch === 'b' || ch === '♭') alt -= 1;
    else if (ch === 'x' || ch === '𝄪') alt += 2;
  }
  return { letter, alt, pc: (((LETTER_PC[letter] + alt) % 12) + 12) % 12 };
}

export function noteName(letter, alt) {
  if (alt === 0) return letter;
  if (alt > 0) return letter + '#'.repeat(alt);
  return letter + 'b'.repeat(-alt);
}

// Pretty display: C# -> C♯, Bb -> B♭, F## -> F𝄪
export function pretty(name) {
  return name[0] + name.slice(1).replace(/##/g, '𝄪').replace(/#/g, '♯').replace(/b/g, '♭');
}

export function slugNote(name) {
  const { letter, alt } = parseNote(name);
  const base = letter.toLowerCase();
  if (alt === 1) return base + '-sharp';
  if (alt === -1) return base + '-flat';
  return base;
}

export function spokenNote(name) {
  const { letter, alt } = parseNote(name);
  if (alt === 1) return letter + ' sharp';
  if (alt === -1) return letter + ' flat';
  return letter;
}

// Spell the note that is `semis` semitones and `degree` (1-based, letter steps) above root.
export function spell(root, semis, degree) {
  const r = parseNote(root);
  const li = (LETTERS.indexOf(r.letter) + (degree - 1)) % 7;
  const letter = LETTERS[li];
  const target = (((r.pc + semis) % 12) + 12) % 12;
  let alt = target - LETTER_PC[letter];
  if (alt > 6) alt -= 12;
  if (alt < -6) alt += 12;
  return noteName(letter, alt);
}

// ---------- Chords ----------
// intervals: [semitones, degree]
export const CHORD_TYPES = [
  { slug: 'major', name: 'major', symbol: '', family: 'major', iv: [[0, 1], [4, 3], [7, 5]],
    desc: 'A bright, stable sound built from a root, a major third and a perfect fifth. It is the most common chord in Western music.' },
  { slug: 'minor', name: 'minor', symbol: 'm', family: 'minor', iv: [[0, 1], [3, 3], [7, 5]],
    desc: 'A darker, more reflective sound. It differs from the major chord by just one note: the third is lowered by a half step.' },
  { slug: 'diminished', name: 'diminished', symbol: 'dim', family: 'minor', iv: [[0, 1], [3, 3], [6, 5]],
    desc: 'Two stacked minor thirds create a tense, unstable sound that wants to resolve, often to the chord a half step above.' },
  { slug: 'augmented', name: 'augmented', symbol: 'aug', family: 'major', iv: [[0, 1], [4, 3], [8, 5]],
    desc: 'Two stacked major thirds give a dreamy, suspended-in-the-air quality. The raised fifth pulls upward.' },
  { slug: 'sus2', name: 'suspended 2nd', symbol: 'sus2', family: 'major', iv: [[0, 1], [2, 2], [7, 5]],
    desc: 'The third is replaced by the second, giving an open, modern sound that is neither major nor minor.' },
  { slug: 'sus4', name: 'suspended 4th', symbol: 'sus4', family: 'major', iv: [[0, 1], [5, 4], [7, 5]],
    desc: 'The third is replaced by the fourth, creating gentle tension that classically resolves back to the major chord.' },
  { slug: '7', name: 'dominant 7th', symbol: '7', family: 'major', iv: [[0, 1], [4, 3], [7, 5], [10, 7]],
    desc: 'A major triad plus a minor seventh. This is the chord of the V degree in a major key, full of forward motion. Essential in blues, jazz and pop.' },
  { slug: 'major-7', name: 'major 7th', symbol: 'maj7', family: 'major', iv: [[0, 1], [4, 3], [7, 5], [11, 7]],
    desc: 'A major triad plus a major seventh. Soft, lush and jazzy, common in neo-soul, bossa nova and ballads.' },
  { slug: 'minor-7', name: 'minor 7th', symbol: 'm7', family: 'minor', iv: [[0, 1], [3, 3], [7, 5], [10, 7]],
    desc: 'A minor triad plus a minor seventh. Mellow and smooth, it is the ii chord of the classic ii–V–I progression.' },
  { slug: 'diminished-7', name: 'diminished 7th', symbol: 'dim7', family: 'minor', iv: [[0, 1], [3, 3], [6, 5], [9, 7]],
    desc: 'Four notes, each a minor third apart, dividing the octave evenly. Dramatic and symmetrical, widely used as a passing chord.' },
  { slug: 'half-diminished', name: 'half-diminished (m7♭5)', symbol: 'm7b5', family: 'minor', iv: [[0, 1], [3, 3], [6, 5], [10, 7]],
    desc: 'A diminished triad with a minor seventh on top. It is the ii chord in minor keys and appears constantly in jazz.' },
  { slug: '6', name: 'major 6th', symbol: '6', family: 'major', iv: [[0, 1], [4, 3], [7, 5], [9, 6]],
    desc: 'A major triad with an added sixth. Sweet and vintage-sounding, a favourite ending chord in swing and old pop.' },
  { slug: 'minor-6', name: 'minor 6th', symbol: 'm6', family: 'minor', iv: [[0, 1], [3, 3], [7, 5], [9, 6]],
    desc: 'A minor triad with a major sixth. Mysterious and cinematic, used in tango, jazz and film music.' },
  { slug: 'add9', name: 'add9', symbol: 'add9', family: 'major', iv: [[0, 1], [4, 3], [7, 5], [14, 9]],
    desc: 'A major triad with the ninth added (no seventh). It sounds bright and shimmering, and is very popular in pop and worship music.' },
  { slug: '9', name: 'dominant 9th', symbol: '9', family: 'major', iv: [[0, 1], [4, 3], [7, 5], [10, 7], [14, 9]],
    desc: 'A dominant seventh chord with a ninth on top. Rich and funky, common in funk, R&B and jazz.' },
  { slug: 'major-9', name: 'major 9th', symbol: 'maj9', family: 'major', iv: [[0, 1], [4, 3], [7, 5], [11, 7], [14, 9]],
    desc: 'A major seventh chord with an added ninth. Warm and sophisticated, a staple of jazz ballads and neo-soul.' },
  { slug: 'minor-9', name: 'minor 9th', symbol: 'm9', family: 'minor', iv: [[0, 1], [3, 3], [7, 5], [10, 7], [14, 9]],
    desc: 'A minor seventh chord with an added ninth. Smooth and moody, often heard in R&B and lo-fi music.' },
];

export const INTERVAL_NAMES = {
  '0,1': 'root', '2,2': 'major 2nd', '3,3': 'minor 3rd', '4,3': 'major 3rd', '5,4': 'perfect 4th',
  '6,5': 'diminished 5th', '7,5': 'perfect 5th', '8,5': 'augmented 5th', '9,6': 'major 6th',
  '9,7': 'diminished 7th', '10,7': 'minor 7th', '11,7': 'major 7th', '14,9': 'major 9th',
  '1,2': 'minor 2nd', '8,6': 'minor 6th', '6,4': 'augmented 4th',
};

export function chordRoots(type) {
  return type.family === 'minor' ? MINOR_ROOTS : MAJOR_ROOTS;
}

export function chordNotes(root, type) {
  return type.iv.map(([s, d]) => spell(root, s, d));
}

export function chordSymbol(root, type) {
  return root + type.symbol;
}

export function chordSlug(root, type) {
  return `${slugNote(root)}-${type.slug}`;
}

// MIDI numbers for a chord in close root position, starting from the root at a given octave.
export function chordMidis(root, type, baseOctave = 4) {
  const r = parseNote(root).pc;
  const base = 12 * (baseOctave + 1) + r;
  return type.iv.map(([s]) => base + s);
}

export function inversions(notes) {
  const out = [];
  for (let i = 0; i < Math.min(notes.length, 4); i++) {
    out.push(notes.slice(i).concat(notes.slice(0, i)));
  }
  return out;
}

// Turn an ordered list of note names into ascending MIDI numbers starting near `startMidi`.
export function ascendingMidis(names, startOctave = 4) {
  const res = [];
  let prev = -Infinity;
  for (const n of names) {
    const pc = parseNote(n).pc;
    let m = 12 * (startOctave + 1) + pc;
    if (res.length === 0) {
      // keep first note in the start octave
    } else {
      while (m <= prev) m += 12;
    }
    res.push(m);
    prev = m;
  }
  return res;
}

// ---------- Scales ----------
export const SCALE_TYPES = [
  { slug: 'major', name: 'major', family: 'major', steps: [[0, 1], [2, 2], [4, 3], [5, 4], [7, 5], [9, 6], [11, 7]],
    desc: 'The major scale (Ionian mode) is the foundation of Western harmony. Its pattern is whole–whole–half–whole–whole–whole–half.' },
  { slug: 'natural-minor', name: 'natural minor', family: 'minor', steps: [[0, 1], [2, 2], [3, 3], [5, 4], [7, 5], [8, 6], [10, 7]],
    desc: 'The natural minor scale (Aeolian mode) has a darker, sadder colour. It shares its notes with its relative major, which starts a minor third higher.' },
  { slug: 'harmonic-minor', name: 'harmonic minor', family: 'minor', steps: [[0, 1], [2, 2], [3, 3], [5, 4], [7, 5], [8, 6], [11, 7]],
    desc: 'The natural minor scale with a raised 7th. That leading tone creates a strong pull to the tonic and the characteristic exotic gap between the 6th and 7th notes.' },
  { slug: 'melodic-minor', name: 'melodic minor', family: 'minor', steps: [[0, 1], [2, 2], [3, 3], [5, 4], [7, 5], [9, 6], [11, 7]],
    desc: 'The natural minor scale with raised 6th and 7th degrees (ascending form). In classical practice it descends as natural minor; in jazz the same form is used both ways.' },
  { slug: 'dorian', name: 'Dorian', family: 'minor', steps: [[0, 1], [2, 2], [3, 3], [5, 4], [7, 5], [9, 6], [10, 7]],
    desc: 'A minor mode with a raised 6th. Brighter than natural minor, it is the sound of countless funk, jazz and rock grooves.' },
  { slug: 'phrygian', name: 'Phrygian', family: 'minor', steps: [[0, 1], [1, 2], [3, 3], [5, 4], [7, 5], [8, 6], [10, 7]],
    desc: 'A minor mode with a lowered 2nd. The half step above the root gives it a Spanish, flamenco or Middle Eastern flavour.' },
  { slug: 'lydian', name: 'Lydian', family: 'major', steps: [[0, 1], [2, 2], [4, 3], [6, 4], [7, 5], [9, 6], [11, 7]],
    desc: 'A major mode with a raised 4th. Floating and dreamy, a favourite of film composers.' },
  { slug: 'mixolydian', name: 'Mixolydian', family: 'major', steps: [[0, 1], [2, 2], [4, 3], [5, 4], [7, 5], [9, 6], [10, 7]],
    desc: 'A major mode with a lowered 7th. Bluesy and rock-flavoured, it fits perfectly over dominant 7th chords.' },
  { slug: 'locrian', name: 'Locrian', family: 'minor', steps: [[0, 1], [1, 2], [3, 3], [5, 4], [6, 5], [8, 6], [10, 7]],
    desc: 'The darkest mode, with a lowered 2nd and lowered 5th. Its unstable root chord is diminished; it is mostly used over half-diminished chords.' },
  { slug: 'major-pentatonic', name: 'major pentatonic', family: 'major', steps: [[0, 1], [2, 2], [4, 3], [7, 5], [9, 6]],
    desc: 'Five notes taken from the major scale (no 4th or 7th). Without any half steps it is impossible to sound wrong, which makes it perfect for improvisation.' },
  { slug: 'minor-pentatonic', name: 'minor pentatonic', family: 'minor', steps: [[0, 1], [3, 3], [5, 4], [7, 5], [10, 7]],
    desc: 'Five notes from the natural minor scale (no 2nd or 6th). The backbone of blues, rock and soul melodies.' },
  { slug: 'blues', name: 'blues', family: 'minor', steps: [[0, 1], [3, 3], [5, 4], [6, 5], [7, 5], [10, 7]],
    desc: 'The minor pentatonic scale plus the "blue note" (the flattened 5th). That chromatic passing note gives the scale its gritty, expressive character.' },
];

export function scaleRoots(type) {
  return type.family === 'minor' ? MINOR_ROOTS : MAJOR_ROOTS;
}

export function scaleNotes(root, type) {
  return type.steps.map(([s, d]) => spell(root, s, d));
}

export function scaleSlug(root, type) {
  return `${slugNote(root)}-${type.slug}`;
}

export function stepPattern(type) {
  const semis = type.steps.map(([s]) => s).concat([12]);
  const out = [];
  for (let i = 1; i < semis.length; i++) {
    const d = semis[i] - semis[i - 1];
    out.push(d === 1 ? 'H' : d === 2 ? 'W' : d === 3 ? 'W+H' : String(d));
  }
  return out;
}

// Standard major-scale fingerings (one octave, ascending).
export const MAJOR_FINGERING = {
  C: { rh: '1 2 3 1 2 3 4 5', lh: '5 4 3 2 1 3 2 1' },
  G: { rh: '1 2 3 1 2 3 4 5', lh: '5 4 3 2 1 3 2 1' },
  D: { rh: '1 2 3 1 2 3 4 5', lh: '5 4 3 2 1 3 2 1' },
  A: { rh: '1 2 3 1 2 3 4 5', lh: '5 4 3 2 1 3 2 1' },
  E: { rh: '1 2 3 1 2 3 4 5', lh: '5 4 3 2 1 3 2 1' },
  B: { rh: '1 2 3 1 2 3 4 5', lh: '4 3 2 1 4 3 2 1' },
  F: { rh: '1 2 3 4 1 2 3 4', lh: '5 4 3 2 1 3 2 1' },
  'F#': { rh: '2 3 4 1 2 3 1 2', lh: '4 3 2 1 3 2 1 4' },
  Db: { rh: '2 3 1 2 3 4 1 2', lh: '3 2 1 4 3 2 1 3' },
  Ab: { rh: '3 4 1 2 3 1 2 3', lh: '3 2 1 4 3 2 1 3' },
  Eb: { rh: '3 1 2 3 4 1 2 3', lh: '3 2 1 4 3 2 1 3' },
  Bb: { rh: '4 1 2 3 1 2 3 4', lh: '3 2 1 4 3 2 1 3' },
};

// Triads / sevenths built on each degree of a 7-note scale.
const TRIAD_QUALITY = { '4,7': '', '3,7': 'm', '3,6': 'dim', '4,8': 'aug' };
const SEVENTH_QUALITY = { '4,7,11': 'maj7', '4,7,10': '7', '3,7,10': 'm7', '3,6,10': 'm7b5', '3,6,9': 'dim7', '3,7,11': 'm(maj7)', '4,8,11': 'maj7#5' };
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

export function diatonicChords(root, type) {
  if (type.steps.length !== 7) return [];
  const notes = scaleNotes(root, type);
  const pcs = notes.map((n) => parseNote(n).pc);
  const res = [];
  for (let i = 0; i < 7; i++) {
    const third = ((pcs[(i + 2) % 7] - pcs[i]) + 12) % 12;
    const fifth = ((pcs[(i + 4) % 7] - pcs[i]) + 12) % 12;
    const seventh = ((pcs[(i + 6) % 7] - pcs[i]) + 12) % 12;
    const tq = TRIAD_QUALITY[`${third},${fifth}`] ?? '?';
    const sq = SEVENTH_QUALITY[`${third},${fifth},${seventh}`] ?? '';
    let roman = ROMAN[i];
    if (tq === 'm' || tq === 'dim') roman = roman.toLowerCase();
    if (tq === 'dim') roman += '°';
    if (tq === 'aug') roman += '+';
    res.push({ degree: i + 1, roman, root: notes[i], triad: notes[i] + tq, seventh: sq ? notes[i] + sq : '',
      triadNotes: [notes[i], notes[(i + 2) % 7], notes[(i + 4) % 7]] });
  }
  return res;
}

// Key signature info for major keys.
export function keySignature(root) {
  const notes = scaleNotes(root, SCALE_TYPES[0]);
  const sharps = notes.filter((n) => n.includes('#'));
  const flats = notes.filter((n) => n.length > 1 && n.includes('b'));
  return { sharps, flats };
}

export function relativeMinor(majorRoot) {
  return spell(majorRoot, 9, 6);
}

export function relativeMajor(minorRoot) {
  return spell(minorRoot, 3, 3);
}

// Major keys in which a chord (exact pitch-class set) appears as a diatonic triad or seventh.
export function keysContainingChord(root, type) {
  const target = new Set(chordNotes(root, type).map((n) => parseNote(n).pc));
  const sym = chordSymbol(root, type);
  const out = [];
  for (const k of MAJOR_ROOTS) {
    const dc = diatonicChords(k, SCALE_TYPES[0]);
    for (const c of dc) {
      const notesT = [c.root, ...c.triadNotes.slice(1)];
      const scale = scaleNotes(k, SCALE_TYPES[0]);
      const idx = scale.indexOf(c.root);
      const tetra = [0, 2, 4, 6].map((o) => scale[(idx + o) % 7]);
      const ninth = [0, 2, 4, 6, 1].map((o) => scale[(idx + o) % 7]);
      for (const set of [notesT, tetra, ninth]) {
        const pcs = new Set(set.map((n) => parseNote(n).pc));
        if (pcs.size === target.size && [...pcs].every((p) => target.has(p)) && parseNote(c.root).pc === parseNote(root).pc) {
          out.push({ key: k, roman: c.roman });
        }
      }
    }
  }
  // dedupe
  const seen = new Set();
  return out.filter((o) => (seen.has(o.key) ? false : (seen.add(o.key), true)));
}

// ---------- Intervals for ear training ----------
export const INTERVALS = [
  { semis: 1, name: 'Minor 2nd', short: 'm2' },
  { semis: 2, name: 'Major 2nd', short: 'M2' },
  { semis: 3, name: 'Minor 3rd', short: 'm3' },
  { semis: 4, name: 'Major 3rd', short: 'M3' },
  { semis: 5, name: 'Perfect 4th', short: 'P4' },
  { semis: 6, name: 'Tritone', short: 'TT' },
  { semis: 7, name: 'Perfect 5th', short: 'P5' },
  { semis: 8, name: 'Minor 6th', short: 'm6' },
  { semis: 9, name: 'Major 6th', short: 'M6' },
  { semis: 10, name: 'Minor 7th', short: 'm7' },
  { semis: 11, name: 'Major 7th', short: 'M7' },
  { semis: 12, name: 'Octave', short: 'P8' },
];

export const PC_NAMES_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
export const PC_NAMES_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];

export function midiToName(m, flats = false) {
  const n = (flats ? PC_NAMES_FLAT : PC_NAMES_SHARP)[m % 12];
  return n + (Math.floor(m / 12) - 1);
}

export const PROGRESSIONS = [
  { id: 'pop', name: 'I – V – vi – IV (pop)', degrees: [1, 5, 6, 4] },
  { id: 'fifties', name: 'I – vi – IV – V (50s)', degrees: [1, 6, 4, 5] },
  { id: 'jazz', name: 'ii – V – I (jazz)', degrees: [2, 5, 1], sevenths: true },
  { id: 'blues', name: 'I – IV – I – V (blues)', degrees: [1, 4, 1, 5] },
  { id: 'sad', name: 'vi – IV – I – V (emotional)', degrees: [6, 4, 1, 5] },
  { id: 'canon', name: 'I – V – vi – iii – IV – I – IV – V (Canon)', degrees: [1, 5, 6, 3, 4, 1, 4, 5] },
  { id: 'circle', name: 'vi – ii – V – I (circle)', degrees: [6, 2, 5, 1], sevenths: true },
  { id: 'minor', name: 'i – VI – III – VII (minor epic)', degrees: [1, 6, 3, 7], minor: true },
  { id: 'andalusian', name: 'i – VII – VI – V (Andalusian)', degrees: [1, 7, 6, 5], minor: true, harmonicV: true },
];
