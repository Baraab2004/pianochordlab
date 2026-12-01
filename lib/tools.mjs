import { page, esc, faqHtml, faqLd } from './layout.mjs';
import site from '../site.config.mjs';

export const TOOLS = [
  {
    slug: 'virtual-piano', ico: '🎹', name: 'Virtual Piano', short: 'Play a full piano with your mouse, touchscreen or computer keyboard.',
    title: 'Virtual Piano – Play Piano Online Free With Your Keyboard',
    description: 'Free online virtual piano. Play with your computer keyboard, mouse or touchscreen, with realistic sound, note labels, octave shift and sustain. No download needed.',
    app: `<div class="tool" id="app" data-tool="virtual-piano"><p class="muted">Loading the piano…</p></div>`,
    content: `<h2>How to use the virtual piano</h2>
<p>Click or tap any key to play it. On a computer, your keyboard becomes a piano: the middle row (<kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> <kbd>F</kbd> <kbd>G</kbd> <kbd>H</kbd> <kbd>J</kbd> <kbd>K</kbd> <kbd>L</kbd>) plays the white keys from C, and the row above (<kbd>W</kbd> <kbd>E</kbd> <kbd>T</kbd> <kbd>Y</kbd> <kbd>U</kbd> <kbd>O</kbd> <kbd>P</kbd>) plays the black keys. Use <kbd>Z</kbd> and <kbd>X</kbd> to move down or up an octave, and hold <kbd>Space</kbd> or switch on sustain to let notes ring like a real sustain pedal.</p>
<h2>What can you practise on an online piano?</h2>
<ul><li><strong>Note names.</strong> Turn on labels and learn where every note lives. Notice the pattern of two and three black keys — C is always just left of the group of two.</li>
<li><strong>Chords.</strong> Try the shapes from our <a href="/chords/">chord library</a>: press several keys at once using your computer keyboard.</li>
<li><strong>Melodies by ear.</strong> Pick a simple tune you know and find it note by note. This is one of the best ear-training exercises there is.</li>
<li><strong>Scales.</strong> Follow the patterns in the <a href="/scales/">scale library</a> to hear how each scale sounds.</li></ul>
<h2>Is a virtual piano enough to learn piano?</h2>
<p>A virtual piano is perfect for learning theory, note names and how chords and scales are built, and for trying ideas when you are away from an instrument. To develop real technique — finger strength, dynamics and control — you will eventually want a real piano or a digital piano with weighted keys. Many players use both: the real instrument for practice, and tools like this for study on the go.</p>`,
    faqs: [
      ['Is this online piano free?', 'Yes. The virtual piano is completely free, works in any modern browser and needs no download or sign-up.'],
      ['Why is there no sound?', 'Browsers only allow audio after you interact with the page. Click or tap a key once and the sound will start. Also check that your device is not on silent mode.'],
      ['Can I play chords with my computer keyboard?', 'Yes. Press several keys at the same time. Most computer keyboards can register at least three or four keys at once.'],
    ],
  },
  {
    slug: 'chord-finder', ico: '🎼', name: 'Piano Chord Finder', short: 'Pick any root and chord type to see and hear it on the keyboard.',
    title: 'Piano Chord Finder – See & Hear Any Chord on the Keyboard',
    description: 'Free interactive piano chord finder. Choose a root note and chord type to see the keys, hear the chord, get fingering and inversions. Major, minor, 7th, sus, dim, 9th and more.',
    app: `<div class="tool" id="app" data-tool="chord-finder"><p class="muted">Loading the chord finder…</p></div>`,
    content: `<h2>How the chord finder works</h2>
<p>Choose a <strong>root note</strong> (the note the chord is named after) and a <strong>chord type</strong>. The keys light up on the keyboard, the note names appear underneath, and you can play the chord all at once or as an arpeggio. Switch between inversions to find the shape that is closest to where your hand already is.</p>
<h2>Reading chord symbols</h2>
<div class="table-wrap"><table><thead><tr><th>Symbol</th><th>Name</th><th>Formula</th></tr></thead><tbody>
<tr><td>C</td><td>Major</td><td>1 – 3 – 5</td></tr>
<tr><td>Cm</td><td>Minor</td><td>1 – ♭3 – 5</td></tr>
<tr><td>C7</td><td>Dominant 7th</td><td>1 – 3 – 5 – ♭7</td></tr>
<tr><td>Cmaj7</td><td>Major 7th</td><td>1 – 3 – 5 – 7</td></tr>
<tr><td>Cm7</td><td>Minor 7th</td><td>1 – ♭3 – 5 – ♭7</td></tr>
<tr><td>Cdim</td><td>Diminished</td><td>1 – ♭3 – ♭5</td></tr>
<tr><td>Caug</td><td>Augmented</td><td>1 – 3 – ♯5</td></tr>
<tr><td>Csus4</td><td>Suspended 4th</td><td>1 – 4 – 5</td></tr>
</tbody></table></div>
<p>The numbers refer to the notes of the major scale that starts on the root. A flat (♭) lowers that note by a half step; a sharp (♯) raises it. For the full list with diagrams, see the <a href="/chords/">piano chords chart</a>.</p>
<h2>Tips for learning chords faster</h2>
<ul><li>Learn chords by <em>shape and sound</em>, not just by note names: play each one and listen to its mood.</li>
<li>Practise one chord type in all 12 keys before moving to the next type.</li>
<li>Use inversions so that moving from one chord to the next needs as little hand movement as possible.</li></ul>`,
    faqs: [
      ['What is the root of a chord?', 'The root is the note the chord is built on and named after. In C major, the root is C.'],
      ['What is a chord inversion?', 'An inversion is the same chord with a different note at the bottom. C major in first inversion is E–G–C instead of C–E–G. It sounds similar but is often easier to reach from the previous chord.'],
      ['How many notes does a chord have?', 'Basic chords (triads) have three notes. Seventh chords have four, and ninth chords have five.'],
    ],
  },
  {
    slug: 'scale-finder', ico: '🎶', name: 'Piano Scale Finder', short: 'See any scale on the keyboard, hear it and get its chords.',
    title: 'Piano Scale Finder – Major, Minor, Modes & Blues Scales',
    description: 'Interactive piano scale finder: choose a key and scale type to see the notes on the keyboard, hear it ascending and descending, and get the chords that belong to it.',
    app: `<div class="tool" id="app" data-tool="scale-finder"><p class="muted">Loading the scale finder…</p></div>`,
    content: `<h2>How to use the scale finder</h2>
<p>Select a starting note and a scale type. The scale appears on the keyboard and you can play it up or down. For seven-note scales you also get the <strong>diatonic chords</strong> — the chords built only from notes of that scale, which is exactly what songwriters use to choose chords that fit together.</p>
<h2>Which scale should I learn first?</h2>
<ol><li><strong>C major</strong> — white keys only, ideal for learning fingering.</li>
<li><strong>G, D and F major</strong> — each adds one or two black keys.</li>
<li><strong>A natural minor</strong> — the relative minor of C major, also all white keys.</li>
<li><strong>Minor pentatonic and blues scales</strong> — the fastest route to improvising.</li></ol>
<p>Once these feel comfortable, work around the <a href="/tools/circle-of-fifths/">circle of fifths</a> to cover every key in a logical order.</p>
<h2>Modes in one sentence each</h2>
<ul><li><strong>Ionian</strong> = major scale.</li><li><strong>Dorian</strong> = minor with a bright 6th.</li><li><strong>Phrygian</strong> = minor with a dark, Spanish-sounding ♭2.</li><li><strong>Lydian</strong> = major with a dreamy ♯4.</li><li><strong>Mixolydian</strong> = major with a bluesy ♭7.</li><li><strong>Aeolian</strong> = natural minor.</li><li><strong>Locrian</strong> = the darkest mode, with ♭2 and ♭5.</li></ul>`,
    faqs: [
      ['What is the difference between a scale and a key?', 'A scale is a sequence of notes in order. A key is the musical "home" based on a scale: a piece in the key of G major mainly uses the notes and chords of the G major scale.'],
      ['How many scales are there on the piano?', 'There are 12 major and 12 minor keys, and many other scale types (modes, pentatonic, blues and more) that can start on any of the 12 notes.'],
    ],
  },
  {
    slug: 'metronome', ico: '⏱️', name: 'Online Metronome', short: 'Accurate metronome with tap tempo, accents and time signatures.',
    title: 'Online Metronome – Free, Accurate, With Tap Tempo',
    description: 'Free online metronome for piano practice. Set any tempo from 30 to 260 BPM, choose a time signature, accent the first beat and use tap tempo. Precise timing in your browser.',
    app: `<div class="tool" id="app" data-tool="metronome"><p class="muted">Loading the metronome…</p></div>`,
    content: `<h2>How to use the metronome</h2>
<p>Set the tempo with the slider or the + / − buttons, choose how many beats are in a bar, and press <strong>Start</strong> (or the <kbd>Space</kbd> bar). The first beat of every bar is accented so you always know where "one" is. Don't know the tempo of a song? Tap the <strong>Tap tempo</strong> button along with the music and the metronome will match it.</p>
<p>The timing is scheduled directly on your device's audio clock, so it stays steady even if your browser is busy.</p>
<h2>Common tempo markings</h2>
<div class="table-wrap"><table><thead><tr><th>Marking</th><th>Meaning</th><th>Approx. BPM</th></tr></thead><tbody>
<tr><td>Largo</td><td>Very slow, broad</td><td>40–60</td></tr>
<tr><td>Adagio</td><td>Slow, at ease</td><td>66–76</td></tr>
<tr><td>Andante</td><td>Walking pace</td><td>76–108</td></tr>
<tr><td>Moderato</td><td>Moderate</td><td>108–120</td></tr>
<tr><td>Allegro</td><td>Fast, bright</td><td>120–156</td></tr>
<tr><td>Presto</td><td>Very fast</td><td>168–200</td></tr>
</tbody></table></div>
<h2>How to practise with a metronome</h2>
<ol><li>Start at a tempo where you can play the passage <em>perfectly</em> — even if that is very slow.</li>
<li>Play it correctly three times in a row, then raise the tempo by 4–8 BPM.</li>
<li>If mistakes appear, go back down. Speed is a result of accuracy, not the other way round.</li>
<li>Try setting the click on beats 2 and 4 only (count it as the backbeat) to develop a strong internal groove.</li></ol>`,
    faqs: [
      ['What BPM should I practise piano at?', 'Begin slowly — often 50–70 BPM for new pieces or scales — and only speed up when you can play the passage accurately and relaxed several times in a row.'],
      ['What does BPM mean?', 'BPM means beats per minute. At 60 BPM there is exactly one beat per second; at 120 BPM there are two.'],
    ],
  },
  {
    slug: 'chord-progression-generator', ico: '🔁', name: 'Chord Progression Generator', short: 'Hear popular progressions in any key, with chords on the keyboard.',
    title: 'Chord Progression Generator – Play Popular Progressions in Any Key',
    description: 'Generate and play popular piano chord progressions in any major or minor key: I–V–vi–IV, ii–V–I, 12-bar style, Andalusian and more. See every chord on the keyboard.',
    app: `<div class="tool" id="app" data-tool="progressions"><p class="muted">Loading the generator…</p></div>`,
    content: `<h2>What is a chord progression?</h2>
<p>A chord progression is a sequence of chords that forms the harmonic backbone of a song. Musicians describe progressions with <strong>Roman numerals</strong> so they work in any key: <code>I</code> is the chord built on the first note of the scale, <code>V</code> the chord on the fifth note, and so on. Upper-case numerals are major chords, lower-case are minor.</p>
<h2>The most useful progressions to learn</h2>
<ul><li><strong>I – V – vi – IV</strong>: the "pop progression" behind a huge number of hit songs.</li>
<li><strong>ii – V – I</strong>: the core cadence of jazz. Learn it in all 12 keys and jazz standards become much easier.</li>
<li><strong>I – vi – IV – V</strong>: the classic 1950s doo-wop sound.</li>
<li><strong>i – VII – VI – V</strong>: the Andalusian cadence, a dramatic minor-key descent heard in flamenco and rock.</li></ul>
<h2>How to use progressions on the piano</h2>
<p>Play the root of each chord in your left hand and the full chord in your right. Then use <a href="/chords/">inversions</a> so that the right hand barely moves between chords — this is called <em>voice leading</em>, and it is what makes accompaniment sound smooth and professional. Once the chords feel comfortable, try a simple rhythm: whole notes, then half notes, then a broken-chord pattern.</p>`,
    faqs: [
      ['What are the 4 chords in most pop songs?', 'Many pop songs use the I, V, vi and IV chords of a major key. In C major, those are C, G, Am and F.'],
      ['How do I transpose a progression to another key?', 'Choose a new key in the generator. Because the progression is written in Roman numerals, the tool simply rebuilds the same chord functions on the new scale.'],
    ],
  },
  {
    slug: 'ear-training', ico: '👂', name: 'Interval Ear Training', short: 'Train your ear to recognise intervals with a quick quiz.',
    title: 'Interval Ear Training – Free Online Quiz for Musicians',
    description: 'Free interval ear training quiz. Listen to two notes and identify the interval, from minor 2nd to octave. Choose the intervals to practise and track your score.',
    app: `<div class="tool" id="app" data-tool="ear-training"><p class="muted">Loading the quiz…</p></div>`,
    content: `<h2>Why train your ear?</h2>
<p>Recognising intervals — the distance between two notes — is the foundation of playing by ear, transcribing songs, improvising and sight-singing. A few minutes a day makes a noticeable difference within weeks.</p>
<h2>How the quiz works</h2>
<p>Press <strong>Play</strong> to hear two notes, one after the other. Choose the interval you think it is. You can replay the sound as many times as you like. Start with just a few intervals (for example major 3rd, perfect 5th and octave) and add more as your accuracy improves.</p>
<h2>Reference songs for each interval</h2>
<p>A classic trick is to link each interval to the opening of a melody you already know. Pick melodies from your own culture and memory — the first two notes of a familiar tune, a national anthem or a children's song work well. Write your own list as you discover them; personal references stick much better than borrowed ones.</p>
<div class="table-wrap"><table><thead><tr><th>Interval</th><th>Semitones</th><th>Character</th></tr></thead><tbody>
<tr><td>Minor 2nd</td><td>1</td><td>Tense, "shark-like"</td></tr>
<tr><td>Major 2nd</td><td>2</td><td>A step of a scale</td></tr>
<tr><td>Minor 3rd</td><td>3</td><td>Sad, the colour of minor chords</td></tr>
<tr><td>Major 3rd</td><td>4</td><td>Happy, the colour of major chords</td></tr>
<tr><td>Perfect 4th</td><td>5</td><td>Open, like a call</td></tr>
<tr><td>Tritone</td><td>6</td><td>Unstable, mysterious</td></tr>
<tr><td>Perfect 5th</td><td>7</td><td>Strong, hollow, "power chord"</td></tr>
<tr><td>Octave</td><td>12</td><td>The same note, higher</td></tr>
</tbody></table></div>`,
    faqs: [
      ['How long does it take to learn intervals by ear?', 'With 5–10 minutes of daily practice, most people can reliably recognise the common intervals within a few weeks.'],
      ['Should intervals be practised ascending or descending?', 'Both. Start with ascending intervals, then switch to descending and harmonic (both notes together) once you are confident.'],
    ],
  },
  {
    slug: 'circle-of-fifths', ico: '⭕', name: 'Interactive Circle of Fifths', short: 'Explore keys, key signatures and related chords visually.',
    title: 'Interactive Circle of Fifths – Keys, Signatures & Chords',
    description: 'Interactive circle of fifths for piano. Click any key to see its key signature, relative minor, diatonic chords and hear the tonic chord. A visual guide to music theory.',
    app: `<div class="tool" id="app" data-tool="circle"><p class="muted">Loading the circle of fifths…</p></div>`,
    content: `<h2>What is the circle of fifths?</h2>
<p>The circle of fifths arranges all 12 major keys so that each one is a perfect fifth above the previous one when you move clockwise. Starting from C at the top (no sharps or flats), each step clockwise adds one sharp: G has one, D has two, and so on. Moving anticlockwise adds flats: F has one flat, B♭ has two.</p>
<p>The inner ring shows the <strong>relative minor</strong> of each key — the minor key that shares the same key signature. A minor is the relative minor of C major, E minor of G major, and so on.</p>
<h2>How to use it as a pianist</h2>
<ul><li><strong>Find key signatures fast:</strong> count the steps from C.</li>
<li><strong>Find chords that fit:</strong> the keys next to each other on the circle share most of their notes. In any major key, the chords to the left and right (IV and V) and the inner ring (vi, ii, iii) are the main chords of the key.</li>
<li><strong>Practise in a logical order:</strong> learn scales and chords by moving around the circle, adding one new black key at a time.</li>
<li><strong>Understand progressions:</strong> many progressions, like ii–V–I, move anticlockwise around the circle.</li></ul>`,
    faqs: [
      ['Why is it called the circle of fifths?', 'Because each key is a perfect fifth (seven semitones) above the one before it. After 12 steps you arrive back at the starting key, completing the circle.'],
      ['What is the order of sharps and flats?', 'Sharps are added in the order F♯, C♯, G♯, D♯, A♯, E♯, B♯. Flats are added in the reverse order: B♭, E♭, A♭, D♭, G♭, C♭, F♭.'],
    ],
  },
];

