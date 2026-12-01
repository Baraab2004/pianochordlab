// Interactive tools for PianoChordLab.
import {
  CHORD_TYPES, SCALE_TYPES, MAJOR_ROOTS, MINOR_ROOTS, chordRoots, chordNotes, chordSymbol, chordSlug, chordMidis,
  inversions, ascendingMidis, scaleRoots, scaleNotes, scaleSlug, stepPattern, diatonicChords, keySignature,
  relativeMinor, INTERVALS, PROGRESSIONS, pretty, parseNote, midiToName, spell, MAJOR_FINGERING,
} from './theory.mjs';
import { renderKeyboard, rangeFor, isBlack } from './keyboard.mjs';
import * as A from './audio.mjs';

const app = document.getElementById('app');
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const opt = (v, label, sel) => `<option value="${v}"${sel ? ' selected' : ''}>${label}</option>`;
const PCS = ['C', 'C#/Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];

function kbdHTML(midis, names, { minOctaves = 2, secondary = [] } = {}) {
  const { start, end } = rangeFor(midis.length ? midis : [60], minOctaves);
  const labels = {};
  midis.forEach((m, i) => (labels[m] = names ? pretty(names[i]) : midiToName(m).replace(/\d/, '')));
  return renderKeyboard({ start, end, highlight: midis, secondary, labels, interactive: true });
}

function flash(container, midis, ms = 900) {
  midis.forEach((m) => {
    const el = container.querySelector(`[data-midi="${m}"]`);
    if (!el) return;
    el.classList.add('hit');
    setTimeout(() => el.classList.remove('hit'), ms);
  });
}

function rootForPc(pc, family) {
  const list = family === 'minor' ? MINOR_ROOTS : MAJOR_ROOTS;
  return list.find((r) => parseNote(r).pc === pc);
}

/* ---------------- Virtual piano ---------------- */
function virtualPiano() {
  let base = 48; // C3
  let labels = true;
  let sustain = false;
  const held = new Map();
  const KEYMAP = { a: 0, w: 1, s: 2, e: 3, d: 4, f: 5, t: 6, g: 7, y: 8, h: 9, u: 10, j: 11, k: 12, o: 13, l: 14, p: 15, ';': 16, "'": 17 };
  app.innerHTML = `<div class="controls">
<div class="field">Octave<div class="seg"><button type="button" data-oct="-1" aria-label="Octave down">− Octave</button><button type="button" data-oct="1" aria-label="Octave up">Octave +</button></div></div>
<div class="field">Options<div class="seg"><button type="button" data-labels aria-pressed="true">Note names</button><button type="button" data-sustain aria-pressed="false">Sustain</button></div></div>
<div class="field" style="margin-left:auto">Last note<div class="result-title" data-last style="font-size:1.4rem;margin:0">—</div></div>
</div>
<div class="kbd-wrap kbd-big" data-custom-kbd data-k></div>
<p class="kb-hint">Computer keys: <kbd>A</kbd>–<kbd>'</kbd> white keys, <kbd>W</kbd> <kbd>E</kbd> <kbd>T</kbd> <kbd>Y</kbd> <kbd>U</kbd> <kbd>O</kbd> <kbd>P</kbd> black keys, <kbd>Z</kbd>/<kbd>X</kbd> octave, hold <kbd>Space</kbd> to sustain.</p>`;
  const kEl = app.querySelector('[data-k]');
  const last = app.querySelector('[data-last]');
  function draw() {
    const start = base;
    const end = base + 36 - 1 + 1; // three octaves + top C
    const lab = {};
    if (labels) for (let m = start; m <= end; m++) if (!isBlack(m)) lab[m] = midiToName(m);
    kEl.innerHTML = renderKeyboard({ start, end, labels: lab, interactive: true, title: 'Virtual piano keyboard' });
    kEl.querySelectorAll('text.lbl').forEach((t) => (t.style.fill = 'var(--muted)'));
  }
  function down(m) {
    if (held.has(m)) return;
    const stop = A.playNote(m, { duration: sustain ? 4 : 3 });
    held.set(m, stop);
    last.textContent = midiToName(m) + (isBlack(m) ? ' / ' + midiToName(m, true) : '');
    const el = kEl.querySelector(`[data-midi="${m}"]`);
    if (el) el.classList.add('on');
  }
  function up(m) {
    const stop = held.get(m);
    if (!stop) return;
    held.delete(m);
    if (!sustain) stop();
    const el = kEl.querySelector(`[data-midi="${m}"]`);
    if (el) el.classList.remove('on');
  }
  draw();
  kEl.addEventListener('pointerdown', (e) => {
    const k = e.target.closest('[data-midi]');
    if (!k) return;
    e.preventDefault();
    const m = +k.dataset.midi;
    down(m);
    const release = () => { up(m); window.removeEventListener('pointerup', release); window.removeEventListener('pointercancel', release); };
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
  });
  app.querySelectorAll('[data-oct]').forEach((b) => b.addEventListener('click', () => {
    base = Math.min(72, Math.max(24, base + 12 * +b.dataset.oct));
    draw();
  }));
  const lb = app.querySelector('[data-labels]');
  lb.addEventListener('click', () => { labels = !labels; lb.setAttribute('aria-pressed', labels); draw(); });
  const sb = app.querySelector('[data-sustain]');
  const setSustain = (v) => { sustain = v; sb.setAttribute('aria-pressed', v); };
  sb.addEventListener('click', () => setSustain(!sustain));
  const keyMidi = (e) => {
    const k = e.key.toLowerCase();
    return k in KEYMAP ? base + 12 + KEYMAP[k] : null;
  };
  window.addEventListener('keydown', (e) => {
    if (e.target.closest('input,select,textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) setSustain(true); return; }
    if (e.key === 'z') { base = Math.max(24, base - 12); draw(); return; }
    if (e.key === 'x') { base = Math.min(72, base + 12); draw(); return; }
    const m = keyMidi(e);
    if (m != null && !e.repeat) { e.preventDefault(); down(m); }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') { setSustain(false); return; }
    const m = keyMidi(e);
    if (m != null) up(m);
  });
}

/* ---------------- Chord finder ---------------- */
function chordFinder() {
  const params = new URLSearchParams(location.search);
  let pc = PCS.findIndex((p) => p.split('/').includes(params.get('root') || 'C'));
  if (pc < 0) pc = 0;
  let typeSlug = params.get('type') || 'major';
  let inv = 0;
  app.innerHTML = `<div class="controls">
<label class="field">Root<select data-root>${PCS.map((p, i) => opt(i, p.replace('#', '♯').replace(/b$/, '♭').replace('b/', '♭/'), i === pc)).join('')}</select></label>
<label class="field">Chord type<select data-type>${CHORD_TYPES.map((t) => opt(t.slug, `${t.name}${t.symbol ? ` (${t.symbol})` : ''}`, t.slug === typeSlug)).join('')}</select></label>
<div class="field">Inversion<div class="seg" data-invs></div></div>
</div>
<div data-out></div>`;
  const out = app.querySelector('[data-out]');
  const invBox = app.querySelector('[data-invs]');
  function render() {
    const type = CHORD_TYPES.find((t) => t.slug === typeSlug);
    const root = rootForPc(pc, type.family);
    const notes = chordNotes(root, type);
    const invs = inversions(notes);
    const maxInv = type.iv.length >= 5 ? 1 : notes.length;
    if (inv >= maxInv) inv = 0;
    invBox.innerHTML = ['Root', '1st', '2nd', '3rd'].slice(0, maxInv).map((l, i) => `<button type="button" data-inv="${i}" aria-pressed="${i === inv}">${l}</button>`).join('');
    const cur = invs[inv];
    const midis = inv === 0 ? chordMidis(root, type, 4) : ascendingMidis(cur, 4);
    const sym = pretty(root) + type.symbol.replace('b5', '♭5');
    const fing = notes.length === 3 ? 'RH 1–3–5 · LH 5–3–1' : notes.length === 4 ? 'RH 1–2–3–5 · LH 5–3–2–1' : 'Split between hands: LH root + 7th, RH 3rd, 5th, 9th';
    out.innerHTML = `<p class="result-title">${sym} <span class="muted" style="font-size:.6em">${pretty(root)} ${type.name}</span></p>
<ul class="notes">${cur.map((n) => `<li>${pretty(n)}</li>`).join('')}</ul>
<div class="kbd-wrap" data-k>${kbdHTML(midis, cur)}</div>
<div class="btn-row"><button class="btn small" type="button" data-p="chord">▶ Play chord</button><button class="btn ghost small" type="button" data-p="arp">▶ Arpeggio</button>
<a class="btn ghost small" href="/chords/${chordSlug(root, type)}/">Full ${sym} chord page →</a></div>
<p class="muted" style="margin:0"><strong>Fingering:</strong> ${fing}</p>`;
    out.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.p === 'arp') A.playChord(midis, { arpeggio: 0.13 }); else A.playChord(midis);
      flash(out, midis, 1200);
    }));
    history.replaceState(null, '', `?root=${encodeURIComponent(PCS[pc].split('/')[0])}&type=${typeSlug}`);
  }
  app.querySelector('[data-root]').addEventListener('change', (e) => { pc = +e.target.value; render(); });
  app.querySelector('[data-type]').addEventListener('change', (e) => { typeSlug = e.target.value; inv = 0; render(); });
  invBox.addEventListener('click', (e) => { const b = e.target.closest('[data-inv]'); if (b) { inv = +b.dataset.inv; render(); } });
  render();
}

