# STATE.md (M3)

Last updated: end of Stage 2.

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
2. Sources a card references but that fail zero-spend (`in_path=false`, `is_free` not true, `rejected`, `unreachable`) are filtered out of the phase display by `resolveSources`. They are not replaced or hidden silently: the card keeps its gap box, and the 13 cases are listed in BUILD_REPORT. Needs your review.
3. Progress for a track = own cards + Phase 0 module cards + cards of every `shared_reference` module. Stored once at the owner, so finishing a module shows done in every track using it. Cards with `estimated_hours` null are counted in cards, excluded from hours, and reported as `hoursUnknown`.
4. Phase 0 is attached to a track through `phase_0_reference` (`shared_module`, or `owns` for net). Not duplicated per track.

## Findings to report (also in docs/BUILD_REPORT.md)
- `cloud.p0-04-lab`: `gap.present = true`, no row in `tracks[].gaps`. Not edited.
- 6 cards with `verification_status` null: cloud.p0-01, cloud.p0-04, devops.top-02-01-01, pentest.p0-01, pentest.p0-05, swdev.p4-01. Shown with no badge.
- 13 phase source references that break zero-spend: 2 unreachable (cloud.p7-02, devops.top-01-01-02) and 11 `in_path=false` (swdev, gd x3, dm x3, mg, web x2, ai). See BUILD_REPORT.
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

## Remaining
- Stage 3: RTL UI for tracks, phases, cards (card anatomy, palette tokens from the file, badges, gap/cost boxes), track page, shared module pages, "اختياري وبرا المسار", rejected sources, claims audit.
- Stage 4: login/signup/reset screens wired to `auth.ts`, progress save and sync, dashboard, account prompt at the first value moment.
- Stage 5: security screen before each attack lab, final BUILD_REPORT and final report.
