import site from '../site.config.mjs';

export const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const abs = (p) => site.url + p;

const NAV = [
  ['/tools/', 'Tools'],
  ['/chords/', 'Chords'],
  ['/scales/', 'Scales'],
  ['/learn/', 'Learn'],
  ['/about/', 'About'],
];

export function breadcrumbs(crumbs) {
  if (!crumbs || crumbs.length < 2) return '';
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol>${crumbs
    .map(([name, path], i) => (i === crumbs.length - 1 ? `<li aria-current="page">${esc(name)}</li>` : `<li><a href="${path}">${esc(name)}</a></li>`))
    .join('')}</ol></nav>`;
}

export function breadcrumbLd(crumbs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })),
  };
}

export function faqLd(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, '') } })),
  };
}

export function faqHtml(faqs, heading = 'Frequently asked questions') {
  return `<section class="faq"><h2 id="faq">${esc(heading)}</h2>${faqs
    .map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`)
    .join('')}</section>`;
}

/**
 * @param {object} o
 * @param {string} o.title
 * @param {string} o.description
 * @param {string} o.path  e.g. "/chords/c-major/"
 * @param {string} o.body  main HTML
 * @param {Array} [o.crumbs]
 * @param {object[]} [o.jsonld]
 * @param {string[]} [o.scripts] extra module scripts
 * @param {string} [o.ogType]
 * @param {boolean} [o.noindex]
 * @param {string} [o.wrapClass]
 */
export function page(o) {
  const fullTitle = o.path === '/' ? `${site.name} – ${site.tagline}` : `${o.title} | ${site.name}`;
  const ld = [...(o.jsonld || [])];
  if (o.crumbs && o.crumbs.length > 1) ld.push(breadcrumbLd(o.crumbs));
  const nav = NAV.map(([p, n]) => `<a href="${p}"${o.path.startsWith(p) ? ' aria-current="page"' : ''}>${n}</a>`).join('');
  const adsense = site.adsenseClient
    ? `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${site.adsenseClient}" crossorigin="anonymous"></script>`
    : '';
  const scripts = ['/assets/js/main.mjs', ...(o.scripts || [])].map((s) => `<script type="module" src="${s}"></script>`).join('');
  return `<!doctype html>
<html lang="${site.lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(fullTitle)}</title>
<meta name="description" content="${esc(o.description)}">
<link rel="canonical" href="${abs(o.path)}">
${o.noindex ? '<meta name="robots" content="noindex">' : '<meta name="robots" content="index, follow, max-image-preview:large">'}
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:type" content="${o.ogType || 'website'}">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.description)}">
<meta property="og:url" content="${abs(o.path)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#fbf8f1" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#15140f" media="(prefers-color-scheme: dark)">
${site.googleVerification ? `<meta name="google-site-verification" content="${esc(site.googleVerification)}">` : ''}
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="${esc(site.name)}" href="/rss.xml">
<link rel="stylesheet" href="/assets/css/style.css">
<script>try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
${adsense}
${ld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`).join('\n')}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><div class="wrap">
<a class="logo" href="/" aria-label="${esc(site.name)} home"><span class="logo-mark" aria-hidden="true"><i></i><i></i><i></i></span><span>Piano<b>Chord</b>Lab</span></a>
<button class="icon-btn menu-btn" data-menu aria-expanded="false" aria-controls="nav" aria-label="Menu"><svg class="theme-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
<nav class="nav" id="nav" aria-label="Main">${nav}<button class="icon-btn" data-theme-toggle aria-label="Toggle dark mode" title="Toggle dark mode"><svg class="theme-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg></button></nav>
</div></header>
<main id="main" class="${o.wrapClass || 'wrap'}">
${breadcrumbs(o.crumbs)}
${o.body}
</main>
<footer class="site-footer"><div class="wrap">
<div class="foot-grid">
<div><a class="logo" href="/"><span class="logo-mark" aria-hidden="true"><i></i><i></i><i></i></span><span>Piano<b>Chord</b>Lab</span></a><p>${esc(site.tagline)}. Written by working pianists, built to help you actually play.</p></div>
<div><h2>Tools</h2><ul><li><a href="/tools/virtual-piano/">Virtual piano</a></li><li><a href="/tools/chord-finder/">Chord finder</a></li><li><a href="/tools/scale-finder/">Scale finder</a></li><li><a href="/tools/metronome/">Metronome</a></li><li><a href="/tools/chord-progression-generator/">Progression generator</a></li><li><a href="/tools/ear-training/">Ear training</a></li><li><a href="/tools/circle-of-fifths/">Circle of fifths</a></li></ul></div>
<div><h2>Library</h2><ul><li><a href="/chords/">All piano chords</a></li><li><a href="/scales/">All piano scales</a></li><li><a href="/learn/">Lessons &amp; articles</a></li></ul></div>
<div><h2>Site</h2><ul><li><a href="/about/">About</a></li><li><a href="/contact/">Contact</a></li><li><a href="/privacy-policy/">Privacy policy</a></li><li><a href="/terms/">Terms of use</a></li><li><a href="/disclaimer/">Disclaimer</a></li></ul></div>
</div>
<div class="foot-bottom"><span>© ${new Date().getFullYear()} ${esc(site.name)}. All rights reserved.</span><span>Sound is synthesized in your browser — no downloads needed.</span></div>
</div></footer>
${scripts}
</body>
</html>`;
}
