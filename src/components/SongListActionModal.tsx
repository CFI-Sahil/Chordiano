import { useState } from 'react';
import { useSongLists } from '../context/SongListsContext';
import { getSongIndex } from '../utils/songLoader';

export function SongListActionModal() {
  const {
    lists,
    activeSongModal,
    closeSongModal,
    addSongToList,
    removeSongFromList,
    createList,
    openAddSongModal,
    toastMessage,
  } = useSongLists();

  const [newListName, setNewListName] = useState('');
  const [confirmRemoveListId, setConfirmRemoveListId] = useState<string | null>(null);

  const song = activeSongModal
    ? getSongIndex().find((s) => s.id === activeSongModal.songId)
    : null;

  const containingLists = activeSongModal
    ? lists.filter((l) => l.songIds.includes(activeSongModal.songId))
    : [];

  function handleCreateAndAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!activeSongModal) return;
    const created = createList(newListName, activeSongModal.songId);
    if (created) {
      setNewListName('');
      closeSongModal();
    }
  }

  return (
    <>
      {activeSongModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="song-list-modal-title"
          onClick={closeSongModal}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-outline-variant bg-surface-container-lowest p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2
                  id="song-list-modal-title"
                  className="text-base font-bold text-on-surface"
                >
                  {activeSongModal.mode === 'remove'
                    ? containingLists.length === 1
                      ? `Remove from "${containingLists[0].name}"?`
                      : 'Which list would you like to remove this song from?'
                    : 'Add to Song List'}
                </h2>
                {song && (
                  <p className="mt-0.5 truncate text-xs text-on-surface-variant">
                    {song.title}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={closeSongModal}
                aria-label="Close dialog"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container"
              >
                ✕
              </button>
            </div>

            {activeSongModal.mode === 'remove' ? (
              <div className="mt-4 flex flex-col gap-2">
                {containingLists.length === 1 ? (
                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmRemoveListId(null);
                        closeSongModal();
                      }}
                      className="rounded-lg border border-outline-variant bg-surface-container-low px-4 py-2 text-xs font-medium text-on-surface hover:bg-surface-container"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        removeSongFromList(containingLists[0].id, activeSongModal.songId);
                        setConfirmRemoveListId(null);
                        closeSongModal();
                      }}
                      className="rounded-lg bg-secondary px-4 py-2 text-xs font-semibold text-on-secondary"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  containingLists.map((list) =>
                    confirmRemoveListId === list.id ? (
                      <div
                        key={list.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-secondary/30 bg-surface-container-low px-4 py-3"
                      >
                        <span className="truncate text-xs font-semibold text-on-surface">
                          Remove from &ldquo;{list.name}&rdquo;?
                        </span>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              removeSongFromList(list.id, activeSongModal.songId);
                              setConfirmRemoveListId(null);
                              closeSongModal();
                            }}
                            className="rounded-lg bg-secondary px-3 py-1.5 text-xs font-semibold text-on-secondary"
                          >
                            Remove
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveListId(null)}
                            className="rounded-lg border border-outline-variant bg-surface px-3 py-1.5 text-xs font-medium text-on-surface"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        key={list.id}
                        type="button"
                        onClick={() => setConfirmRemoveListId(list.id)}
                        className="flex items-center justify-between rounded-xl border border-outline-variant bg-surface-container-low px-4 py-3 text-left transition-colors hover:bg-surface-container"
                      >
                        <span className="font-semibold text-on-surface">{list.name}</span>
                        <span className="text-xs font-semibold text-secondary">Remove</span>
                      </button>
                    ),
                  )
                )}

                <button
                  type="button"
                  onClick={() => openAddSongModal(activeSongModal.songId)}
                  className="mt-2 rounded-xl border border-dashed border-outline-variant px-4 py-2.5 text-xs font-semibold text-primary hover:bg-surface-container-low"
                >
                  + Add to another list instead
                </button>
              </div>
            ) : (
              <div className="mt-4 flex flex-col gap-3">
                {lists.length > 0 && (
                  <div className="flex max-h-56 flex-col gap-2 overflow-y-auto">
                    {lists.map((list) => {
                      const alreadyIn = list.songIds.includes(activeSongModal.songId);
                      return (
                        <button
                          key={list.id}
                          type="button"
                          disabled={alreadyIn}
                          onClick={() => {
                            addSongToList(list.id, activeSongModal.songId);
                            closeSongModal();
                          }}
                          className={`flex items-center justify-between rounded-xl border px-4 py-3 text-left transition-colors ${
                            alreadyIn
                              ? 'border-primary/40 bg-primary/5 text-on-surface-variant'
                              : 'border-outline-variant bg-surface-container-low hover:bg-surface-container'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-on-surface">
                              {list.name}
                            </p>
                            <p className="text-[11px] text-on-surface-variant">
                              {list.songIds.length}{' '}
                              {list.songIds.length === 1 ? 'song' : 'songs'}
                            </p>
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary">
                            {alreadyIn ? (
                              'Added ✓'
                            ) : (
                              <>
                                <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 5v14M5 12h14" />
                                </svg>
                                <span>Add</span>
                              </>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <form onSubmit={handleCreateAndAdd} className="flex flex-col gap-2 pt-1">
                  <label
                    htmlFor="new-list-name-modal"
                    className="text-xs font-semibold text-on-surface-variant"
                  >
                    {lists.length === 0
                      ? 'No lists yet — create your first list:'
                      : 'Or create a new list:'}
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="new-list-name-modal"
                      type="text"
                      value={newListName}
                      onChange={(e) => setNewListName(e.target.value)}
                      placeholder="e.g., Sunday Worship"
                      className="min-w-0 flex-1 rounded-xl border border-outline-variant bg-surface px-3 py-2 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!newListName.trim()}
                      className="shrink-0 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-on-primary transition-colors hover:bg-primary-container disabled:opacity-50"
                    >
                      Create &amp; Add
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex justify-center px-4"
        >
          <div className="flex max-w-sm animate-[fadeSlideIn_0.2s_ease-out] items-center gap-2.5 rounded-2xl border border-outline-variant/80 bg-surface-container-lowest/95 px-4 py-2.5 text-xs font-semibold text-on-surface shadow-xl backdrop-blur-md">
            {toastMessage.toLowerCase().includes('already exists') ? (
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-secondary/15 text-secondary">
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v4m0 4h.01M12 3a9 9 0 100 18 9 9 0 000-18z" />
                </svg>
              </span>
            ) : (
              <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-primary">
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              </span>
            )}
            <span className="leading-snug">{toastMessage}</span>
          </div>
        </div>
      )}
    </>
  );
}
