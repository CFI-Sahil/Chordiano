# CHORDKEY — UTILITY FEATURES IMPLEMENTATION REPORT

## 1. Features Implemented
1. **Search Bar Scrollbar Fix**: Wrapped the search suggestions list in an `overflow-hidden` `rounded-2xl` container (`src/components/SearchBar.tsx`) so the scrollbar stays cleanly inside the rounded card.
2. **Keep Screen Awake**: Toggle on `SongPage` to prevent the screen from sleeping while reading lyrics and chords.
3. **Download Individual Song as PDF**: Generates a formatted A4 PDF with title, language, original/transposed key, aligned chords above lyrics, Devanagari/English font support, and page numbers.
4. **Download Entire Song List as One PDF**: Generates a single combined PDF from `ListPage` with all songs in their saved order, each starting on a new page.
5. **Share Song (Link & PDF)** and **Share Song List PDF**: Native Android share sheet via Capacitor Share + Web Share API with clipboard/download fallbacks.

## 2. Files & Components Modified / Created
- `src/hooks/useKeepAwake.ts` (new)
- `src/utils/pdfGenerator.ts` (new)
- `src/utils/shareUtils.ts` (new)
- `public/fonts/NotoSansDevanagari-Regular.ttf` (new, bundled for offline Devanagari PDF rendering)
- `src/pages/SongPage.tsx` (modified: Keep Awake, PDF, Share Link, Share PDF controls)
- `src/pages/ListPage.tsx` (modified: Download All as PDF, Share Song List PDF controls)
- `src/components/SearchBar.tsx` (modified: scrollbar clipping fix)
- `src/__tests__/SongLists.test.tsx` (modified: updated UI assertions)
- `package.json` (added `jspdf`, `@capacitor/share`, `@capacitor-community/keep-awake`)

## 3. Website & Android Implementation Details
- **Keep Screen Awake**:
  - **Website**: Uses `navigator.wakeLock.request('screen')` and re-acquires on `visibilitychange` when visible and enabled; releases on toggle off or unmount.
  - **Android**: Uses `@capacitor-community/keep-awake` (`KeepAwake.keepAwake()` / `KeepAwake.allowSleep()`).
- **PDF Generation**:
  - Uses `jsPDF` (`jspdf`) locally on the device (100% offline).
  - Bundles `NotoSansDevanagari-Regular.ttf` in `public/fonts/` for Hindi and Marathi Devanagari script, paired with `helvetica` for English lyrics and chords.
  - Preserves chord-to-lyric alignment by walking `ParsedSong.primaryLines` segments, measuring text widths, rendering chords in bold green above their exact lyric positions, and preventing chord/lyric splits across page breaks.
  - Individual PDFs use the currently selected `transposeOffset` and display both Original Key and Transposed Key.
  - Combined Song List PDFs preserve the saved song order, start each song on a new page, include page numbers (`Page X of Y`), and report any locally unavailable songs before generating.
- **Sharing**:
  - **Share Song Link**: Shares `Song`, `Language`, `Original Key`, and the direct `/song/:id` URL using `Capacitor Share` on Android, `navigator.share` on supported browsers, or `navigator.clipboard.writeText` as fallback.
  - **Share Song PDF / Share Song List PDF**: Writes the generated PDF to `Directory.Cache` on Android and opens the native share sheet with `files: [uri]`. On web, uses `navigator.share({ files })` when `navigator.canShare({ files })` is supported, falling back to downloading the PDF for manual sharing.

## 4. Offline & Privacy
- PDF generation and PDF sharing work offline for locally available songs.
- Link sharing works offline as text, while opening the link requires internet access.
- Personal Song Lists remain strictly local to the device; no login or server storage is used.

## 5. Verification
- **Production Build**: `npm run build` (`tsc -b && vite build`) succeeded.
- **Unit & Integration Tests**: `npm test` (`vitest run`) executed across all 6 test files.
- **Note**: Native Android device runtime testing (native share sheet, `KeepAwake`, and `Filesystem.writeFile`) requires building/running on an Android device or emulator (`npx cap sync android`).
