import fs from 'node:fs';
import path from 'node:path';
import { parseFrontmatter, renderMarkdown, slugify } from './md.mjs';
import { page, esc } from './layout.mjs';
import { kbdFigure, sidebarTools } from './common.mjs';
import { CHORD_TYPES, SCALE_TYPES, chordNotes, chordMidis, scaleNotes, ascendingMidis, pretty } from '../public/assets/js/theory.mjs';
import { findChordPage } from './chords.mjs';
import { findScalePage } from './scales.mjs';
import site from '../site.config.mjs';

export const CATEGORIES = {
  beginner: 'Beginner',
  theory: 'Music Theory',
  technique: 'Technique',
  practice: 'Practice',
  gear: 'Gear',
};

function shortcode(name, args) {
  if (name === 'chord') {
    const [root, typeSlug = 'major'] = args;
    const type = CHORD_TYPES.find((t) => t.slug === typeSlug);
    if (!type) return '';
    const p = findChordPage(root, type);
    const r = p ? p.root : root;
    const notes = chordNotes(r, type);
    return kbdFigure({ midis: chordMidis(r, type, 4), names: notes, title: `${r}${type.symbol} chord`,
      caption: p ? `${pretty(r)} ${type.name}: ${notes.map(pretty).join(' – ')}. <a href="${p.url}">See the full chord page</a>.` : '' });
  }
  if (name === 'scale') {
    const [root, typeSlug = 'major'] = args;
    const p = findScalePage(root, typeSlug);
    if (!p) return '';
    const notes = scaleNotes(p.root, p.type);
    const up = ascendingMidis([...notes, notes[0]], 4);
    return kbdFigure({ midis: up, names: [...notes, notes[0]], title: `${p.root} ${p.type.name} scale`, buttons: [['Play scale', 'seq']],
      caption: `${pretty(p.root)} ${p.type.name}: ${notes.map(pretty).join(' – ')}. <a href="${p.url}">See the full scale page</a>.` });
  }
  if (name === 'tool') {
    const slug = args[0];
    return `<p><a class="btn" href="/tools/${slug}/">Open the ${esc(args.slice(1).join(' ') || slug.replace(/-/g, ' '))} →</a></p>`;
  }
  return '';
}

export function loadPosts(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.md')).map((f) => {
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    const { data, body } = parseFrontmatter(src);
    const slug = data.slug || f.replace(/\.md$/, '');
    const { html, headings } = renderMarkdown(body, shortcode);
    const words = body.split(/\s+/).length;
    return {
      slug, html, headings, title: data.title || slug, description: data.description || '', category: (data.category || 'beginner').toLowerCase(),
      tags: data.tags || [], date: data.date || '2026-01-01', updated: data.updated || data.date || '2026-01-01', draft: data.draft === 'true',
      readMin: Math.max(1, Math.round(words / 220)),
    };
  }).filter((p) => !p.draft).sort((a, b) => (a.date < b.date ? 1 : -1));
}

const fmtDate = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

export function postCard(p) {
  return `<a class="post-card" href="/learn/${p.slug}/"><span class="tag">${esc(CATEGORIES[p.category] || p.category)}</span><h3>${esc(p.title)}</h3><p>${esc(p.description)}</p></a>`;
}

export function buildLearnPages(posts) {
  const pages = [];
  for (const p of posts) {
    const pathx = `/learn/${p.slug}/`;
    const h2s = p.headings.filter((x) => x.level === 2);
    const related = posts.filter((x) => x !== p && (x.category === p.category || x.tags.some((t) => p.tags.includes(t)))).slice(0, 3);
    const more = related.length ? related : posts.filter((x) => x !== p).slice(0, 3);
    const body = `<div class="page-grid"><article class="prose">
<span class="eyebrow"><a href="/learn/category/${p.category}/" style="text-decoration:none">${esc(CATEGORIES[p.category] || p.category)}</a></span>
<h1>${esc(p.title)}</h1>
<div class="meta"><span>By ${esc(site.author)}</span><span>Updated <time datetime="${p.updated}">${fmtDate(p.updated)}</time></span><span>${p.readMin} min read</span></div>
${h2s.length >= 3 ? `<nav class="toc" aria-label="Table of contents"><strong>In this article</strong><ol>${h2s.map((x) => `<li><a href="#${x.id}">${esc(x.text.replace(/\*\*/g, ''))}</a></li>`).join('')}</ol></nav>` : ''}
${p.html}
${more.length ? `<hr><h2>Keep learning</h2><div class="post-list">${more.map(postCard).join('')}</div>` : ''}
</article>
<aside>${sidebarTools}</aside></div>`;
    pages.push({
      path: pathx,
      priority: 0.8,
      lastmod: p.updated,
      html: page({
        title: p.title, description: p.description, path: pathx, body, ogType: 'article',
        crumbs: [['Home', '/'], ['Learn', '/learn/'], [CATEGORIES[p.category] || p.category, `/learn/category/${p.category}/`], [p.title, pathx]],
        jsonld: [{
          '@context': 'https://schema.org', '@type': 'Article', headline: p.title, description: p.description,
          datePublished: p.date, dateModified: p.updated, author: { '@type': 'Organization', name: site.author, url: site.url + '/about/' },
          publisher: { '@type': 'Organization', name: site.name, url: site.url }, mainEntityOfPage: site.url + pathx,
        }],
      }),
    });
  }
  // index
  const cats = Object.entries(CATEGORIES).filter(([k]) => posts.some((p) => p.category === k));
  pages.push({
    path: '/learn/', priority: 0.9,
    html: page({
      title: 'Learn Piano – Lessons, Theory & Practice Tips', description: 'Free piano lessons and articles: beginner guides, music theory, technique and practice tips, written by working pianists.',
      path: '/learn/', crumbs: [['Home', '/'], ['Learn', '/learn/']],
      body: `<span class="eyebrow">Learn</span><h1>Piano Lessons &amp; Articles</h1>
<p class="lead">Clear, practical lessons on reading music, theory, technique and practice — each one linked to tools you can try straight away.</p>
${cats.length ? `<ul class="chips">${cats.map(([k, v]) => `<li><a href="/learn/category/${k}/">${esc(v)}</a></li>`).join('')}</ul>` : ''}
<div class="post-list">${posts.map(postCard).join('')}</div>`,
    }),
  });
  for (const [k, v] of cats) {
    const pp = `/learn/category/${k}/`;
    pages.push({
      path: pp, priority: 0.5,
      html: page({
        title: `${v} Piano Lessons`, description: `${v} piano lessons and articles from ${site.name}.`, path: pp,
        crumbs: [['Home', '/'], ['Learn', '/learn/'], [v, pp]],
        body: `<span class="eyebrow">Learn</span><h1>${esc(v)}</h1><div class="post-list">${posts.filter((p) => p.category === k).map(postCard).join('')}</div>`,
      }),
    });
  }
  return pages;
}