export function buildToolPages() {
  const pages = TOOLS.map((t) => {
    const path = `/tools/${t.slug}/`;
    const others = TOOLS.filter((x) => x !== t);
    const body = `<span class="eyebrow">Free tool</span>
<h1>${esc(t.name)}</h1>
<p class="lead">${esc(t.short)}</p>
${t.app}
<noscript><p>This tool needs JavaScript enabled in your browser.</p></noscript>
<div class="narrow" style="margin-left:0"><div class="prose">${t.content}</div>
${faqHtml(t.faqs)}
<h2>More free tools</h2>
<div class="grid cols-3">${others.map((o) => `<a class="tile" href="/tools/${o.slug}/"><span class="ico">${o.ico}</span><h3>${esc(o.name)}</h3><p>${esc(o.short)}</p></a>`).join('')}</div></div>`;
    return {
      path,
      html: page({
        title: t.title.split(' – ')[0] === t.name ? t.title : t.title,
        description: t.description, path, body,
        crumbs: [['Home', '/'], ['Tools', '/tools/'], [t.name, path]],
        scripts: ['/assets/js/tools.mjs'],
        jsonld: [
          { '@context': 'https://schema.org', '@type': 'WebApplication', name: t.name, url: site.url + path, applicationCategory: 'MusicApplication', operatingSystem: 'Any (web browser)', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, description: t.description },
          faqLd(t.faqs),
        ],
      }),
      priority: 0.9,
    };
  });
  const path = '/tools/';
  pages.push({
    path,
    priority: 0.9,
    html: page({
      title: 'Free Online Piano Tools', description: 'Free interactive piano tools: virtual piano, chord finder, scale finder, metronome, chord progression generator, ear training and circle of fifths.', path,
      crumbs: [['Home', '/'], ['Tools', path]],
      body: `<span class="eyebrow">Tools</span><h1>Free Online Piano Tools</h1>
<p class="lead">Everything runs in your browser, with sound — no downloads, no sign-up. Use them to study theory, practise and explore ideas away from your instrument.</p>
<div class="grid cols-3">${TOOLS.map((o) => `<a class="tile" href="/tools/${o.slug}/"><span class="ico">${o.ico}</span><h3>${esc(o.name)}</h3><p>${esc(o.short)}</p></a>`).join('')}</div>`,
    }),
  });
  return pages;
}
