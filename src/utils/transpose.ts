const SHARP_SCALE = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
const FLAT_SCALE = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'] as const;

const NOTE_TO_INDEX: Record<string, number> = {
  C: 0,
  'B#': 0,
  'C#': 1,
  Db: 1,
  D: 2,
  'D#': 3,
  Eb: 3,
  E: 4,
  Fb: 4,
  F: 5,
  'E#': 5,
  'F#': 6,
  Gb: 6,
  G: 7,
  'G#': 8,
  Ab: 8,
  A: 9,
  'A#': 10,
  Bb: 10,
  B: 11,
  Cb: 11,
};

// Keys that conventionally use flat accidentals
const FLAT_KEYS = new Set([
  'F',
  'Bb',
  'Eb',
  'Ab',
  'Db',
  'Gb',
  'Dm',
  'Gm',
  'Cm',
  'Fm',
  'Bbm',
  'Ebm',
]);

function normalizePitchOffset(semitones: number): number {
  return ((semitones % 12) + 12) % 12;
}

function getTargetUseFlats(targetKey?: string, fallbackSourceHasFlat = false): boolean {
  if (targetKey && targetKey !== 'Unknown') {
    return FLAT_KEYS.has(targetKey);
  }
  return fallbackSourceHasFlat;
}

function transposeRoot(root: string, semitones: number, useFlats: boolean): string | null {
  const index = NOTE_TO_INDEX[root];
  if (index === undefined) return null;
  const nextIndex = normalizePitchOffset(index + semitones);
  return useFlats ? FLAT_SCALE[nextIndex] : SHARP_SCALE[nextIndex];
}

/**
 * Transposes a musical key signature (e.g., "G", "Em", "Bb", "Unknown") by semitones.
 */
export function transposeKey(originalKey: string, semitones: number): string {
  if (!originalKey || originalKey === 'Unknown') return 'Unknown';
  const offset = normalizePitchOffset(semitones);
  if (offset === 0) return originalKey;

  const match = originalKey.trim().match(/^([A-G](?:#|b)?)(m?)$/);
  if (!match) return originalKey;

  const [, root, minorSuffix] = match;
  const index = NOTE_TO_INDEX[root];
  if (index === undefined) return originalKey;

  const nextIndex = normalizePitchOffset(index + offset);
  // Pick sharp vs flat key spelling: prefer flats for F (5), Bb (10), Eb (3), Ab (8), Db (1)
  // and minor keys Dm (2), Gm (7), Cm (0), Fm (5), Bbm (10)
  const sharpCandidate = `${SHARP_SCALE[nextIndex]}${minorSuffix}`;
  const flatCandidate = `${FLAT_SCALE[nextIndex]}${minorSuffix}`;

  if (FLAT_KEYS.has(flatCandidate) && !['C', 'G', 'D', 'A', 'E', 'B', 'Am', 'Em', 'Bm', 'F#m', 'C#m', 'G#m'].includes(sharpCandidate)) {
    return flatCandidate;
  }
  return sharpCandidate;
}

/**
 * Transposes a single chord symbol (e.g., "F#m7", "Cmaj7", "Dsus4", "C/E", "Bdim", "Gaug")
 * by the given number of semitones, preserving chord quality and slash bass notes.
 * If the chord cannot be safely parsed, returns the original string unchanged.
 */
export function transposeChord(chord: string, semitones: number, targetKey?: string): string {
  const trimmed = chord.trim();
  if (!trimmed) return chord;

  const offset = normalizePitchOffset(semitones);
  if (offset === 0) return trimmed;

  // Match root note, optional quality/extensions, and optional /bass note
  const match = trimmed.match(/^([A-G](?:#|b)?)([^/]*?)(?:\/([A-G](?:#|b)?))?$/);
  if (!match) {
    return chord;
  }

  const [, root, quality, bass] = match;
  const sourceHasFlat = root.includes('b') || (bass ? bass.includes('b') : false);
  const useFlats = getTargetUseFlats(targetKey, sourceHasFlat);

  const newRoot = transposeRoot(root, offset, useFlats);
  if (!newRoot) return chord;

  let newBass = '';
  if (bass) {
    const transposedBass = transposeRoot(bass, offset, useFlats);
    if (!transposedBass) return chord;
    newBass = `/${transposedBass}`;
  }

  return `${newRoot}${quality}${newBass}`;
}
