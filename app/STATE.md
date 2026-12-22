# STATE.md (M3)

Last updated: end of Stage 5 (all stages written; see the NOT VERIFIED list).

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
