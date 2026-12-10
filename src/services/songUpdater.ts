import { Capacitor } from '@capacitor/core';
import { Network } from '@capacitor/network';
import {
  bundledSongIndex,
  getDownloadedChecksums,
  saveDownloadedSong,
  setCachedManifest,
  setDownloadedChecksums,
  setLastUpdatedAt,
  type CatalogueManifest,
  type ManifestSongEntry,
} from './songStorage';

const DEFAULT_UPDATE_BASE_URL = 'https://chordiano.vercel.app';

export function getUpdateBaseUrl(): string {
  const envUrl = import.meta.env.VITE_UPDATE_BASE_URL as string | undefined;
  if (envUrl && envUrl.trim().length > 0) {
    return envUrl.replace(/\/+$/, '');
  }
  if (!Capacitor.isNativePlatform() && typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return DEFAULT_UPDATE_BASE_URL;
}

export async function isOnline(): Promise<boolean> {
  try {
    if (Capacitor.isNativePlatform()) {
      const status = await Network.getStatus();
      return status.connected;
    }
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  } catch {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  }
}

export async function computeSha256(content: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(content);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
}

export interface UpdateCheckResult {
  status: 'ok' | 'offline' | 'error';
  updatesAvailable: number;
  manifest?: CatalogueManifest;
  songsToUpdate: ManifestSongEntry[];
  newSongs?: ManifestSongEntry[];
  updatedSongs?: ManifestSongEntry[];
  errorMessage?: string;
}

export async function checkForUpdates(): Promise<UpdateCheckResult> {
  const online = await isOnline();
  if (!online) {
    return { status: 'offline', updatesAvailable: 0, songsToUpdate: [] };
  }

  try {
    const baseUrl = getUpdateBaseUrl();
    const res = await fetch(`${baseUrl}/catalogue-manifest.json`, { cache: 'no-store' });
    if (!res.ok) {
      return {
        status: 'error',
        updatesAvailable: 0,
        songsToUpdate: [],
        errorMessage: `Server returned ${res.status}`,
      };
    }

    const manifest = (await res.json()) as CatalogueManifest;
    const localChecksums = getDownloadedChecksums();
    const bundledIds = new Set(bundledSongIndex.map((s) => s.id));

    const songsToUpdate = manifest.songs.filter((song) => {
      const localHash = localChecksums[song.id];
      if (localHash) {
        return localHash !== song.checksum;
      }
      // If not yet in localChecksums, only download if it's not already bundled
      return !bundledIds.has(song.id);
    });

    const newSongs: ManifestSongEntry[] = [];
    const updatedSongs: ManifestSongEntry[] = [];
    for (const song of songsToUpdate) {
      if (localChecksums[song.id] || bundledIds.has(song.id)) {
        updatedSongs.push(song);
      } else {
        newSongs.push(song);
      }
    }

    return {
      status: 'ok',
      updatesAvailable: songsToUpdate.length,
      manifest,
      songsToUpdate,
      newSongs,
      updatedSongs,
    };
  } catch (err) {
    return {
      status: 'error',
      updatesAvailable: 0,
      songsToUpdate: [],
      errorMessage: err instanceof Error ? err.message : 'Failed to check updates',
    };
  }
}

export interface DownloadUpdatesResult {
  success: boolean;
  downloadedCount: number;
  failedCount: number;
  errorMessage?: string;
}

export async function downloadUpdates(
  manifest: CatalogueManifest,
  songsToUpdate: ManifestSongEntry[],
  onProgress?: (completed: number, total: number) => void,
): Promise<DownloadUpdatesResult> {
  const baseUrl = getUpdateBaseUrl();
  const checksums = { ...getDownloadedChecksums() };
  let downloadedCount = 0;
  let failedCount = 0;

  for (let i = 0; i < songsToUpdate.length; i++) {
    const song = songsToUpdate[i];
    try {
      const songUrl = song.url.startsWith('http') ? song.url : `${baseUrl}${song.url}`;
      const res = await fetch(songUrl, { cache: 'no-store' });
      if (!res.ok) {
        failedCount++;
        continue;
      }
      const content = await res.text();
      const actualHash = await computeSha256(content);
      if (actualHash !== song.checksum) {
        failedCount++;
        continue;
      }
      await saveDownloadedSong(song.filePath, content);
      checksums[song.id] = song.checksum;
      downloadedCount++;
    } catch {
      failedCount++;
    } finally {
      onProgress?.(i + 1, songsToUpdate.length);
    }
  }

  // Persist updated checksums for verified songs
  setDownloadedChecksums(checksums);

  // Update local catalogue index only if all updates succeeded
  if (failedCount === 0) {
    setCachedManifest(manifest);
    setLastUpdatedAt(new Date().toISOString());
    return { success: true, downloadedCount, failedCount: 0 };
  }

  return {
    success: false,
    downloadedCount,
    failedCount,
    errorMessage: `${failedCount} song(s) failed to download. Existing songs were preserved.`,
  };
}
