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
1. Language and navigation: one side menu, English by default, and a bottom menu on mobile. (The menu has changed since this round; today it is Home, Explore, Paths, Passion test, Roadmap, Radar, Dashboard in the side menu and Home, Explore, Paths, Roadmap, Radar, Dashboard in the bottom bar, with Admin added to both for admins only. Labs is gone.) The MASAR pages no longer force RTL: they follow the language in the top bar (html lang/dir), and all their text comes from `src/lib/mzText.ts` in English and Arabic (auth and validation messages are text keys, translated by the page). Master text is shown as written with `dir="auto"` so English punctuation stays correct inside RTL. Missing `title_ar` shows `title_en` on the Arabic page. Top bar: theme, language, profile icon (to /account). Discover left the menu (its route `/discover` became the Passion test entry in v8); Radar left the menu in that round but was added back as its own menu entry in v7, so Radar IS in the menu (side and bottom bar). The menu is now Home, Explore, Paths, Passion test, Roadmap, Radar, Dashboard (Admin is added for admins only).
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

## Radar finish pass (v7)
Done in code, nothing run (no network, and this pass was asked to run nothing):
- Radar is in the side and bottom navigation (label from `mzText.ts`: Radar / الفرص), before Dashboard; the dashboard button stays. `Layout.tsx`, `ICONS.radar` in `data/content.ts`.
- Dashboard block: up to two nearest open items whose `tracks` include the known track (picked track, else quiz best match; the default `net` alone does not count). Nothing is rendered when no track is known or nothing matches. Built from `nearestForTrack` in `lib/radar.ts`, which reuses `filterOpportunities`, `fitsTrack` and the existing deadline helpers; links to /opportunities ("See all"). Items with no fixed deadline count as open and sort after dated ones.
- Plural: "You finished 1 card." / "N cards." and in Arabic كارت واحد، كارتين، 3 to 10 كروت، 11 and more كارت.
- Tests updated for the new strings (menu now has seven items; the "1 card" text) and two cases added to `radar.test.ts` for `nearestForTrack`.
- Seed: NOT replaced. The file is still the empty one; waiting for the attachment, to be placed byte for byte.

## Passion test, Labs removal, seed (v8)
Nothing was run through npm (no network; this pass was asked to run nothing). Read-only node checks only (listed at the end).
- Seed: `src/data/radar/opportunities.seed.json` replaced byte for byte by `egypt-opportunities-seed-final.json` (cmp identical; 13 items, updated 2026-12-05). With the existing validation 10 items pass and 3 are hidden: mbzuai-msc-fall-2027 and kaust-fall-2027-admission (duration_text is an empty string), hult-prize-2027 (city and duration_text are empty strings). The validator treats an empty string as "present but invalid". Neither the seed nor the validator was changed; decision pending (either remove the empty keys in the seed, or let the validator treat "" as absent).
- Labs: sidebar entry replaced by "Passion test"; routes `/labs` and `/labs/networking` removed (now the 404 page); the "Try the lab" button on the Networking track page removed. Files `Labs.tsx`, `LabPlayer.tsx` and the lab state in AppProvider stay on disk, unreachable. The bottom bar never had a Labs entry and still has no Passion test entry (6 items already). The MASAR card pages still show the master's own "Practical lab" text (curriculum data, not the Labs section).
- Passion test: `content.ts` held 6 questions (not 9); it now holds 24 in four angles of 6 (free, lose track of time, taught yourself, refuse for money). Same shape, 3 options, 6 weights, one comfort-with-code question; `recommend.ts` untouched. Angle 4 options describe what the student would refuse, so their weights point to the opposite tastes (no negative weights). Intro screen (title, basis line, Start) added to `Quiz.tsx`. Strings through `mzText.ts`: Passion test / اختبار الشغف for nav, intro and results title.
- Results: profile card under each of the three tracks (`TrackProfileCard`), compare view (`TrackCompare`: real table on desktop, three stacked cards under 700px, one DOM block each), data in `src/data/trackProfiles.ts` keyed by master id; quiz ids map to master ids through `src/data/trackIds.ts` (also used by `radar.ts`).
- Compare rows: Work environment, Alone or team, Pace and On-call or shifts come from the facts in `env` and show "Not stated in the profile" where the brief did not state them. "Creative or analytical" is read from each track's own interest profile (gap between the A and I values). "Biggest challenge" is `people_struggle`.
- Legacy expectations: `recommend.legacy.cases.json` and `recommend.catalog.cases.json` regenerated with 12 full 24-answer sheets (all A, all B, all C, ABC cycle, reverse cycle, 7 seeded random) and expected values produced by the unchanged engine. The legacy file is no longer prototype parity (its note says so). The coding-comfort test finds the coding question by its data instead of using index 5.
- Tests: `passion-test.test.tsx` added (structure, no track names in questions, one answer pattern per track, profiles, compare view, Labs gone); `labs.test.tsx` removed (its page is unreachable); `quiz`, `routing`, `language`, `masar-pages` tests and the `answerQuiz` helper updated for 24 questions, the intro screen and the new nav.
- Read-only checks I did run: the real `recommend()` over the 19 answer patterns (19 of 19 in the top 3); profiles cover all 19 master ids and map from all 19 quiz ids; no track name appears in any question or option text; build-check; secret scan; `radar.test.ts` in node with a small stand-in for vitest (30 passed). NOT run: `npm run typecheck`, `build`, `lint`, `test`, and no TSX file was compiled or rendered.