/* ---------------- Scale finder ---------------- */
function scaleFinder() {
  const params = new URLSearchParams(location.search);
  let pc = PCS.findIndex((p) => p.split('/').includes(params.get('root') || 'C'));
  if (pc < 0) pc = 0;
  let typeSlug = params.get('type') || 'major';
  app.innerHTML = `<div class="controls">
<label class="field">Key<select data-root>${PCS.map((p, i) => opt(i, p.replace('#', '♯').replace(/b$/, '♭').replace('b/', '♭/'), i === pc)).join('')}</select></label>
<label class="field">Scale<select data-type>${SCALE_TYPES.map((t) => opt(t.slug, t.name, t.slug === typeSlug)).join('')}</select></label>
</div><div data-out></div>`;
  const out = app.querySelector('[data-out]');
  function render() {
    const type = SCALE_TYPES.find((t) => t.slug === typeSlug);
    const root = rootForPc(pc, type.family);
    const notes = scaleNotes(root, type);
    const up = ascendingMidis([...notes, notes[0]], 4);
    const chords = diatonicChords(root, type);
    const fing = type.slug === 'major' ? MAJOR_FINGERING[root] : null;
    out.innerHTML = `<p class="result-title">${pretty(root)} ${type.name}</p>
<ul class="notes">${notes.map((n) => `<li>${pretty(n)}</li>`).join('')}</ul>
<div class="kbd-wrap" data-k>${kbdHTML(up, [...notes, notes[0]])}</div>
<div class="btn-row"><button class="btn small" type="button" data-p="up">▶ Ascending</button><button class="btn ghost small" type="button" data-p="down">▶ Descending</button>
<a class="btn ghost small" href="/scales/${scaleSlug(root, type)}/">Full scale page →</a></div>
<p class="muted"><strong>Pattern:</strong> ${stepPattern(type).join(' – ')}${fing ? ` · <strong>RH:</strong> ${fing.rh} · <strong>LH:</strong> ${fing.lh}` : ''}</p>
${chords.length ? `<div class="table-wrap"><table><thead><tr><th>Degree</th><th>Chord</th><th>7th chord</th><th></th></tr></thead><tbody>${chords.map((c, i) => `<tr><td>${c.roman}</td><td><strong>${pretty(c.root)}${c.triad.slice(c.root.length)}</strong></td><td>${c.seventh ? pretty(c.root) + c.seventh.slice(c.root.length).replace('b5', '♭5') : '—'}</td><td><button class="btn ghost small" type="button" data-c="${i}">▶</button></td></tr>`).join('')}</tbody></table></div>` : ''}`;
    out.querySelector('[data-p="up"]').addEventListener('click', () => { A.playSequence(up); up.forEach((m, i) => setTimeout(() => flash(out, [m], 300), i * 320)); });
    out.querySelector('[data-p="down"]').addEventListener('click', () => { const d = [...up].reverse(); A.playSequence(d); d.forEach((m, i) => setTimeout(() => flash(out, [m], 300), i * 320)); });
    out.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => {
      const c = chords[+b.dataset.c];
      A.playChord(ascendingMidis(c.triadNotes, 4));
    }));
    history.replaceState(null, '', `?root=${encodeURIComponent(PCS[pc].split('/')[0])}&type=${typeSlug}`);
  }
  app.querySelector('[data-root]').addEventListener('change', (e) => { pc = +e.target.value; render(); });
  app.querySelector('[data-type]').addEventListener('change', (e) => { typeSlug = e.target.value; render(); });
  render();
}

