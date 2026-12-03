import type { SongIndexEntry } from '../types/song';
import { normalizeText } from './normalizeText';

/**
 * Searches songs strictly by their normalized titles (Devanagari and Romanized).
 * Preserves original display capitalization in returned entries.
 */
export function searchSongsByTitle(
  songs: SongIndexEntry[],
  query: string
): SongIndexEntry[] {
  const normalizedQuery = normalizeText(query);
  if (!normalizedQuery) return [];

  return songs.filter((song) => {
    const candidates =
      song.normalizedTitles && song.normalizedTitles.length > 0
        ? song.normalizedTitles
        : [normalizeText(song.title), ...(song.romanTitle ? [normalizeText(song.romanTitle)] : [])];

    return candidates.some((candidate) => candidate.includes(normalizedQuery));
  });
}
