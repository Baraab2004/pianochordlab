# PianoChordLab

Free interactive piano tools, a chord & scale library and lessons — a fast static site with zero dependencies.

- **383 pages**: 7 tools, 204 chord pages, 144 scale pages, 12 "all chords on X" hubs, articles, legal pages
- Pure HTML/CSS/JS output, sound synthesized with the Web Audio API (no audio files)
- SEO: titles/descriptions, canonical URLs, JSON-LD (FAQ, Article, Breadcrumbs, WebApplication), sitemap.xml, robots.txt, RSS
- AdSense-ready: Auto ads script + `ads.txt` generated from `site.config.mjs`

## Build

```bash
node build.mjs        # outputs ./dist
```

No `npm install` needed. Node 18+.

## Deploy (Cloudflare Pages)

- Build command: `node build.mjs`
- Build output directory: `dist`

Every push to `main` rebuilds the site automatically.

## Settings

Edit `site.config.mjs`: site URL (change it when you connect your own domain), contact email, AdSense ID, Search Console verification.

## Add an article / إضافة مقال

1. Create a file in `content/learn/`, for example `content/learn/how-to-read-sheet-music.md`.
   The file name becomes the URL: `/learn/how-to-read-sheet-music/`.
2. Start it with this header:

```markdown
---
title: How to Read Piano Sheet Music
description: One or two sentences for Google (under 155 characters).
category: beginner
tags: [reading, beginner]
date: 2026-12-05
---

Your article in Markdown...
```

Categories: `beginner`, `theory`, `technique`, `practice`, `gear`.

3. Inside the article you can embed interactive keyboards:

```
{{chord C major}}          → C major chord with sound
{{chord A minor-7}}        → Am7 (types: major, minor, diminished, augmented, sus2, sus4, 7, major-7, minor-7, diminished-7, half-diminished, 6, minor-6, add9, 9, major-9, minor-9)
{{scale D major}}          → D major scale (types: major, natural-minor, harmonic-minor, melodic-minor, dorian, phrygian, lydian, mixolydian, locrian, major-pentatonic, minor-pentatonic, blues)
{{tool metronome}}         → button linking to a tool
```

4. Commit and push — the site updates in about a minute.

To hide an article until it is ready, add `draft: true` to its header.
