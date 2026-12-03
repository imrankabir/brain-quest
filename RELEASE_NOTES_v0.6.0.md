# BrainQuest v0.6.0 — PWA & Offline Excellence

**Phase:** 6 of 7  
**Exact starting codebase:** attached `brainquest-v0.5.0-phase5.zip`  
**IndexedDB:** remains v3; no schema migration or destructive data operation.

## Implemented

- Versioned service-worker cache `brainquest-v0.6.0`.
- Atomic precaching of the complete local runtime: application shell, all JavaScript modules/game logic and 90-level island data, styles, local fonts, audio, SVG artwork and app icons.
- Cache-first same-origin resource delivery and safe offline fallback for navigation and uncached same-origin requests.
- No third-party runtime assets are required for the app shell or game content.
- Update lifecycle: new release installs into a separate cache; an in-app **Update now** action sends `SKIP_WAITING`; activation removes prior `brainquest-*` caches and claims clients.
- Connection status reflects browser online/offline events.
- Install prompt support using `beforeinstallprompt`, installation completion handling, and cross-platform manual installation guidance.
- Android-oriented web app manifest with 192×192 and 512×512 PNG icons, standalone display, portrait orientation, app identity and theme colours; Apple touch icon link and mobile web-app metadata.
- Existing IndexedDB v3 player progress, profiles, parent settings, results and backups remain intact.
- Bilingual install/update/offline-ready labels.

## Validation

The Phase 5 base passed its original automated suite before modification: 49/49 tests. Phase 6 tests, full regression suite, JavaScript syntax checks and HTTP smoke tests are recorded in the release handoff generated with this archive. Automated tests do not replace real-device install/offline/update testing.

## Known limitations / manual checks

- First installation and complete precache require an online visit; no web app can fetch files never previously downloaded.
- Offline guarantees depend on browser retaining site storage; users can clear storage and browsers may evict caches.
- `navigator.onLine` indicates network connectivity status, not guaranteed internet reachability.
- Install prompt availability and labels vary by Android/browser version. iOS installation is manual through Safari Share.
- Real Android install, airplane-mode gameplay, update acceptance, storage eviction and iOS home-screen behaviour require physical-device testing.
- This is a static client-side PWA; there is no remote sync, server backup, push notification or background sync.