/* ---------------- Metronome ---------------- */
function metronome() {
  let bpm = 90, beats = 4, running = false, beat = 0, nextTime = 0, timer = null;
  const taps = [];
  app.innerHTML = `<div class="big-num" data-bpm>90</div><p class="center muted" style="margin-top:-.3rem">BPM · <span data-mark></span></p>
<div class="beats" data-beats></div>
<input type="range" min="30" max="260" value="90" data-range aria-label="Tempo in BPM">
<div class="controls" style="justify-content:center;margin-top:1rem">
<div class="seg"><button type="button" data-d="-5">−5</button><button type="button" data-d="-1">−1</button><button type="button" data-d="1">+1</button><button type="button" data-d="5">+5</button></div>
<label class="field">Beats per bar<select data-beatsel>${[1, 2, 3, 4, 5, 6, 7, 9, 12].map((b) => opt(b, b === 1 ? '1 (no accent)' : `${b}`, b === 4)).join('')}</select></label>
</div>
<div class="btn-row" style="justify-content:center"><button class="btn" type="button" data-start>▶ Start</button><button class="btn ghost" type="button" data-tap>Tap tempo</button></div>
<p class="center kb-hint">Press <kbd>Space</kbd> to start/stop.</p>`;
  const $ = (s) => app.querySelector(s);
  const marks = [[60, 'Largo'], [76, 'Adagio'], [108, 'Andante'], [120, 'Moderato'], [156, 'Allegro'], [200, 'Vivace / Presto'], [999, 'Prestissimo']];
  function drawBeats() {
    $('[data-beats]').innerHTML = Array.from({ length: beats }, (_, i) => `<span class="${i === 0 && beats > 1 ? 'first' : ''}"></span>`).join('');
  }
  function setBpm(v) {
    bpm = Math.max(30, Math.min(260, Math.round(v)));
    $('[data-bpm]').textContent = bpm;
    $('[data-range]').value = bpm;
    $('[data-mark]').textContent = marks.find(([lim]) => bpm < lim)[1];
  }
  function schedule() {
    const c = A.getCtx();
    while (nextTime < c.currentTime + 0.12) {
      const b = beat;
      A.click(nextTime - c.currentTime, b === 0 && beats > 1);
      const delay = Math.max(0, (nextTime - c.currentTime) * 1000);
      setTimeout(() => {
        const dots = app.querySelectorAll('[data-beats] span');
        dots.forEach((d, i) => d.classList.toggle('now', i === b));
      }, delay);
      nextTime += 60 / bpm;
      beat = (beat + 1) % beats;
    }
  }
  function toggle() {
    running = !running;
    $('[data-start]').textContent = running ? '■ Stop' : '▶ Start';
    if (running) {
      const c = A.getCtx();
      beat = 0;
      nextTime = c.currentTime + 0.06;
      timer = setInterval(schedule, 25);
      schedule();
    } else {
      clearInterval(timer);
      app.querySelectorAll('[data-beats] span').forEach((d) => d.classList.remove('now'));
    }
  }
  drawBeats(); setBpm(90);
  $('[data-range]').addEventListener('input', (e) => setBpm(+e.target.value));
  app.querySelectorAll('[data-d]').forEach((b) => b.addEventListener('click', () => setBpm(bpm + +b.dataset.d)));
  $('[data-beatsel]').addEventListener('change', (e) => { beats = +e.target.value; beat = 0; drawBeats(); });
  $('[data-start]').addEventListener('click', toggle);
  $('[data-tap]').addEventListener('click', () => {
    const now = performance.now();
    if (taps.length && now - taps[taps.length - 1] > 2000) taps.length = 0;
    taps.push(now);
    if (taps.length > 6) taps.shift();
    if (taps.length >= 2) {
      const diffs = taps.slice(1).map((t, i) => t - taps[i]);
      setBpm(60000 / (diffs.reduce((a, b) => a + b, 0) / diffs.length));
    }
  });
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && !e.target.closest('input,select,textarea,button')) { e.preventDefault(); toggle(); }
  });
}

