# Naam Jap

An offline chanting counter for Android and iOS: names of the Lord, mantras, stotras and shlokas.
Built with Expo SDK 58 (React Native + TypeScript). All data stays on the device.

## Download

**Android:** [Download the latest APK](https://github.com/Vyom1912/Naam-Jap-App/releases/latest). Open the file on your phone and allow "Install unknown apps" if asked.

## Features

- Clean dark, Material-style UI: counter list with −1 / +1 on each card, swipe a card left for Reset / Edit / Delete
- Full-screen counter with a pull-up options sheet; confirmation dialogs before reset and delete
- Sort by date added, recently used, name or highest count
- Multiple jaaps, each with its own name, optional mantra text, target, mala size, colour and count
- Tap anywhere on the counter screen to count, shake the phone, or press a volume button (installed app only)
- Haptic tick per chant, stronger pulse and temple bell at each mala and target, optional tap sound
- Targets (108, 1,008, 1,728, 11,000 or custom) or unlimited; undo; reset round (lifetime total kept)
- Library of 17 common mantras and stotras, including the full Hanuman Chalisa
- History: today, 7/30-day and all-time totals, current and longest streak, 7-day chart, 20-week calendar
- Daily reminder notification at a chosen time
- Backup to a file (share to Drive, WhatsApp, email) and restore from it
- English, हिन्दी, ગુજરાતી, मराठी interface
- Light / dark / system theme, keep-screen-on, mantra text size, show/hide text
- Daily goal per jaap, time and count for each sitting
- Lock mode (ignores back button and stray taps) and dim / pocket mode (all-black, keeps counting)
- Undo after delete, monthly backup reminder, first-launch welcome, "What's new" after updates, one-time rating request

## Run it on your phone (quickest: Expo Go)

1. Install **Expo Go** from the Play Store or App Store.
2. On the computer, in this folder:
   ```bash
   npm install
   npx expo start
   ```
3. Android: open Expo Go and scan the QR code. iPhone: scan it with the Camera app.
   Phone and computer must be on the same Wi-Fi. If they can't connect, use `npx expo start --tunnel`.

Everything works in Expo Go **except counting with volume buttons**, which needs the installed app below.

## Install as a real app (APK) — needed for volume buttons

```bash
npx eas-cli@latest login            # free Expo account
npx eas-cli@latest build --platform android --profile preview
```

When the cloud build finishes (about 10–15 minutes) you get a link: open it on the phone and install the APK.

**Smallest APK:** `--profile preview-64` builds for 64-bit phones only (almost every phone from 2019 on). `preview` also covers older 32-bit phones.

**Updating an older test build:** the app now saves to a file instead of SQLite. Before installing the new APK over an old test build, use **Settings → Export backup**, then **Import backup** after updating.

### Why the APK is small now
- Only real-phone CPU types are included (`arm64-v8a`, `armeabi-v7a`); emulator-only `x86` builds are dropped.
- Release builds are shrunk with R8 (`enableMinifyInReleaseBuilds`, `enableShrinkResourcesInReleaseBuilds`).
- The APK profiles also compress native libraries and the JS bundle (see `app.config.js`).
- Only the two icon fonts in use are bundled (import `@expo/vector-icons/Ionicons`, never `from '@expo/vector-icons'`).
- No SQLite: data is one JSON file (`src/lib/storage.ts`).

Play Store builds (AAB) are split per phone by Google, so store downloads are smaller still.

## Publish to the stores

1. Change `ios.bundleIdentifier` and `android.package` in `app.json` (currently `com.naamjap.app`) to an ID you own.
2. Icons are already set: the saffron ॐ-and-mala logo in `assets/` covers the app icon, Android adaptive and themed icons, splash, notification icon and favicon. To change the design, edit `scripts/make-icons.js` and run `npm i -D puppeteer-core` then `node scripts/make-icons.js assets preview` (it renders with your installed Chrome and writes a preview sheet to `preview/`).
3. Put your support email and privacy-policy link in `src/lib/config.ts` (`SUPPORT_EMAIL`, `PRIVACY_URL`). A ready policy is in `docs/privacy-policy.md` (publish it with GitHub Pages).
   Store texts, Data safety answers and the 1024×500 feature graphic are in `docs/store-listing.md` and `store/`.
4. `npx eas-cli@latest build --platform android --profile production` (AAB for Play Store) and
   `--platform ios` (needs an Apple Developer account).
5. `npx eas-cli@latest submit` to upload to the stores.

## Checks

```bash
npx tsc --noEmit     # typecheck
npx expo lint        # lint
npx expo-doctor      # dependency health
```

## Project layout

```
src/app/_layout.tsx       navigation stack, theme, audio mode
src/app/index.tsx         home: list of jaaps, today total, streak
src/app/jaap/[id].tsx     full-screen tap counter
src/app/edit.tsx          add / edit / delete a jaap
src/app/library.tsx       ready-made mantras and stotras
src/app/history.tsx       stats, 7-day chart, calendar heat-map
src/app/settings.tsx      theme, language, sound, reminder, backup
src/app/welcome.tsx       first launch: language + how to count
src/lib/store.tsx         state + offline persistence
src/lib/storage.ts        save file (crash-safe write); storage.web.ts for the web preview
src/lib/i18n.ts           translations
src/lib/library.ts        library texts
src/lib/stats.ts          streaks and totals
src/lib/reminders.ts      daily notification
src/lib/backup.ts         export / import
src/lib/volumeButtons.ts  hardware volume-button counting
assets/sounds/            bell.wav, tap.wav (generated, no licence issues)
```
