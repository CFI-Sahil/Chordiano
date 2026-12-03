# Chordkey — Android App & Online Song Updates Guide

## How Online Song Updates Work (No APK Reinstall Needed)

Architecture: **GitHub → Vercel → Android App**

1. **Add or edit `.cho` files** in `src/songs/hindi/`, `src/songs/english/`, or `src/songs/marathi/`.
2. **Run `npm run generate-index`** (or `npm run build` — `prebuild` runs it automatically):
   - Updates `src/data/song-index.json`
   - Generates `public/catalogue-manifest.json` with `catalogueVersion`, `version`, and SHA-256 `checksum` for every song
   - Copies all `.cho` files to `public/songs/<language>/<id>.cho` for static hosting on Vercel
3. **Push to GitHub** → Vercel automatically deploys `catalogue-manifest.json` and `public/songs/**/*.cho`.
4. **In the Android app**, users tap **Check for Updates**:
   - The app fetches `/catalogue-manifest.json` from Vercel.
   - Compares each song's `checksum` against locally stored checksums and bundled songs.
   - Downloads **only new or modified `.cho` files**, verifies their SHA-256 checksums, saves them to Capacitor `Directory.Data`, and updates the local catalogue index.
   - If any download fails or the user is offline, existing songs remain untouched.

## Building the Android Debug APK

1. Build the web app and sync Capacitor:
   ```bash
   npm run build
   npx cap sync android
   ```
2. Build the debug APK (requires Android SDK & Java):
   ```bash
   cd android
   ./gradlew assembleDebug
   ```
   Output APK: `android/app/build/outputs/apk/debug/app-debug.apk`
