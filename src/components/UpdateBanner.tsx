import { useEffect, useState } from 'react';
import { getLastUpdatedAt } from '../services/songStorage';
import {
  checkForUpdates,
  downloadUpdates,
  isOnline,
  type UpdateCheckResult,
} from '../services/songUpdater';

interface UpdateBannerProps {
  onCatalogueUpdated: () => void;
}

export function UpdateBanner({ onCatalogueUpdated }: UpdateBannerProps) {
  const [online, setOnline] = useState(true);
  const [checking, setChecking] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState<{ completed: number; total: number } | null>(null);
  const [checkResult, setCheckResult] = useState<UpdateCheckResult | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(() => getLastUpdatedAt());

  useEffect(() => {
    void isOnline().then(setOnline);
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  async function handleCheckUpdates() {
    setChecking(true);
    setStatusMessage(null);
    const result = await checkForUpdates();
    setCheckResult(result);
    setChecking(false);

    if (result.status === 'offline') {
      setOnline(false);
      setStatusMessage('You are offline. Using locally stored songs.');
    } else if (result.status === 'error') {
      setStatusMessage(result.errorMessage || 'Could not check for updates.');
    } else if (result.updatesAvailable === 0) {
      setStatusMessage('Your songbook is up to date.');
    }
  }

  async function handleDownloadUpdates() {
    if (!checkResult?.manifest || checkResult.songsToUpdate.length === 0) return;
    setDownloading(true);
    setStatusMessage(null);
    setProgress({ completed: 0, total: checkResult.songsToUpdate.length });

    const res = await downloadUpdates(
      checkResult.manifest,
      checkResult.songsToUpdate,
      (completed, total) => setProgress({ completed, total }),
    );

    setDownloading(false);
    setProgress(null);

    if (res.success) {
      setCheckResult(null);
      setLastUpdated(getLastUpdatedAt());
      setStatusMessage(`Downloaded ${res.downloadedCount} song(s) for offline use.`);
      onCatalogueUpdated();
    } else {
      setStatusMessage(res.errorMessage || 'Some songs failed to download. Please retry.');
    }
  }

  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-outline-variant/60 bg-surface-container-low px-3.5 py-2.5 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-on-surface-variant">
          <span
            className={`inline-block h-2 w-2 rounded-full ${
              online ? 'bg-primary' : 'bg-outline'
            }`}
            aria-hidden="true"
          />
          <span className="font-medium">{online ? 'Online' : 'Offline mode'}</span>
          {lastUpdated && (
            <span className="text-[11px] text-outline">
              · Updated {new Date(lastUpdated).toLocaleDateString()}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleCheckUpdates}
          disabled={checking || downloading}
          className="rounded-full bg-surface-container px-3 py-1 font-semibold text-on-surface transition-all duration-200 hover:bg-surface-container-high active:scale-95 disabled:opacity-50"
        >
          {checking ? 'Checking...' : 'Check for Updates'}
        </button>
      </div>

      {checkResult?.status === 'ok' && checkResult.updatesAvailable > 0 && (() => {
        const updated = checkResult.updatedSongs ?? [];
        const added = checkResult.newSongs ?? [];
        const actionLabel =
          updated.length > 0 && added.length > 0
            ? 'Download & Update'
            : updated.length > 0
              ? 'Update'
              : 'Download';
        return (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-container-lowest px-3 py-2">
            <div className="flex flex-col gap-0.5 text-on-surface">
              {updated.length > 0 && (
                <span className="font-medium">
                  Updated: {updated.map((s) => s.title).join(', ')}
                </span>
              )}
              {added.length > 0 && (
                <span className="font-medium">
                  New: {added.map((s) => s.title).join(', ')}
                </span>
              )}
              {updated.length === 0 && added.length === 0 && (
                <span className="font-medium">
                  {checkResult.updatesAvailable}{' '}
                  {checkResult.updatesAvailable === 1 ? 'song' : 'songs'} available to download
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={handleDownloadUpdates}
              disabled={downloading}
              className="rounded-full bg-primary px-3 py-1 font-semibold text-on-primary shadow-sm transition-all duration-200 hover:bg-primary-container active:scale-95 disabled:opacity-50"
            >
              {downloading && progress
                ? `Downloading ${progress.completed}/${progress.total}...`
                : actionLabel}
            </button>
          </div>
        );
      })()}

      {statusMessage && (
        <p className="text-[11px] font-medium text-on-surface-variant">{statusMessage}</p>
      )}
    </div>
  );
}
