# MASAR — M2 Completion Report

**Milestone:** M2, completing the React migration and quality assurance.
**Status:** **Complete for the scope in the M2 brief, with the documented limitations in section 8.** Every required check passed on a clean install. Nothing below is claimed without a run behind it.
**Environment used for all checks:** Node 22.15.0, npm 10.9.2 (the owner's versions), Chromium for browser checks.
**Out of scope and not touched (as instructed):** Supabase, real authentication, database migrations, admin backend, Vercel, payments, redesign.

---

## 1. Decisions D1 to D5 (approved) are preserved and verified by automated tests
| Decision | Test that proves it | Result |
|---|---|---|
| D1 Animations do not replay on every click | Real-browser check on the production build: after two clicks on roadmap tasks the page container and panels were the **same DOM nodes** and **0** page-enter animations were running; after navigating to another screen the page-enter animation **did** run. (Not a unit test; it needs a real browser.) | Verified |
| D2 Explanation follows the current language | `quiz.test.tsx` "shows the explanation in the language that is selected NOW" | Pass; a mutation that froze the text in English made the test fail |
| D3 Retake restarts at question 1 | `quiz.test.tsx` "retaking the quiz restarts from question one" | Pass; mutation caught |
| D4 XP once per task | `progress.test.tsx` "awards XP only once per task"; stage bonus once; lab XP once | Pass; mutation caught |
| D5 Direct navigation and a proper 404 | `routing.test.tsx` (11 routes direct, 4 unknown routes, redirect) plus a real-browser run of 16 URLs on the dev server and the production build (32/32) | Pass; mutation caught |

## 2. Results of the required checks (clean copy, `npm ci`, engine-strict)
| Check | Result |
|---|---|
| `npm install` / `npm ci` | Passed (243 packages, no engine errors on Node 22.15.0) |
| `npm run typecheck` | Passed |
| `npm run lint` | Passed, no warnings |
| `npm run format:check` | Passed |
| `npm run test` | **126 tests passed, 10 files, 0 failed** (about 28 s) |
| `npm run build` | Passed: 52 modules; CSS 8.49 kB (2.69 kB gzip), JS 351.75 kB (113.83 kB gzip) |
| `npm run dev` | Server starts; 16 URLs checked in a browser: 16/16 correct, no browser errors |
| `npm run preview` (production build) | 16/16 correct, no browser errors |
| Direct navigation `/dashboard`, `/roadmap/net`, `/roadmap/web` | All load correctly on dev and production build, plus every other route in the router |
| Recommendation engine vs the approved prototype | 729 answer combinations compared, **0 differences** (re-run after the refactor) |
| Responsive (browser emulation) | 5 window sizes × English/Arabic × 11 routes = 110 page views, **0 problems** after fix (4 before) |

All commands are listed in `M2_TESTING_GUIDE.md` so you can repeat every check.

## 3. Coverage of the 19 approved tracks
**Reading guide:** *Catalog* = entry in code (`src/data/tracks.ts`) from `TRACK_CATALOG.md`. *Roadmap* = the page exists, but the **content is a placeholder** template (3 stages × 2 generic tasks, no resources) for every track. *Lab* = a taster lab exists. Content marked **draft** has not been reviewed by a specialist; Arabic text for 13 tracks was drafted in this milestone and needs a fluent reviewer.

| # | Track | URL id | Catalog entry | Explore page | Details page | Roadmap | Recommended by Discover | Lab | Status |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Software Development | `sw` | ✅ draft | ✅ | ✅ | ⚠️ placeholder | ✅ | ❌ | Catalog complete; content pending |
| 2 | Web Development | `web` | ✅ prototype values | ✅ | ✅ | ⚠️ placeholder | ✅ | ❌ | Catalog complete; content pending |
| 3 | Mobile Development | `mobile` | ✅ draft | ✅ | ✅ | ⚠️ placeholder | ✅ | ❌ | Catalog complete; content pending |
| 4 | Computer Networking | `net` | ✅ prototype values | ✅ | ✅ | ⚠️ placeholder | ✅ | ✅ "No Internet" | Only track with a lab |
| 5 | Cloud Computing | `cloud` | ✅ draft | ✅ | ✅ | ⚠️ placeholder | ✅ | ❌ | Catalog complete; content pending |
| 6 | DevOps | `devops` | ✅ draft | ✅ | ✅ | ⚠️ placeholder | ✅ | ❌ | Catalog complete; content pending |
| 7 | Network Security | `nsec` | ✅ draft | ✅ | ✅ | ⚠️ placeholder | ✅ | ❌ | New (split from Cybersecurity) |
| 8 | SOC Analysis | `soc` | ✅ draft | ✅ | ✅ | ⚠️ placeholder | ✅ | ⏳ "coming soon" card | New (split from Cybersecurity) |
| 9 | Penetration Testing | `pen` | ✅ draft | ✅ | ✅ | ⚠️ placeholder | ✅ | ❌ | New (split from Cybersecurity) |
| 10 | Data Analysis | `data` | ✅ prototype values | ✅ | ✅ | ⚠️ placeholder | ✅ | ⏳ "coming soon" card | Catalog complete; content pending |
| 11 | Data Science | `ds` | ✅ draft | ✅ | ✅ | ⚠️ placeholder | ✅ | ❌ | Catalog complete; content pending |
| 12 | Artificial Intelligence | `ai` | ✅ draft | ✅ | ✅ | ⚠️ placeholder | ✅ | ❌ | Catalog complete; content pending |
| 13 | Machine Learning | `ml` | ✅ draft | ✅ | ✅ | ⚠️ placeholder | ✅ (never ranked first, see 7.4) | ❌ | Catalog complete; content pending |
| 14 | UI/UX Design | `ux` | ✅ prototype values | ✅ | ✅ | ⚠️ placeholder | ✅ | ❌ | Catalog complete; content pending |
| 15 | Graphic Design | `gd` | ✅ draft | ✅ | ✅ | ⚠️ placeholder | ✅ (never ranked first) | ❌ | Catalog complete; content pending |
| 16 | Motion Graphics | `mg` | ✅ draft | ✅ | ✅ | ⚠️ placeholder | ✅ | ❌ | Catalog complete; content pending |
| 17 | Video Editing | `ve` | ✅ draft | ✅ | ✅ | ⚠️ placeholder | ✅ | ❌ | Catalog complete; content pending |
| 18 | Content Creation | `cc` | ✅ draft | ✅ | ✅ | ⚠️ placeholder | ✅ | ❌ | Catalog complete; content pending |
| 19 | Digital Marketing | `mkt` | ✅ prototype values | ✅ | ✅ | ⚠️ placeholder | ✅ | ❌ | Catalog complete; content pending |

**Summary:** 19 of 19 tracks present and reachable in Explore, Details, Roadmap and Discover (proved by `routing.test.tsx`, which opens all 19). 19 of 19 roadmaps are **placeholders**. 1 of 19 has a lab. No track was removed or renamed; the prototype's single "Cybersecurity" track became the three tracks of the approved catalog. Short URL ids (`net`, `web`, `data`, `ux`, `mkt`) were kept, so existing links still work; the long catalog slugs are stored for the database later.

## 4. Issues fixed in M2
| # | Fixed |
|---|---|
| 1 | Dashboard told a new guest "Welcome back" → now "Welcome" plus a guest-mode note |
| 2 | Locked achievements read "…unlocked" → names, "Locked · how to unlock" / "Unlocked" |
| 3 | "Stage complete! 🎉" shown as a locked badge → "Stage complete" with how to earn it |
| 4 | Opportunities presented invented programs under real organisation names → clearly **sample** data, neutral names, no links, flagged `sample: true` in code, labelled on screen |
| 5 | "Days left" were hard-coded numbers → computed from a deadline date; expired items disappear; nearest first |
| 6 | 6 tracks → 19-track catalog everywhere; Cybersecurity split; engine runs on all 19 |
| 7 | Visiting `/roadmap/web` or `/tracks/x` directly did not set the current track → URL now drives it |
| 8 | Roadmap task rows were mouse-only → real checkbox semantics, focusable, Space/Enter |
| 9 | Roadmap gave the impression of resources → note: sample structure, real roadmaps and resources come with the content library |
| 10 | Toast kept its old language after switching → toasts stored by key |
| 11 | Hard-coded interface strings → i18next resource files (`src/locales/en.json`, `ar.json`), parity enforced by a test |
| 12 | Language and theme reset on reload → remembered (preferences only) |
| 13 | **Explore scrolled sideways on phones** (inherited from the prototype) → fixed with an additive CSS block |
| 14 | No tests → 126 tests; engine parity and mutation-checked behavior |
| 15 | Engine bound to six tracks → takes the track list as a parameter; two fixtures (prototype parity, catalog snapshot) |

## 5. Architecture changes (small, no rewrites)
`src/data/tracks.ts` (catalog), `src/data/opportunities.ts` and `src/lib/opportunities.ts` (sample data and date logic), `src/lib/i18n.ts` + `src/locales/*.json` (i18next core), `src/lib/preferences.ts`, `src/lib/useSyncTrack.ts`, `src/state/xp.ts`, test setup and helpers. `AppProvider` accepts `now` and `opportunities` (used by tests, and later by real data). The visual layer is unchanged: the CSS diff against M1 is **0 lines removed, 17 added** (the phone fix).

## 6. Files
**Modified (20):** `package.json`, `package-lock.json`, `vite.config.ts`, `src/types.ts`, `src/styles/index.css` (additive), `src/data/content.ts`, `src/lib/recommend.ts`, `src/state/AppProvider.tsx`, `src/state/context.ts`, `src/app/Layout.tsx`, `src/components/RouteHero.tsx`, pages `Dashboard`, `Explore`, `Home`, `Labs`, `NotFound`, `Opportunities`, `Results`, `Roadmap`, `TrackDetail`.
**Created (code):** `src/data/tracks.ts`, `src/data/opportunities.ts`, `src/lib/i18n.ts`, `src/lib/opportunities.ts`, `src/lib/preferences.ts`, `src/lib/useSyncTrack.ts`, `src/state/xp.ts`, `src/locales/en.json`, `src/locales/ar.json`, `src/lib/recommend.legacy.cases.json`, `src/lib/recommend.catalog.cases.json`.
**Created (tests, 10 files):** `src/lib/recommend.test.ts`, `src/lib/opportunities.test.ts`, `src/data/catalog.test.ts`, `src/test/{setup.ts, helpers.tsx, routing, quiz, language, progress, dashboard, labs, preferences}.test.tsx`.
**Removed (replaced):** `src/data/strings.ts` (now JSON), `src/lib/recommend.cases.json` (split into the two fixtures).
**Documentation created:** `M2_AUDIT_REPORT.md`, `M2_COMPLETION_REPORT.md`, `M2_TESTING_GUIDE.md`. **Updated:** `README.md`, `DECISION_LOG.md`, `FEATURE_STATUS.md`, `TECHNICAL_ARCHITECTURE.md`, `IMPLEMENTATION_ROADMAP.md`, `TRACK_CATALOG.md`.
**New dependencies:** `i18next` (runtime); `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/dom`, `@testing-library/user-event`, `@testing-library/jest-dom` (development). `jsdom` is pinned to 29 because version 31 needs Node 22.22 or newer.

## 7. Remaining issues (honest list)
1. **Roadmaps are placeholders** for all 19 tracks (same 3 stages × 2 generic tasks); no learning resources exist, so nothing can be opened. Real content needs verified sources (`ROADMAP_CONTENT_STRATEGY.md`).
2. **Catalog content is draft**: descriptions, coding %, durations, difficulty, skills and RIASEC profiles are from `TRACK_CATALOG.md` and unreviewed; Arabic for 13 tracks is a draft translation.
3. **Only one lab** (Networking). SOC Analysis and Data Analysis show "Coming soon".
4. **The 6-question quiz is too coarse for 19 tracks.** Measured over all 729 answer sheets: all 19 tracks appear in some top 3, but only 17 can ever be ranked first (**Machine Learning and Graphic Design never are**), and the spread is very uneven (Mobile Development is first for 155 sheets, Network Security and Data Science for 4 each). Needs the expanded question bank and reviewed profiles (M9).
5. **Roadmap tab row is long**: 19 tabs wrap into about 8 rows on a phone. Works, but a category grouping or selector would read better (UX decision for M3).
6. **Accessibility is only partly done** (task rows, labels). Visible focus styling, the dimmed contrast of locked achievements, the radar's text alternative and other items belong to M3/M17 (decision C3).
7. **Unknown URLs show the 404 screen but the server answers HTTP 200** (normal for a single-page app; real 404 status needs hosting configuration in M18).
8. **No persistence of progress** (by design until the backend): a refresh resets XP and progress; the guest note says so.
9. **Not tested:** real phones/tablets, Safari, Firefox, Windows 11 itself, screen readers, Google Fonts online (screenshots used local copies of the same fonts).
10. `REQUIREMENTS.md` still does not exist (finding F1).

## 8. Limitations you should know about
- Responsive checks are **browser emulation** (Chromium window sizes), not real devices.
- "Complete" means the M2 brief is met and checks pass; it does **not** mean the product content is finished.
- The M2 changes are mine to propose: please review **D6 to D14** in `DECISION_LOG.md` (new decisions, not yet approved by the owner).

## 9. Recommended M3 scope
1. **Core accessibility** (decision C3): visible focus, `aria-live` toast, quiz as a radio group, radar text alternative, contrast of locked states, skip link, keyboard pass over every screen.
2. **TanStack Query and the data-access layer** (decision C8) with a swappable adapter, so screens read content through one interface (mock now, Supabase in M4/M5).
3. **Feature folders** (`src/features/*`) and component extraction (modal, drawer, form fields, table) in the existing visual language.
4. **Track selector UX for 19 tracks** on the Roadmap and Labs (grouping by category), without changing the visual identity.
5. **Content workstream starts in parallel:** collect and verify resources and write the first roadmaps (batch 1 in `ROADMAP_CONTENT_STRATEGY.md`).
6. Decide the open items: `REQUIREMENTS.md`, guest-mode details, quiz expansion timing, review owner for Arabic and RIASEC.

---

## Appendix: raw output of the final clean run
Run on a clean copy of the delivered project (`npm ci` first), Node 22.15.0 / npm 10.9.2. Empty lines under typecheck and lint mean no problems were reported.

```text
Node v22.15.0 / npm 10.9.2
--- npm ci ---
added 243 packages in 10s
--- typecheck ---

--- lint ---

--- format:check ---
All matched files use Prettier code style!
--- test ---
 Test Files  10 passed (10)
      Tests  126 passed (126)
   Duration  28.48s (tests 53%, environment 35%, setup 6%, import 4%, transform 2%)
--- build ---
✓ 52 modules transformed.
dist/index.html                   0.67 kB │ gzip:   0.41 kB
dist/assets/index-Uzpnw7zv.css    8.49 kB │ gzip:   2.69 kB
dist/assets/index-Ck3-5to-.js   351.75 kB │ gzip: 113.83 kB
✓ built in 293ms
```

Browser checks on the same final copy: 16 of 16 URLs correct on the dev server and 16 of 16 on the production build (no browser errors); 110 responsive page views with no problems (browser emulation).
