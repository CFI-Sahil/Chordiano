import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChordSheet } from '../components/ChordSheet';
import { TransposeControls } from '../components/TransposeControls';
import type { ParsedSong } from '../types/song';
import { loadSongById } from '../utils/songLoader';
import { transposeKey } from '../utils/transpose';
import { NotFoundPage } from './NotFoundPage';

type ScriptMode = 'primary' | 'roman';

export function SongPage() {
  const { id } = useParams<{ id: string }>();
  const [song, setSong] = useState<ParsedSong | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [transposeOffset, setTransposeOffset] = useState(0);
  const [capoFret, setCapoFret] = useState(0);
  const [scriptMode, setScriptMode] = useState<ScriptMode>('roman');
  const [isScrolling, setIsScrolling] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState(0.2);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    setTransposeOffset(0);
    setCapoFret(0);
    setScriptMode('roman');
    setIsScrolling(false);

    if (!id) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    loadSongById(id)
      .then((loaded) => {
        if (!active) return;
        if (!loaded) {
          setNotFound(true);
        } else {
          setSong(loaded);
        }
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setNotFound(true);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!isScrolling) return;
    const intervalMs = Math.max(20, Math.round(36 / scrollSpeed));
    const timer = window.setInterval(() => {
      window.scrollBy(0, 1);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [isScrolling, scrollSpeed]);

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-8">
        <div className="rounded-xl border border-outline-variant bg-surface-container-lowest p-6 text-sm text-on-surface-variant">
          Loading song...
        </div>
      </main>
    );
  }

  if (notFound || !song) {
    return <NotFoundPage />;
  }

  const hasRomanTrack = Boolean(song.romanLines && song.romanLines.length > 0);
  const activeLines =
    scriptMode === 'roman' && song.romanLines ? song.romanLines : song.primaryLines;

  const effectiveOffset = transposeOffset - capoFret;
  const currentKey = transposeKey(song.originalKey, transposeOffset);
  const chordTargetKey = transposeKey(song.originalKey, effectiveOffset);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col">
      {/* Sticky Contextual Header */}
      <header className="sticky top-0 z-20 flex flex-col gap-2 border-b border-outline-variant bg-surface px-4 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <Link
              to="/"
              aria-label="Back to song search"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface transition-colors hover:bg-surface-container"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </Link>
            <div className="min-w-0">
              <h1 className="truncate font-headline text-[20px] font-semibold leading-7 text-on-surface sm:text-[22px]">
                {song.title}
              </h1>
              <p className="truncate text-xs text-on-surface-variant">{song.language}</p>
            </div>
          </div>

          <Link
            to="/"
            aria-label="Search another song"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface transition-colors hover:bg-surface-container"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z"
              />
            </svg>
          </Link>
        </div>
      </header>

      {/* Main Chord Sheet Content */}
      <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-36">
        {/* Metadata Strip */}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl border border-outline-variant bg-surface-container-low px-4 py-2 text-xs text-on-surface-variant tabular-nums">
          <span>
            Original Key: <strong className="font-semibold text-on-surface">{song.originalKey}</strong>
          </span>
          <span className="text-outline" aria-hidden="true">·</span>
          <span>
            Current Key:{' '}
            <strong className="font-bold text-primary" data-testid="current-key">
              {currentKey}
            </strong>
          </span>
          <span className="text-outline" aria-hidden="true">·</span>
          <span>
            Capo:{' '}
            <strong className="font-semibold text-on-surface">
              {capoFret === 0 ? 'No capo' : `Fret ${capoFret}`}
            </strong>
          </span>
        </div>

        {/* Script Selector (when Devanagari + Romanized both exist) */}
        {hasRomanTrack && (
          <div
            className="flex items-center justify-between gap-3 rounded-xl border border-outline-variant bg-surface-container-lowest px-3.5 py-2"
            role="group"
            aria-label="Lyrics script selector"
          >
            <span className="text-xs font-semibold uppercase tracking-wide text-on-surface-variant">
              Lyrics Script
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setScriptMode('roman')}
                aria-pressed={scriptMode === 'roman'}
                className={`min-h-[36px] rounded-full px-3.5 text-xs font-semibold transition-colors ${
                  scriptMode === 'roman'
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                Roman English
              </button>
              <button
                type="button"
                onClick={() => setScriptMode('primary')}
                aria-pressed={scriptMode === 'primary'}
                className={`min-h-[36px] rounded-full px-3.5 text-xs font-semibold transition-colors ${
                  scriptMode === 'primary'
                    ? 'bg-primary text-on-primary'
                    : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high'
                }`}
              >
                {song.language} Script
              </button>
            </div>
          </div>
        )}

        <div key={scriptMode} className="animate-[fadeSlideIn_220ms_ease-out]">
          <ChordSheet
            lines={activeLines}
            transposeOffset={effectiveOffset}
            targetKey={chordTargetKey}
          />
        </div>
      </main>

      <TransposeControls
        offset={transposeOffset}
        capoFret={capoFret}
        isScrolling={isScrolling}
        scrollSpeed={scrollSpeed}
        onDecrementTranspose={() => setTransposeOffset((prev) => Math.max(-11, prev - 1))}
        onIncrementTranspose={() => setTransposeOffset((prev) => Math.min(11, prev + 1))}
        onResetTranspose={() => {
          setTransposeOffset(0);
          setCapoFret(0);
        }}
        onDecrementCapo={() => setCapoFret((prev) => Math.max(0, prev - 1))}
        onIncrementCapo={() => setCapoFret((prev) => Math.min(7, prev + 1))}
        onToggleAutoscroll={() => setIsScrolling((prev) => !prev)}
        onDecreaseSpeed={() =>
          setScrollSpeed((prev) => Math.max(0.2, Math.round((prev - 0.2) * 10) / 10))
        }
        onIncreaseSpeed={() =>
          setScrollSpeed((prev) => Math.min(2.0, Math.round((prev + 0.2) * 10) / 10))
        }
      />
    </div>
  );
}
