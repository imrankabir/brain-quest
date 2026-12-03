# BrainQuest v0.5.0 — Parent Experience & Child Safety

**Phase:** 5 of 7  
**Exact starting archive:** `brainquest-v0.4.0-phase4.zip`  
**Storage migration:** IndexedDB v2 → v3 (additive; existing stores retained)

## Implemented

### Parent access
- Parent-only area with first-run PIN setup, PIN confirmation, verification and PIN change.
- PIN verifier uses PBKDF2/SHA-256 with a random salt through Web Crypto; plaintext PIN is never stored.
- Parent area locks after 10 minutes without pointer/keyboard activity and when the document is hidden.
- Resetting forgotten parent access currently requires the destructive full local-data reset; no remote recovery exists.

### Child profiles
- Existing player records remain the child-profile records; no destructive migration or profile recreation is performed.
- Parents can add, edit, select and delete local child profiles.
- Progress, results, skill profiles, achievements, daily activity and per-profile settings are scoped to the child ID.
- Child nicknames and bundled avatars are used; no real name, contact information or birth date is required.

### Learning dashboard
- Per-child levels completed, stars, crystals, completed sessions, recorded playtime, today's active playtime, last-seven-day completed sessions, island progress and recent results.
- Metrics are calculated from stored records; empty history is displayed as empty rather than invented performance.

### Parental controls
- Daily gameplay limit (5–180 minutes).
- Rest reminder interval (0 disables reminders).
- Optional local-time play schedule, including overnight ranges.
- Per-island access restrictions.
- Hint enable/disable and adaptive difficulty enable/disable.
- Parent defaults for sound effects and background music.
- Visible active playtime is stored locally by child and local calendar day. Hidden-tab time is paused; delayed timer ticks are capped to avoid counting long device-sleep gaps.

### Privacy and local data
- Parent-facing privacy explanation and security limitation notice.
- JSON export/import with schema checks and merge-by-ID behavior.
- Export deliberately excludes the parent PIN verifier; backups do not transfer parent authentication.
- Profile deletion removes associated progress, results, skills, achievements, activity and settings after confirmation.
- Full local reset requires browser confirmation plus typing `RESET`.
- No server, accounts, chat, ads, analytics tracker or third-party data transmission is introduced.

## Compatibility and preservation

- Phase 1–4 gameplay, all 90 levels, adaptive scoring, achievements, Urdu/RTL, local fonts, Bobo, audio controls and visual polish are retained.
- IndexedDB migration only creates the two new stores (`parentAuth`, `parentSettings`) and does not clear existing stores.
- Service worker cache is versioned `brainquest-v0.5.0` and precaches the new modules.

## Validation

Automated test suite and syntax/static/HTTP checks are reported in the release handoff. Manual Android, browser accessibility, real IndexedDB migration in a long-lived user profile, and screen-reader checks remain necessary before production.

## Known limitations

- A local PIN is a basic parent-area barrier, not strong security against someone with unrestricted browser-storage or developer-tools access.
- Forgotten PIN recovery requires a full destructive reset. There is no server-side identity or recovery process.
- Parent backup excludes PIN authentication. After importing a backup, configure a new PIN on that device if parent access is not already configured.
- Backup import merges records by ID; it is not a transactional rollback or conflict-resolution wizard.
- Active-time measurement is client-side and can be bypassed by clearing browser storage or changing device time/settings.
- Daily activity totals are based on completed game-session records; today's playtime limit uses the separate active-time counter.
- This release does not implement Phase 6 offline/PWA hardening or Phase 7 production certification.
