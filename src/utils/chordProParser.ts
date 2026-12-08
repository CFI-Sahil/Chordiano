import type { ChordSegment, ParsedSong, SongCategory, SongLanguage, SongLine } from '../types/song';

const VALID_CATEGORIES = new Set<SongCategory>(['Worship', 'Praise', 'Other']);

function parseLineSegments(line: string): ChordSegment[] {
  const segments: ChordSegment[] = [];
  const regex = /\[([^\]]*)\]/g;
  let lastIndex = 0;
  let pendingChord: string | undefined;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(line)) !== null) {
    const textBefore = line.slice(lastIndex, match.index);
    if (textBefore.length > 0 || pendingChord !== undefined) {
      segments.push({
        ...(pendingChord !== undefined ? { chord: pendingChord } : {}),
        lyric: textBefore,
      });
    }
    const chordText = match[1].trim();
    pendingChord = chordText.length > 0 ? chordText : undefined;
    lastIndex = regex.lastIndex;
  }

  const remainingText = line.slice(lastIndex);
  if (remainingText.length > 0 || pendingChord !== undefined) {
    segments.push({
      ...(pendingChord !== undefined ? { chord: pendingChord } : {}),
      lyric: remainingText,
    });
  }

  return segments;
}

export function parseChordPro(rawContent: string, id = 'unknown'): ParsedSong {
  const normalizedRaw = rawContent.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const rawLines = normalizedRaw.split('\n');

  let title = '';
  let romanTitle: string | undefined;
  let language: SongLanguage = 'Hindi';
  let category: SongCategory = 'Other';
  let originalKey = 'Unknown';

  const primaryLines: SongLine[] = [];
  const romanLines: SongLine[] = [];
  let inRomanBlock = false;
  let hasRomanBlock = false;

  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();

    if (trimmed === '{start_of_roman}' || trimmed === '{sor}') {
      inRomanBlock = true;
      hasRomanBlock = true;
      continue;
    }

    if (trimmed === '{end_of_roman}' || trimmed === '{eor}') {
      inRomanBlock = false;
      continue;
    }

    // Metadata / comment directives
    const directiveMatch = trimmed.match(/^\{([a-zA-Z_]+)\s*(?::\s*(.*?))?\}$/);
    if (directiveMatch) {
      const directiveName = directiveMatch[1].toLowerCase();
      const directiveValue = (directiveMatch[2] ?? '').trim();

      switch (directiveName) {
        case 'title':
        case 't':
          if (directiveValue) title = directiveValue;
          break;
        case 'roman_title':
        case 'devanagari_title':
          if (directiveValue) romanTitle = directiveValue;
          break;
        case 'language':
          if (directiveValue.toLowerCase() === 'marathi') {
            language = 'Marathi';
          } else if (directiveValue.toLowerCase() === 'english') {
            language = 'English';
          } else if (directiveValue.toLowerCase() === 'hindi') {
            language = 'Hindi';
          }
          break;
        case 'category': {
          const formatted =
            directiveValue.charAt(0).toUpperCase() + directiveValue.slice(1).toLowerCase();
          if (VALID_CATEGORIES.has(formatted as SongCategory)) {
            category = formatted as SongCategory;
          }
          break;
        }
        case 'key':
          if (directiveValue) originalKey = directiveValue;
          break;
        case 'comment':
        case 'c': {
          if (directiveValue) {
            const target = inRomanBlock ? romanLines : primaryLines;
            target.push({ type: 'heading', headingText: directiveValue });
          }
          break;
        }
        case 'start_of_chorus':
        case 'soc': {
          const target = inRomanBlock ? romanLines : primaryLines;
          target.push({ type: 'heading', headingText: directiveValue || 'Chorus' });
          break;
        }
        case 'start_of_verse':
        case 'sov': {
          const target = inRomanBlock ? romanLines : primaryLines;
          target.push({ type: 'heading', headingText: directiveValue || 'Verse' });
          break;
        }
        case 'start_of_bridge':
        case 'sob': {
          const target = inRomanBlock ? romanLines : primaryLines;
          target.push({ type: 'heading', headingText: directiveValue || 'Bridge' });
          break;
        }
        case 'end_of_chorus':
        case 'eoc':
        case 'end_of_verse':
        case 'eov':
        case 'end_of_bridge':
        case 'eob':
          break;
        default:
          // Ignore unknown directives without crashing
          break;
      }
      continue;
    }

    const target = inRomanBlock ? romanLines : primaryLines;

    if (trimmed === '') {
      target.push({ type: 'empty' });
      continue;
    }

    target.push({
      type: 'lyric',
      segments: parseLineSegments(rawLine),
    });
  }

  // Trim leading/trailing empty lines from lyric tracks for clean rendering
  const trimEmptyEdges = (lines: SongLine[]): SongLine[] => {
    let start = 0;
    let end = lines.length;
    while (start < end && lines[start].type === 'empty') start++;
    while (end > start && lines[end - 1].type === 'empty') end--;
    return lines.slice(start, end);
  };

  const cleanedPrimary = trimEmptyEdges(primaryLines);
  const cleanedRoman = hasRomanBlock ? trimEmptyEdges(romanLines) : undefined;

  return {
    id,
    title: title || id,
    ...(romanTitle ? { romanTitle } : {}),
    language,
    category,
    originalKey,
    primaryLines: cleanedPrimary,
    ...(cleanedRoman && cleanedRoman.length > 0 ? { romanLines: cleanedRoman } : {}),
  };
}
