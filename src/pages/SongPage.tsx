import { Capacitor } from '@capacitor/core';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ChordSheet } from '../components/ChordSheet';
import { SongListButton } from '../components/SongListButton';
import { TransposeControls } from '../components/TransposeControls';
import { useSongLists } from '../context/SongListsContext';
import type { ParsedSong } from '../types/song';
import { downloadPdfBlob, generateSongPdfBlob } from '../utils/pdfGenerator';
import { sharePdfFile, shareSongLink } from '../utils/shareUtils';
import { getSongIndex, loadSongById } from '../utils/songLoader';
import { getListSongTranspose, setListSongTranspose } from '../utils/listTranspose';
import { transposeKey } from '../utils/transpose';
import { NotFoundPage } from './NotFoundPage';

type ScriptMode = 'primary' | 'roman';

export function SongPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { lists } = useSongLists();
  const fromListId =
    new URLSearchParams(location.search).get('list') ??
    (location.state as { fromListId?: string } | null)?.fromListId;
  const activeList = useMemo(
    () => (fromListId ? lists.find((l) => l.id === fromListId) ?? null : null),
    [fromListId, lists],
  );
  const listSongs = useMemo(() => {
    if (!activeList) return [];
    const indexMap = new Map(getSongIndex().map((s) => [s.id, s]));
    return activeList.songIds.map((sid) => ({
      id: sid,
      title: indexMap.get(sid)?.title ?? sid,
    }));
  }, [activeList]);
  const currentListIndex = useMemo(
    () => (id ? listSongs.findIndex((s) => s.id === id) : -1),
    [id, listSongs],
  );
  const [song, setSong] = useState<ParsedSong | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [transposeOffset, setTransposeOffset] = useState(0);
  const [capoFret, setCapoFret] = useState(0);
  const [scriptMode, setScriptMode] = useState<ScriptMode>('roman');
  const [isScrolling, setIsScrolling] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState(0.2);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [actionToast, setActionToast] = useState<string | null>(null);

  function enterFullScreen() {
    window.history.pushState({ ...(window.history.state ?? {}), fullScreen: true }, '');
    setIsFullScreen(true);
  }

  function exitFullScreen() {
    if (window.history.state?.fullScreen) {
      window.history.back();
    } else {
      setIsFullScreen(false);
    }
  }

  useEffect(() => {
    if (!isFullScreen) return;
    const onPopState = () => {
      setIsFullScreen(false);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [isFullScreen]);
  const contentRef = useRef<HTMLElement | null>(null);

  function showActionToast(msg: string) {
    setActionToast(msg);
    window.setTimeout(() => {
      setActionToast((prev) => (prev === msg ? null : prev));
    }, 6000);
  }

  async function handleDownloadPdf() {
    if (!song || pdfBusy) return;
    setPdfBusy(true);
    try {
      const { blob, filename } = await generateSongPdfBlob(song, transposeOffset);
      await downloadPdfBlob(blob, filename);
      showActionToast(
        Capacitor.isNativePlatform()
          ? `Saved ${filename} in your mobile Downloads folder`
          : `Saved ${filename}`,
      );
    } catch {
      showActionToast('Failed to generate PDF.');
    } finally {
      setPdfBusy(false);
    }
  }

  async function handleShareLink() {
    if (!song) return;
    try {
      const { method } = await shareSongLink(song);
      if (method === 'copied') {
        showActionToast('Song link copied to clipboard');
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      showActionToast('Unable to share song link.');
    }
  }

  async function handleSharePdf() {
    if (!song || pdfBusy) return;
    setPdfBusy(true);
    try {
      const { blob, filename } = await generateSongPdfBlob(song, transposeOffset);
      const { method } = await sharePdfFile(blob, filename, song.title);
      if (method === 'downloaded-fallback') {
        showActionToast('PDF downloaded — share the file from your device');
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      showActionToast('Unable to share PDF.');
    } finally {
      setPdfBusy(false);
    }
  }

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);
    setTransposeOffset(activeList && id ? getListSongTranspose(activeList.id, id) : 0);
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
    const contentEl = contentRef.current;
    if (!isScrolling) {
      if (contentEl) {
        contentEl.style.transform = '';
        contentEl.style.willChange = '';
      }
      return;
    }

    if (contentEl) {
      contentEl.style.willChange = 'transform';
    }

    const pxPerSecond = (scrollSpeed * 1000) / 36;
    let exactY = window.scrollY;
    let lastIntY = Math.floor(exactY);
    let lastTime = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      // Keep in sync if user manually scrolled/touched the screen
      if (Math.abs(window.scrollY - lastIntY) > 2) {
        exactY = window.scrollY;
        lastIntY = Math.floor(exactY);
      }

      exactY += pxPerSecond * dt;
      const nextIntY = Math.floor(exactY);
      const subPixel = exactY - nextIntY;

      if (nextIntY !== lastIntY) {
        window.scrollTo({ top: nextIntY, behavior: 'auto' });
        lastIntY = nextIntY;
      }

      if (contentEl) {
        contentEl.style.transform = `translate3d(0, ${-subPixel.toFixed(3)}px, 0)`;
      }

      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (exactY >= maxScroll && maxScroll > 0) {
        if (contentEl) {
          contentEl.style.transform = '';
          contentEl.style.willChange = '';
        }
        setIsScrolling(false);
        return;
      }

      rafId = window.requestAnimationFrame(step);
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (contentEl) {
        contentEl.style.transform = '';
        contentEl.style.willChange = '';
      }
    };
  }, [isScrolling, scrollSpeed]);

  useEffect(() => {
    if (activeList && song?.id) {
      setListSongTranspose(activeList.id, song.id, transposeOffset);
    }
  }, [activeList, song?.id, transposeOffset]);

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
      {isFullScreen ? (
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-outline-variant bg-surface px-4 py-2.5">
          <h1 className="min-w-0 truncate font-headline text-[20px] font-semibold leading-7 text-on-surface sm:text-[22px]">
            {song.title}
          </h1>
          <div className="flex shrink-0 items-center gap-1.5">
            {activeList && listSongs.length > 0 && (
              <>
                <button
                  type="button"
                  disabled={currentListIndex <= 0}
                  onClick={() => {
                    const prev = listSongs[currentListIndex - 1];
                    if (prev) {
                      navigate(`/song/${prev.id}`, {
                        replace: true,
                        state: { fromListId: activeList.id },
                      });
                    }
                  }}
                  aria-label="Previous song in list"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface transition-colors hover:bg-surface-container disabled:opacity-35"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <button
                  type="button"
                  disabled={currentListIndex === -1 || currentListIndex >= listSongs.length - 1}
                  onClick={() => {
                    const next = listSongs[currentListIndex + 1];
                    if (next) {
                      navigate(`/song/${next.id}`, {
                        replace: true,
                        state: { fromListId: activeList.id },
                      });
                    }
                  }}
                  aria-label="Next song in list"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface transition-colors hover:bg-surface-container disabled:opacity-35"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </>
            )}
          </div>
        </header>
      ) : (
      <header className="sticky top-0 z-20 flex flex-col gap-2 border-b border-outline-variant bg-surface px-4 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
              aria-label="Go back"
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
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-headline text-[20px] font-semibold leading-7 text-on-surface sm:text-[22px]">
                {song.title}
              </h1>
              <p className="truncate text-xs text-on-surface-variant">{song.language}</p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <SongListButton songId={song.id} songTitle={song.title} />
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
        </div>

        {/* Utility Actions: Download PDF, Share Link (web), Share PDF */}
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <button
            type="button"
            disabled={pdfBusy}
            onClick={() => void handleDownloadPdf()}
            className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-1 text-xs font-semibold text-on-surface transition-colors hover:bg-surface-container disabled:opacity-50"
          >
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5m0 0l5-5m-5 5V3" />
            </svg>
            <span>{pdfBusy ? 'Preparing…' : 'PDF'}</span>
          </button>

          {!Capacitor.isNativePlatform() && (
            <button
              type="button"
              onClick={() => void handleShareLink()}
              className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-1 text-xs font-semibold text-on-surface transition-colors hover:bg-surface-container"
            >
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
              <span>Share Link</span>
            </button>
          )}

          <button
            type="button"
            disabled={pdfBusy}
            onClick={() => void handleSharePdf()}
            className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-container-lowest px-3 py-1 text-xs font-semibold text-on-surface transition-colors hover:bg-surface-container disabled:opacity-50"
          >
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
            <span>Share PDF</span>
          </button>
        </div>

        {activeList && listSongs.length > 0 && (
          <div
            aria-label={`Songs in ${activeList.name}`}
            className="mt-1 flex items-center gap-1.5 rounded-xl border border-outline-variant/70 bg-surface-container-low/80 p-1"
          >
            <button
              type="button"
              disabled={currentListIndex <= 0}
              onClick={() => {
                const prev = listSongs[currentListIndex - 1];
                if (prev) {
                  navigate(`/song/${prev.id}`, {
                    replace: true,
                    state: { fromListId: activeList.id },
                  });
                }
              }}
              aria-label="Previous song in list"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-outline-variant/60 bg-surface-container-lowest text-on-surface transition-colors hover:bg-surface-container disabled:opacity-35"
            >
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto px-0.5 py-0.5">
              {listSongs.map((item, idx) => {
                const isCurrent = item.id === id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    ref={(el) => {
                      if (isCurrent && el) {
                        el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
                      }
                    }}
                    onClick={() => {
                      if (!isCurrent) {
                        navigate(`/song/${item.id}`, {
                          replace: true,
                          state: { fromListId: activeList.id },
                        });
                      }
                    }}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                      isCurrent
                        ? 'bg-primary text-on-primary shadow-sm'
                        : 'border border-outline-variant/60 bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                    }`}
                  >
                    <span
                      className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold tabular-nums ${
                        isCurrent
                          ? 'bg-on-primary/20 text-on-primary'
                          : 'bg-surface-container text-on-surface-variant'
                      }`}
                    >
                      {idx + 1}
                    </span>
                    <span className="max-w-[140px] truncate">{item.title}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              disabled={currentListIndex === -1 || currentListIndex >= listSongs.length - 1}
              onClick={() => {
                const next = listSongs[currentListIndex + 1];
                if (next) {
                  navigate(`/song/${next.id}`, {
                    replace: true,
                    state: { fromListId: activeList.id },
                  });
                }
              }}
              aria-label="Next song in list"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-outline-variant/60 bg-surface-container-lowest text-on-surface transition-colors hover:bg-surface-container disabled:opacity-35"
            >
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        )}

        {actionToast && (
          <p role="status" aria-live="polite" className="text-xs font-medium text-primary">
            {actionToast}
          </p>
        )}
      </header>
      )}

      {/* Main Chord Sheet Content */}
      <main ref={contentRef} className={`flex flex-1 flex-col gap-4 px-4 pt-4 ${isFullScreen ? 'pb-8' : 'pb-36'}`}>
        {/* Metadata Strip */}
        {!isFullScreen && (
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
        )}

        {/* Script Selector (when Devanagari + Romanized both exist) */}
        {!isFullScreen && hasRomanTrack && (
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
          <div className="mb-2 flex justify-end">
            {isFullScreen ? (
              <button
                type="button"
                onClick={exitFullScreen}
                aria-label="Exit screen"
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary/90"
              >
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 9V4.5M9 9H4.5M9 9L3.75 3.75M9 15v4.5M9 15H4.5M9 15l-5.25 5.25M15 9h4.5M15 9V4.5M15 9l5.25-5.25M15 15h4.5M15 15v4.5m0-4.5l5.25 5.25" />
                </svg>
                <span>Exit Screen</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={enterFullScreen}
                aria-label="Full screen"
                className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary shadow-xs transition-colors hover:bg-primary/90"
              >
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15" />
                </svg>
                <span>Full Screen</span>
              </button>
            )}
          </div>
          <ChordSheet
            lines={activeLines}
            transposeOffset={effectiveOffset}
            targetKey={chordTargetKey}
          />
        </div>
      </main>

      {!isFullScreen && (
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
      )}
    </div>
  );
}
