import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSongLists } from '../context/SongListsContext';

export function MyListsSection() {
  const { lists, createList, renameList, deleteList } = useSongLists();
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const created = createList(newName);
    if (created) {
      setNewName('');
      setIsCreating(false);
    }
  }

  function handleRename(e: React.FormEvent, id: string) {
    e.preventDefault();
    if (!editName.trim()) return;
    renameList(id, editName);
    setEditingId(null);
    setEditName('');
  }

  return (
    <section aria-label="My Lists" className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-bold text-on-surface">My Lists</h2>
          <span className="text-xs tabular-nums text-on-surface-variant">
            ({lists.length})
          </span>
        </div>
        <button
          type="button"
          onClick={() => setIsCreating((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-on-primary shadow-sm transition-all duration-200 hover:bg-primary-container active:scale-95"
        >
          {isCreating ? (
            <span>Cancel</span>
          ) : (
            <>
              <svg className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 5v14M5 12h14" />
              </svg>
              <span>New List</span>
            </>
          )}
        </button>
      </div>

      {isCreating && (
        <form
          onSubmit={handleCreate}
          className="flex gap-2 rounded-xl border border-outline-variant bg-surface-container-lowest p-3"
        >
          <label htmlFor="create-list-input" className="sr-only">
            List name
          </label>
          <input
            id="create-list-input"
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="e.g., Sunday Worship, Youth Meeting..."
            autoFocus
            className="min-w-0 flex-1 rounded-xl border border-outline-variant/60 bg-surface px-3 py-1.5 text-sm text-on-surface shadow-sm transition-all duration-300 ease-out placeholder:text-outline focus:border-outline-variant focus:shadow-[0_8px_24px_-6px_rgba(0,0,0,0.12)] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!newName.trim()}
            className="shrink-0 rounded-lg bg-primary px-4 py-1.5 text-xs font-semibold text-on-primary hover:bg-primary-container disabled:opacity-50"
          >
            Save
          </button>
        </form>
      )}

      {lists.length === 0 ? (
        <div className="rounded-xl border border-dashed border-outline-variant bg-surface-container-low px-4 py-3 text-xs text-on-surface-variant">
          No personal lists yet. Tap <strong>+ New List</strong> or the <strong>+</strong> button on any song to create one.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {lists.map((list) => (
            <div
              key={list.id}
              className="flex flex-col justify-between gap-2 rounded-xl border border-outline-variant bg-surface-container-lowest p-3.5 transition-colors hover:bg-surface-container-low"
            >
              {editingId === list.id ? (
                <form
                  onSubmit={(e) => handleRename(e, list.id)}
                  className="flex items-center gap-1.5"
                >
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    aria-label="Rename list"
                    autoFocus
                    className="min-w-0 flex-1 rounded-lg border border-outline-variant bg-surface px-2.5 py-1 text-sm text-on-surface focus:border-primary focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-primary px-2.5 py-1 text-xs font-semibold text-on-primary"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="rounded-lg bg-surface-container px-2 py-1 text-xs text-on-surface-variant"
                  >
                    Cancel
                  </button>
                </form>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  {openMenuId === list.id && (
                    <div
                      className="fixed inset-0 z-10"
                      aria-hidden="true"
                      onClick={() => setOpenMenuId(null)}
                    />
                  )}
                  <Link
                    to={`/list/${list.id}`}
                    className="min-w-0 flex-1 focus:outline-none"
                  >
                    <h3 className="truncate text-base font-semibold text-on-surface hover:text-primary">
                      {list.name}
                    </h3>
                    <p className="mt-0.5 text-xs tabular-nums text-on-surface-variant">
                      {list.songIds.length}{' '}
                      {list.songIds.length === 1 ? 'song' : 'songs'}
                    </p>
                  </Link>

                  <div className="relative shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenMenuId(openMenuId === list.id ? null : list.id)
                      }
                      aria-label={`Actions for ${list.name}`}
                      aria-expanded={openMenuId === list.id}
                      className={`relative -mr-2 inline-flex h-8 w-8 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface ${
                        openMenuId === list.id ? 'z-20' : ''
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
                      className={`absolute right-0 top-9 z-20 flex w-28 origin-top-right flex-col rounded-xl border border-outline-variant bg-surface-container-lowest p-1 shadow-lg transition-all duration-150 ease-out ${
                        openMenuId === list.id
                          ? 'pointer-events-auto translate-y-0 scale-100 opacity-100'
                          : 'pointer-events-none -translate-y-1 scale-95 opacity-0'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(list.id);
                          setEditName(list.name);
                          setOpenMenuId(null);
                        }}
                        aria-label={`Rename ${list.name}`}
                        className="rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-on-surface hover:bg-surface-container"
                      >
                        Rename
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmDeleteId(list.id);
                          setOpenMenuId(null);
                        }}
                        aria-label={`Delete ${list.name}`}
                        className="rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-secondary hover:bg-surface-container"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {confirmDeleteId === list.id && (
                <div className="flex items-center justify-between gap-2 rounded-lg bg-surface-container px-2.5 py-1.5 text-xs">
                  <span className="text-on-surface">Delete this list?</span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        deleteList(list.id);
                        setConfirmDeleteId(null);
                      }}
                      className="rounded-lg bg-secondary px-3 py-1.5 font-semibold text-on-secondary"
                    >
                      Confirm
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="rounded-lg bg-surface px-3 py-1.5 font-medium text-on-surface-variant"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
