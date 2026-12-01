import { page, esc } from './layout.mjs';
import site from '../site.config.mjs';
import { TOOLS } from './tools.mjs';
import { postCard } from './learn.mjs';
import { renderKeyboard } from '../public/assets/js/keyboard.mjs';

const UPDATED = 'December 1, 2026';

export function buildStaticPages(posts) {
  const pages = [];

  // Home
  const heroKbd = renderKeyboard({ start: 48, end: 71, highlight: [60, 64, 67], labels: { 60: 'C', 64: 'E', 67: 'G' }, interactive: true, title: 'C major chord on a piano keyboard' });
  pages.push({
    path: '/', priority: 1,
    html: page({
      title: site.name, description: site.description, path: '/',
      jsonld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: site.url, description: site.description },
        { '@context': 'https://schema.org', '@type': 'Organization', name: site.name, url: site.url, logo: site.url + '/favicon.svg' }],
      body: `<section class="hero">
<div><span class="eyebrow">Free piano tools &amp; lessons</span>
<h1>Understand the piano, one chord at a time.</h1>
<p class="lead">Interactive chord and scale diagrams you can hear, practical tools for daily practice, and clear lessons written by working pianists.</p>
<div class="btn-row"><a class="btn" href="/tools/chord-finder/">Find a chord</a><a class="btn ghost" href="/tools/virtual-piano/">Play the virtual piano</a></div></div>
<div class="card kbd-card" data-kbd-scope><div class="kbd-wrap">${heroKbd}</div>
<div class="btn-row" style="margin-bottom:0"><button class="btn small" type="button" data-play="60,64,67" data-mode="chord">▶ Hear C major</button><button class="btn ghost small" type="button" data-play="60,62,64,65,67,69,71,72" data-mode="seq">▶ C major scale</button></div></div>
</section>
<section class="section"><div class="section-head"><h2>Free piano tools</h2><a href="/tools/">All tools →</a></div>
<div class="grid cols-3">${TOOLS.map((t) => `<a class="tile" href="/tools/${t.slug}/"><span class="ico">${t.ico}</span><h3>${esc(t.name)}</h3><p>${esc(t.short)}</p></a>`).join('')}</div></section>
<section class="section"><div class="section-head"><h2>Chord &amp; scale library</h2></div>
<div class="grid cols-4">
<a class="tile" href="/chords/"><h3>Piano chords chart</h3><p>204 chords with notes, fingering and inversions.</p></a>
<a class="tile" href="/chords/c/"><h3>All C chords</h3><p>Every chord type built on C.</p></a>
<a class="tile" href="/scales/"><h3>Piano scales</h3><p>144 scales: major, minor, modes, pentatonic and blues.</p></a>
<a class="tile" href="/scales/c-major/"><h3>C major scale</h3><p>The perfect starting point for fingering.</p></a>
</div></section>
${posts.length ? `<section class="section"><div class="section-head"><h2>Latest lessons</h2><a href="/learn/">All lessons →</a></div><div class="post-list">${posts.slice(0, 6).map(postCard).join('')}</div></section>` : ''}
<section class="section narrow" style="margin-left:0"><h2>Why ${esc(site.name)}?</h2>
<p>Most chord charts are static pictures. Here, every chord and scale is something you can <strong>see, hear and play</strong> — right in your browser. Each page explains not only <em>which</em> keys to press, but <em>why</em> they work: the intervals, the fingering, the inversions and the keys where the chord lives.</p>
<p>Whether you are a complete beginner learning your first C major chord or an intermediate player exploring jazz voicings and modes, the goal is the same: less guessing, more playing.</p></section>`,
    }),
  });

  // About
  pages.push(simple('/about/', 'About PianoChordLab', `Who is behind ${site.name}, and how our lessons and tools are made.`, `
<p>${esc(site.name)} is a free resource for anyone learning the piano — from the first chord to jazz voicings and modes.</p>
<h2>Who we are</h2>
<p>The site is written and built by a professional pianist who is also a computer engineer and web developer. That combination is the idea behind the site: years of playing and teaching experience, turned into interactive tools that make music theory something you can see and hear, not just read about.</p>
<h2>What you will find here</h2>
<ul><li><strong>Interactive tools</strong> — a virtual piano, chord and scale finders, a metronome, a chord progression generator, ear training and an interactive circle of fifths.</li>
<li><strong>A chord and scale library</strong> — every common chord and scale in all 12 keys, with keyboard diagrams, fingering and related chords.</li>
<li><strong>Lessons</strong> — practical articles on reading music, theory, technique and practice habits.</li></ul>
<h2>Editorial standards</h2>
<p>Every lesson is reviewed by a working pianist for musical accuracy. Chord and scale data are generated from music-theory rules and checked against standard references. When we make a mistake, we fix it — if you spot one, please <a href="/contact/">let us know</a>.</p>
<p>Some articles may be drafted with the help of writing tools, but every piece is edited, fact-checked and enriched with real playing experience before it is published.</p>
<h2>Sound</h2>
<p>All sounds on this site are synthesized live in your browser with the Web Audio API, so nothing needs to be downloaded.</p>`));

  // Contact
  pages.push(simple('/contact/', 'Contact Us', `Get in touch with ${site.name}.`, `
<p>Questions, suggestions, a tool you would like to see, or a mistake you spotted? We read every message.</p>
${site.email ? `<p class="card"><strong>Email:</strong> <a href="mailto:${esc(site.email)}">${esc(site.email)}</a></p>` : ''}
<p>We usually reply within a few days. Please note that we cannot offer private lessons or review recordings by email.</p>`));

  // Privacy
  pages.push(simple('/privacy-policy/', 'Privacy Policy', `How ${site.name} handles your data, cookies and advertising.`, `
<p><em>Last updated: ${UPDATED}</em></p>
<p>This Privacy Policy explains how ${esc(site.name)} ("we", "us") collects and uses information when you visit ${esc(site.url)} (the "Site").</p>
<h2>Information we collect</h2>
<p>We do not ask you to create an account and we do not collect your name or contact details unless you choose to email us. Our hosting provider may automatically log technical data such as IP address, browser type and pages visited, for security and performance purposes.</p>
<p>Your preferences on this Site (for example, dark mode) are stored only in your own browser's local storage.</p>
<h2>Cookies and advertising</h2>
<p>We use Google AdSense to show advertisements. Third-party vendors, including Google, use cookies to serve ads based on your prior visits to this website or other websites. Google's use of advertising cookies enables it and its partners to serve ads to you based on your visit to this Site and/or other sites on the Internet.</p>
<p>You may opt out of personalised advertising by visiting <a href="https://www.google.com/settings/ads" rel="noopener" target="_blank">Google Ads Settings</a>. You can also opt out of some third-party vendors' use of cookies for personalised advertising by visiting <a href="https://www.aboutads.info/choices/" rel="noopener" target="_blank">www.aboutads.info</a>. For more information, see <a href="https://policies.google.com/technologies/partner-sites" rel="noopener" target="_blank">how Google uses information from sites that use its services</a>.</p>
<p>Visitors from the European Economic Area, the United Kingdom and Switzerland are shown a consent message, managed through Google's certified consent management platform, before personalised ads or cookies are used.</p>
<h2>Analytics</h2>
<p>We may use privacy-friendly analytics provided by our hosting provider to understand which pages are popular. This data is aggregated and does not identify individual visitors.</p>
<h2>Children's privacy</h2>
<p>This Site is intended for a general audience and does not knowingly collect personal information from children under 13.</p>
<h2>Your rights</h2>
<p>Depending on where you live, you may have rights to access, correct or delete personal data. Because we hold almost no personal data, most requests concern data held by Google; please use the links above. For anything else, <a href="/contact/">contact us</a>.</p>
<h2>Changes</h2>
<p>We may update this policy from time to time. Changes will be posted on this page with a new "last updated" date.</p>`));

  pages.push(simple('/terms/', 'Terms of Use', `Terms for using ${site.name}.`, `
<p><em>Last updated: ${UPDATED}</em></p>
<p>By using ${esc(site.name)} you agree to these terms.</p>
<h2>Use of the Site</h2>
<p>The content and tools are provided free of charge for personal, non-commercial learning. You may not copy large parts of the Site, scrape it automatically, or republish our articles without permission. Linking to any page is welcome.</p>
<h2>Intellectual property</h2>
<p>The text, design and code of this Site belong to ${esc(site.name)} unless stated otherwise. Musical facts (such as the notes of a chord) are not owned by anyone; our explanations, diagrams and tools are.</p>
<h2>No warranty</h2>
<p>We work hard to keep everything accurate, but the Site is provided "as is" without warranties of any kind. We are not liable for any loss arising from its use.</p>
<h2>External links</h2>
<p>We are not responsible for the content of external websites we link to.</p>
<h2>Changes</h2>
<p>We may update these terms at any time by posting a new version on this page.</p>`));

  pages.push(simple('/disclaimer/', 'Disclaimer', `Disclaimer for ${site.name}.`, `
<p>The information on ${esc(site.name)} is for general educational purposes only. Learning an instrument is personal: if you feel pain or tension while playing, stop and consult a qualified teacher or a medical professional.</p>
<p>This Site displays advertising through Google AdSense. Advertisements are chosen by Google and do not imply our endorsement. If we ever recommend a product, we do so because we believe it is genuinely useful; any affiliate relationships will be clearly disclosed on the page.</p>`));

  // 404
  pages.push({
    path: '/404.html', file: '404.html', skipSitemap: true,
    html: page({ title: 'Page not found', description: 'This page does not exist.', path: '/404.html', noindex: true,
      body: `<div class="narrow center" style="padding:4rem 0"><h1>Wrong note!</h1><p class="lead">We couldn't find that page.</p><div class="btn-row" style="justify-content:center"><a class="btn" href="/">Go home</a><a class="btn ghost" href="/chords/">Browse chords</a></div></div>` }),
  });
  return pages;
}

function simple(path, title, description, content) {
  return {
    path, priority: 0.3,
    html: page({ title, description, path, crumbs: [['Home', '/'], [title, path]],
      body: `<div class="narrow" style="margin-left:0"><h1>${esc(title)}</h1><div class="prose">${content}</div></div>` }),
  };
}
