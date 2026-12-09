const STORAGE_KEY = 'chordkey.listSongTranspose';

type ListTransposeMap = Record<string, Record<string, number>>;

function readMap(): ListTransposeMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ListTransposeMap) : {};
  } catch {
    return {};
  }
}

export function getListSongTranspose(listId: string, songId: string): number {
  const map = readMap();
  const val = map[listId]?.[songId];
  return typeof val === 'number' && Number.isFinite(val) ? val : 0;
}

export function setListSongTranspose(listId: string, songId: string, offset: number): void {
  try {
    const map = readMap();
    if (!map[listId]) map[listId] = {};
    if (offset === 0) {
      delete map[listId][songId];
    } else {
      map[listId][songId] = offset;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}
