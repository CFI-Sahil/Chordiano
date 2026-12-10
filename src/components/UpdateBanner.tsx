import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import {
  checkForUpdates,
  downloadUpdates,
  isOnline,
} from '../services/songUpdater';

interface UpdateBannerProps {
  onCatalogueUpdated: () => void;
}

export function UpdateBanner({ onCatalogueUpdated }: UpdateBannerProps) {
  const [toast, setToast] = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 4000);
  }

  useEffect(() => {
    async function silentNativeCheck() {
      if (!Capacitor.isNativePlatform()) return;
      const connected = await isOnline();
      if (!connected) return;

      const result = await checkForUpdates();
      if (result.status === 'ok' && result.updatesAvailable > 0 && result.manifest) {
        const dl = await downloadUpdates(result.manifest, result.songsToUpdate);
        if (dl.success) {
          window.dispatchEvent(new CustomEvent('chordiano:catalogue-updated'));
          onCatalogueUpdated();

          const addedCount = result.newSongs?.length ?? 0;
          const updatedCount = result.updatedSongs?.length ?? 0;
          const msg =
            addedCount > 0 && updatedCount === 0
              ? addedCount === 1
                ? 'New song downloaded'
                : `${addedCount} new songs downloaded`
              : updatedCount > 0 && addedCount === 0
                ? updatedCount === 1
                  ? 'Song updated'
                  : `${updatedCount} songs updated`
                : `${dl.downloadedCount} song(s) updated`;
          showToast(msg);
        }
      }
    }

    void silentNativeCheck();
    const handleOnline = () => {
      void silentNativeCheck();
    };
    window.addEventListener('online', handleOnline);
    return () => {
      window.removeEventListener('online', handleOnline);
    };
  }, [onCatalogueUpdated]);

  if (!toast) return null;

  return (
    <div
      role="status"
      className="fixed left-4 top-4 z-50 flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-on-primary shadow-lg"
    >
      <span>✓</span>
      <span>{toast}</span>
    </div>
  );
}