## Fix pass on v8 (v9)
Nothing was run through npm. Read-only node checks only (end of this section).
1. Seed: `opportunities.seed.json` replaced byte for byte by `egypt-opportunities-seed-v2.json` (cmp identical). Read-only check with the existing validation: 13 items, 13 valid, 0 rejected.
2. Tests: `masar-pages.test.tsx` now has a test that `/opportunities` renders all 13 seed items with an https "Official page" link (it switches the deadline filter to All, because the default hides items whose deadline has passed), plus a unit test of the empty state using an injected empty list (`RadarView` is now exported from `RadarPage.tsx`; the default export still reads the seed). `language.test.tsx`: the quiz test now checks the intro, the first of the 24 questions and its options in Arabic, answers all 24, and checks the results page; `answerQuiz` finds the Start button in both languages.
3. Reachability (only `content.ts` changed; `tracks.ts` and `recommend.ts` untouched): option weights rebalanced by a constrained search. Every weight moved by at most 1, no option lost its main dimension, every option keeps at least two weighted dimensions, weights stay 0 to 3. Comfort-with-code values changed from 0.9/0.5/0.1 to 0.65/0.3/0. Results with the real engine over 40,000 seeded random sheets: top share data 38.8%, mobile 38.9%, soc 31.2%, ai 33.5% (was mobile 59.7%); gd 3.4%, ds 4.6%, nsec 11.1%. `ml` still never appears in uniformly random answers (0.0%): it sits between ds and ai in the track vectors, so only a deliberate pattern reaches it. All 19 tracks reach the top 3 for a deliberate pattern (19 of 19 with the real engine). A first search that ignored meaning was rejected because it scrambled the options (37 of 72 lost their main dimension). `recommend.legacy.cases.json` and `recommend.catalog.cases.json` regenerated again.
4. `sec` profile rewritten to the master (firewalls, VPN, IDS/IPS); the mismatch comment is removed; its compare row now shows "Office" for the environment and "Not stated" elsewhere. A test checks it mentions firewall, VPN and IDS/IPS and not policy.
- Tests added: the pattern table (new patterns), a seeded guard that no track exceeds 45% of top 3 results over 20,000 random sheets, the sec test, the two Radar tests.
- Read-only checks run: real `recommend()` on the 19 patterns and on 40,000 random sheets; Radar seed validation; build-check; secret scan. NOT run: `npm run typecheck`, `build`, `lint`, `test`.


## v9 fix pass 2 (v10)
Nothing was run through npm. Node ran outside the repo only to compute numbers (listed at the end).
1. Ranking: `recommend()` sorts on the raw match; the rounded 40-97 index is for display only (clamp kept; stable sort keeps catalog order for exact ties). The repro answers now show cloud, pen, devops (all 97%) in raw order; the old code showed net, cloud, nsec because it sorted on the rounded value.
2. ML: `tracks.ts` only, ml only: vector [1,5,1,0,0,3] to [3,5,3,1,1,0], coding level 80 to 60. Cosine to ds 0.735, ai 0.894, sw 0.817 (was above 0.95). No other track vector or level changed.
3. Coding penalty: chose to NORMALISE in the engine (comfort value divided by the highest value any answer can express, `MAX_CODING`), not to rescale the tracks' c values. Why: the answers can only say 0.65, 0.3 or 0, and the track levels (0-90) are a property of the tracks; rescaling every track would touch data you asked me to leave alone, and the engine fix stays correct if the answer values change.
4. Because normalising lifts code-heavy tracks (mobile reached 55% of top 3 results), the option weights were retuned once more with the same limits (each weight moved by at most 1 from the v9 value, the main dimension of every option unchanged, 2+ weighted dimensions, 0-3). Cases files regenerated.
5. Radar: table `opportunities` (0003) with the seed loaded and RLS (read for everyone, write for admins via `is_admin()` from `admin_users`; profiles has no admin flag). One data layer `opportunitiesRepo.ts` (database store and an in-memory store). Radar page and dashboard block read from it; the JSON is seed only. Admin screen `/admin/opportunities` (list, add, edit, delete, same validator), admin-only menu entry. `AuthProvider` moved up to wrap the whole shell so the menu can know about admins. Radar tests use the in-memory store with fixtures in the test files; one test keeps checking that the seed file is valid for the table.
6. Stray bullet: `.mz-list` had no style at all; it now has `list-style: none` and no indent.
7. `scripts/simulate-recommend.ts` (`npm run simulate`): 200,000 seeded random answer sheets over the real `recommend()`, prints top-3 and first-place rate for all 19 tracks.
- Numbers computed with node on a copy outside the repo: 200,000 sheets, real engine: top-3 rate highest mobile 44.2%, lowest gd 2.0%, ml 8.4% (was 0.0%), every track appears; all 19 deliberate patterns reach the top 3.
- NOT run: `npm run typecheck`, `build`, `lint`, `test`, the migration, the admin screen against a real database. Tests added or changed are unexecuted.

