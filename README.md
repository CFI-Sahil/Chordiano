# Chordkey

**Chordkey** is an offline-first worship song and chord library for **Hindi, English, and Marathi** Christian songs — built with React, TypeScript, Vite, Tailwind CSS, and Capacitor (Android).

## Features

- **337+ Worship & Praise Songs** across Hindi, English, and Marathi.
- **Instant Search & Language Filtering** (`All`, `English`, `Hindi`, `Marathi`) with Romanized and Devanagari script support.
- **Live Transposition, Capo & Smooth Autoscroll** for guitar and keyboard.
- **Personal Song Lists (Setlists)** stored locally on your device (no login required) with `+` / `−` quick-add, confirmation dialogs, and hold-and-drag reordering.
- **Keep Screen Awake** toggle on every song page so your screen stays on while playing.
- **Offline PDF Downloads** for individual songs (with transposed keys) and entire Song Lists as one combined PDF, supporting Hindi, Marathi, and English scripts.
- **Song & List Sharing** via direct song links or PDF attachments using the native Android share sheet and Web Share API.
- **Offline-First Android App (Capacitor)** with incremental **GitHub → Vercel → Android** song updates (no APK reinstall needed when new songs are added).
- **PWA Support** for web installation.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS 4, React Router 7
- **PDF & Utilities:** jsPDF (with bundled `NotoSansDevanagari`), Screen Wake Lock API
- **Mobile:** Capacitor (`com.chordkey.app`) with `@capacitor/app`, `@capacitor/filesystem`, `@capacitor/network`, `@capacitor/share`, and `@capacitor-community/keep-awake`
- **Testing:** Vitest + React Testing Library

## Getting Started

```bash
# Install dependencies
npm install

# Generate song index & versioned manifest
npm run generate-index

# Start development server
npm run dev

# Run tests
npm test

# Build for production
npm run build
```

## Android Build

```bash
npm run build
npx cap sync android
cd android
./gradlew assembleDebug
```

---

## Project Structure & File Guide

### Root Configuration & Documentation
- `index.html` — Main HTML entry point, Google Fonts (`Fraunces`, `Plus Jakarta Sans`, `JetBrains Mono`), and PWA manifest link.
- `package.json` & `package-lock.json` — Project dependencies, npm scripts (`dev`, `build`, `test`, `generate-index`), and Capacitor plugins.
- `vite.config.ts` — Vite bundler configuration with React and Tailwind CSS plugins.
- `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json` — TypeScript compiler configurations.
- `capacitor.config.ts` — Capacitor native app configuration (`com.chordkey.app`, `webDir: "dist"`).
- `PRD.md` — Product Requirements Document for Chordkey.
- `SONG_LISTS_IMPLEMENTATION_REPORT.md` — Technical report for the Personal Song Lists feature.
- `CHORDKEY_UTILITY_FEATURES_REPORT.md` — Technical report for Keep Screen Awake, PDF Downloads, and Sharing.
- `README.md` — Project overview, setup instructions, and file-by-file guide.

### `src/` — Application Source
- `src/main.tsx` — React DOM entry point, BrowserRouter setup, and service worker registration.
- `src/App.tsx` — Root router (`/`, `/song/:id`, `/list/:id`, fallback), `SongListsProvider`, global `SongListActionModal`, and Android hardware back-button handling.
- `src/index.css` — Tailwind CSS v4 `@theme` tokens (colors, typography) and custom global scrollbar styling.

#### `src/pages/`
- `src/pages/HomePage.tsx` — Home screen with `Header`, `SearchBar`, `MyListsSection`, language filter tabs (`All`, `English`, `Hindi`, `Marathi`), `UpdateBanner`, and song catalogue list.
- `src/pages/SongPage.tsx` — Individual song view with back navigation, `SongListButton`, **Keep Awake**, **PDF**, **Share Link**, **Share PDF**, Roman/Devanagari script toggle, smooth autoscroll, `ChordSheet`, and `TransposeControls`.
- `src/pages/ListPage.tsx` — Personal Song List view with list rename/delete, **Download All as PDF**, **Share Song List PDF**, song picker, hold-and-drag + FLIP-animated reordering, and `⋮` song action menus.
- `src/pages/NotFoundPage.tsx` — 404 fallback page with a link back to Home.

