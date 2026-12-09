import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const BASE_URL = 'https://chordiano.vercel.app';
const INDEX_PATH = path.join(ROOT, 'src', 'data', 'song-index.json');
const SITEMAP_PATH = path.join(ROOT, 'public', 'sitemap.xml');

const songs = JSON.parse(fs.readFileSync(INDEX_PATH, 'utf8'));

function getSongLastMod(song) {
  const langDir = String(song.language || 'hindi').toLowerCase();
  const choPath = path.join(ROOT, 'src', 'songs', langDir, `${song.id}.cho`);
  try {
    return fs.statSync(choPath).mtime.toISOString().split('T')[0];
  } catch {
    return '2026-12-09';
  }
}

const urls = [
  `  <url>\n    <loc>${BASE_URL}/</loc>\n    <changefreq>weekly</changefreq>\n    <priority>1.0</priority>\n  </url>`,
  ...songs.map((song) => {
    const lastmod = getSongLastMod(song);
    return `  <url>\n    <loc>${BASE_URL}/song/${encodeURIComponent(song.id)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>`;
  }),
];

const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
fs.writeFileSync(SITEMAP_PATH, xml, 'utf8');
console.log(`Generated sitemap.xml with ${songs.length + 1} URLs.`);
