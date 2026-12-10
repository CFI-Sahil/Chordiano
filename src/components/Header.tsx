import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { Link } from 'react-router-dom';
import { getLastUpdatedAt } from '../services/songStorage';

function formatIstTimestamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(iso));
  } catch {
    return new Date(iso).toLocaleString();
  }
}

export function Header() {
  const [lastUpdated, setLastUpdated] = useState<string | null>(() => getLastUpdatedAt());

  useEffect(() => {
    const refresh = () => setLastUpdated(getLastUpdatedAt());
    window.addEventListener('chordiano:catalogue-updated', refresh);
    return () => window.removeEventListener('chordiano:catalogue-updated', refresh);
  }, []);
  return (
    <header className="flex items-center justify-between gap-4">
      <Link
        to="/"
        className="flex min-h-[44px] items-center gap-2.5 text-on-surface focus:outline-none"
      >
        <img
          src="/pick-logo3.png"
          alt="Chordiano logo"
          className="h-13 w-13 shrink-0 object-contain"
        />
        <div className="flex flex-col">
          <span className="font-headline text-[21px] font-semibold leading-none tracking-normal text-on-surface">
            Chordiano
          </span>
          <span className="mt-0.5 text-[11px] font-medium text-on-surface-variant">
            Worship Chords
          </span>
        </div>
      </Link>

      <div className="flex items-center gap-2">
        <span className="hidden items-center gap-1.5 rounded-full bg-surface-container px-3 py-1.5 text-xs font-semibold text-on-surface-variant sm:inline-flex">
          <svg
            className="h-4 w-4 text-primary"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"
            />
          </svg>
          <span>Guitar · Piano</span>
        </span>

        {Capacitor.isNativePlatform() && lastUpdated && (
          <span className="rounded-full bg-surface-container px-2.5 py-1 text-[10px] font-medium text-on-surface-variant">
            Updated {formatIstTimestamp(lastUpdated)}
          </span>
        )}

        {!Capacitor.isNativePlatform() && (
          <a
            href="https://github.com/CFI-Sahil/Chordkey/releases/latest"
            onClick={async (e) => {
              e.preventDefault();
              try {
                const res = await fetch('https://api.github.com/repos/CFI-Sahil/Chordkey/releases/latest');
                if (res.ok) {
                  const data = (await res.json()) as {
                    assets?: Array<{ name?: string; browser_download_url?: string; updated_at?: string }>;
                  };
                  const apks = (data.assets ?? []).filter((a) => a.name?.endsWith('.apk'));
                  apks.sort((a, b) => (b.updated_at ?? '').localeCompare(a.updated_at ?? ''));
                  const apk = apks[0];
                  if (apk?.browser_download_url) {
                    window.location.href = apk.browser_download_url;
                    return;
                  }
                }
              } catch {
                // Fallback to releases page
              }
              window.open('https://github.com/CFI-Sahil/Chordkey/releases/latest', '_blank', 'noopener,noreferrer');
            }}
            className="inline-flex items-center gap-1.5 rounded-sm bg-primary px-2 py-2.5 text-xs font-semibold text-on-primary shadow-sm transition-all duration-200 hover:bg-primary-container active:scale-95"
          >
            <svg
              className="h-3.5 w-3.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3"
              />
            </svg>
            <span>Download App</span>
          </a>
        )}
      </div>
    </header>
  );
}
