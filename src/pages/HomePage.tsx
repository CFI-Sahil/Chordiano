import { useEffect, useState } from 'react';
import { Header } from '../components/Header';
import { MyListsSection } from '../components/MyListsSection';
import { SearchBar } from '../components/SearchBar';
import { SongCard } from '../components/SongCard';
import { UpdateBanner } from '../components/UpdateBanner';
import { getSongIndex } from '../utils/songLoader';

const LANGUAGE_FILTERS = ['All', 'English', 'Hindi', 'Marathi'] as const;
type LanguageFilter = (typeof LANGUAGE_FILTERS)[number];

const FILTER_STORAGE_KEY = 'chordkey.languageFilter';
const SCROLL_STORAGE_KEY = 'chordkey.homeScrollY';

function getInitialFilter(): LanguageFilter {
  const saved = sessionStorage.getItem(FILTER_STORAGE_KEY);
  return LANGUAGE_FILTERS.includes(saved as LanguageFilter) ? (saved as LanguageFilter) : 'All';
}

export function HomePage() {
  const [songs, setSongs] = useState(() => getSongIndex());
  const [languageFilter, setLanguageFilter] = useState<LanguageFilter>(getInitialFilter);

  useEffect(() => {
    sessionStorage.setItem(FILTER_STORAGE_KEY, languageFilter);
  }, [languageFilter]);

  useEffect(() => {
    const savedScroll = sessionStorage.getItem(SCROLL_STORAGE_KEY);
    if (savedScroll !== null) {
      const y = Number(savedScroll);
      if (!Number.isNaN(y) && y > 0) {
        requestAnimationFrame(() => {
          window.scrollTo({ top: y, behavior: 'instant' as ScrollBehavior });
        });
      }
    }

    function handleScroll() {
      sessionStorage.setItem(SCROLL_STORAGE_KEY, String(window.scrollY));
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const filteredSongs =
    languageFilter === 'All'
      ? songs
      : songs.filter((song) => song.language === languageFilter);

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-6 px-4 py-6">
      <Header />

      {/* Hero & Search */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="font-headline text-[26px] font-semibold leading-8 tracking-tight text-on-surface md:text-[34px] md:leading-10">
            Your worship chord library
          </h1>
          <p className="text-sm text-on-surface-variant">
            Built for live worship — transpose keys, set your capo, and play hands-free.
          </p>
        </div>

        <SearchBar songs={filteredSongs} />

        {/* Language Filter */}
        <div role="group" aria-label="Filter songs by language" className="flex flex-wrap items-center gap-2 pt-0.5">
          {LANGUAGE_FILTERS.map((lang) => {
            const isActive = languageFilter === lang;
            return (
              <button
                key={lang}
                type="button"
                aria-pressed={isActive}
                onClick={() => setLanguageFilter(lang)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                  isActive
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                }`}
              >
                {lang}
              </button>
            );
          })}
        </div>

        <UpdateBanner onCatalogueUpdated={() => setSongs(getSongIndex())} />
      </section>

      <MyListsSection />

      {/* Songs Directory */}
      <section aria-label="Browse songs" className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-on-surface">Songbook</h2>
          <span className="text-xs tabular-nums text-on-surface-variant">
            {filteredSongs.length} {filteredSongs.length === 1 ? 'song' : 'songs'}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {filteredSongs.map((song) => (
            <SongCard key={song.id} song={song} />
          ))}
        </div>

        <UpdateBanner onCatalogueUpdated={() => setSongs(getSongIndex())} />
      </section>
    </div>
  );
}
