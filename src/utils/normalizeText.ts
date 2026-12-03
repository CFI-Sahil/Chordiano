/**
 * Normalizes text for case-insensitive, whitespace-tolerant, Unicode-safe
 * comparison across song search, suggestions, and duplicate detection.
 */
export function normalizeText(input: string): string {
  return input
    .normalize('NFC')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}
