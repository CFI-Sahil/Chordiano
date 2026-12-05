import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useSongLists } from '../context/SongListsContext';
import { useKeepAwake } from '../hooks/useKeepAwake';
import type { ParsedSong } from '../types/song';
import { downloadPdfBlob, generateListPdfBlob } from '../utils/pdfGenerator';
import { searchSongsByTitle } from '../utils/search';
import { sharePdfFile } from '../utils/shareUtils';
import { getSongIndex, loadSongById } from '../utils/songLoader';

export function ListPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    lists,
    renameList,
    deleteList,
    addSongToList,
    removeSongFromList,
    moveSongInList,
  } = useSongLists();

  const list = lists.find((l) => l.id === id);
  const allSongs = useMemo(() => getSongIndex(), []);
  const songsById = useMemo(
    () => new Map(allSongs.map((s) => [s.id, s])),
    [allSongs],
  );

  const [isRenaming, setIsRenaming] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmRemoveSongId, setConfirmRemoveSongId] = useState<string | null>(null);
  const [openSongMenuId, setOpenSongMenuId] = useState<string | null>(null);
  const [showAddPicker, setShowAddPicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [listPdfBusy, setListPdfBusy] = useState(false);
  const [listActionStatus, setListActionStatus] = useState<string | null>(null);
  const { isAwake, statusMessage: wakeStatus, toggleKeepAwake } = useKeepAwake();

  function showListStatus(msg: string) {
    setListActionStatus(msg);
    window.setTimeout(() => {
      setListActionStatus((prev) => (prev === msg ? null : prev));
    }, 3000);
  }

  async function loadOrderedSongsForList(): Promise<ParsedSong[] | null> {
    if (!list || list.songIds.length === 0) {
      showListStatus('Add at least one song to this list first.');
      return null;
    }
    const loaded: ParsedSong[] = [];
    const missing: string[] = [];
    for (const songId of list.songIds) {
      const parsed = await loadSongById(songId);
      if (parsed) {
        loaded.push(parsed);
      } else {
        const meta = songsById.get(songId);
        missing.push(meta?.title ?? songId);
      }
    }
    if (missing.length > 0) {
      showListStatus(`Unavailable locally: ${missing.join(', ')}.`);
      return null;
    }
    return loaded;
  }

  async function handleDownloadListPdf() {
    if (!list || listPdfBusy) return;
    setListPdfBusy(true);
    try {
      const songs = await loadOrderedSongsForList();
      if (!songs) return;
      const { blob, filename } = await generateListPdfBlob(list.name, songs);
      await downloadPdfBlob(blob, filename);
      showListStatus(`Saved ${filename}`);
    } catch {
      showListStatus('Failed to generate combined PDF.');
    } finally {
      setListPdfBusy(false);
    }
  }

  async function handleShareListPdf() {
    if (!list || listPdfBusy) return;
    setListPdfBusy(true);
    try {
      const songs = await loadOrderedSongsForList();
      if (!songs) return;
      const { blob, filename } = await generateListPdfBlob(list.name, songs);
      const { method } = await sharePdfFile(blob, filename, list.name);
      if (method === 'downloaded-fallback') {
        showListStatus('PDF downloaded — share the file from your device');
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      showListStatus('Unable to share Song List PDF.');
    } finally {
      setListPdfBusy(false);
    }
  }
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [dragOffsetY, setDragOffsetY] = useState(0);
  const dragHoldTimerRef = useRef<number | null>(null);
  const dragStartYRef = useRef<number>(0);
  const lastPointerYRef = useRef<number>(0);
  const itemRefs = useRef<Map<string, HTMLLIElement>>(new Map());
  const prevTopsRef = useRef<Map<string, number>>(new Map());

  // Smooth FLIP slide animation whenever song order changes (Move Up, Move Down, or Drag)
  useLayoutEffect(() => {
    if (!list) return;
    const newTops = new Map<string, number>();
    list.songIds.forEach((songId) => {
      const el = itemRefs.current.get(songId);
      if (el) {
        newTops.set(songId, el.getBoundingClientRect().top);
      }
    });

    if (prevTopsRef.current.size > 0) {
      list.songIds.forEach((songId) => {
        if (songId === activeDragId) return;
        const el = itemRefs.current.get(songId);
        const prevTop = prevTopsRef.current.get(songId);
        const newTop = newTops.get(songId);
        if (el && prevTop !== undefined && newTop !== undefined) {
          const delta = prevTop - newTop;
          if (Math.abs(delta) > 1) {
            el.style.transition = 'none';
            el.style.transform = `translateY(${delta}px)`;
            requestAnimationFrame(() => {
              el.style.transition = 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)';
              el.style.transform = 'translateY(0)';
            });
          }
        }
      });
    }

    prevTopsRef.current = newTops;
  }, [list?.songIds, activeDragId]);

  // Guarantee drag state resets even if pointer is released outside the row
  useEffect(() => {
    if (!activeDragId) return;
    function handleGlobalPointerEnd() {
      if (dragHoldTimerRef.current !== null) {
        clearTimeout(dragHoldTimerRef.current);
        dragHoldTimerRef.current = null;
      }
      setActiveDragId(null);
      setDragOffsetY(0);
    }
    window.addEventListener('pointerup', handleGlobalPointerEnd);
    window.addEventListener('pointercancel', handleGlobalPointerEnd);
    return () => {
      window.removeEventListener('pointerup', handleGlobalPointerEnd);
      window.removeEventListener('pointercancel', handleGlobalPointerEnd);
    };
  }, [activeDragId]);

  // Smooth, gentle auto-scroll when dragging near top or bottom of the viewport
  useEffect(() => {
    if (!activeDragId) return;
    let rafId = 0;
    let accum = 0;
    const EDGE_PX = 100;
    const MAX_SPEED = 4.5;

    function step() {
      const y = lastPointerYRef.current;
      const vh = window.innerHeight;
      let speed = 0;

      if (y < EDGE_PX) {
        const ratio = Math.max(0, (EDGE_PX - y) / EDGE_PX);
        speed = -(ratio * ratio * MAX_SPEED);
      } else if (y > vh - EDGE_PX) {
        const ratio = Math.max(0, (y - (vh - EDGE_PX)) / EDGE_PX);
        speed = ratio * ratio * MAX_SPEED;
      }

      if (speed !== 0) {
        accum += speed;
        const intDelta = accum > 0 ? Math.floor(accum) : Math.ceil(accum);
        if (intDelta !== 0) {
          accum -= intDelta;
          const prevY = window.scrollY;
          window.scrollBy(0, intDelta);
          const actualDelta = window.scrollY - prevY;
          if (actualDelta !== 0) {
            dragStartYRef.current -= actualDelta;
            setDragOffsetY(lastPointerYRef.current - dragStartYRef.current);
          }
        }
      } else {
        accum = 0;
      }

      rafId = requestAnimationFrame(step);
    }

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [activeDragId]);

  if (!list) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-4 px-4 py-8">
        <div className="rounded-2xl border border-outline-variant bg-surface-container-lowest p-6 text-center">
          <h1 className="font-headline text-xl font-semibold text-on-surface">
            List not found
          </h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            This personal song list may have been deleted.
          </p>
          <Link
            to="/"
            className="mt-4 inline-flex rounded-full bg-primary px-4 py-2 text-xs font-semibold text-on-primary"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const searchResults = searchQuery.trim()
    ? searchSongsByTitle(allSongs, searchQuery).slice(0, 10)
    : allSongs.slice(0, 10);

  function handleRenameSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!list || !nameDraft.trim()) return;
    renameList(list.id, nameDraft);
    setIsRenaming(false);
  }

  function handleDeleteList() {
    if (!list) return;
    deleteList(list.id);
    navigate('/', { replace: true });
  }

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-5 px-4 py-5">
      {/* Header */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant pb-4">
        <div className="flex min-w-0 items-center gap-2.5">
          <Link
            to="/"
            aria-label="Back to home"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>

          {isRenaming ? (
            <>
              <div
                className="fixed inset-0 z-10"
                aria-hidden="true"
                onClick={() => setIsRenaming(false)}
              />
              <form
                onSubmit={handleRenameSubmit}
                className="relative z-20 flex min-w-0 flex-1 items-center gap-1.5"
              >
                <input
                  type="text"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  aria-label="List name"
                  autoFocus
                  className="min-w-0 flex-1 rounded-lg border border-outline-variant bg-surface px-3 py-1 text-base font-semibold text-on-surface focus:border-primary focus:outline-none"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setIsRenaming(false)}
                  className="shrink-0 rounded-lg bg-surface-container px-2.5 py-1.5 text-xs text-on-surface-variant"
                >
                  Cancel
                </button>
              </form>
            </>
          ) : (
            <div className="min-w-0">
              <h1 className="truncate font-headline text-2xl font-semibold text-on-surface">
                {list.name}
              </h1>
              <p className="text-xs tabular-nums text-on-surface-variant">
                {list.songIds.length} {list.songIds.length === 1 ? 'song' : 'songs'}
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddPicker((prev) => !prev)}
            className="rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-on-primary shadow-sm hover:bg-primary-container"
          >
            {showAddPicker ? 'Done Adding' : '+ Add Songs'}
          </button>
          <button
            type="button"
            onClick={() => void toggleKeepAwake()}
            aria-pressed={isAwake}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
              isAwake
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container text-on-surface hover:bg-surface-container-high'
            }`}
          >
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707-.707M6.343 6.343l-.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z" />
            </svg>
            <span>{isAwake ? 'Screen Awake: On' : 'Keep Awake'}</span>
          </button>
          <button
            type="button"
            disabled={listPdfBusy || list.songIds.length === 0}
            onClick={() => void handleDownloadListPdf()}
            className="rounded-full bg-surface-container px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container-high disabled:opacity-40"
          >
            {listPdfBusy ? 'Preparing…' : 'Download All as PDF'}
          </button>
          <button
            type="button"
            disabled={listPdfBusy || list.songIds.length === 0}
            onClick={() => void handleShareListPdf()}
            className="rounded-full bg-surface-container px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container-high disabled:opacity-40"
          >
            Share Song List PDF
          </button>
          <button
            type="button"
            onClick={() => {
              setNameDraft(list.name);
              setIsRenaming(true);
            }}
            className="rounded-full bg-surface-container px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-container-high"
          >
            Rename
          </button>
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="rounded-full bg-surface-container px-3 py-1.5 text-xs font-semibold text-secondary hover:bg-surface-container-high"
          >
            Delete
          </button>
        </div>
        {(listActionStatus || wakeStatus) && (
          <p role="status" aria-live="polite" className="text-xs font-medium text-primary">
            {listActionStatus ?? wakeStatus}
          </p>
        )}
      </header>

      {confirmDelete && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-secondary/30 bg-surface-container-low px-4 py-3 text-xs">
          <span className="font-medium text-on-surface">
            Delete &ldquo;{list.name}&rdquo;? Original songs in Chordkey will not be affected.
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleDeleteList}
              className="rounded-lg bg-secondary px-3 py-1.5 font-semibold text-on-secondary"
            >
              Delete List
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="rounded-lg bg-surface-container px-3 py-1.5 font-medium text-on-surface-variant"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {showAddPicker && (
        <section
          aria-label="Add songs to list"
          className="flex flex-col gap-2 rounded-2xl border border-outline-variant bg-surface-container-lowest p-4"
        >
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search songs to add..."
            className="w-full rounded-xl border border-outline-variant/60 bg-surface px-3.5 py-2.5 text-sm text-on-surface shadow-sm transition-all duration-300 ease-out placeholder:text-outline focus:border-outline-variant focus:shadow-[0_8px_24px_-6px_rgba(0,0,0,0.12)] focus:outline-none"
          />
          <div className="flex max-h-60 flex-col gap-1.5 overflow-y-auto">
            {searchResults.map((song) => {
              const added = list.songIds.includes(song.id);
              return (
                <div
                  key={song.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-outline-variant/60 bg-surface-container-low px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-on-surface">
                      {song.title}
                    </p>
                    <p className="text-[11px] text-on-surface-variant">
                      {song.language} · {song.originalKey}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={added}
                    onClick={() => addSongToList(list.id, song.id)}
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                      added
                        ? 'bg-primary/10 text-primary'
                        : 'bg-primary text-on-primary hover:bg-primary-container'
                    }`}
                  >
                    {added ? (
                      'Added ✓'
                    ) : (
                      <>
                        <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 5v14M5 12h14" />
                        </svg>
                        <span>Add</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => setShowAddPicker(false)}
              className="rounded-lg bg-primary px-4 py-1.5 text-xs font-semibold text-on-primary transition-colors hover:bg-primary-container"
            >
              Done
            </button>
          </div>
        </section>
      )}

      {/* Ordered Song List */}
      {list.songIds.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-outline-variant bg-surface-container-low p-6 text-center text-sm text-on-surface-variant">
          This list has no songs yet. Tap <strong>+ Add Songs</strong> above or use the{' '}
          <strong>+</strong> button on any song.
        </div>
      ) : (
        <ol className="flex flex-col gap-2">
          {list.songIds.map((songId, index) => {
            const song = songsById.get(songId);
            const sequenceNumber = index + 1;

            const isDragging = activeDragId === songId;

            return (
              <li
                key={songId}
                ref={(el) => {
                  if (el) itemRefs.current.set(songId, el);
                  else itemRefs.current.delete(songId);
                }}
                style={
                  isDragging
                    ? {
                        transform: `translateY(${dragOffsetY}px) scale(1.02)`,
                        zIndex: 20,
                        transition: 'box-shadow 150ms ease',
                      }
                    : undefined
                }
                onPointerDown={(e) => {
                  if ((e.target as HTMLElement).closest('button')) return;
                  const startY = e.clientY;
                  const targetEl = e.currentTarget;
                  const pointerId = e.pointerId;
                  const isHandle = Boolean((e.target as HTMLElement).closest('[data-drag-handle]'));
                  dragStartYRef.current = startY;
                  lastPointerYRef.current = startY;
                  if (isHandle) {
                    e.preventDefault();
                    targetEl.setPointerCapture(pointerId);
                    setActiveDragId(songId);
                    setDragOffsetY(0);
                  } else {
                    dragHoldTimerRef.current = window.setTimeout(() => {
                      targetEl.setPointerCapture(pointerId);
                      setActiveDragId(songId);
                      setDragOffsetY(0);
                    }, 180);
                  }
                }}
                onPointerMove={(e) => {
                  if (activeDragId !== songId) {
                    if (
                      dragHoldTimerRef.current !== null &&
                      Math.abs(e.clientY - dragStartYRef.current) > 8
                    ) {
                      clearTimeout(dragHoldTimerRef.current);
                      dragHoldTimerRef.current = null;
                    }
                    return;
                  }
                  lastPointerYRef.current = e.clientY;
                  const deltaY = e.clientY - dragStartYRef.current;
                  setDragOffsetY(deltaY);

                  // Swap across one or more items if dragging fast
                  let currentIdx = list.songIds.indexOf(songId);
                  let steps = 0;
                  while (currentIdx > 0 && steps < list.songIds.length) {
                    const prevEl = itemRefs.current.get(list.songIds[currentIdx - 1]);
                    if (!prevEl) break;
                    const prevRect = prevEl.getBoundingClientRect();
                    if (e.clientY < prevRect.top + prevRect.height / 2) {
                      dragStartYRef.current -= prevRect.height + 8;
                      setDragOffsetY(e.clientY - dragStartYRef.current);
                      moveSongInList(list.id, currentIdx, currentIdx - 1);
                      currentIdx -= 1;
                      steps += 1;
                    } else {
                      break;
                    }
                  }
                  while (currentIdx < list.songIds.length - 1 && steps < list.songIds.length) {
                    const nextEl = itemRefs.current.get(list.songIds[currentIdx + 1]);
                    if (!nextEl) break;
                    const nextRect = nextEl.getBoundingClientRect();
                    if (e.clientY > nextRect.top + nextRect.height / 2) {
                      dragStartYRef.current += nextRect.height + 8;
                      setDragOffsetY(e.clientY - dragStartYRef.current);
                      moveSongInList(list.id, currentIdx, currentIdx + 1);
                      currentIdx += 1;
                      steps += 1;
                    } else {
                      break;
                    }
                  }
                }}
                onPointerUp={() => {
                  if (dragHoldTimerRef.current !== null) {
                    clearTimeout(dragHoldTimerRef.current);
                    dragHoldTimerRef.current = null;
                  }
                  if (activeDragId === songId) {
                    setActiveDragId(null);
                    setDragOffsetY(0);
                  }
                }}
                onPointerCancel={() => {
                  if (dragHoldTimerRef.current !== null) {
                    clearTimeout(dragHoldTimerRef.current);
                    dragHoldTimerRef.current = null;
                  }
                  if (activeDragId === songId) {
                    setActiveDragId(null);
                    setDragOffsetY(0);
                  }
                }}
                className={`relative flex select-none items-center justify-between gap-3 rounded-xl border bg-surface-container-lowest p-3.5 ${
                  openSongMenuId === songId ? 'z-30' : ''
                } ${
                  isDragging
                    ? 'touch-none border-primary/60 shadow-xl ring-2 ring-primary/20'
                    : 'border-outline-variant transition-colors hover:bg-surface-container-low'
                }`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <span
                    data-drag-handle
                    aria-label={`Drag to reorder ${song?.title ?? songId}`}
                    className="-ml-1.5 -mr-1 inline-flex h-7 w-4 shrink-0 touch-none cursor-grab items-center justify-center text-outline hover:text-on-surface active:cursor-grabbing"
                  >
                    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <circle cx="9" cy="6" r="1.5" />
                      <circle cx="15" cy="6" r="1.5" />
                      <circle cx="9" cy="12" r="1.5" />
                      <circle cx="15" cy="12" r="1.5" />
                      <circle cx="9" cy="18" r="1.5" />
                      <circle cx="15" cy="18" r="1.5" />
                    </svg>
                  </span>
                  <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-container font-mono text-xs font-bold tabular-nums text-on-surface">
                    {sequenceNumber}
                  </span>

                  {song ? (
                    <Link to={`/song/${song.id}`} className="min-w-0 flex-1">
                      <p className="truncate text-base font-semibold text-on-surface hover:text-primary">
                        {song.title}
                      </p>
                      <p className="text-[11px] text-on-surface-variant">
                        {song.language} · Key {song.originalKey}
                      </p>
                    </Link>
                  ) : (
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-on-surface-variant">
                        Unavailable song ({songId})
                      </p>
                    </div>
                  )}
                </div>

                <div className="relative flex shrink-0 items-center">
                  {openSongMenuId === songId && (
                    <div
                      className="fixed inset-0 z-10"
                      aria-hidden="true"
                      onClick={() => setOpenSongMenuId(null)}
                    />
                  )}
                  {confirmRemoveSongId === songId ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          removeSongFromList(list.id, songId);
                          setConfirmRemoveSongId(null);
                        }}
                        className="rounded-lg bg-secondary px-2.5 py-1.5 text-xs font-semibold text-on-secondary"
                      >
                        Remove
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveSongId(null)}
                        className="rounded-lg border border-outline-variant bg-surface-container-low px-2.5 py-1.5 text-xs font-medium text-on-surface"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setOpenSongMenuId(openSongMenuId === songId ? null : songId)
                        }
                        aria-label={`Actions for ${song?.title ?? songId}`}
                        aria-expanded={openSongMenuId === songId}
                        className={`relative -mr-2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface ${
                          openSongMenuId === songId ? 'z-20' : ''
                        }`}
                      >
                        <svg
                          className="h-4 w-4"
                          fill="currentColor"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                        >
                          <circle cx="12" cy="5" r="2" />
                          <circle cx="12" cy="12" r="2" />
                          <circle cx="12" cy="19" r="2" />
                        </svg>
                      </button>

                      <div
                        className={`absolute right-0 top-9 z-20 flex w-32 origin-top-right flex-col rounded-xl border border-outline-variant bg-surface-container-lowest p-1 shadow-lg transition-all duration-150 ease-out ${
                          openSongMenuId === songId
                            ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
                            : 'pointer-events-none -translate-y-1 scale-95 opacity-0'
                        }`}
                      >
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => {
                            moveSongInList(list.id, index, index - 1);
                            setOpenSongMenuId(null);
                          }}
                          className="rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-on-surface hover:bg-surface-container disabled:opacity-35"
                        >
                          Move Up
                        </button>
                        <button
                          type="button"
                          disabled={index === list.songIds.length - 1}
                          onClick={() => {
                            moveSongInList(list.id, index, index + 1);
                            setOpenSongMenuId(null);
                          }}
                          className="rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-on-surface hover:bg-surface-container disabled:opacity-35"
                        >
                          Move Down
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmRemoveSongId(songId);
                            setOpenSongMenuId(null);
                          }}
                          className="rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-secondary hover:bg-surface-container"
                        >
                          Remove
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
