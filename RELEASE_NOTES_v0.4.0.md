# BrainQuest v0.4.0 — Urdu & Visual Polish

**Phase:** 4 of 7  
**Base:** `brainquest-v0.3.0-phase3.zip`  
**Runtime:** Static HTML5, CSS3 and Vanilla JavaScript ES modules

## Delivered

- Expanded English and Urdu UI dictionaries with matching key coverage and corrected the Urdu start label.
- Updated the language service to set document `lang`, `dir`, and body language classes consistently.
- Added locally bundled Noto Sans and Noto Naskh Arabic fonts with the accompanying SIL Open Font License notice; removed the remote Google Fonts dependency.
- Added a custom Bobo robot SVG with an animated blink and a bundled app icon.
- Added original locally generated WAV effects (tap, success, crystal, wrong) and a soft ambient loop.
- Added a sound controller with independent effects/music preferences, gesture-gated audio startup and graceful failure behavior.
- Added independent sound-effects and music controls; preferences persist locally.
- Improved depth, island card lighting, transitions, responsive layouts, Urdu RTL styling and reduced-motion handling.
- Preserved the live game instance when switching language during an active challenge.
- Updated the manifest and service-worker cache to v0.4.0 and precached Phase 4 local assets.
- Added Phase 4 automated coverage and updated package metadata and documentation.

## Preserved from Phases 1–3

All four islands and 90 levels, local player profiles, per-player progress, adaptive skill profiles, normalized scoring, stars/crystals, achievements, replay history, daily activity, IndexedDB v2 and LocalStorage fallback remain in the project.

## Validation performed

- `npm test` — see release handoff for exact executed results.
- JavaScript syntax checks across all `.js` and `.mjs` files.
- Static check for external font/CDN references in runtime files.
- Asset and service-worker precache inventory checks.
- ZIP integrity check after packaging.

## Scope boundaries and known limitations

- This release does not implement Phase 5 parent dashboard, child profiles, parent PIN or parental controls.
- This release does not implement Phase 6 offline/PWA hardening or Phase 7 production certification.
- Audio playback requires a user gesture, as required by modern browsers. Some devices may block audio; the app continues without it.
- Automated tests do not replace manual testing on physical Android devices, screen readers or a range of browsers.
- The ambient loop is a simple original synthesized sound bed, not a full music composition.
- SVG manifest icon support varies by browser/install surface; a raster icon may be added in a later compatibility pass if required.
