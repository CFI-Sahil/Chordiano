import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const BASE_URL = 'https://chordiano.vercel.app';
const DIST_DIR = path.join(ROOT, 'dist');
const INDEX_PATH = path.join(ROOT, 'src', 'data', 'song-index.json');
const TEMPLATE_PATH = path.join(DIST_DIR, 'index.html');

if (!fs.existsSync(TEMPLATE_PATH)) {
  console.error('dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const template = fs.readFileSync(TEMPLATE_PATH, 'utf8');
const songs = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8'));

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildSongTitle(song) {
  const rom = song.romanTitle || song.title;
  const base = `${rom} Chords & Lyrics – ${song.language} | Chordiano`;
  if (base.length <= 65) return base;
  const shorter = `${rom} Chords – ${song.language} | Chordiano`;
  return shorter.length <= 65 ? shorter : `${rom.slice(0, 42)}… Chords | Chordiano`;
}

function buildSongDescription(song) {
  const rom = song.romanTitle || song.title;
  const keyPart = song.originalKey && song.originalKey !== 'Unknown' ? ` in the key of ${song.originalKey}` : '';
  return `Chords and lyrics for "${rom}", a ${song.language} worship song${keyPart}. Transpose, set capo, autoscroll and download PDF on Chordiano.`;
}

function parseChoForHtml(raw) {
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const htmlParts = [];
  for (const line of lines) {
    const t = line.trim();
    if (!t || t.startsWith('{title:') || t.startsWith('{roman_title:') || t.startsWith('{language:') || t.startsWith('{category:') || t.startsWith('{key:') || t === '{start_of_roman}' || t === '{end_of_roman}') {
      continue;
    }
    const sec = t.match(/^\{(?:start_of_chorus|start_of_verse|start_of_bridge|comment|c)\s*(?::\s*(.*?))?\}$/i);
    if (sec) {
      const label = sec[1]?.trim() || (t.includes('chorus') ? 'Chorus' : t.includes('bridge') ? 'Bridge' : 'Verse');
      htmlParts.push(`<h2>${escapeHtml(label)}</h2>`);
      continue;
    }
    if (/^\{end_of_/.test(t)) continue;
    const cleanLyric = t.replace(/\[([^\]]+)\]/g, '<span class="chord" aria-hidden="true">$1</span> ');
    htmlParts.push(`<p>${cleanLyric}</p>`);
  }
  return htmlParts.join('\n');
}

let count = 0;
for (const song of songs) {
  const langDir = String(song.language || 'hindi').toLowerCase();
  const choPath = path.join(ROOT, 'src', 'songs', langDir, `${song.id}.cho`);
  let bodyHtml = '';
  if (fs.existsSync(choPath)) {
    bodyHtml = parseChoForHtml(fs.readFileSync(choPath, 'utf8'));
  }

  const canonical = `${BASE_URL}/song/${encodeURIComponent(song.id)}`;
  const title = buildSongTitle(song);
  const desc = buildSongDescription(song);
  const inLang = langDir === 'marathi' ? 'mr' : langDir === 'english' ? 'en' : 'hi';

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MusicComposition',
        '@id': `${canonical}#composition`,
        name: song.romanTitle || song.title,
        ...(song.romanTitle && song.romanTitle !== song.title ? { alternateName: song.title } : {}),
        inLanguage: inLang,
        ...(song.originalKey && song.originalKey !== 'Unknown' ? { musicalKey: song.originalKey } : {}),
        isAccessibleForFree: true,
        url: canonical,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
          { '@type': 'ListItem', position: 2, name: song.title, item: canonical },
        ],
      },
    ],
  };

  const headInject = `
    <meta name="description" content="${escapeHtml(desc)}" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
    <link rel="canonical" href="${canonical}" />
    <meta property="og:type" content="music.song" />
    <meta property="og:title" content="${escapeHtml(title)}" />
    <meta property="og:description" content="${escapeHtml(desc)}" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:site_name" content="Chordiano" />
    <meta property="og:image" content="${BASE_URL}/logo.png" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>`;

  const prerenderContent = `<div id="root"><main><h1>${escapeHtml(song.title)}</h1><p>${escapeHtml(song.language)} · Key ${escapeHtml(song.originalKey)}</p><article>${bodyHtml}</article></main></div>`;

  const outHtml = template
    .replace(/<title>.*?<\/title>/, `<title>${escapeHtml(title)}</title>${headInject}`)
    .replace('<div id="root"></div>', prerenderContent);

  const outDir = path.join(DIST_DIR, 'song', song.id);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), outHtml, 'utf8');
  count++;
}

// Also generate 404.html
const notFoundHtml = template
  .replace(/<title>.*?<\/title>/, '<title>Page Not Found | Chordiano</title><meta name="robots" content="noindex, nofollow" />')
  .replace('<div id="root"></div>', '<div id="root"><main><h1>Page Not Found</h1><p>The requested song could not be found in the Chordiano library.</p><a href="/">Back to Chordiano</a></main></div>');
fs.writeFileSync(path.join(DIST_DIR, '404.html'), notFoundHtml, 'utf8');

console.log(`Prerendered ${count} song pages + 404.html into dist/.`);
