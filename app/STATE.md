# STATE.md (M3)

Last updated: gap patch merge, Radar, Dashboard. Nothing was run through npm in my environment; see the last "Checks" section.

## Stage 1: master data layer. DONE

Delivered, working on its own (no UI change yet, M2 app untouched):
- `src/data/master/masar-master.json`: the master file, copied unchanged.
- `src/data/master/types.ts`: types mirroring the file.
- `src/data/master/model.ts`: pure selectors (indexes, ordered phases, card gap, phase/track gaps, source filtering for zero-spend, progress, display counts).
- `scripts/build-check.mjs` (`node scripts/build-check.mjs`): compares what the platform shows with `counts`, writes `docs/BUILD_REPORT.md`.
- `scripts/model-smoke.mjs` (`node --experimental-strip-types scripts/model-smoke.mjs`): checks the selectors. Result: smoke ok.
- Type check of the new files with strict `tsc`: passes. Full `npm run typecheck/build/test` NOT run: no network here, `node_modules` not installed. Run `npm install` then `npm run typecheck` on your machine.

Fix after review: `build-check.mjs` now walks every string in each card for source ids (not only the four standard fields), so `additional_resources.source_ids` is covered. `cardSourceIds` in `model.ts` includes it too. Result: 13 excluded source references (was 10), including swdev.p6-01 -> swdev.src.mh-2 and ai.p5-01 -> ai.src.opencv-ar-gh. The report has a new section listing references found outside the four standard fields (28, all in `additional_resources`).

Build check result: 19 tracks, 477 track cards + 7 phase_0 cards = 484, 658 sources, 218 gap records, 62 projects, 87 optional, 7 shared modules. Zero differences vs `counts`.

## Decisions taken (not in the file)
1. Card gap box reads `card.gap` only. Phase/track gap boxes read `tracks[].gaps[]` with scope not `card`. Never merged or derived. `counts.gaps` is shown as "gap records", never as a count of cards with a gap. (Your decision.)
2. (revised by Hajar) Only `in_path = false` keeps a source out of a phase: the card shows one note "مصدر برا المسار" with the source title and no link, and no gap is invented. `unreachable` sources stay visible with the unreachable badge (cloud.src.moe on cloud.p7-02, devops.src.res-gnu-bash on devops.top-01-01-02). Result in the data: 11 outside-path references, 2 unreachable shown. Missing Arabic title shows `title_en`.
3. Progress for a track = own cards + Phase 0 module cards + cards of every `shared_reference` module. Stored once at the owner, so finishing a module shows done in every track using it. Cards with `estimated_hours` null are counted in cards, excluded from hours, and reported as `hoursUnknown`.
4. Phase 0 is attached to a track through `phase_0_reference` (`shared_module`, or `owns` for net). Not duplicated per track.

## Findings to report (also in docs/BUILD_REPORT.md)
- `cloud.p0-04-lab`: `gap.present = true`, no row in `tracks[].gaps`. Not edited.
- 6 cards with `verification_status` null: cloud.p0-01, cloud.p0-04, devops.top-02-01-01, pentest.p0-01, pentest.p0-05, swdev.p4-01. Shown with no badge.
- Sources: 11 references with `in_path=false` (swdev.p6-01, gd.p2, gd.p3, gd.p4, dm.p1-01, dm.p3-06 x2, mg.p4-05, web.p4-01, web.p9-04, ai.p5-01) and 2 unreachable shown with a badge. See BUILD_REPORT.
- Missing fields: `title_ar` null on 124 cards, `estimated_hours` null on 287, `assessment` on 178, `completion_criterion` on 132.

## Stage 2: Supabase backend. DONE (written, NOT run against a real project)

Delivered:
- `supabase/migrations/0001_init.sql`: `profiles` (name, 60 chars max), `card_progress` (per card: done, lab_done, criterion_met, seconds_spent, last_position), reserved `admin_users` + `is_admin()`. RLS enabled and forced, own-rows-only policies, nothing for `anon`, column-level update grants, input constraints (card_id format and length, name length, no control chars), trigger that creates the profile from the sign-up name or Google name.
- `src/lib/supabase.ts` (client from public URL + anon key only; null when missing so browsing still works), `auth.ts` (Google, email + password, reset, name edit, sign out; generic messages that never reveal whether an email exists), `validators.ts`, `progressModel.ts` (pure), `progressRepo.ts` (load and save, checks the card id format and that the card exists in the master).
- `.env.example` with the two public variables and a warning about `service_role`; `.gitignore` now ignores `.env` (it did NOT before: fixed).
- `scripts/secret-scan.mjs` (`npm run check:secrets`): clean. `scripts/validators-smoke.mjs`: ok. `docs/SUPABASE_SETUP.md`: dashboard steps plus a manual test list.
- `package.json`: added `@supabase/supabase-js` (`^2.0.0`, range not verified against npm; no network here) and scripts `check:data`, `check:secrets`.

