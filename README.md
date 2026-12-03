# BrainQuest — Parent Experience Release

**Release:** v0.5.0 — Phase 5  
**Starting release:** v0.4.0 — Phase 4  
**Runtime:** Static HTML5/CSS3/Vanilla JavaScript ES modules  
**Storage:** IndexedDB v3 with LocalStorage fallback  
**Content:** 90 playable levels across four islands  
**Languages:** English and Urdu (LTR/RTL)  
**Backend:** None; all profiles and learning records remain on the local device

## Run the application

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000`. HTTPS or localhost is required for Web Crypto parent PIN setup. The production app has no framework, build step, backend, paid API or remote runtime dependency. Node.js is only used for the dependency-free test suite.

## Open the Parent Area

1. Open BrainQuest's home screen.
2. Select **Parent area**.
3. On first use, create a 4–8 digit parent PIN and confirm it.
4. On later visits, enter the PIN to unlock the dashboard.
5. Use **Lock parent area** when finished.

The parent area also locks after 10 minutes without activity and when the app tab becomes hidden. A forgotten PIN cannot be recovered remotely; the current recovery route is the full destructive local-data reset.

## Parent dashboard

- Manage child profiles: create, edit nickname/avatar, select and delete.
- Review per-child completed levels, stars, crystals, completed sessions, recorded playing time, today's active playtime, last-seven-day completed sessions, island progress and recent results.
- Set daily gameplay limits, rest reminders and optional local-time play schedules.
- Enable or disable individual islands, hints and adaptive difficulty.
- Set sound-effects and background-music defaults.
- Export/import a local JSON backup or reset all local data.

Existing Phase 1–4 player records are retained and continue to act as child profiles. The v2-to-v3 IndexedDB migration adds only `parentAuth` and `parentSettings`; it does not clear earlier stores.

## Parent PIN security

The PIN is not stored as plaintext. BrainQuest derives a verifier using Web Crypto PBKDF2/SHA-256 with a random salt. This is still only a local access barrier. Anyone with unrestricted access to the browser's storage or developer tools may inspect or alter local records. Do not treat this as strong account authentication or device-level parental control.

## Child privacy

- Use nicknames and bundled avatars, not real names or contact details.
- No child accounts, email, phone number, precise birth date, location, chat or social features.
- No advertising, analytics trackers or external data transmission.
- All child progress and parent settings remain on this device.

## Backup behavior

- Export creates a JSON backup of child profiles, progress, results, skills, achievements, daily activity and parent controls.
- Parent PIN verifier data is deliberately excluded. Authentication does not transfer with backups.
- Import validates the backup schema and merges records by ID; a matching ID is replaced by the imported record.
- Keep a separate copy of important backups. Import is not a transactional restore wizard.

## Playtime accounting

The daily limit counts active gameplay while the app is visible. Time is paused when the document is hidden or the game is paused. Delayed timer ticks are capped to reduce counting device sleep. This client-side mechanism can be bypassed by clearing storage or changing device settings and is not a substitute for OS-level parental controls.

## Phase 1–4 functionality retained

- All four islands and 90 levels.
- Player-specific progress, adaptive profiles, normalized scoring, achievements and history.
- English/Urdu translations, RTL, bundled fonts, Bobo SVG, visual polish and local sound effects/music.
- PWA manifest and service-worker precache from earlier phases.

## Project structure

```text
brainquest/
├── index.html
├── manifest.json
├── service-worker.js
├── README.md
├── RELEASE_NOTES_v0.2.0.md
├── RELEASE_NOTES_v0.3.0.md
├── RELEASE_NOTES_v0.4.0.md
├── RELEASE_NOTES_v0.5.0.md
├── package.json
├── css/styles.css
├── assets/                 # Bobo, icon, local fonts and WAV audio
├── js/
│   ├── app.js
│   ├── algorithms/
│   ├── core/
│   ├── data/
│   ├── games/
│   ├── services/            # i18n, sound, parent auth, controls, profiles, playtime, backup
│   └── storage/             # IndexedDB v3 and repositories
└── tests/                   # Phase 2, 3, 4 and 5 automated suites
```

## Tests

```bash
npm test
npm run check
```

## Roadmap

- v0.1.0 — Foundation and initial gameplay.
- v0.2.0 — Four islands and 90 playable levels.
- v0.3.0 — Adaptive profiles, scoring, achievements and history.
- v0.4.0 — Urdu/RTL, visual and audio polish.
- **v0.5.0 — Parent experience and child safety.**
- v0.6.0 — PWA/offline excellence.
- v1.0.0 — Testing and production release.


## Phase 6 — PWA & Offline Excellence (v0.6.0)

BrainQuest is designed to be served from an HTTPS origin (or `localhost` during development). The service worker precaches the complete local application shell: HTML, CSS, every JavaScript module and game definition, local fonts, audio, SVG artwork and Android icons. Once the first installation has completed while online, all four islands and their 90 levels can be opened and played offline. Game progress continues to use the existing IndexedDB v3 stores; this phase does not reset or migrate player data.

### Run locally

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080/brainquest/` if serving the parent directory, or `http://localhost:8080/` from the project directory. Service workers require HTTPS or localhost; opening `index.html` directly with `file://` does not enable offline/PWA features.

### Install on Android

1. Open the hosted BrainQuest URL in current Chrome while online.
2. Wait for the first service-worker installation to finish.
3. Use the in-app **Install app** button when Chrome offers it, or open Chrome's ⋮ menu and choose **Install app** / **Add to Home screen**.
4. Launch BrainQuest from the new home-screen icon. Open it once while online before relying on offline play.

The manifest supplies 192×192 and 512×512 PNG icons, standalone display mode, portrait orientation, app identity and theme colours. On iPhone/iPad, open the page in Safari, tap Share, then **Add to Home Screen**.

### Offline and updates

- The header reports the browser's current online/offline state. The first successful service-worker install also confirms that the offline app shell has been prepared.
- Cached same-origin app resources are served locally. Uncached same-origin requests fall back safely when offline; navigation requests fall back to the cached app shell.
- A new release is downloaded into a separate versioned cache. The current app remains active until the user accepts **Update now**; the new worker then activates, removes older `brainquest-*` caches and reloads the page.
- Existing IndexedDB progress is independent of the service-worker cache and is not deleted when old caches are removed.
- The first install must complete while online. Browser storage eviction, clearing site data, private browsing restrictions, unsupported browsers, and device-specific OS behaviour can affect offline availability.

### Hosting checklist

Deploy the entire project directory without renaming paths. Use HTTPS (or localhost), serve `manifest.json` as JSON, serve JavaScript modules with a JavaScript MIME type, and ensure the server permits the service-worker file at the project root. Test installability and offline startup on a physical Android device before public release.
