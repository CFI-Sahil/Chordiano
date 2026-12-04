import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  loadLocalSongListsSync,
  loadNativeSongLists,
  saveSongLists,
  type SongList,
} from '../services/songListsStorage';

interface SongListsContextValue {
  lists: SongList[];
  toastMessage: string | null;
  clearToast: () => void;
  showToast: (msg: string) => void;
  createList: (name: string, initialSongId?: string) => SongList | null;
  renameList: (listId: string, newName: string) => void;
  deleteList: (listId: string) => void;
  addSongToList: (listId: string, songId: string) => boolean;
  removeSongFromList: (listId: string, songId: string) => void;
  moveSongInList: (listId: string, fromIndex: number, toIndex: number) => void;
  getListsContainingSong: (songId: string) => SongList[];
  activeSongModal: { songId: string; mode: 'add' | 'remove' } | null;
  openAddSongModal: (songId: string) => void;
  handlePlusMinusClick: (songId: string) => void;
  closeSongModal: () => void;
}

const SongListsContext = createContext<SongListsContextValue | null>(null);

function generateListId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `list-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function SongListsProvider({ children }: { children: React.ReactNode }) {
  const [lists, setLists] = useState<SongList[]>(() => loadLocalSongListsSync());
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeSongModal, setActiveSongModal] = useState<{
    songId: string;
    mode: 'add' | 'remove';
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    void loadNativeSongLists().then((nativeLists) => {
      if (nativeLists && nativeLists.length > 0) {
        setLists(nativeLists);
      }
    });
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2400);
  }, []);

  const clearToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  const updateAndPersist = useCallback((updater: (prev: SongList[]) => SongList[]) => {
    setLists((prev) => {
      const next = updater(prev);
      void saveSongLists(next);
      return next;
    });
  }, []);

  const createList = useCallback(
    (rawName: string, initialSongId?: string): SongList | null => {
      const trimmed = rawName.trim();
      if (!trimmed) return null;
      const normalized = trimmed.toLowerCase();
      if (lists.some((l) => l.name.trim().toLowerCase() === normalized)) {
        showToast('A list with this name already exists. Please choose another name.');
        return null;
      }
      const now = new Date().toISOString();
      const newList: SongList = {
        id: generateListId(),
        name: trimmed,
        songIds: initialSongId ? [initialSongId] : [],
        createdAt: now,
        updatedAt: now,
      };
      updateAndPersist((prev) => [...prev, newList]);
      showToast(
        initialSongId
          ? `Created "${trimmed}" and added song`
          : `Created list "${trimmed}"`,
      );
      return newList;
    },
    [lists, showToast, updateAndPersist],
  );

  const renameList = useCallback(
    (listId: string, newName: string) => {
      const trimmed = newName.trim();
      if (!trimmed) return;
      const normalized = trimmed.toLowerCase();
      if (lists.some((l) => l.id !== listId && l.name.trim().toLowerCase() === normalized)) {
        showToast('A list with this name already exists. Please choose another name.');
        return;
      }
      updateAndPersist((prev) =>
        prev.map((l) =>
          l.id === listId ? { ...l, name: trimmed, updatedAt: new Date().toISOString() } : l,
        ),
      );
      showToast(`Renamed list to "${trimmed}"`);
    },
    [lists, showToast, updateAndPersist],
  );

  const deleteList = useCallback(
    (listId: string) => {
      const target = lists.find((l) => l.id === listId);
      updateAndPersist((prev) => prev.filter((l) => l.id !== listId));
      if (target) {
        showToast(`Deleted "${target.name}"`);
      }
    },
    [lists, showToast, updateAndPersist],
  );

  const addSongToList = useCallback(
    (listId: string, songId: string): boolean => {
      const target = lists.find((l) => l.id === listId);
      if (!target) return false;
      if (target.songIds.includes(songId)) {
        showToast(`Already in "${target.name}"`);
        return false;
      }
      updateAndPersist((prev) =>
        prev.map((l) =>
          l.id === listId
            ? { ...l, songIds: [...l.songIds, songId], updatedAt: new Date().toISOString() }
            : l,
        ),
      );
      showToast(`Added to "${target.name}"`);
      return true;
    },
    [lists, showToast, updateAndPersist],
  );

  const removeSongFromList = useCallback(
    (listId: string, songId: string) => {
      const target = lists.find((l) => l.id === listId);
      updateAndPersist((prev) =>
        prev.map((l) =>
          l.id === listId
            ? {
                ...l,
                songIds: l.songIds.filter((id) => id !== songId),
                updatedAt: new Date().toISOString(),
              }
            : l,
        ),
      );
      if (target) {
        showToast(`Removed from "${target.name}"`);
      }
    },
    [lists, showToast, updateAndPersist],
  );

  const moveSongInList = useCallback(
    (listId: string, fromIndex: number, toIndex: number) => {
      updateAndPersist((prev) =>
        prev.map((l) => {
          if (l.id !== listId) return l;
          if (
            fromIndex < 0 ||
            toIndex < 0 ||
            fromIndex >= l.songIds.length ||
            toIndex >= l.songIds.length ||
            fromIndex === toIndex
          ) {
            return l;
          }
          const updated = [...l.songIds];
          const [moved] = updated.splice(fromIndex, 1);
          updated.splice(toIndex, 0, moved);
          return { ...l, songIds: updated, updatedAt: new Date().toISOString() };
        }),
      );
    },
    [updateAndPersist],
  );

  const getListsContainingSong = useCallback(
    (songId: string) => lists.filter((l) => l.songIds.includes(songId)),
    [lists],
  );

  const openAddSongModal = useCallback((songId: string) => {
    setActiveSongModal({ songId, mode: 'add' });
  }, []);

  const handlePlusMinusClick = useCallback(
    (songId: string) => {
      const containing = lists.filter((l) => l.songIds.includes(songId));
      if (containing.length === 0) {
        setActiveSongModal({ songId, mode: 'add' });
      } else {
        setActiveSongModal({ songId, mode: 'remove' });
      }
    },
    [lists, removeSongFromList],
  );

  const closeSongModal = useCallback(() => {
    setActiveSongModal(null);
  }, []);

  return (
    <SongListsContext.Provider
      value={{
        lists,
        toastMessage,
        clearToast,
        showToast,
        createList,
        renameList,
        deleteList,
        addSongToList,
        removeSongFromList,
        moveSongInList,
        getListsContainingSong,
        activeSongModal,
        openAddSongModal,
        handlePlusMinusClick,
        closeSongModal,
      }}
    >
      {children}
    </SongListsContext.Provider>
  );
}

export function useSongLists(): SongListsContextValue {
  const ctx = useContext(SongListsContext);
  if (!ctx) {
    throw new Error('useSongLists must be used within a SongListsProvider');
  }
  return ctx;
}