NOT verified: the SQL was never executed; `auth.ts`, `supabase.ts`, `progressRepo.ts` were not type-checked (the package is not installed); Google linking to the same email account is a Supabase behavior I could not test, so it is a manual test in SUPABASE_SETUP. The lockfile is stale until you run `npm install`.

## Decisions taken in Stage 2
5. Progress rows are keyed by master card id with no foreign key (the master lives in the app, not the database). The app checks the id exists before saving. Shared modules are stored once under the owner card ids.
6. Browsing needs no account. The account prompt belongs to Stage 4 (at first completed card).
7. Admin tooling is not built; only the locked table and function exist so a later stage can check admin on the server.
8. No client-side rate limiting was invented; login attempt limits are Supabase Auth settings (step 6 in SUPABASE_SETUP).

## Stage 3: platform UI. WRITTEN
New routes under the existing shell (M2 pages and routes untouched): `/paths`, `/paths/:trackId`, `/cards/:cardId`, `/modules/:moduleId`, `/progress`, `/account`, `/reset-password`. Three small links added to the top bar (المسارات, تقدمي, حسابي). New pages are Arabic RTL only (the M2 language toggle does not translate them). The master JSON is loaded lazily on those routes only.
- Track page: progress, resume button, shared Phase 0 block, phases in order, phase gaps and track gaps from `tracks[].gaps[]`, projects, "اختياري وبرا المسار", rejected sources and claims audit (collapsed).
- Card page: full anatomy from `rendering.card_anatomy` (level band, prerequisites, hours or "not set in the file", Arabic sources with coverage, English, official, lab, additional resources, lab + cost block, completion criterion, assessment, verification badge only when the file has a status, gap box only when `card.gap.present`).
- Shared module page: owner, used-by tracks, content cards. `shared_reference` cards link to the module.
- Colours come from `rendering.palette` in the file (CSS variables set in MasarRoot).

## Stage 4: accounts and progress. WRITTEN
- Works without Supabase: browsing needs no account; with no keys, progress is kept in this browser (`localStorage`, validated on read).
- With keys: login, sign-up, Google, forgot password, reset page, name edit, sign out; progress per card (done, lab done, criterion met) saved to `card_progress`. On first sign-in the device copy is merged into the account once, then removed. Signing out does not copy account data to the device.
- Banner at the first finished card when signed out: save on all devices (links to /account). Dashboard `/progress`: greeting by name, per-track progress and hours, next card.

## Stage 5: lab safety + report. WRITTEN
- Safety screen (`LabGate`) before the lab text of every attack lab, every time the lab is opened, with a required checkbox; nothing is remembered. The master has no field that marks attack labs, so the rule is a platform decision (decision 9): every `pentest` card with a lab (48 cards) plus any other card whose lab text matches attack keywords (`labSafety.ts`). Matches outside pentest: 0 right now. Please review the keyword list.
- BUILD_REPORT regenerated. Totals match `counts` (0 differences).

## More decisions
9. Attack-lab detection as above.
10. A completed `shared_reference` is never stored; the owner module's cards are.
11. Progress write is refused while account progress is still loading, so it cannot overwrite it.
12. Cards with no `assessment` or `completion_criterion` show "مش محدد في الملف" (not hidden).

## Checks run in my environment (no network, `node_modules` absent)
- PASSED: `node scripts/build-check.mjs` (0 differences vs counts), `node --experimental-strip-types scripts/model-smoke.mjs`, `scripts/validators-smoke.mjs` (includes device-copy parsing and first-sign-in merge), `node scripts/secret-scan.mjs` (clean).
- PASSED with hand-written stubs only: strict `tsc` (noUnusedLocals, erasableSyntaxOnly, verbatimModuleSyntax) over all new `.ts/.tsx` files. The stubs for react, react-router and supabase-js are mine, so this is NOT a real typecheck.
- NOT RUN: `npm run typecheck`, `npm run build`, `npm run lint`, `npm test` (vitest), `npm audit`. NOT run: the app in a browser, Supabase SQL, Google login, the RLS tests. No UI tests were written. Nothing about the UI should be considered working until you run it.
- Em dash: none in the files I wrote or in the master. The old M2 files in `docs/` and two pages (`Labs.tsx`, `Opportunities.tsx`) still contain em dashes from M2; not touched.