#### `src/components/`
- `src/components/Header.tsx` — Top branding header with Chordkey logo and title.
- `src/components/SearchBar.tsx` — Instant search input with animated focus ring and scrollable song suggestions dropdown.
- `src/components/SongCard.tsx` — Song list item card displaying title, language, category, and original key badge.
- `src/components/ChordSheet.tsx` — Renders parsed ChordPro sections, headings, chords above lyrics, and transposed/capo chord names.
- `src/components/TransposeControls.tsx` — Floating bottom bar for semitone transposition, capo fret selection, and autoscroll play/pause + speed controls.
- `src/components/MyListsSection.tsx` — Home screen section for creating, opening, renaming, and deleting personal Song Lists via a `⋮` menu.
- `src/components/SongListButton.tsx` — Dynamic `+` / `−` button on `SongPage` reflecting whether the song is in any personal list.
- `src/components/SongListActionModal.tsx` — Modal for adding a song to existing/new lists or confirming removal from one/multiple lists, plus status toast.
- `src/components/UpdateBanner.tsx` — Banner notifying Android users when new OTA song catalogue updates are available or downloaded.

#### `src/context/`
- `src/context/SongListsContext.tsx` — React Context managing personal Song Lists state, CRUD operations, song reordering, and modal/toast state.

#### `src/hooks/`
- `src/hooks/useKeepAwake.ts` — Cross-platform hook using `@capacitor-community/keep-awake` on Android/iOS and the Screen Wake Lock API on web.

#### `src/services/`
- `src/services/songListsStorage.ts` — Persistent local storage for personal Song Lists (`localStorage` on web, `Preferences`/local storage on Capacitor).
- `src/services/songUpdater.ts` — Incremental OTA song catalogue updater (`GitHub → Vercel → Android`) using `@capacitor/filesystem` and `@capacitor/network`.

#### `src/utils/`
- `src/utils/chordProParser.ts` — Parses `.cho` ChordPro files into structured `ParsedSong` objects (title, language, key, primary/romanized lines, chord segments).
- `src/utils/transpose.ts` — Music theory transposition engine for chords, keys, and capo offsets.
- `src/utils/search.ts` — Normalized title and Romanized/Devanagari search helper.
- `src/utils/songLoader.ts` — Loads `song-index.json` and individual `.cho` files (checking local Capacitor filesystem updates first, then bundled assets).
- `src/utils/pdfGenerator.ts` — Offline A4 PDF generator (`jsPDF` + `NotoSansDevanagari`) for individual songs and combined Song Lists with aligned chords and page numbers.
- `src/utils/shareUtils.ts` — Cross-platform sharing for song links and PDF attachments (`@capacitor/share` on Android, Web Share API / clipboard / download fallback on web).

#### `src/types/` & `src/data/`
- `src/types/song.ts` — TypeScript interfaces (`SongLanguage`, `SongCategory`, `SongIndexEntry`, `ChordSegment`, `SongLine`, `ParsedSong`).
- `src/data/song-index.json` — Auto-generated JSON index of all 337+ songs.

#### `src/__tests__/`
- `src/__tests__/App.test.tsx` — App routing and home page smoke tests.
- `src/__tests__/SongLists.test.tsx` — Integration tests for Personal Song Lists, `+`/`−` button behavior, and list management.
- `src/utils/__tests__/chordProParser.test.ts` — Unit tests for `.cho` ChordPro parsing.
- `src/utils/__tests__/transpose.test.ts` — Unit tests for chord and key transposition.
- `src/utils/__tests__/search.test.ts` — Unit tests for song search.
- `src/services/__tests__/songUpdater.test.ts` — Unit tests for OTA song catalogue updates.

### `scripts/` & `public/`
- `scripts/generate-index.mjs` — Scans `public/songs/` `.cho` files to generate `src/data/song-index.json`, `public/song-index.json`, and `public/catalogue-manifest.json`.
- `public/songs/` — 337+ `.cho` ChordPro song files organized under `english/`, `hindi/`, and `marathi/`.
- `public/fonts/NotoSansDevanagari-Regular.ttf` — Bundled Devanagari font for offline Hindi & Marathi PDF generation.
- `public/manifest.webmanifest` & `public/sw.js` — PWA web app manifest and service worker for offline caching.
- `public/catalogue-manifest.json` & `public/song-index.json` — Versioned song catalogue manifest and index for OTA updates.

### `android/` & `ios/`
- `android/` — Capacitor Android native project (`com.chordkey.app`), Gradle build files, and synced web assets in `android/app/src/main/assets/public/`.
- `ios/` — Capacitor iOS native project structure.