/* ---------------- Chord progressions ---------------- */
function progressions() {
  let pc = 0, progId = 'pop', tempo = 80, playing = false, timers = [];
  app.innerHTML = `<div class="controls">
<label class="field">Key<select data-root>${PCS.map((p, i) => opt(i, p.replace('#', '♯').replace(/b$/, '♭').replace('b/', '♭/'), i === 0)).join('')}</select></label>
<label class="field">Progression<select data-prog>${PROGRESSIONS.map((p) => opt(p.id, p.name, p.id === progId)).join('')}</select></label>
<label class="field">Tempo (BPM)<input type="number" min="40" max="200" value="80" data-tempo></label>
</div>
<div class="prog" data-prog-out></div>
<div class="btn-row"><button class="btn" type="button" data-play>▶ Play progression</button></div>
<div class="kbd-wrap" data-k></div>
<p class="muted" data-desc></p>`;
  const $ = (s) => app.querySelector(s);
  let chords = [];
  function build() {
    const p = PROGRESSIONS.find((x) => x.id === progId);
    const family = p.minor ? 'minor' : 'major';
    const root = rootForPc(pc, family);
    const type = SCALE_TYPES.find((t) => t.slug === (p.minor ? 'natural-minor' : 'major'));
    const dc = diatonicChords(root, type);
    chords = p.degrees.map((d) => {
      const c = dc[d - 1];
      let notes = c.triadNotes.slice();
      let sym = c.triad;
      let roman = c.roman;
      if (p.harmonicV && d === 5) { // major V in minor (raised 3rd)
        notes = [c.root, spell(c.root, 4, 3), spell(c.root, 7, 5)];
        sym = c.root; roman = 'V';
      }
      if (p.sevenths && c.seventh) {
        const sc = scaleNotes(root, type);
        const i = d - 1;
        notes = [sc[i], sc[(i + 2) % 7], sc[(i + 4) % 7], sc[(i + 6) % 7]];
        sym = c.seventh;
      }
      return { sym, roman, notes, midis: ascendingMidis(notes, 3).map((m) => (m < 55 ? m + 12 : m)) };
    });
    $('[data-prog-out]').innerHTML = chords.map((c, i) => `<button type="button" class="pc" data-i="${i}"><small>${c.roman}</small><b>${pretty(c.sym.match(/^[A-G](##|bb|#|b)?/)[0])}${c.sym.replace(/^[A-G](##|bb|#|b)?/, '').replace('b5', '♭5')}</b><small>${c.notes.map(pretty).join(' ')}</small></button>`).join('');
    show(0, false);
    $('[data-desc]').textContent = `Key of ${pretty(root)} ${p.minor ? 'minor' : 'major'}. Click any chord to hear it.`;
  }
  function show(i, sound = true) {
    const c = chords[i];
    app.querySelectorAll('.pc').forEach((el, j) => el.classList.toggle('now', j === i));
    const bass = c.midis[0] - 12;
    $('[data-k]').innerHTML = kbdHTML(c.midis, c.notes, { minOctaves: 3, secondary: [bass] });
    if (sound) { A.playChord([bass, ...c.midis], { duration: 60 / tempo * 4 }); }
  }
  function stop() { timers.forEach(clearTimeout); timers = []; playing = false; $('[data-play]').textContent = '▶ Play progression'; }
  $('[data-play]').addEventListener('click', () => {
    if (playing) return stop();
    playing = true;
    $('[data-play]').textContent = '■ Stop';
    const bar = (60 / tempo) * 4 * 1000;
    const loop = (round) => {
      chords.forEach((_, i) => timers.push(setTimeout(() => show(i), (i + round * chords.length) * bar)));
    };
    loop(0); loop(1);
    timers.push(setTimeout(stop, chords.length * 2 * bar));
  });
  $('[data-prog-out]').addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (b) show(+b.dataset.i); });
  $('[data-root]').addEventListener('change', (e) => { pc = +e.target.value; stop(); build(); });
  $('[data-prog]').addEventListener('change', (e) => { progId = e.target.value; stop(); build(); });
  $('[data-tempo]').addEventListener('change', (e) => { tempo = Math.max(40, Math.min(200, +e.target.value || 80)); });
  build();
}

