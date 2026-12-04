import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import type { ParsedSong } from '../types/song';
import { blobToBase64, downloadPdfBlob } from './pdfGenerator';

export type ShareResultMethod = 'shared' | 'copied' | 'downloaded-fallback';

export function buildSongShareUrl(songId: string): string {
  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://chordkey.app';
  return `${origin}/song/${songId}`;
}

export async function shareSongLink(
  song: ParsedSong,
): Promise<{ method: ShareResultMethod; url: string }> {
  const url = buildSongShareUrl(song.id);
  const text = [
    `Song: ${song.title}`,
    `Language: ${song.language}`,
    `Original Key: ${song.originalKey}`,
    '',
    'View lyrics and chords:',
    url,
  ].join('\n');

  if (Capacitor.isNativePlatform()) {
    await Share.share({
      title: song.title,
      text,
      url,
      dialogTitle: `Share ${song.title}`,
    });
    return { method: 'shared', url };
  }

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: song.title,
        text,
        url,
      });
      return { method: 'shared', url };
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        throw err;
      }
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    await navigator.clipboard.writeText(text);
    return { method: 'copied', url };
  }

  throw new Error('Sharing is not supported in this browser.');
}

export async function sharePdfFile(
  blob: Blob,
  filename: string,
  title: string,
): Promise<{ method: ShareResultMethod }> {
  if (Capacitor.isNativePlatform()) {
    const base64 = await blobToBase64(blob);
    const written = await Filesystem.writeFile({
      path: filename,
      data: base64,
      directory: Directory.Cache,
    });
    await Share.share({
      title,
      files: [written.uri],
      dialogTitle: `Share ${title}`,
    });
    return { method: 'shared' };
  }

  if (typeof navigator !== 'undefined' && typeof File !== 'undefined') {
    const file = new File([blob], filename, { type: 'application/pdf' });
    if (
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [file] }) &&
      typeof navigator.share === 'function'
    ) {
      await navigator.share({
        title,
        files: [file],
      });
      return { method: 'shared' };
    }
  }

  // Fallback for browsers that don't support Web Share API file sharing
  await downloadPdfBlob(blob, filename);
  return { method: 'downloaded-fallback' };
}
