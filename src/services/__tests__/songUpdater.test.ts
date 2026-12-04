import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  bundledSongIndex,
  getCachedManifest,
  getDownloadedChecksums,
  getEffectiveSongIndex,
} from '../songStorage';
import { checkForUpdates, computeSha256, downloadUpdates } from '../songUpdater';

describe('Android OTA Song Synchronization & Offline Fallback', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('detects and downloads only new or modified songs, then serves them offline', async () => {
    const newSongContent = '{title: Test New Song}\n{language: Hindi}\n{key: G}\n[G]Yeshu';
    const newSongHash = await computeSha256(newSongContent);

    const onlineManifest = {
      catalogueVersion: 'test-v2',
      generatedAt: new Date().toISOString(),
      totalSongs: bundledSongIndex.length + 1,
      songs: [
        ...bundledSongIndex.map((s) => ({
          ...s,
          url: `/songs/${s.filePath}`,
          version: 1,
          checksum: `bundled-${s.id}`,
        })),
        {
          id: 'test-new-song',
          title: 'Test New Song',
          normalizedTitles: ['test new song'],
          language: 'Hindi' as const,
          category: 'Worship' as const,
          originalKey: 'G',
          filePath: 'hindi/test-new-song.cho',
          url: '/songs/hindi/test-new-song.cho',
          version: 1,
          checksum: newSongHash,
        },
      ],
    };

    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/catalogue-manifest.json')) {
        return new Response(JSON.stringify(onlineManifest), { status: 200 });
      }
      if (url.endsWith('/songs/hindi/test-new-song.cho')) {
        return new Response(newSongContent, { status: 200 });
      }
      return new Response('Not found', { status: 404 });
    });
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);

    // 1. Check updates: only 1 new song should be flagged (not the 337 bundled ones)
    const check = await checkForUpdates();
    expect(check.status).toBe('ok');
    expect(check.updatesAvailable).toBe(1);
    expect(check.songsToUpdate[0].id).toBe('test-new-song');

    // 2. Download updates: only 1 .cho file fetched
    const dl = await downloadUpdates(check.manifest!, check.songsToUpdate);
    expect(dl.success).toBe(true);
    expect(dl.downloadedCount).toBe(1);
    expect(fetchMock).toHaveBeenCalledTimes(2); // 1 manifest + 1 new song

    // 3. Verify local cached manifest & checksums updated
    expect(getCachedManifest()?.catalogueVersion).toBe('test-v2');
    expect(getDownloadedChecksums()['test-new-song']).toBe(newSongHash);
    expect(getEffectiveSongIndex().some((s) => s.id === 'test-new-song')).toBe(true);

    // 4. Simulate offline mode: checkForUpdates returns offline, local index still includes new song
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
    const offlineCheck = await checkForUpdates();
    expect(offlineCheck.status).toBe('offline');
    expect(getEffectiveSongIndex().some((s) => s.id === 'test-new-song')).toBe(true);
  });

  it('preserves existing cached catalogue if a download fails checksum or network', async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/catalogue-manifest.json')) {
        return new Response(
          JSON.stringify({
            catalogueVersion: 'broken-v3',
            generatedAt: new Date().toISOString(),
            totalSongs: 1,
            songs: [
              {
                id: 'broken-song',
                title: 'Broken Song',
                normalizedTitles: ['broken song'],
                language: 'English',
                category: 'Worship',
                originalKey: 'C',
                filePath: 'english/broken-song.cho',
                url: '/songs/english/broken-song.cho',
                version: 1,
                checksum: 'expected-valid-hash',
              },
            ],
          }),
          { status: 200 },
        );
      }
      return new Response('corrupted', { status: 200 });
    });
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);

    const check = await checkForUpdates();
    const dl = await downloadUpdates(check.manifest!, check.songsToUpdate);
    expect(dl.success).toBe(false);
    expect(dl.failedCount).toBe(1);
    expect(getCachedManifest()).toBeNull();
    expect(getEffectiveSongIndex().length).toBe(bundledSongIndex.length);
  });
});
