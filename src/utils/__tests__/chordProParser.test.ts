import { describe, expect, it } from 'vitest';
import { parseChordPro } from '../chordProParser';

describe('parseChordPro', () => {
  it('parses metadata, Devanagari lyrics, and dual-script Romanized block', () => {
    const raw = `
{title: यीशु के चरणों में}
{roman_title: Yeshu Ke Charno Mein}
{language: Hindi}
{category: Worship}
{key: E}

[E]यीशु के [B]चरणों में [A]आरा[B]धना [E]करें

{start_of_roman}
[E]Yeshu ke [B]charno mein [A]aara[B]dhana [E]karen
{end_of_roman}
`;
    const parsed = parseChordPro(raw, 'yeshu-ke-charno-mein');
    expect(parsed.title).toBe('यीशु के चरणों में');
    expect(parsed.romanTitle).toBe('Yeshu Ke Charno Mein');
    expect(parsed.language).toBe('Hindi');
    expect(parsed.category).toBe('Worship');
    expect(parsed.originalKey).toBe('E');
    expect(parsed.primaryLines).toHaveLength(1);
    expect(parsed.primaryLines[0].segments).toEqual([
      { chord: 'E', lyric: 'यीशु के ' },
      { chord: 'B', lyric: 'चरणों में ' },
      { chord: 'A', lyric: 'आरा' },
      { chord: 'B', lyric: 'धना ' },
      { chord: 'E', lyric: 'करें' },
    ]);
    expect(parsed.romanLines).toHaveLength(1);
    expect(parsed.romanLines?.[0].segments?.[0]).toEqual({
      chord: 'E',
      lyric: 'Yeshu ke ',
    });
  });

  it('preserves blank lines, explicit comments, and leading text before first chord', () => {
    const raw = `
{title: Azaad Hoon}
{language: Hindi}
{category: Worship}
{key: F}

{comment: Verse}
तु ही है [F]वो जो [C]मुझको छु[F]ड़ाता

{comment: Chorus}
मे [F]आ[Bb]जाद [F]हु
`;
    const parsed = parseChordPro(raw, 'azaad-hoon');
    expect(parsed.primaryLines).toHaveLength(5);
    expect(parsed.primaryLines[0]).toEqual({ type: 'heading', headingText: 'Verse' });
    expect(parsed.primaryLines[1].segments?.[0]).toEqual({ lyric: 'तु ही है ' });
    expect(parsed.primaryLines[2]).toEqual({ type: 'empty' });
  });

  it('handles malformed or incomplete input gracefully without crashing', () => {
    const parsed = parseChordPro('[G]Unclosed [bracket line\n{unknown_dir: foo}', 'test');
    expect(parsed.title).toBe('test');
    expect(parsed.originalKey).toBe('Unknown');
    expect(parsed.primaryLines).toHaveLength(1);
  });
});
