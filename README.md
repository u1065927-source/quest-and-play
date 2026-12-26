# Quest & Play! 🚀

A trivia + arcade web app for kids, designed by Anthony together with his
children. Answer quest questions, earn coins and stars, unlock harder
levels across 10 arcade mini-games, and play online rooms with friends
using invite codes.

**Play it:** https://u1065927-source.github.io/quest-and-play/

No chat, no photos, no location, no ads, no external links, no purchases,
no tracking. Solo and same-device play work fully offline once installed
(or after a first visit); online features need a connection.

## Install

Open the link in Chrome/Edge on Android, tablet or desktop and use the
"📲 Install Quest & Play" button when it appears (or the browser's
"Add to Home screen" / "Install app" menu). It then opens full-screen
from its own home-screen icon. If installs are blocked by parental
controls, nothing breaks — the browser version is the same app.

## How it works

- **Single page app:** `index.html` (HTML/CSS/JS, no build step),
  `manifest.webmanifest` + `icon.svg` for install, `sw.js` service
  worker for the offline shell.
- **Offline shell:** the service worker caches the page, manifest and
  icon. HTML is *network-first*, so new builds arrive on the next fresh
  open; the cache is only a fallback when offline. Firebase/API traffic
  is never cached.
- **Cloud save:** Firebase Realtime Database (project `quest-and`).
  Devices sign in silently and anonymously — no accounts or passwords
  for kids. Profiles/leaderboard are keyed by random IDs; the player's
  PIN never appears in the database (cross-device loading uses a hashed
  name+PIN lookup). Invites go to per-device 8-character invite codes,
  never to a child's name.
- **Database rules:** `database.rules.json` — signed-in only, every
  section shape/size validated, lookup/code/invite sections cannot be
  listed or harvested, no expiry date. The rules in this repo must match
  what's published in the Firebase console; publishing is a manual
  console step.

## Updating

1. Edit `index.html`.
2. Bump the footer build marker (e.g. `Build P5 · 26 Dec`) **and**
   `CACHE_VERSION` in `sw.js` to match.
3. Commit/push to `main` — GitHub Pages serves it, and the network-first
   service worker picks it up on the next fresh open.
4. If `database.rules.json` changed, publish it in the Firebase console
   (Realtime Database → Rules) after the app build is live, then test
   on a real device.

Rollback: revert to the previous commit (build markers in the footer and
in commit messages say which build is which); if rules were republished,
re-publish the previous `database.rules.json` from that commit.

## Build history (Dec 2026 security + kid-proofing phases)

- **Phase 0** — API key restricted to this site; live rules audited.
- **Phase 1** — player names/invite text escaped everywhere.
- **Phase 2** — random profile IDs + invite codes; PINs out of the DB.
- **Phase 3** — anonymous sign-in + validating database rules published.
- **Phase 4** — Play Again, touch D-pad cross controls (switchable side),
  confirm-before-spend, room host-left/cap/rematch, PIN masking,
  game screen fits/scales on phones and tablets, no mid-game scrolling.
- **Phase 5** — installable PWA (manifest, icon, offline shell),
  pinch-zoom restored, accessibility polish.
- **Phase 6** — profanity filter for player names (checked at save,
  masked at display) and age-filtered trivia (190 questions tagged
  by difficulty; each age band draws its level plus one below, with
  seen-question rotation for solo/local play).