## Open items for Hajar
- Run `npm install && npm run typecheck && npm run build && npm run lint && npm test` and send me errors.
- `npm audit` (critical): not run here. Use `npm audit --omit=dev` and `npm ls <package>` to see if it is in `dependencies` or `devDependencies`; no `--force`.
- Run the SQL and the manual tests in `docs/SUPABASE_SETUP.md`.
- Review: the out-of-path and unreachable display, the attack-lab keyword list, and whether M3 pages need an English version.

## Not done
- English text for the new pages; admin tools; XP and badges from M2 are not connected to the new progress; opportunity pages are untouched.


## UI polish round (this round)
Done in code:
1. Language and navigation: one side menu (Home, Explore, Paths, Labs, Roadmap, Dashboard), English by default, bottom menu on mobile (Home, Explore, Paths, Roadmap, Dashboard). The MASAR pages no longer force RTL: they follow the language in the top bar (html lang/dir), and all their text comes from `src/lib/mzText.ts` in English and Arabic (auth and validation messages are text keys, translated by the page). Master text is shown as written with `dir="auto"` so English punctuation stays correct inside RTL. Missing `title_ar` shows `title_en` on the Arabic page. Top bar: theme, language, profile icon (to /account). Discover and Radar left the menu (routes still work).
2. Home: "Start in 3 steps" (choose a path, start the first card, create an account).
3. Path page: name, one sentence built from the file's own numbers, progress bar (empty at 0, no fill), big "Start here" / "Continue" button, sticky phase index, phases as accordions (first open), phase heading = number, title, percent (bdi so direction cannot scramble them), one vertical roadmap line with fixed-height equal-spaced nodes, card row = title, hours, level, verification badge, open button.
4. Sources in a card: rows with name, channel, instructor, hours (from `duration_minutes_verified`), badge, Open button; primary first, then English, official, lab, additional. Sources with `in_path = false` or rejected sit in a closed section on the card. `unreachable` shows its badge in the main list.
5. Gaps: one line "Gaps in this path (N)" that opens the list (N = rows of `tracks[].gaps` that are not card scope); card gaps only inside the card from `card.gap`. Dark-theme colours, no pink background.
6. Crash: cause found in the data. 43 sources have `channel` as an object `{name, handle, note}` instead of text, React cannot render an object, so any card that lists one (devops.top-01-01-01 does) gave a blank screen. Fixed with `channelName()`; `episodes` (a list of objects in 104 items) is also formatted now instead of printed as an object. Error boundary added (path pages and the whole app shell) with a message in the chosen language and links back. Every external link: `target="_blank" rel="noopener noreferrer"`, href exactly the master URL.
7. Tests written: `src/test/masar-pages.test.tsx` renders all cards, the previously blank card, the path page and first card of all 19 paths, the gaps line, the 3-item top bar and six menu items, and the language switch (LTR to RTL and back). `src/test/helpers.tsx`: `clickNav` can still reach Discover and Radar for the old M2 tests.

Decisions: (13) the nav "Dashboard" still opens the M2 dashboard (`/dashboard`); the real progress page `/progress` is reachable from the account page and the Paths page flow, and the two should be merged: your call. (14) "Phase" shown as the phase number, or "Prereq" for the prerequisite phase. (15) Hours on a source come from `duration_minutes_verified` only; when it is null the row says "not listed". (16) The master has no description field for a path, so the one-line summary is built from counts and hours in the file, not written text.

Checks run in my environment (no network, no node_modules):
- PASSED: build-check (0 differences vs counts), model and validators smoke tests, secret scan, no em dash in the files I wrote, no hard-coded Arabic left in the page and component files (all in `mzText.ts`).
- PASSED against my own stubs only: strict `tsc` on the new and changed `.ts/.tsx` (not a real typecheck).
- NOT RUN: `npm run typecheck`, `npm run build`, `npm test` (including the new tests and the M2 tests), `npm run lint`. The blank-page fix was found by reading the data and the code and checking every card's fields in a script, not by opening a browser. Nothing here counts as "works" until you run the four commands.
- Likely to need your attention when you run the tests: M2 tests that look for the old nav items (Discover, Radar) were adapted through `clickNav`; the layout test counts and the old top-bar buttons were not re-checked.