## v10 fix pass 3 (v11)
Nothing was run (no node, no npm, no tests); every change below was made by editing files only.
1. Display index: unchanged (whole number 40 to 97, clamp kept, order from the raw match). Only notes added: `docs/TECHNICAL_ARCHITECTURE.md` (the engine step) and `docs/DECISION_LOG.md` D15. The cases files were NOT regenerated.
2. The legacy test block is renamed ("regression snapshot of the legacy cases ... no longer prototype parity") and the `_note` of `recommend.legacy.cases.json` now says the expected values were regenerated from the current engine (only that string changed). `DECISION_LOG.md` D16: C6 parity can no longer be shown with the 24-question test.
3. `docs/TRACK_CATALOG.md`: Machine Learning coding level 60 and vector [3,5,3,1,1,0] (list line, vector table row, a short note). The older STATE.md paragraph that said Radar left the menu is corrected.
4. Admin: `useAdminStatus()` returns loading, admin or not-admin, so the page shows "Checking your access..." while waiting. The form lists all failures at once through the new `checkOpportunity()` (the empty-id message no longer starts with ": "; the Radar's own list keeps one reason per row and labels an empty id `#0`). Admin entry also in the mobile bottom bar, for admins only. The `is_admin` answer is asked once per user per page session (`src/lib/adminCache.ts`, shared by every component, cleared on sign-out; a failed question is not cached).
5. `src/test/admin-rpc.test.tsx` goes through the real `supabase.rpc('is_admin')` call of the hook with a fake client (no override): one call for two components, loading then admin, not-admin, cache across mounts, failure not cached, signed-out asks nothing, admin screen loading state. `docs/SUPABASE_SETUP.md` notes that the `card_progress` grant was checked by hand on the real project (stated by the owner; I did not check it).
6. Removed from `AppProvider` and the context: the sample opportunity list, the `opp` filters and `setOpp`, `today`, and the `now` and `opportunities` props; deleted `src/data/opportunities.ts`, `src/lib/opportunities.ts`, `src/lib/opportunities.test.ts` and the M2 `Opportunity` types; the test helper no longer takes them. Migration `0004_saved_opportunities_fk.sql`: removes orphan saved rows, adds the foreign key to `opportunities(id)` on delete cascade, and an index. Empty header cells in the admin table and the compare table now hold a visually hidden label; the two date columns are `nowrap`.
7. `recommend()` throws a clear error for an empty answers array, an answer that is not an integer in range, and more answers than questions. The old test that expected `recommend([])` to work was replaced by tests for the new errors.
- Not run: `npm run typecheck`, `build`, `lint`, `test`, the migrations, anything against a real database. All new and changed tests are unexecuted.

## v11 fix pass 4 (v12)
Nothing was run (no npm, no network); files were edited only.
1. `passion-test.test.tsx`: the compare-view test now expects 4 `th[scope="col"]` (3 tracks + the hidden corner label) and, through a small `trackHeaders()` helper that ignores the corner cell, 3 track headers; the results-page test expects 3 track headers through the same helper. The header change in `TrackCompare.tsx` was not reverted.
2. Radar on a phone: inside `.mz-filters` every select, input and textarea is `width: 100%; min-width: 0; max-width: 100%`, labels may shrink, and under 700px the filter form is a single-column grid; `.mz .row` wraps and `.mz .pn` breaks long words. Not measured in a browser.
3. Admin list: the table lost the `cmp-table` class (which is hidden under 700px). It sits in a horizontally scrollable wrapper and now has the columns title, id, organization, type, country, deadline, last checked and actions. Under 700px each row becomes a card with the label in front of each value and Edit and Delete at the bottom. New text key `adminColId`. Not tried at 390px in a browser.
4. `vercel.json` at the repo root with the SPA rewrite (same content as given, pretty-printed); no build settings were added, so the output stays Vite's default `dist`.
5. Leftovers: the legacy test case name now reads "matches the regression snapshot of the current engine for $name"; the old Labs menu sentence in this file is rewritten to describe the current menu.

## v13 fix pass 5 (v12 + first pass + second pass, run with npm)
This pass is the first one that was actually run: `npm install`, `npx tsc -b`, `npm test`, `npx vite build`, plus `node scripts/build-check.mjs`. Numbers below are real output, not estimates.

**Result: 250 tests in 16 files pass; `tsc -b` clean; `vite build` succeeds only with `--minify false`.**
The default minified build dies with `Bus error` (exit 135) after ~148 modules on this machine (about 1 GB RAM, 1 core): the minifier runs out of memory. The same source bundles fine unminified, so the code is valid and the production minified build was NOT verified here.

### First pass, 11 items
1. Root URL: `AppRoutes` sends `/` to Home. A signed-out visitor never lands on Opportunities. `routing.test.tsx` asserts it.
2. Arabic coverage: see C below (the two lists overlap).
3. Phase label: `numOf()` in `PathPage` labels only genuine prerequisite phases; numbered phases show their number and named phases their name. `src/data/master/displayNames.ts` holds Arabic names for all 77 phases that had none and for the six tracks.
4. Roadmap: removed from the side menu and the bottom bar, both routes blocked with a not-found page, `src/pages/Roadmap.tsx` deleted, `src/test/progress.test.tsx` deleted with it.
5. Passion test 24 to 12: `QUESTIONS` cut to the 12 original indices 0,1,4,6,7,8,13,16,17,18,20,21. Scoring, weights, track vectors and the engine untouched; `recommend.catalog.cases.json` and `recommend.legacy.cases.json` regenerated. Distribution over random sheets: mobile 41.0%, sw 33.6%, data 28.9%, web 25.8%, cloud 21.4%, net 18.9%, ai 16.8%, ds 15.2%, pentest 12.4%, soc 11.7%, sec 10.9%, devops 10.4%, ml 8.6%, uiux 6.1%, video 5.8%, dm 5.2%, cc 4.4%, mg 3.0%, gd 1.8%. All 19 tracks reachable; no collapse toward one set.
6. Responsive pass: 44px targets, tables to cards, single-column rows, sticky dialog close, no fixed-width overflow (appended rules in `src/styles/index.css`). NOT checked in a browser at 390px or 1280px; jsdom has no layout, so this is code only.
7. XP and achievements: `src/lib/xpModel.ts` (card 20, lab 75, quiz 50, phase 100), `src/lib/xpRepo.ts`, `src/state/XpProvider.tsx`, bar and badges on the Dashboard. Migration `supabase/migrations/0005_xp_results_delete.sql`: `xp_events` keyed `(user_id, item)` so an item cannot be awarded twice (`onConflict ... ignoreDuplicates`), RLS scoped to `auth.uid()`, `quiz_results`, and `delete_my_account()`. Signed-out users keep device storage. The migration was not applied to a real project.
8. Privacy: `/privacy`, bilingual, linked from the footer, describes what is collected, that it lives in Supabase, who can see it, and how to delete the account (the button is on the Account page and calls `delete_my_account()`).
9. Data Analysis resources: six sources added (Excel, Power BI, SQL, Python, the Alex the Analyst bootcamp, and the pandas notes labelled free personal practice, not an official course), each attached to the card where it belongs. All six are `verification_status: candidate` with a note that the link could not be opened from this environment. Counts updated: total_sources 827, data.sources 25, data.status_sources {verified 18, partial 1, candidate 6}; `node scripts/build-check.mjs` prints "Differences vs counts: none".
10. Flutter local DB: `mobile.p3-07` names SharedPreferences and Hive and says when to use each; `mobile.p3-06` offers Hive for structured local storage.
11. Hours badge: removed from the card view.

### Second pass, items A to Q
A. Path totals: `pathCardIds`/`pathCardCount` are the one list. The tile, the page header and the progress line all read from it, so net shows 70 in all three (63 individual rows plus the 7 cards of the shared phase-0 module). Test added in `src/test/paths-and-result.test.tsx`.
B. Saved result: `src/lib/resultModel.ts` and `src/state/useSavedResult.ts` keep the result in the account when signed in and on the device otherwise; `Results` renders the saved result instead of redirecting. Test added (finish, unmount, open `/results`, same three tracks).
C. Arabic: every fixed label translated (`mzText.ts`, `displayNames.ts`), the radar track filter and the path and track labels are Arabic, and a card whose body is English-only shows a note at the top in Arabic mode. The 484 card bodies themselves are still English (see the list at the end).
D. Home: the orphan "Optional. You can explore freely without it." is rewritten (`opt`) in both languages.
E. The internal gap-record note is gone from `pathsSummary`.
F. Sign-up and device wording now match the real behaviour: the account saves progress, and signed out it stays on this device.
G. Radar on a phone: filters collapse behind a toggle so results start on the first screen, loading has a retry, a filtered-empty result has a message and a reset, the "saved only" control is a styled 44px checkbox, and selects and actions are 44px.
H. Details dialog: close control at the top, background scroll locked while it is open.
I. The Passion test is in the bottom bar as well as the side menu.
J. Navigation is real links with `href` and `aria-current`; unknown routes render a not-found page.
K. Source titles, channels and instructors are isolated (`dir="auto"`, `bdi`).
L. Arabic plurals for hours ("3 ساعات"); the MASAR pages use one register (Egyptian) in the Arabic copy.
M. Accessibility: h2 on cards instead of jumping to h3, stat values are no longer headings, the language switch has an accessible name, `aria-current` on the active item, one 3px focus ring everywhere, and only one menu is in the page at a time (the duplicate zero-sized navigation is gone).
N. Performance: every screen is its own lazily loaded route chunk; `vercel.json` serves `/assets` immutable and `index.html` no-cache; fonts cut from four families to two with a non-blocking load. The master data chunk is still large (2.65 MB raw, 351 KB gzip).
O. `net.f01`: the duplicate `(03, 04)` lesson row is removed; `lessonRows` dedupes and falls back to the source title.
P. Dates are formatted per locale (`src/lib/dates.ts`).
Q. Card completion: the three controls are a `fieldset` with a legend, stacked, 44px targets.

### Not done, and why
- `npm run build` cannot complete here: the minifier bus-errors (see the top of this section). `tsc -b` is clean and `vite build --minify false` succeeds.
- The 484 card bodies are still English in Arabic mode. Translating them is a separate pass; the fixed labels are translated and each English-only card carries a note.
- The five YouTube playlists and the pandas notes link were not opened from here (the fetch returned no readable content), so they are `candidate`.
- Migration 0005 was not applied to a real Supabase project, so the RLS policies, the grants and `delete_my_account()` are unexecuted.
- Nothing was verified in a browser: no 390px or 1280px visual check, no keyboard or screen-reader run. The tests are jsdom only.
- An unknown route shows the not-found page, but the hosting rewrite still answers HTTP 200; a real 404 status needs server-side handling.

## v15 fix pass 6: full Arabic card bodies and English project briefs (run with npm)
Numbers are real output. `npm test` 253 tests in 17 files pass, `tsc -b` clean, `node scripts/build-check.mjs` prints "Differences vs counts: none". `npm run build` still exits 135 with Bus error at the minifier (this machine); `vite build --minify false` exits 0.

### Arabic card bodies
Every reader-facing body field now has Arabic beside the English. The English is untouched: the Arabic lives in `*_ar` fields, and `CardView` reads the Arabic when the reader is in Arabic mode and falls back to the English only where no Arabic exists.
- 153 cards received new Arabic text: 144 `practical_lab.description_ar`, 142 `completion_criterion_ar`, 133 `assessment_ar`. The other 331 cards already had Arabic in those fields in the source file.
- 208 source-note lines (`arabic_primary.text_ar`, `english_alternative.text_ar`, `official_documentation.text_ar`, `lab_resources.text_ar`, `additional_resources.text_ar`), so "Jeremy's IT Lab (candidate; v1.1 era, not opened)" and the blueprint lines are Arabic too.
- The cost box was still English inside Arabic cards and is now translated: 120 lines (`estimated_cost_before_start_ar`, `free_route_gives_up_ar`, `after_lab_ar`, `secrets_rule_ar`, `optional_paid_variant_ar`) plus 24 flags (`flags_ar`, one per line).
- Translation rules applied: English technical terms stay as the term with a short Arabic explanation around them, in the same Egyptian register the rest of the app uses.
- The "this part is still English" note now appears only where a field genuinely has no Arabic; with these changes it appears nowhere. Verified in a headless browser on 40 cards across all 19 tracks (0 showed English prose or the note) and in the data on all 484.

### English project briefs
- 44 project briefs translated from the Arabic into English (`name_en`, `description_en`, `criteria_en`, `cost_note_en`). The 18 others were already written in English in the file and were left untouched.
- `/paths/<track>` shows the English brief in English mode and the Arabic one in Arabic mode. The "This project brief is written in Arabic" line is now a fallback that never appears.
- Checked in a headless browser: the Projects section of /paths/data in English mode contains 0 Arabic characters.

### Deliberately left in English
- Source titles, channel names and instructor names (they are the source's own name).
- Organisation and opportunity names, as instructed.
- Internal references that were being rendered to readers (`cloud.p2-01#azure-lab` style ids in `optional_paid_variant`, `paid_only_alternative_outside_path` in flags). Those are not sentences; the cost box now skips a value that is an internal reference or a data code instead of showing it. The data itself was not changed.

### Guards added
- `scripts/ar-status.mjs` prints, per track, how many cards still lack Arabic in each field (all zeros now).
- `src/test/arabic-bodies.test.tsx` fails the suite if a card body, source note, cost line or project brief loses its Arabic or English coverage.

## v16 (last round before handoff)

- Card bodies read in the reader's language both ways: 210 cards kept Arabic in the base fields and English in
  `*_en` (all 210 translated, `practical_lab.description_en`, `completion_criterion_en`, `assessment_en`), and
  `pick()` in CardView/CostBox now falls back in both directions instead of assuming the base field is English.
- The "This project brief is written in Arabic." note is driven by whether the shown brief actually contains Arabic
  (was driven by the presence of `description_en`), so it no longer prints on the 24 English-only briefs.
- Gap and resolution notes written in Arabic only do not print as Arabic prose on the English page; it says
  "Recorded in Arabic only in the audit file." The 74 Arabic-only gap texts and 7 Arabic-only source-note lines are
  still untranslated in the file.
- Cloud phase names filled (10 phases, en + ar), so /paths/cloud shows names instead of `cloud.phase.N`.
- Prerequisite phases no longer stack the "تمهيدي" label in front of their own name.
- A prerequisite that is a shared module shows "Net Foundation", not `shared.net-foundation`.
- `title_ar` added for sec.p0.secfound and soc.p1.fundamentals.
- /privacy dates use Latin digits in both languages (one numeral system).
- 44px tap targets: logo link, card checkboxes (`.mz-check` wrapper), phase and gap summaries, footer links.
- `.mz-bits` wraps below 700px, so /cards/ds.p1-01 measures 390/390 at 390px.

### v16 follow-up

- The project note is shown only on the English page above a brief that really is Arabic, so Arabic mode never
  prints it above an Arabic brief.
- A gap note written in Arabic is kept, quoted right-to-left under an English label, instead of being replaced by
  a pointer to the audit file.
- The card checkboxes are 44x44 tap targets with a 22px box drawn by the label, and every `details.pn>summary`
  row (rejected sources, claims audit) is 44px tall.

### v17: the gap/audit surface leaves the visitor UI

The gap and audit notes are internal build records addressed to the builder, so they no longer render anywhere a
visitor can see them. The data keeps everything: `gap.texts`, `gap.present`, `cardGap`, `levelGaps`,
`noArabicSource` and the JSON are untouched.

- CardView: no GapBox, no gap badge, no "no verified Arabic source" note.
- PathPage: no "Gaps in this path" section.
- parts.tsx: GapBox, ResolutionNote and their helper are gone; CostBox is unchanged.
- mzText: the gap strings are still in the file and now unused.
- Tests: the two gap-candidate rendering tests are removed and replaced by two that assert the surface is absent.

### v18: the review state leaves the visitor UI

Hagar does not want a visitor seeing our review state. The data keeps all of it; only the rendering changed.

- No verification-status badge anywhere (Badge component deleted): card row, source row, card page.
- No coverage label (cov_full / cov_partial / cov_none / cov_not_rated) on the card page.
- No source-note prose (english_alternative.text and friends), no raw missing-source ids, no "sources outside
  this path" panel, and no reviewer note inside the lesson list. The lesson list keeps the lesson and episode
  positions only.
- Rejected and unreachable sources never render and are not counted: `isVisibleSource` in the model layer, applied
  in CardView and in the /paths source count (827 -> 800).
- Path pages no longer print the rejected-sources or claims-audit records.
- Card ids inside recommendation prose are stripped at render time (`stripRefs` in PathPage), so
  "Real Azure version of cloud.p2-01: ..." reads "Real Azure version: ...".

### v19: two recommendation strings rewritten in the owner's words

- cloud.opt.17.reason: "Which labs are free is not stated in the source." (was "...was not confirmed (is_free unknown).")
- cloud.opt.13.name: "...6+ months hands-on recommended; 125 USD fee..." (dropped "verified")
Both in masar-master-merged.json and masar-master.json. No Arabic counterpart exists for either string.
29 printed strings still carry audit wording (listed in the v19 report); they were left for the owner to decide.

### v20: enums read as words, and the owner's rewrites

- `kind` on optional records is mapped through kindKey (paid_lab, free_lab, lab_platform, certification, course,
  video, book, docs) and anything unmapped is title-cased, so no underscore reaches a page.
- A source whose instructor is "not confirmed" or "unknown" prints no Instructor line at all.
- Hidden optional records (free status unknown, so we do not recommend them): ml.opt.01, ai.opt.01,
  devops.opt.res-killercoda. ml's optional panel is now empty and says so.
- Rewritten: cloud.p0-02 free route, pentest.p7-04 lab, the six video optional reasons, the six swdev labs and the
  eight swdev assessments, in English and in their Arabic counterparts.
- Still open for the owner: six swdev cost.optional_paid_variant strings that are Arabic-only (so the English page
  shows Arabic) and that name the field optional_outside_path; swdev.opt.13.reason names source_id.

### v21: last code round

- swdev cost.optional_paid_variant: English base + Arabic `_ar`, both rewritten, on all six cards that carry it
  (p2-01, p2-02, p2-03, p3-02, p5-03, p8-03; the owner listed five, p3-02 carries the same string).
- swdev.opt.13.reason rewritten.
- kind labels: mapped kinds stay bilingual; unmapped kinds are sentence case ("Paid software or certification"),
  and paid_or_unverified reads "Paid", free_alternate_or_unverified reads "Free alternate".
- New test: no lowercase snake_case token may appear in the text of any path page or card page.
- Content measurement for the owner: 652 printed strings still read Arabic in English mode. Source titles 373,
  source channels 129, source instructors 58, optional records 79 (names 23, reasons 35, cost notes 21),
  cc card titles 8, cc phase names 5. Labs, criteria, assessments, cost lines, flags and projects: 0.


## Round: Passion test stage 2, a delete that deletes, and the Arabic copy pass (this round)

Done:
1. Stage 2 of the Passion test (`src/data/stage2.ts`, `src/lib/stage2.ts`, `src/pages/Stage2.tsx`, route `/results/narrow`). 12 questions from the approved specification v2, four plain options each, bilingual, two per family, and only the families the three actually span are served: one family gives 2 questions, two give 4, three give 6. The counter and the opt-in copy follow the real number ("Question 3 of 4", "a few more questions"). Offered on `/results` after the three, never forced; "Keep my three" declines, "Stop here and keep my three" keeps the three and saves what was answered, and the results page offers to pick it up again at the next unanswered question. Scoring is direct credit, +1 to the option's track, only for the three; no cosine, no coding penalty, and stage 1 keeps its own result and fit index. Stage 2 always settles on exactly one track (the doctor's requirement): most points first, then the stage-1 fit index highest first, then the track's order in the catalog, so the same answers always give the same track whatever order the three arrive in. After stage 2 that track is the only result on the page: the other two are not listed and the three-way comparison is not shown, so the narrowed state cannot be mistaken for the stage-1 three. Stage 1 keeps its three cards and its comparison. The quarter-of-the-questions threshold from the earlier specification is gone: with one track always declared it decided nothing. State is saved with the result (answers, status, points next to the three): on the device, and in the account through the `s2` column from migration 0007, so another device or a cleared browser still gets the narrowed track.
2. Delete account: see `docs/DELETE_ACCOUNT.md`. New Edge Function `supabase/functions/delete-account`, new migration `0006_delete_account_hard.sql` (the SQL function now reports how many auth users it removed), new `src/lib/accountDelete.ts`. The app reports a delete only when the server confirmed it, then clears the device copies and signs out; otherwise it says nothing was deleted and keeps the session.
3. Arabic copy pass: 69 rows of the approved rewrite applied to `mzText.ts`, `locales/ar.json`, `trackProfiles.ts`, `tracks.ts` and `Privacy.tsx`, plus the 13 first-stage quiz rows applied on Hagar's later instruction (wording only: no count, weights, order or scoring changed). `src/data/content.ts` keeps every English string and every weight exactly as it was.
4. Tests: `src/lib/stage2.test.ts` (18), `src/lib/resultModel.test.ts` (6), `src/lib/accountDelete.test.ts` (7), `src/test/stage2.test.tsx` (7), and two in `src/test/preferences.test.tsx` for the language default. One existing expectation changed: `src/test/language.test.tsx` asserted the old Arabic results heading.

Checks run here: `npm install`, `npx tsc -b` clean, `npm run build` clean (one chunk-size warning that was already there), `npx vitest run` 293 passed in 21 files (was 253 in 17), `npx eslint` clean on every file this round touched. Two lint errors remain in `src/state/XpProvider.tsx`, which this round did not touch. The longer "send reset link" button was rendered with the real stylesheet at 320px and 390px: it wraps inside the button at 320px and stays on one line at 390px, with nothing clipped. The results page was rendered in headless Chrome at 390px for the narrowed and the stopped states, and the stage-2 screen in Arabic at 390px with four options and the "of 4" counter.

Not done, and why: the Edge Function was written but never deployed or run, so the delete path is unproven against a real Supabase project. The `s2` column now exists in the code and in migration 0007, and the app falls back to device-only storage until that migration is run in Supabase.

## Language default: checked, not changed

The app already opens in English on a first visit: `index.html` is `<html lang="en" dir="ltr">` and the language comes from `loadPreference('lang', SUPPORTED_LANGUAGES, 'en')` in `src/state/AppProvider.tsx`, so with nothing saved the fallback is English. The live site answers in English to a request with no saved data, and a fresh browser profile shows the English home page. A visitor who used the toggle keeps their choice, because the toggle writes `masar.lang` and the first read returns it.
So nothing was changed here. Two tests now pin both halves: a first visit is English and LTR, and a saved Arabic choice is still respected. If the site ever has to ignore a saved choice and always start in English, that contradicts keeping the visitor's choice and needs a decision first.

## Round: O*NET weights and the explainable score

What changed:
1. `src/data/tracks.ts`: the six RIASEC weights per track are now O*NET 31.0 numbers on a 0-100 scale (linear rescale of O*NET's own 1-7, `(OI - 1) / 6 x 100`, one decimal). The source URL, the method, the occupation codes and the caveat are in the file comment. Mobile Development and Software Development carry identical weights because O*NET has no mobile-occupation row; the comment says so and stage 2 separates them.
2. `src/lib/recommend.ts`: no cosine, no coding penalty. The student's six sums are normalised by their largest dimension, then for each track
   `score = sum(student_i x weight_i) / sum(weight_i) x 100`, which is the compatibility percentage. Every dimension keeps its contribution `student_i x weight_i`, and the three largest are stored with their share of the match. The explanation sentence is generated from those contributions, not from a fixed template.
3. `Recommendation` now carries `dims` (three dimensions, strongest first) and `shares`. The saved result keeps them; a result saved before this change is rebuilt from its answers when read, because its number came from a different rule.
4. Results UI: the percentage, a one-line explanation naming the strongest dimension and its share, and the three contributing dimensions with their shares as compact bars.
5. The caveat that this is a computed interest-compatibility figure, not an O*NET score and not a prediction of success, is in the code comments and here. It is deliberately NOT shown in the interface (Hagar, this round).

Measured, and worth knowing before the defence: with these weights the profiles are much closer together than the hand-authored ones, so a few tracks take most results. Over 20,000 seeded random answer sheets the top-3 shares are ds 88.6%, ml 76.7%, ai 49.1%, data 24.0%, then everything else under 16%, with web, ve and mobile at or near 0%. Every track can still reach the top 3 with the right answers (a sheet per track is in `src/test/passion-test.test.tsx`), but for a random student the result will usually be one of three data tracks. The dominance guard in that test is set to 95% and carries this note.

Rank changes on five answer sheets (old cosine engine -> new weighted sum):
- all A: sw 97, devops 89, mobile 87 -> ds 81, ml 80, devops 78
- all B: mobile 88, ai 84, ml 83 -> ds 80, ai 79, ux 79
- all C: mkt 93, cc 77, data 74 -> mkt 79, data 75, ds 73
- mixed [1,2,2,1,0,0,...]: sw 97, mobile 97, web 97 -> ds 79, ml 77, ai 75
- design-ish [2,2,1,1,0,0,2,1,1,2,0,1]: pen 97, nsec 94, data 94 -> ds 71, ml 70, ai 68

Tests that moved: the two regression snapshot files (`recommend.catalog.cases.json`, `recommend.legacy.cases.json`) were regenerated from the new engine; the range guards went from 40..97 to 0..100 and dims from 2 to 3; the two coding-penalty tests were deleted with the penalty; the ranking test now checks the order against an independently computed score; the per-track reachability patterns were re-found for the new weights; the dominance guard moved from 45% to 95% with the numbers above; the explanation assertions in `quiz.test.tsx`, `language.test.tsx` and `paths-and-result.test.tsx` now match the new sentence. 290 tests pass in 21 files (was 293; the three coding tests are gone).

## Round: option weight rebalance

The 36 option weight vectors in `src/data/content.ts` were rescaled and then adjusted by a greedy pass so that each of the six dimensions carries exactly the same total load across all 36 options: 36 points each (it was R 32, I 54, A 30, S 25, E 34, C 42). The questions, the option text, the option order and the track weights are untouched; only the numbers in `w` changed.

Effect, measured over 20,000 seeded random answer sheets: the top-3 spread widened a lot. Straight after the O*NET swap a single track (ds) took 88.6% of results and three tracks took almost all of them; now the highest is gd at 40.4%, then cc 39.7%, mg 30.0%, pen 26.6%, and every other track between 0.8% and 25%. The dominance guard in `src/test/passion-test.test.tsx` is back at 45%. All 19 tracks still reach the top 3 with a matching answer sheet, and those sheets were re-found for the new weights. The regression snapshots were regenerated.

## Round: shares over all six dimensions, and the returning student

1. `src/lib/recommend.ts`: every recommendation now carries a share for all six dimensions, and the six add up to exactly 100 (largest-remainder rounding, `sharesOf`). The three strongest are still kept in order in `dims` for the sentence. `Recommendation.shares` is therefore length 6, indexed by dimension, and `parseResult` requires that (an older row is rebuilt from its answers).
2. Results page: a labelled block ("Where the match comes from" / "التطابق جاي منين") lists all six dimensions in descending share, each with the student's own score on 0-100, the track's O*NET weight, a bar and the share. The three strongest are shown at full strength and the rest muted.
3. `src/pages/Quiz.tsx`: the Passion test page reads the same saved result the dashboard and `/results` read (`latestResult(result, saved)`). A student who already finished sees "You already finished the test", her result, "See my result" and "Retake the test". Only the retake starts again at question one; an unfinished run still resumes where it stopped.
4. Tests: the share arithmetic has its own cases (six shares, exact 100, the three kept are the three largest, rounding cases) and the returning-user case has two page tests. 294 tests pass in 21 files. Build clean, tsc clean.

## Round: the approved copy for the contribution block

The block label is "Where the match comes from" / "التطابق جاي منين", with the clarifying line "The six interest dimensions' shares of the contribution. They add up to 100%." / "نصيب كل بعد من الأبعاد الستة في المساهمة. مجموعهم 100%." under it. The explanation sentence no longer carries a percentage: "Your {{d1}}, {{d2}} and {{d3}} interests are what make this the closest fit, measured against the weights O*NET gives this occupation." / "اهتمامك بـ{{d1}} و{{d2}} و{{d3}} هو اللي خلا المسار ده أقرب واحد ليك، مقارنة بأوزان المهنة في O*NET." It names the three dimensions with their short labels (DN), which is what the sentence grammar needs, so `DN_PHRASE` was removed. The what-it-is line follows it directly, so the sentence does not repeat it.

## Round: stage 1 grows to 20 questions, and what the discrimination analysis found (this round)

Stage 1 is now 20 questions (`src/data/content.ts`), three options each, and the eight new ones are
weight-balanced with the first twelve: every one of the six dimensions still carries exactly 36 points
across all options, so the question set itself favours no dimension. They were written against the
track pairs that tied most often (net/cloud, devops/pen, net/pen, devops/net, gd/mg, ds/ml, pen/soc,
cc/mkt). The offer copy on the results page now says "the first 20", and the per-track answer patterns
in `src/test/passion-test.test.tsx` were regenerated for 20 questions.

Measured on the real data, before and after (200,000 random answer sheets each, plus an exhaustive
enumeration of all 531,441 twelve-question sheets):

| measure | 12 questions | 20 questions |
| --- | --- | --- |
| sheets where #1 and #2 show the same percentage | 38.6% | 38.9% |
| median gap between #1 and #2 | 1 point | 1 point |
| distinct ordered top-three results (200k samples) | 736 | 751 |
| distinct tracks that can come first | 17 | 17 |

So the extra eight questions do not improve discrimination, and the build does not claim they do. The
limit is not the number of items. At a fixed student vector the coverage percentage across the 19
tracks spans 0.1 points, while one fixed track spans 24 to 100 across answer sheets: the O*NET
profiles sit almost on top of each other in the direction that decides the ranking, and the display
rounds away what little is left.

What does move it, measured the same way and not shipped: ranking by profile shape (centred cosine)
instead of the coverage ratio takes display ties from 38.6% to 8.1% at 12 questions and 8.5% at 20,
with the median raw gap going from 0.65 to 6.5 points. It changes every percentage on the site, so it
is a post-defence change, not a pre-defence one. `sw` and `mobile` carry identical O*NET weights by
design, so no question set can separate them; stage 2 does.

## Round: the twelve situational items revised (v38)

Five changes to the twelve Part A items, keeping the scenarios and the balance constraint:

1. Every option names one concrete activity. The two that could be read two ways were rewritten: A4a is now "take a broken radio apart and keep trying until it works again" (repair only, not craft), and A4b is "read a whole book in one night about something you have no use for" (one activity, not a taste).
2. No option pulls towards prestige or difficulty. A3b "take the hardest piece yourself and stay up" became "take the part nobody understood and work it out alone"; A9's "hardest technical course in the list" and A10's "hard skill you can measure" are gone with the rewrites below; A8a no longer frames the decision as risking being wrong.
3. The fourth option, "مفيش واحد فيهم قريب مني" / "None of these is close to me", is now part of every item in the data, with zero weight on all six dimensions. `scoreInterest` adds nothing for it and counts it in `confidence.passedOn`, so an item answered that way is a gap in the evidence, not a negative answer. Verified by test: twelve passed items give a zero vector and `passedOn: 12`.
4. Two items measured two things at once and were split. A9 was "you have one free course, which one" (taste in courses mixed with learning style); it is now "two free hours, you want to learn something new online", with options that differ only in how you learn: do each step on your machine, read the explanation and see why, explain it to someone and check they got it. A10 was a year-long slog with a difficulty ladder; it is now "which would you keep doing for a year with nobody watching", with one activity per option and no rung for ambition.
5. Balance held: every dimension carries exactly 36 points, item totals run 15 to 20, option sums 4 to 8, dominant weights 2 to 4, two or three dimensions per option.

Measured with the same engine and the same 120,000 random sheets, old twelve preference items against the revised twelve (three scoring options drawn at random, so the fourth option is not in the comparison):

| measure | old 12 | revised 12 |
| --- | --- | --- |
| distinct ordered top-three results | 969 | 1030 |
| tracks that reach first place | 18 | 18 |
| sheets where #1 and #2 show the same percentage | 11.19% | 11.40% |
| median gap between #1 and #2 | 6 | 4 |
| gap at the 90th percentile | 27 | 20 |
| no-match | 5.82% | 4.44% |

So the revision still beats the items it replaces on distinct outcomes (1030 against 969) and holds
first-place reachability at 18 of 18, while its gaps are narrower than the previous build's (v37:
median 5, p90 22) and its ties are marginally worse than the old items'. The leader spread is flatter
than the old bank's: net 15.9, cc 15.1, ve 14.1, mkt 8.5, mg 8.4, gd 6.2, against cc 25.6, net 23.6,
mkt 10.2, ux 8.8, ve 6.1, mg 5.2. 314 tests pass in 24 files, tsc clean, build clean, eslint clean
apart from the pre-existing XpProvider error.
