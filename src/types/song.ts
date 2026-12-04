export type SongLanguage = 'Hindi' | 'English' | 'Marathi';
export type SongCategory = 'Worship' | 'Praise' | 'Other';

export interface SongIndexEntry {
  id: string;
  title: string;
  romanTitle?: string;
  normalizedTitles: string[];
  language: SongLanguage;
  category: SongCategory;
  originalKey: string;
  filePath: string;
}

export interface ChordSegment {
  chord?: string;
  lyric: string;
}

export interface SongLine {
  type: 'lyric' | 'heading' | 'empty';
  segments?: ChordSegment[];
  headingText?: string;
}

export interface ParsedSong {
  id: string;
  title: string;
  romanTitle?: string;
  language: SongLanguage;
  category: SongCategory;
  originalKey: string;
  primaryLines: SongLine[];
  romanLines?: SongLine[];
}