/* ---------------- Ear training ---------------- */
function earTraining() {
  let enabled = new Set([3, 4, 5, 7, 12]);
  let current = null, answered = false, right = 0, total = 0, streak = 0;
  app.innerHTML = `<div class="field" style="margin-bottom:.8rem">Intervals to practise
<div class="chips" data-sel style="margin-top:.4rem">${INTERVALS.map((iv) => `<button type="button" class="btn ghost small" data-iv="${iv.semis}" aria-pressed="${enabled.has(iv.semis)}">${iv.short}</button>`).join('')}</div></div>
<div class="controls"><label class="field">Direction<select data-dir>${opt('up', 'Ascending', true)}${opt('down', 'Descending')}${opt('harm', 'Together (harmonic)')}</select></label></div>
<div class="btn-row"><button class="btn" type="button" data-new>▶ New interval</button><button class="btn ghost" type="button" data-replay disabled>↻ Replay</button></div>
<p class="status" data-status>Press “New interval” and listen.</p>
<div class="answers" data-ans></div>
<div class="score"><span>Score: <b data-score>0 / 0</b></span><span>Streak: <b data-streak>0</b></span></div>`;
  const $ = (s) => app.querySelector(s);
  const styleSel = () => app.querySelectorAll('[data-iv]').forEach((b) => {
    const on = enabled.has(+b.dataset.iv);
    b.setAttribute('aria-pressed', on);
    b.classList.toggle('ghost', !on);
  });
  styleSel();
  function drawAnswers() {
    $('[data-ans]').innerHTML = INTERVALS.filter((iv) => enabled.has(iv.semis)).map((iv) => `<button type="button" data-a="${iv.semis}">${iv.name}</button>`).join('');
  }
  drawAnswers();
  function play() {
    if (!current) return;
    const { low, semis } = current;
    const dir = $('[data-dir]').value;
    if (dir === 'harm') A.playChord([low, low + semis], { duration: 1.8 });
    else if (dir === 'down') { A.playNote(low + semis, { duration: 0.9 }); A.playNote(low, { when: 0.75, duration: 1.2 }); }
    else { A.playNote(low, { duration: 0.9 }); A.playNote(low + semis, { when: 0.75, duration: 1.2 }); }
  }
  $('[data-sel]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-iv]');
    if (!b) return;
    const s = +b.dataset.iv;
    if (enabled.has(s) && enabled.size > 2) enabled.delete(s); else enabled.add(s);
    styleSel(); drawAnswers();
  });
  $('[data-new]').addEventListener('click', () => {
    const list = [...enabled];
    current = { semis: list[Math.floor(Math.random() * list.length)], low: 53 + Math.floor(Math.random() * 12) };
    answered = false;
    $('[data-replay]').disabled = false;
    $('[data-status]').textContent = 'Which interval was that?';
    drawAnswers();
    play();
  });
  $('[data-replay]').addEventListener('click', play);
  $('[data-ans]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]');
    if (!b || !current || answered) return;
    answered = true; total++;
    const ok = +b.dataset.a === current.semis;
    const correct = INTERVALS.find((i) => i.semis === current.semis);
    if (ok) { right++; streak++; b.classList.add('right'); $('[data-status]').textContent = `✔ Correct — ${correct.name}!`; }
    else {
      streak = 0; b.classList.add('wrong');
      const rb = app.querySelector(`[data-a="${current.semis}"]`);
      if (rb) rb.classList.add('right');
      $('[data-status]').textContent = `✘ It was a ${correct.name}. Listen again with Replay.`;
    }
    app.querySelectorAll('[data-a]').forEach((x) => (x.disabled = true));
    $('[data-score]').textContent = `${right} / ${total}`;
    $('[data-streak]').textContent = streak;
  });
}