## Round: gap merge, Radar, Dashboard (latest)
Done:
- Merge: `scripts/merge-gap-patches.mjs` produced `masar-master-merged.json` (now the file the app loads: `src/data/master/masar-master-merged.json`; the original `masar-master.json` is kept as the merge input) and `masar-merge-report.md`. 218 gap records got a `resolution` (110 closed, 93 still open, 15 notes). The original gap texts and `gap.present` are unchanged. 0 original sources changed or lost; only these card fields differ from the original: additional_resources, arabic_primary, english_alternative, gap, status_basis, verification_status. Partial stays partial (badge on sources and on the resolution). Verified vs partial counts are in the report. Unverified candidate sources found by a patch were added with `in_path = false`, not attached to the card, and do not lower its status. Arabic coverage was set only from none to the patch's rating, default `not_rated`, never higher. Card verification can only go down. No title_ar written, no course or source of mine. 29 suspicious YouTube ids (all 13 characters) are listed in the report and untouched. I could not prove the master I used is the exact file the patches name (hash does not reproduce); 0 of 218 records were unmapped and the track-level keys were checked against the gap text.
- Radar: real page `/opportunities` (filters track, country, type, deadline; save; saved per user in `saved_opportunities` with RLS, device copy when signed out). The project contained NO real opportunities (the M2 sample data was invented), so the seed `src/data/radar/opportunities.seed.json` is EMPTY and the page shows an honest empty state. Validation refuses anything without an official https link, a valid deadline or null, known tracks and a `last_checked` date. Update process: docs/RADAR.md.
- Dashboard: `/dashboard` is now the MASAR progress page; `/progress` redirects to it; old M2 `Dashboard.tsx`, the sample `Opportunities.tsx` and `dashboard.test.tsx` were deleted. M2 XP, achievements and progress ring no longer have a screen (their state code is still in AppProvider and `ProgressRing.tsx` is unused: dead code to clean up). `progress.test`, `routing.test`, `preferences.test` were updated.
- Lab (item 5): NOT built. "RIAC" does not appear anywhere in the project files or the conversation. See the options given to Hajar; waiting for the choice. No lab tables were added.

Checks (this round): PASSED: model-smoke, validators-smoke, radar-smoke (0 items), build-check against the merged file, secret-scan, Radar rules exercised in node. PASSED against my own stubs only: strict tsc on new TS and TSX. NOT RUN: `npm run typecheck`, `build`, `lint`, `test` (the new and updated tests are written but never executed). No browser run.

Backend (item 7), plainly:
- Written for Supabase, never executed on a real project: Auth (Google and email), tables `profiles`, `card_progress`, `admin_users` (0001) and `saved_opportunities` (0002), RLS, a trigger that creates the profile.
- NOT on Supabase: the master content (a JSON file in the app bundle), Radar items (seed JSON), the M2 lab and quiz (local), XP and achievements (local, not saved), admin tools, hosting (not decided).
- Edge Functions: not needed now. The Radar reads a bundled file and saving is plain RLS. They would make sense only for scheduled link and deadline checks that flag items for a person, or email reminders. Awarding lab progress once or hiding lab answer keys needs a SQL function (RPC), not an Edge Function.


## Fix pass and Radar delta (latest)
Fix pass:
1. `scripts/clean-master-codes.mjs` removed a leading `^S\d{1,3}\s+` from `english_alternative.text` and `official_documentation.text` only: 94 strings changed (all in track net), 0 left, a second run changes 0. The script verifies that only those strings differ before it writes. Applied to `src/data/master/masar-master-merged.json` and to the delivered `masar-master-merged.json` (identical files).
2. Card list label: `items` is now "Lessons covered" / "الحصص المغطاة" (the rows come from `items[].lessons`, a pointer into the Arabic source). No topic names were invented.
3. Source rows: Channel, Instructor and Hours render only when they have a value; the meta row is skipped when all three are missing (the re-upload note counts as content). The `noValue` text was removed.
4. Progress 403: `0001_init.sql` now also has `grant update (user_id, card_id) on public.card_progress to authenticated;`. Why the key columns need UPDATE: supabase-js `upsert()` sends `ON CONFLICT (user_id, card_id) DO UPDATE SET` for every payload column, key columns included, and Postgres checks UPDATE privilege on every column in that SET list; without it the whole statement is refused with 403. The RLS policies were not changed and still stop a user from writing or moving a row to another `user_id`. A project where 0001 already ran needs that one `grant` statement run once in the SQL editor.

