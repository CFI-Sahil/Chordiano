import { describe, expect, it } from 'vitest';
import type { SongIndexEntry } from '../../types/song';
import { normalizeText } from '../normalizeText';
import { searchSongsByTitle } from '../search';

const sampleSongs: SongIndexEntry[] = [
  {
    id: 'yeshu-tera-naam',
    title: 'Yeshu Tera Naam',
    normalizedTitles: ['yeshu tera naam'],
    language: 'Hindi',
    category: 'Worship',
    originalKey: 'G',
    filePath: 'hindi/yeshu-tera-naam.cho',
  },
  {
    id: 'tarak-to-samarthya-to',
    title: 'तारक तो सामर्थ्य तो',
    romanTitle: 'Tarak To Samarthya To',
    normalizedTitles: ['तारक तो सामर्थ्य तो', 'tarak to samarthya to'],
    language: 'Marathi',
    category: 'Praise',
    originalKey: 'Em',
    filePath: 'marathi/tarak-to-samarthya-to.cho',
  },
];

describe('normalizeText & searchSongsByTitle', () => {
  it('normalizes whitespace, case, and Unicode NFC', () => {
    expect(normalizeText('  YeShU   TeRa   NaAm  ')).toBe('yeshu tera naam');
  });

  it('matches all required case-insensitive and partial title cases', () => {
    const queries = ['yeshu tera naam', 'YESHU TERA NAAM', 'YeShU TeRa NaAm', 'YESHU TERA', 'yeshu'];
    for (const q of queries) {
      const results = searchSongsByTitle(sampleSongs, q);
      expect(results).toHaveLength(1);
      expect(results[0].title).toBe('Yeshu Tera Naam');
    }
    expect(searchSongsByTitle(sampleSongs, 'something else')).toHaveLength(0);
    expect(searchSongsByTitle(sampleSongs, '   ')).toHaveLength(0);
  });

  it('matches Devanagari and Romanized Marathi titles on the same record', () => {
    expect(searchSongsByTitle(sampleSongs, 'तारक')[0].id).toBe('tarak-to-samarthya-to');
    expect(searchSongsByTitle(sampleSongs, 'tarak to')[0].id).toBe('tarak-to-samarthya-to');
  });
});