/* ---------------- Circle of fifths ---------------- */
function circle() {
  const majors = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
  let sel = 0;
  const cx = 260, cy = 260;
  const arc = (r1, r2, a1, a2) => {
    const p = (r, a) => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
    const [x1, y1] = p(r2, a1), [x2, y2] = p(r2, a2), [x3, y3] = p(r1, a2), [x4, y4] = p(r1, a1);
    return `M${x1},${y1} A${r2},${r2} 0 0 1 ${x2},${y2} L${x3},${y3} A${r1},${r1} 0 0 0 ${x4},${y4} Z`;
  };
  app.innerHTML = `<svg class="cof" viewBox="0 0 520 520" role="img" aria-label="Circle of fifths" data-svg></svg><div data-info></div>`;
  const svgEl = app.querySelector('[data-svg]');
  const info = app.querySelector('[data-info]');
  function draw() {
    let s = '';
    const step = (Math.PI * 2) / 12;
    majors.forEach((k, i) => {
      const a1 = i * step - step / 2, a2 = a1 + step;
      const dist = Math.min(Math.abs(i - sel), 12 - Math.abs(i - sel));
      const isSel = i === sel;
      const near = dist === 1;
      const fillO = isSel ? 'var(--accent)' : near ? 'var(--accent-soft)' : 'var(--surface)';
      const fillI = isSel ? 'var(--accent-2)' : near ? 'var(--accent-2-soft)' : 'var(--surface-2)';
      s += `<path d="${arc(160, 250, a1, a2)}" fill="${fillO}" stroke="var(--line)" data-i="${i}"/>`;
      s += `<path d="${arc(85, 160, a1, a2)}" fill="${fillI}" stroke="var(--line)" data-i="${i}"/>`;
      const am = i * step;
      const tx = (r) => cx + r * Math.sin(am), ty = (r) => cy - r * Math.cos(am);
      const ks = keySignature(k);
      const n = ks.sharps.length || ks.flats.length;
      const sig = n ? `${n}${ks.sharps.length ? '♯' : '♭'}` : '—';
      s += `<text x="${tx(205)}" y="${ty(205) + 4}" text-anchor="middle" font-size="22" font-weight="700" fill="${isSel ? '#fff' : 'var(--ink)'}">${pretty(k)}</text>`;
      s += `<text x="${tx(205)}" y="${ty(205) + 22}" text-anchor="middle" font-size="11" fill="${isSel ? '#fff' : 'var(--muted)'}">${sig}</text>`;
      s += `<text x="${tx(122)}" y="${ty(122) + 5}" text-anchor="middle" font-size="15" font-weight="600" fill="${isSel ? '#fff' : 'var(--ink-2)'}">${pretty(relativeMinor(k))}m</text>`;
    });
    s += `<circle cx="${cx}" cy="${cy}" r="84" fill="var(--bg)" stroke="var(--line)"/>`;
    s += `<text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="26" font-weight="700" fill="var(--ink)">${pretty(majors[sel])}</text>`;
    s += `<text x="${cx}" y="${cy + 20}" text-anchor="middle" font-size="13" fill="var(--muted)">major</text>`;
    svgEl.innerHTML = s;
    const k = majors[sel];
    const ks = keySignature(k);
    const dc = diatonicChords(k, SCALE_TYPES[0]);
    const rel = relativeMinor(k);
    const sigText = ks.sharps.length ? `${ks.sharps.length} sharp(s): ${ks.sharps.map(pretty).join(' ')}` : ks.flats.length ? `${ks.flats.length} flat(s): ${ks.flats.map(pretty).join(' ')}` : 'No sharps or flats';
    info.innerHTML = `<div class="grid cols-3" style="margin-top:1rem">
<div class="card"><span class="eyebrow">Key</span><p class="result-title" style="margin:0">${pretty(k)} major</p><p class="muted" style="margin:0">${sigText}</p></div>
<div class="card"><span class="eyebrow">Relative minor</span><p class="result-title" style="margin:0">${pretty(rel)} minor</p><p class="muted" style="margin:0">Same notes, different home</p></div>
<div class="card"><span class="eyebrow">Neighbours</span><p class="result-title" style="margin:0">IV ${pretty(majors[(sel + 11) % 12])} · V ${pretty(majors[(sel + 1) % 12])}</p><p class="muted" style="margin:0">Closest related keys</p></div></div>
<h3>Chords in ${pretty(k)} major</h3>
<div class="prog">${dc.map((c, i) => `<button type="button" class="pc" data-ch="${i}"><small>${c.roman}</small><b>${pretty(c.root)}${c.triad.slice(c.root.length)}</b></button>`).join('')}</div>
<div class="btn-row"><a class="btn ghost small" href="/scales/${scaleSlug(k, SCALE_TYPES[0])}/">${pretty(k)} major scale →</a><a class="btn ghost small" href="/scales/${scaleSlug(rootForPc(parseNote(rel).pc, 'minor'), SCALE_TYPES[1])}/">${pretty(rel)} minor scale →</a></div>`;
    info.querySelectorAll('[data-ch]').forEach((b) => b.addEventListener('click', () => A.playChord(ascendingMidis(dc[+b.dataset.ch].triadNotes, 4))));
  }
  svgEl.addEventListener('click', (e) => {
    const p = e.target.closest('[data-i]');
    if (!p) return;
    sel = +p.dataset.i;
    draw();
    A.playChord(ascendingMidis(diatonicChords(majors[sel], SCALE_TYPES[0])[0].triadNotes, 4));
  });
  draw();
}

const TOOLS = { 'virtual-piano': virtualPiano, 'chord-finder': chordFinder, 'scale-finder': scaleFinder, metronome, progressions, 'ear-training': earTraining, circle };
if (app && TOOLS[app.dataset.tool]) TOOLS[app.dataset.tool]();