Radar delta (feature kept as it was; seed still empty):
- Fields added and validated: level, mode, city, duration_text, requirements, summary (all earlier rejection rules kept). Documented in the seed `_readme` and `docs/RADAR.md`.
- Search over title and organization, mode filter, reset button; Details dialog (`OpportunityDetails.tsx`: labelled, Esc, focus in and back, Tab kept inside); fit ordering with a marker; result count with `aria-live`; focus-visible outline.
- Fit: the app now remembers whether a track was really picked (`tidChosen` in AppProvider and context; the default 'net' alone does not count). A picked track wins, otherwise the quiz best match. M2 ids that differ from master ids are mapped: sw to swdev, nsec to sec, pen to pentest, ux to uiux, ve to video, mkt to dm (checked by name and slug).
- Tests: `src/lib/radar.test.ts` (rewritten, 29 cases) and `src/test/radar-dialog.test.tsx` (4 cases).

Checks for this round (no network and no node_modules in my environment):
- RAN and passed: build-check against the merged master; model, validators and radar-seed smoke checks; secret scan; the 29 cases of `radar.test.ts` executed in node with a small stand-in for vitest (not vitest itself); strict tsc on the new and changed TS and TSX files against my own stubs (one remaining message comes from the stub: an untyped `onClick` parameter).
- NOT RUN: `npm run typecheck`, `npm run build`, `npm test` (real vitest, including the dialog test and every M2 and MASAR page test), `npm run lint`. No browser, no Supabase.


## Pass 5 (candidate objects and language tests)
- Gap candidate line: `gap.resolution.candidates_not_added` holds plain URL strings and also objects `{url, status}` or `{url, status, note}` (8 of 9 in the merged master), and the page joined them as text, printing `[object Object]`. New `src/data/master/readable.ts` (`readableText`, `readableCandidate`) turns them into `url (status) - note`; the resolution note now lists them one per line, and evidence, remaining and note go through `readableText` too. The type of `candidates_not_added` was widened to match the data.
- Regression tests kept and extended: the full-catalog test (every card in the master, asserts no `[object Object]`) is unchanged; added a test for two real cards that have object candidates (`net.a-5.2`, `devops.top-08-01-02`) and `src/data/master/readable.test.ts` (5 cases).
- Language tests updated to the current navigation (the navigation itself was not touched). THREE tests were affected, not two: "translates every main screen" (removed Discover and Radar steps; now checks Paths and the new Dashboard heading), "keeps the chosen language while navigating" (label list is now استكشف, المسارات, التجارب, المسار, لوحتي) and "translates empty states" (the old dashboard text no longer exists; it now expects the new dashboard's empty state).
- RAN: `readable.test.ts` (5 passed) and `radar.test.ts` (29 passed) in node with a small stand-in for vitest, not vitest; build-check, model smoke, secret scan; strict tsc over the new files against my own stubs (clean apart from the known stub message).
- NOT RUN, so NOT claimed: `npm test` in full (all M2 tests, the MASAR page tests, the dialog test, the updated language tests), `npm run typecheck`, `build`, `lint`. The build is NOT confirmed fixed.

## Clean build pass (v6)
Changes only to clear the failures reported on v5; no behaviour, master, seed or migration change.
- typecheck/build TS6133 and lint no-unused-vars: `preferences.test.tsx` now calls `renderApp('/roadmap/net')` without keeping the unused result.
- lint react-refresh: `hoursOf` and `sourcesIn` moved from `components/masar/parts.tsx` to `components/masar/sourceUtils.ts` (the only importer, `parts.tsx`, was updated; `sourcesIn` has no other user). The `Probe` component moved out of `test/helpers.tsx` into `test/NavigateProbe.tsx`, with its shared function in `test/navigateStore.ts`; `helpers.tsx` imports both.
- lint no-control-regex: `// eslint-disable-next-line no-control-regex -- ...` with the reason, on the line in `lib/validators.ts`; the regex is unchanged.
- package-lock.json: NOT updated. It needs `npm install` with network access, which this environment does not have. The lock in this zip is the old one, so `npm ci` will still refuse until the owner runs `npm install` and commits the new `package-lock.json`.
- Nothing was run through npm here. Only the stub-based tsc, the node smoke checks and the secret scan were re-run.
