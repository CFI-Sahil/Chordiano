import {
  bundledSongIndex,
  getEffectiveSongIndex,
  readDownloadedSong,
} from '../services/songStorage';
import type { ParsedSong, SongIndexEntry } from '../types/song';
import { parseChordPro } from './chordProParser';

export const songIndex: SongIndexEntry[] = bundledSongIndex;

export function getSongIndex(): SongIndexEntry[] {
  return getEffectiveSongIndex();
}

// Lazy-loaded raw .cho modules bundled by Vite
const chordProModules = import.meta.glob('../songs/**/*.cho', {
  query: '?raw',
  import: 'default',
});

export async function loadSongById(id: string): Promise<ParsedSong | null> {
  const index = getEffectiveSongIndex();
  const entry = index.find((s) => s.id === id);
  if (!entry) return null;

  // Prefer locally downloaded .cho file on native/Capacitor, fall back to bundled
  const localContent = await readDownloadedSong(entry.filePath);
  if (localContent !== null) {
    return parseChordPro(localContent, entry.id);
  }

  const moduleKey = `../songs/${entry.filePath}`;
  const loader = chordProModules[moduleKey];
  if (!loader) return null;

  const rawContent = (await loader()) as string;
  return parseChordPro(rawContent, entry.id);
}
