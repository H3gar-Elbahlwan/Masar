# MASAR — M2 Testing Guide

How to run the checks, what they cover, what they do **not** cover, and a manual checklist you can follow on your own machine.

## 1. Run everything (Windows PowerShell or the VS Code terminal)
```powershell
cd E:\Masar
npm install
npm run typecheck     # TypeScript types
npm run lint          # code quality (ESLint)
npm run format:check  # formatting (Prettier)
npm run test          # automated tests (Vitest), runs once
npm run build         # production build
```
Expected at the end of M2: typecheck, lint and format:check print no problems; `npm run test` ends with **Test Files 10 passed, Tests 126 passed**; the build ends with "built in ...".

| Command | Purpose |
|---|---|
| `npm run test` | Run all tests once |
| `npm run test:watch` | Re-run tests when you save a file (good while coding) |
| `npx vitest run src/test/progress.test.tsx` | Run one test file |
| `npx vitest run -t "XP"` | Run only tests whose name contains "XP" |

## 2. What the automated tests prove (126 tests, 10 files)
They test **behavior** (they click and type like a user), not just that a screen draws.

| File | Tests | What it checks |
|---|---|---|
| `src/lib/recommend.test.ts` | 28 | Same result as the approved prototype on 12 golden cases (decision C6); regression snapshots on the 19-track catalog; always 3 distinct existing tracks, sorted, fit index 40 to 97, on **all 729** answer combinations; deterministic; comfort with code shifts the ranking; no NaN |
| `src/data/catalog.test.ts` | 6 | Exactly the 19 approved tracks in order; unique ids/slugs; 6 categories (3, 3, 3, 4, 3, 3); complete data in both languages; English and Arabic translation files have the same keys, no empty text, same placeholders |
| `src/lib/opportunities.test.ts` | 7 | Days left computed from the deadline date (not the clock time); expired items hidden; nearest first; sample data flagged and linkless |
| `src/test/routing.test.tsx` | 42 | Direct navigation to every route; 404 for unknown routes (decision D5); `/results` redirect; all **19** tracks have a details page and a roadmap; Explore lists 19 and Roadmap shows 19 tabs; no fake disabled buttons; no external links |
| `src/test/quiz.test.tsx` | 7 | Full quiz flow, results and radar; back button; **retake restarts at question 1** (D3); resume of an unfinished quiz; **explanation follows the language** (D2) |
| `src/test/language.test.tsx` | 6 | English/Arabic switch, `lang`/`dir`; every main screen translated; language kept while navigating; visible toast translated; empty state; quiz in Arabic |
| `src/test/progress.test.tsx` | 12 | Starting state (0%, 0 XP, locked badges); progress and XP updates; **XP only once per task** (D4); stage bonus once; achievements; switching tracks and returning; keyboard use; track from URL |
| `src/test/dashboard.test.tsx` | 9 | Guest mode wording and no login anywhere; dashboard consistency; sample data labelled; countdown moves with the calendar and expired items vanish; filters |
| `src/test/labs.test.tsx` | 4 | Lab flow, right/wrong marking, scoring, retry, reaction, link to roadmap |
| `src/test/preferences.test.tsx` | 5 | Language and theme remembered; bad stored value ignored; works when storage is blocked; progress is **not** stored |

**Do the tests really catch bugs?** Yes. I deliberately re-introduced six bugs one at a time (XP farming, quiz retake not reset, explanation frozen in English, 404 route removed, hard-coded countdown, engine penalty removed) and the tests failed each time (2, 1, 1, 3, 2 and 24 failures).

## 3. What the automated tests do NOT cover
- Real visual appearance (colors, spacing, animations). Use the manual checklist below.
- Real phones and tablets, Safari, Firefox, Windows-specific behavior, screen readers.
- Google Fonts loading from the internet.
- Anything that needs a backend (it does not exist yet).

## 4. Responsive checks that were run (browser emulation only)
Chromium with the window set to 5 sizes (1440, 1024, 820, 390, 360 px wide) in English and Arabic, on all routes plus the results screen: **110 page views, 0 sideways-scroll or off-screen problems** after the M2 fix (4 problems before it). Navigation switches correctly: side navigation from 900 px wide, bottom navigation below; in Arabic the side navigation sits on the right. **This is emulation, not real devices.**

## 5. Manual checklist (about 15 minutes)
1. `npm run dev`, open the address it prints.
2. **Direct links:** paste `/dashboard`, `/roadmap/net`, `/roadmap/web`, `/tracks/pen`, `/nothing` into the address bar. Each should load; the last shows the 404 page.
3. **Explore** shows 19 tracks. Open two of them.
4. **Discover:** answer the 6 questions; check 3 results with explanations; press **Retry** and confirm you start at question 1.
5. **Language:** switch to Arabic on the results page; the explanation text must become Arabic. Refresh the page: Arabic must stay.
6. **Roadmap:** tick one task; the counter becomes 1/6; untick and tick again; then open **Dashboard** and confirm XP is 20 (not 40).
7. Tick both tasks of stage 1: a toast appears, XP becomes 140, "Stage complete" shows Unlocked.
8. **Dashboard:** greeting says "Welcome" with the guest note; locked achievements say "Locked" and how to unlock.
9. **Radar:** note "Sample data for the prototype only"; days-left chips; filters work.
10. **Keyboard:** on a roadmap, press Tab until a task is highlighted, then Space.
11. **Phone check:** open the browser developer tools, switch to a phone size (for example 390 wide) and scroll Explore: there must be no sideways scrolling.
12. **Real devices:** open the dev address on a real phone on the same network (`npm run dev -- --host`) and repeat steps 3 to 8.

## 6. When a test fails
Read the first red message: it names the test and the expected/actual text. Fix the code (or, if the behavior was changed on purpose, update the test and note it in `DECISION_LOG.md`). Re-run only that file, then everything.
