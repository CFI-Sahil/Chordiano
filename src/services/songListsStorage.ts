import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';

export interface SongList {
  id: string;
  name: string;
  songIds: string[];
  createdAt: string;
  updatedAt: string;
}

const LISTS_STORAGE_KEY = 'chordkey.personalSongLists';
const LISTS_FILE_PATH = 'chordkey/personal-lists.json';

function parseListsJson(raw: string | null): SongList[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SongList =>
        item &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        Array.isArray(item.songIds),
    );
  } catch {
    return [];
  }
}

export function loadLocalSongListsSync(): SongList[] {
  try {
    return parseListsJson(localStorage.getItem(LISTS_STORAGE_KEY));
  } catch {
    return [];
  }
}

export async function loadNativeSongLists(): Promise<SongList[] | null> {
  if (!Capacitor.isNativePlatform()) return null;
  try {
    const result = await Filesystem.readFile({
      path: LISTS_FILE_PATH,
      directory: Directory.Data,
      encoding: Encoding.UTF8,
    });
    if (typeof result.data === 'string') {
      const lists = parseListsJson(result.data);
      localStorage.setItem(LISTS_STORAGE_KEY, JSON.stringify(lists));
      return lists;
    }
    return null;
  } catch {
    return null;
  }
}

export async function saveSongLists(lists: SongList[]): Promise<void> {
  const serialized = JSON.stringify(lists);
  try {
    localStorage.setItem(LISTS_STORAGE_KEY, serialized);
  } catch {
    // Ignore quota errors in restricted environments
  }

  if (Capacitor.isNativePlatform()) {
    try {
      await Filesystem.writeFile({
        path: LISTS_FILE_PATH,
        data: serialized,
        directory: Directory.Data,
        encoding: Encoding.UTF8,
        recursive: true,
      });
    } catch {
      // Keep localStorage copy even if native write fails
    }
  }
}
