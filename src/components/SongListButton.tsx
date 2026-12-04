import { useSongLists } from '../context/SongListsContext';

interface SongListButtonProps {
  songId: string;
  songTitle: string;
}

export function SongListButton({ songId, songTitle }: SongListButtonProps) {
  const { getListsContainingSong, handlePlusMinusClick } = useSongLists();
  const containing = getListsContainingSong(songId);
  const inAnyList = containing.length > 0;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        handlePlusMinusClick(songId);
      }}
      aria-label={
        inAnyList
          ? `Remove ${songTitle} from list`
          : `Add ${songTitle} to list`
      }
      title={inAnyList ? 'Remove from list' : 'Add to list'}
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-150 active:scale-95 ${
        inAnyList
          ? 'border-primary bg-primary text-on-primary shadow-sm hover:bg-primary-container'
          : 'border-outline-variant bg-surface-container-low text-on-surface hover:bg-surface-container-high'
      }`}
    >
      {inAnyList ? (
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 12h14" />
        </svg>
      ) : (
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 5v14M5 12h14" />
        </svg>
      )}
    </button>
  );
}
