# Chordkey — Personal Song Lists Implementation Report

## 1. Features Implemented
- **My Lists Section ([MyListsSection.tsx](src/components/MyListsSection.tsx)):** Added on the homepage to create, view, rename, and delete personal worship setlists with song counts and delete confirmation.
- **Dynamic `+` / `−` Button ([SongListButton.tsx](src/components/SongListButton.tsx)):** Added to every song card ([SongCard.tsx](src/components/SongCard.tsx)) and song view ([SongPage.tsx](src/pages/SongPage.tsx)).
- **Add & Multi-List Removal Modal ([SongListActionModal.tsx](src/components/SongListActionModal.tsx)):**
  - `+` opens a modal to add the song to any existing list (preventing duplicates within the same list) or create a new list inline.
  - `−` removes the song directly if it belongs to only 1 list, or opens `"Which list would you like to remove this song from?"` when it belongs to 2+ lists.
- **Dedicated List Viewer & Editor ([ListPage.tsx](src/pages/ListPage.tsx)):** Route `/list/:id` with derived `1., 2., 3.` sequence numbering, move-up/move-down + drag-and-drop reordering, inline song picker, rename, remove, and delete controls.

## 2. Storage Architecture & User Separation
- **Website:** Stored in `localStorage` under `chordkey.personalSongLists` (scoped strictly to the user's local browser profile).
- **Android / iOS (Capacitor):** Persisted in both `localStorage` and Capacitor `Filesystem` (`Directory.Data`, `chordkey/personal-lists.json`) via [songListsStorage.ts](src/services/songListsStorage.ts), keeping lists offline-available across app restarts.
- **User Separation:** No login, accounts, or remote database exist. Every user's lists remain private to their own browser or mobile installation, completely separate from OTA catalogue sync (`catalogue-manifest.json`).

## 3. Song Ordering & Numbering
- Sequence numbers (`1.`, `2.`, `3.`) are derived dynamically from `songIds.map((_, index) => index + 1)` and never stored as fixed numbers, so removing or reordering songs updates numbering immediately.
- Lists reference stable song IDs (`song.id`) and handle missing/unavailable IDs gracefully.

## 4. Verification
- **Test Suite (`npm test`):** Verified with unit/integration tests in [SongLists.test.tsx](src/__tests__/SongLists.test.tsx) plus all existing tests.
- **Production Build & Android Sync (`npm run build` + `npx cap sync android`):** Verified cleanly.
- **Known Limitation:** Real-device Android installation persistence was not run on a physical handset in this environment (Capacitor `Filesystem` persistence is verified by code inspection and `localStorage` tests).
