// Lightweight synthesized piano for PianoChordLab (Web Audio API, no samples needed).
let ctx = null;
let master = null;
let comp = null;

export function getCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = new AC();
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18;
    comp.ratio.value = 4;
    master = ctx.createGain();
    master.gain.value = 0.55;
    master.connect(comp).connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function midiFreq(m) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

const PARTIALS = [
  [1, 1.0],
  [2, 0.42],
  [3, 0.2],
  [4, 0.1],
  [5, 0.05],
  [6, 0.03],
];

/** Play a single piano-like note. Returns a function that releases it early. */
export function playNote(midi, { when = 0, duration = 1.6, velocity = 0.8 } = {}) {
  const c = getCtx();
  const t0 = c.currentTime + when;
  const f = midiFreq(midi);
  const out = c.createGain();
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  // brighter attack that mellows out, like a real string
  lp.frequency.setValueAtTime(Math.min(12000, f * 14), t0);
  lp.frequency.exponentialRampToValueAtTime(Math.max(400, f * 3), t0 + duration);
  lp.Q.value = 0.4;
  // higher notes decay faster
  const decay = Math.max(0.6, 3.2 - (midi - 48) * 0.035);
  const peak = 0.22 * velocity;
  out.gain.setValueAtTime(0.0001, t0);
  out.gain.exponentialRampToValueAtTime(peak, t0 + 0.005);
  out.gain.exponentialRampToValueAtTime(peak * 0.35, t0 + 0.25);
  out.gain.exponentialRampToValueAtTime(0.0001, t0 + Math.min(decay, duration) + 0.35);
  out.connect(lp).connect(master);
  const oscs = [];
  for (const [mult, amp] of PARTIALS) {
    if (f * mult > 16000) continue;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    // slight inharmonicity
    o.frequency.value = f * mult * (1 + 0.0004 * mult * mult);
    g.gain.value = amp;
    o.connect(g).connect(out);
    o.start(t0);
    o.stop(t0 + Math.min(decay, duration) + 0.4);
    oscs.push(o);
  }
  // hammer "thump"
  const n = c.createOscillator();
  const ng = c.createGain();
  n.type = 'triangle';
  n.frequency.value = f * 0.5;
  ng.gain.setValueAtTime(0.06 * velocity, t0);
  ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.06);
  n.connect(ng).connect(master);
  n.start(t0);
  n.stop(t0 + 0.08);
  return () => {
    const t = c.currentTime;
    out.gain.cancelScheduledValues(t);
    out.gain.setValueAtTime(out.gain.value || 0.0001, t);
    out.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
    oscs.forEach((o) => {
      try { o.stop(t + 0.3); } catch (e) { /* already stopped */ }
    });
  };
}

export function playChord(midis, { when = 0, duration = 2, arpeggio = 0 } = {}) {
  midis.forEach((m, i) => playNote(m, { when: when + i * arpeggio, duration, velocity: 0.7 }));
}

export function playSequence(midis, { gap = 0.32, duration = 0.6 } = {}) {
  midis.forEach((m, i) => playNote(m, { when: i * gap, duration }));
  return midis.length * gap;
}

export function click(when, accent = false) {
  const c = getCtx();
  const t = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'square';
  o.frequency.value = accent ? 1760 : 1100;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(accent ? 0.5 : 0.3, t + 0.001);
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + 0.06);
}
