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
