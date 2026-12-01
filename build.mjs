// PianoChordLab static site generator. Run: node build.mjs  → outputs ./dist
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import site from './site.config.mjs';
import { buildChordPages } from './lib/chords.mjs';
import { buildScalePages } from './lib/scales.mjs';
import { buildToolPages } from './lib/tools.mjs';
import { buildLearnPages, loadPosts } from './lib/learn.mjs';
import { buildStaticPages } from './lib/static.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, 'dist');
const t0 = Date.now();

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
fs.cpSync(path.join(ROOT, 'public'), DIST, { recursive: true });

const posts = loadPosts(path.join(ROOT, 'content', 'learn'));
const pages = [
  ...buildStaticPages(posts),
  ...buildToolPages(),
  ...buildChordPages(),
  ...buildScalePages(),
  ...buildLearnPages(posts),
];

const seen = new Set();
for (const p of pages) {
  if (seen.has(p.path)) throw new Error(`Duplicate page path: ${p.path}`);
  seen.add(p.path);
  const file = p.file ? path.join(DIST, p.file) : path.join(DIST, p.path, 'index.html');
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, p.html);
}

// sitemap.xml
const today = new Date().toISOString().slice(0, 10);
const urls = pages.filter((p) => !p.skipSitemap).map((p) =>
  `<url><loc>${site.url}${p.path}</loc><lastmod>${p.lastmod || today}</lastmod><priority>${(p.priority ?? 0.5).toFixed(1)}</priority></url>`);
fs.writeFileSync(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`);

// robots.txt
fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);

// ads.txt (only when AdSense is configured)
if (site.adsenseClient) {
  const pub = site.adsenseClient.replace(/^ca-/, '');
  fs.writeFileSync(path.join(DIST, 'ads.txt'), `google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`);
}

// rss.xml
const xmlEsc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
fs.writeFileSync(path.join(DIST, 'rss.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${xmlEsc(site.name)}</title><link>${site.url}</link><description>${xmlEsc(site.description)}</description>
${posts.map((p) => `<item><title>${xmlEsc(p.title)}</title><link>${site.url}/learn/${p.slug}/</link><guid>${site.url}/learn/${p.slug}/</guid><pubDate>${new Date(p.date + 'T12:00:00Z').toUTCString()}</pubDate><description>${xmlEsc(p.description)}</description></item>`).join('\n')}
</channel></rss>\n`);

console.log(`Built ${pages.length} pages (${posts.length} articles) into dist/ in ${Date.now() - t0} ms`);
