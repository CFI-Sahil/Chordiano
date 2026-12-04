import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { SongIndexEntry } from '../types/song';
import { searchSongsByTitle } from '../utils/search';

interface SearchBarProps {
  songs: SongIndexEntry[];
}

export function SearchBar({ songs }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const suggestions = searchSongsByTitle(songs, query);
  const hasQuery = query.trim().length > 0;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  function handleSelect(id: string) {
    setIsOpen(false);
    setQuery('');
    navigate(`/song/${id}`);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (suggestions.length > 0) {
      handleSelect(suggestions[0].id);
    } else {
      setIsOpen(true);
    }
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <form
        role="search"
        onSubmit={handleSubmit}
        className="group flex w-full items-center gap-2.5 rounded-2xl border border-outline-variant/60 bg-surface-container-lowest px-3.5 py-2 shadow-sm transition-all duration-300 ease-out focus-within:border-outline-variant focus-within:shadow-[0_10px_30px_-8px_rgba(0,0,0,0.14)]"
      >
        <svg
          className="h-5 w-5 shrink-0 text-outline transition-colors duration-200 group-focus-within:text-primary"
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
        <label htmlFor="song-search" className="sr-only">
          Search songs by title
        </label>
        <input
          id="song-search"
          type="text"
          inputMode="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Search song title (e.g., Yeshu, Tarak)..."
          autoComplete="off"
          className="min-h-[30px] w-full border-0 bg-transparent p-0 text-sm text-on-surface placeholder:text-outline focus:outline-none focus:ring-0 sm:text-base"
        />
        <button
          type="submit"
          aria-label="Submit search"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary shadow-sm transition-all duration-200 hover:scale-105 hover:bg-primary-container active:scale-95"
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
              d="M5 12h14m-6-6l6 6-6 6"
            />
          </svg>
        </button>
      </form>

      {isOpen && hasQuery && (
        <div
          role="listbox"
          aria-label="Song suggestions"
          className="absolute left-0 right-0 z-30 mt-1.5 overflow-hidden rounded-2xl border border-outline-variant bg-surface-container-lowest shadow-lg"
        >
          <div className="max-h-80 overflow-y-auto">
          {suggestions.length === 0 ? (
            <div className="px-4 py-3.5 text-sm text-on-surface-variant">
              No matching song titles found.
            </div>
          ) : (
            <ul className="divide-y divide-surface-container">
              {suggestions.map((song) => (
                <li key={song.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={false}
                    onClick={() => handleSelect(song.id)}
                    className="flex min-h-[52px] w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-surface-container-low focus:bg-surface-container-low focus:outline-none"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-on-surface">{song.title}</p>
                      {song.romanTitle && (
                        <p className="truncate text-xs text-on-surface-variant">
                          {song.romanTitle}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <span className="rounded-full bg-surface-container px-2.5 py-0.5 text-xs font-medium text-on-surface-variant">
                        {song.language}
                      </span>
                      <span className="rounded-full bg-surface-variant px-2.5 py-0.5 font-mono text-xs font-bold text-on-surface-variant">
                        {song.originalKey}
                      </span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
          </div>
        </div>
      )}
    </div>
  );
}
