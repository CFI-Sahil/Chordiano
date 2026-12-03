import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const SONGS_DIR = path.resolve('src/songs');
const INDEX_PATH = path.resolve('src/data/song-index.json');
const PUBLIC_SONGS_DIR = path.resolve('public/songs');
const MANIFEST_PATH = path.resolve('public/catalogue-manifest.json');
const LANGUAGES = [
  { folder: 'hindi', label: 'Hindi' },
  { folder: 'english', label: 'English' },
  { folder: 'marathi', label: 'Marathi' },
];
const VALID_CATEGORIES = new Set(['Worship', 'Praise', 'Other']);

function normalizeText(input) {
  return input.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
}

function extractDirective(content, name) {
  const regex = new RegExp(`^\\{${name}:\\s*(.+?)\\s*\\}$`, 'im');
  const match = content.match(regex);
  return match ? match[1].trim() : undefined;
}

const entries = [];
const manifestSongs = [];
const seenIds = new Set();

for (const { folder, label } of LANGUAGES) {
  const dir = path.join(SONGS_DIR, folder);
  if (!fs.existsSync(dir)) continue;

  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.cho')).sort();
  for (const file of files) {
    const id = file.replace(/\.cho$/, '');
    if (seenIds.has(id)) {
      throw new Error(`Duplicate song ID detected: ${id}`);
    }
    seenIds.add(id);

    const fullPath = path.join(dir, file);
    const content = fs.readFileSync(fullPath, 'utf8');

    const title = extractDirective(content, 'title');
    if (!title) {
      throw new Error(`Missing {title} in ${folder}/${file}`);
    }

    const romanTitle = extractDirective(content, 'roman_title');
    const devanagariTitle = extractDirective(content, 'devanagari_title');
    const altTitle = romanTitle || devanagariTitle;
    const langDirective = extractDirective(content, 'language') || label;
    const rawCategory = extractDirective(content, 'category') || 'Other';
    const category = VALID_CATEGORIES.has(rawCategory) ? rawCategory : 'Other';
    const originalKey = extractDirective(content, 'key') || 'Unknown';

    const openBrackets = (content.match(/\[/g) || []).length;
    const closeBrackets = (content.match(/\]/g) || []).length;
    if (openBrackets !== closeBrackets) {
      throw new Error(`Unbalanced chord brackets in ${folder}/${file}`);
    }

    const normalizedTitles = [normalizeText(title)];
    if (altTitle) {
      const normAlt = normalizeText(altTitle);
      if (!normalizedTitles.includes(normAlt)) {
        normalizedTitles.push(normAlt);
      }
    }

    const entry = {
      id,
      title,
      ...(altTitle ? { romanTitle: altTitle } : {}),
      normalizedTitles,
      language: langDirective,
      category,
      originalKey,
      filePath: `${folder}/${file}`,
    };
    entries.push(entry);

    // Compute SHA-256 checksum and copy .cho to public/songs/ for Vercel static hosting
    const checksum = crypto.createHash('sha256').update(content, 'utf8').digest('hex');
    const publicDir = path.join(PUBLIC_SONGS_DIR, folder);
    fs.mkdirSync(publicDir, { recursive: true });
    fs.writeFileSync(path.join(publicDir, file), content, 'utf8');

    manifestSongs.push({
      ...entry,
      url: `/songs/${folder}/${file}`,
      version: 1,
      checksum,
    });
  }
}

fs.writeFileSync(INDEX_PATH, JSON.stringify(entries, null, 2) + '\n', 'utf8');

const catalogueHash = crypto
  .createHash('sha256')
  .update(manifestSongs.map((s) => `${s.id}:${s.checksum}`).join('|'))
  .digest('hex')
  .slice(0, 12);

const manifest = {
  catalogueVersion: catalogueHash,
  generatedAt: new Date().toISOString(),
  totalSongs: manifestSongs.length,
  songs: manifestSongs,
};

fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
console.log(`Generated song-index.json and catalogue-manifest.json (${catalogueHash}) with ${entries.length} songs.`);
console.log(`Generated song-index.json with ${entries.length} songs.`);
