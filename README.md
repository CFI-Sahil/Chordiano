# Chordkey

**Chordkey** is an offline-first worship song and chord library for **Hindi, English, and Marathi** Christian songs — built with React, TypeScript, Vite, Tailwind CSS, and Capacitor (Android).

## Features

- **327+ Worship & Praise Songs** across Hindi, English, and Marathi.
- **Instant Search & Language Filtering** (`All`, `English`, `Hindi`, `Marathi`) with Romanized and Devanagari script support.
- **Live Transposition & Capo Support** for guitar and keyboard.
- **Offline-First Android App (Capacitor)** with incremental **GitHub → Vercel → Android** song updates (no APK reinstall needed when new songs are added).
- **PWA Support** for web installation.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS 4, React Router 7
- **Mobile:** Capacitor 8 (`com.chordkey.app`) with `@capacitor/filesystem` and `@capacitor/network`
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

See [ANDROID_UPDATES_GUIDE.md](ANDROID_UPDATES_GUIDE.md) for details on adding new songs and pushing OTA catalogue updates.
