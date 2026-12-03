import { Capacitor } from '@capacitor/core';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import bundledIndexData from '../data/song-index.json';
import type { SongIndexEntry } from '../types/song';

export interface ManifestSongEntry extends SongIndexEntry {
  url: string;
  version: number;
  checksum: string;
}

export interface CatalogueManifest {
  catalogueVersion: string;
  generatedAt: string;
  totalSongs: number;
  songs: ManifestSongEntry[];
}

const CACHED_MANIFEST_KEY = 'chordkey.cachedManifest';
const DOWNLOADED_CHECKSUMS_KEY = 'chordkey.downloadedChecksums';
const LAST_UPDATED_KEY = 'chordkey.lastUpdatedAt';
const SONGS_SUBDIR = 'chordkey/songs';

export const bundledSongIndex: SongIndexEntry[] = bundledIndexData as SongIndexEntry[];

export function getCachedManifest(): CatalogueManifest | null {
  try {
    const raw = localStorage.getItem(CACHED_MANIFEST_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CatalogueManifest;
  } catch {
    return null;
  }
}

export function setCachedManifest(manifest: CatalogueManifest): void {
  localStorage.setItem(CACHED_MANIFEST_KEY, JSON.stringify(manifest));
}

export function getEffectiveSongIndex(): SongIndexEntry[] {
  const cached = getCachedManifest();
  if (cached && Array.isArray(cached.songs) && cached.songs.length > 0) {
    return cached.songs;
  }
  return bundledSongIndex;
}

export function getDownloadedChecksums(): Record<string, string> {
  try {
    const raw = localStorage.getItem(DOWNLOADED_CHECKSUMS_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, string>;
  } catch {
    return {};
  }
}

export function setDownloadedChecksums(checksums: Record<string, string>): void {
  localStorage.setItem(DOWNLOADED_CHECKSUMS_KEY, JSON.stringify(checksums));
}

export function getLastUpdatedAt(): string | null {
  return localStorage.getItem(LAST_UPDATED_KEY);
}

export function setLastUpdatedAt(isoTimestamp: string): void {
  localStorage.setItem(LAST_UPDATED_KEY, isoTimestamp);
}

export async function readDownloadedSong(filePath: string): Promise<string | null> {
  if (!Capacitor.isNativePlatform()) {
    return null;
  }
  try {
    const result = await Filesystem.readFile({
      path: `${SONGS_SUBDIR}/${filePath}`,
      directory: Directory.Data,
      encoding: Encoding.UTF8,
    });
    return typeof result.data === 'string' ? result.data : null;
  } catch {
    return null;
  }
}

export async function saveDownloadedSong(filePath: string, content: string): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    return;
  }
  await Filesystem.writeFile({
    path: `${SONGS_SUBDIR}/${filePath}`,
    data: content,
    directory: Directory.Data,
    encoding: Encoding.UTF8,
    recursive: true,
  });
}
