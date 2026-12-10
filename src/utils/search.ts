import type { SongIndexEntry } from '../types/song';
import { normalizeText } from './normalizeText';

function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);

  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = 1 + Math.min(prev, dp[j], dp[j - 1]);
      }
      prev = temp;
    }
  }
  return dp[n];
}

function getFuzzyScore(candidate: string, query: string): number | null {
  if (candidate.includes(query)) return 0;
  if (query.length < 3) return null;

  const queryWords = query.split(/\s+/).filter(Boolean);
  const candidateWords = candidate.split(/\s+/).filter(Boolean);
  if (queryWords.length === 0 || candidateWords.length === 0) return null;

  let totalDist = 0;
  for (const qw of queryWords) {
    const maxDist = qw.length <= 4 ? 1 : qw.length <= 7 ? 2 : 3;
    let best = Infinity;
    for (const cw of candidateWords) {
      if (cw.includes(qw)) {
        best = 0;
        break;
      }
      if (Math.abs(cw.length - qw.length) <= maxDist) {
        let d = editDistance(qw, cw);
        if (d <= maxDist && cw[0] !== qw[0]) {
          d += 0.5;
        }
        if (d < best) best = d;
      }
    }
    if (best > maxDist + 0.5) return null;
    totalDist += best;
  }
  const titleStartPenalty = candidate[0] === queryWords[0][0] ? 0 : 0.25;
  return 1 + totalDist + titleStartPenalty;
}

/**
 * Searches songs by their normalized titles (Devanagari and Romanized),
 * supporting exact substring matches first and fuzzy typo-tolerant matches second.
 */
export function searchSongsByTitle(
  songs: SongIndexEntry[],
  query: string
): SongIndexEntry[] {
  const normalizedQuery = normalizeText(query);
  if (!normalizedQuery) return [];

  const scored: { song: SongIndexEntry; score: number }[] = [];

  for (const song of songs) {
    const candidates =
      song.normalizedTitles && song.normalizedTitles.length > 0
        ? song.normalizedTitles
        : [normalizeText(song.title), ...(song.romanTitle ? [normalizeText(song.romanTitle)] : [])];

    let bestScore: number | null = null;
    for (const candidate of candidates) {
      const score = getFuzzyScore(candidate, normalizedQuery);
      if (score !== null && (bestScore === null || score < bestScore)) {
        bestScore = score;
      }
    }

    if (bestScore !== null) {
      scored.push({ song, score: bestScore });
    }
  }

  scored.sort((a, b) => a.score - b.score);
  return scored.map((entry) => entry.song);
}
