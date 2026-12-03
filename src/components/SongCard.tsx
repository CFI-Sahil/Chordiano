import { Link } from 'react-router-dom';
import type { SongIndexEntry } from '../types/song';

interface SongCardProps {
  song: SongIndexEntry;
}

export function SongCard({ song }: SongCardProps) {
  return (
    <Link
      to={`/song/${song.id}`}
      className="group flex min-h-[68px] items-center justify-between gap-4 rounded-xl border border-outline-variant bg-surface-container-lowest p-4 transition-colors hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-base font-semibold leading-snug text-on-surface">
          {song.title}
        </h3>
        <p className="mt-0.5 truncate text-xs text-on-surface-variant">
          {song.language} · {song.category}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span className="rounded-full bg-surface-variant px-2.5 py-1 font-mono text-[13px] font-bold leading-none text-on-surface-variant">
          {song.originalKey}
        </span>
        <svg
          className="h-5 w-5 text-outline transition-transform group-hover:translate-x-0.5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </Link>
  );
}
