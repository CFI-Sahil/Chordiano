import { describe, expect, it } from 'vitest';
import { transposeChord, transposeKey } from '../transpose';

describe('transposeChord & transposeKey', () => {
  it('transposes major, minor, 7th, maj7, m7, sus, dim, aug, and slash chords', () => {
    expect(transposeChord('G', 2, 'A')).toBe('A');
    expect(transposeChord('Em', 1, 'Fm')).toBe('Fm');
    expect(transposeChord('G7', 2, 'A')).toBe('A7');
    expect(transposeChord('Cmaj7', 2, 'D')).toBe('Dmaj7');
    expect(transposeChord('Am7', 2, 'Bm')).toBe('Bm7');
    expect(transposeChord('Dsus4', 2, 'E')).toBe('Esus4');
    expect(transposeChord('Asus2', -2, 'G')).toBe('Gsus2');
    expect(transposeChord('Bdim', 1, 'C')).toBe('Cdim');
    expect(transposeChord('Caug', 2, 'D')).toBe('Daug');
    expect(transposeChord('C/E', 2, 'D')).toBe('D/F#');
    expect(transposeChord('G/B', -1, 'F#')).toBe('F#/A#');
  });

  it('transposes across all 12 semitones and resets to original', () => {
    const chords = ['G', 'C', 'D', 'Em', 'F#m7', 'C/E'];
    for (let step = 0; step <= 12; step++) {
      const shifted = chords.map((c) => transposeChord(c, step));
      if (step === 0 || step === 12) {
        expect(shifted).toEqual(chords);
      }
    }
    expect(transposeKey('G', 2)).toBe('A');
    expect(transposeKey('C', 2)).toBe('D');
    expect(transposeKey('D', 2)).toBe('E');
    expect(transposeKey('C', -1)).toBe('B');
    expect(transposeKey('Unknown', 3)).toBe('Unknown');
  });

  it('preserves unsupported chord strings safely', () => {
    expect(transposeChord('N.C.', 2)).toBe('N.C.');
    expect(transposeChord('Xyz', 4)).toBe('Xyz');
  });
});
