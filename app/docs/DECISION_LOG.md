# MASAR — Decision Log

Format: **ID · decision · why · where it applies**. Newest decisions are added at the bottom of each section. "Owner" means the project owner.

## 1. Decisions approved by the owner (C1 to C8)

| ID | Decision | Why / effect |
|---|---|---|
| **C1** | Remove Vercel and the Supabase CLI from M1. Supabase integration belongs to **M4**. Vercel deployment belongs to **M18**. | M1 is only the frontend foundation. Applied in `IMPLEMENTATION_ROADMAP.md` (M1, M4, M18) and `TECHNICAL_ARCHITECTURE.md` §9. Nothing in the project connects to Supabase or Vercel yet |
| **C2** | The final project includes the **complete planned scope**. It is never described as a three-track MVP. Milestones are implementation order, not scope reduction. | All "MVP" wording removed from every document; `TECHNICAL_ARCHITECTURE.md` and `IMPLEMENTATION_ROADMAP.md` state the rule |
| **C3** | Core accessibility implementation belongs to **M3**. Accessibility audit and refinement belong to **M17**. | Applied in `IMPLEMENTATION_ROADMAP.md` (M3, M17) and `FEATURE_STATUS.md` |
| **C4** | One authoritative database location for the user's active learning track, planned for **M5**. | Chosen location: `user_roadmaps.is_current` (one current row per user, partial unique index). Removed `profiles.current_track` and `user_interests.is_current`. See `DATABASE_SCHEMA.md` |
| **C5** | Users can submit individual resource ratings and reviews; other users see **aggregate** ratings. Database structure and view in **M5**. | `resource_ratings` gets an optional `review`; new public view `v_resource_rating_summary` (aggregates only; the 3-rating minimum is my recommendation). See `DATABASE_SCHEMA.md` |
| **C6** | The recommendation engine's authoritative implementation is **TypeScript in M2**, with shared test cases. The SQL migration belongs to **M9**. | `src/lib/recommend.ts` plus golden cases generated from the approved prototype (`src/lib/recommend.legacy.cases.json`, 12 cases; a regression snapshot for the 19-track catalog was added in M2). The SQL port must reproduce them exactly |
| **C7** | Document the real environment: **Windows 11, Node.js v22.15.0, npm 10.9.2**. | `TECHNICAL_ARCHITECTURE.md` §16 and `README.md`. All installs and checks for M1 were run on exactly this Node and npm version |
| **C8** | TanStack Query and i18next are **deferred** to M2/M3, when needed. | Not installed in M1. i18next (core) was installed in M2; TanStack Query arrives in M3 |

## 2. Engineering decisions made during M0/M1 (please review)

| ID | Decision | Why |
|---|---|---|
| **E1** | Use **ESLint** (not the linter the Vite template now ships) and **TypeScript 6.0**. | You asked for ESLint and Prettier. The current `create-vite` template ships *oxlint* and TypeScript 7, so I replaced them |
| **E2** | Pin TypeScript to `~6.0.3`. | typescript-eslint 8.73 supports TypeScript below 6.1; version 7 would break linting |
| **E3** | Use **React Router 7.x** (`^7.18.5`), not 8.x. | Router 8 requires Node 22.22 or newer, you have 22.15.0. Revisit when Node is upgraded |
| **E4** | `.npmrc` sets `engine-strict=true`; `package.json` declares `engines.node`. | A wrong Node version fails clearly at install time |
| **E5** | The prototype's CSS is copied **verbatim** into `src/styles/index.css`. The only addition is the `@keyframes rz` block that the prototype injected from inside its results view. | Preserves the approved look exactly |
| **E6** | The prototype's own UI-string dictionary and content data were ported unchanged (`src/data/`). | Keeps wording identical. i18next and database content come later |
| **E7** | M1 and the first full port of the prototype were delivered **together**, at your instruction. M2 stays open for the items in `IMPLEMENTATION_ROADMAP.md`. | Your brief said M1 must include the migration. I did not mark M2 complete, because parts of it (i18next, a test runner, real-device checks) are not done |
| **E8** | No Git commands were run; the project folder contains no `.git`. Nothing was pushed or deployed. | Your instruction. `.gitignore` is ready for when you initialize Git |
| **E9** | Old prototype iterations were kept in `reference/prototype-archive/`, not deleted. | They are superseded but may still be useful. The approved file is in `reference/prototype-approved/` |

## 3. Deliberate deviations of the React port from the original prototype

These are the only behavioral differences I know of. **Please confirm or reject each.**

| ID | Difference | Reason |
|---|---|---|
| **D1** | Animations no longer replay on every click. The original rebuilt the whole page on each click, so the page fade-in and bar growth replayed every time. React updates in place, so the page animation now plays when you open a screen, and bars re-grow when their value changes. | A side effect of how the original was built, not a designed behavior |
| **D2** | The quiz **explanation text** is built when displayed from stored dimension codes, so it follows the current language. | Fixes the original defect where it stayed in the old language |
| **D3** | **Retaking the quiz** starts at question 1 with no old answers. | Fixes the original defect (it reopened on the last question). Verified in the original |
| **D4** | **XP is granted once per task.** Un-checking and re-checking a task does not pay again. | Fixes the original defect (XP could be farmed; verified: 50 → 90 XP in the original after toggling a task on, off, on). The "stage complete" +100 XP is still granted once in total, as in the original |
| **D5** | Small additions: one URL per screen (e.g. `/roadmap/web`), working browser back button, a minimal "404" screen, `/results` redirects to the quiz when there is no result, and the lab "enjoyed it?" answer resets on retry. | Needed for a real React app; none changes the approved look |

## 4. Findings from the documentation review (M0)

| # | Finding | Action |
|---|---|---|
| F1 | `REQUIREMENTS.md` was listed in your brief but **does not exist**. Requirements were only given in chat earlier and have since been superseded by the Foundation Revision. | **Not created.** Decision needed: write a consolidated `REQUIREMENTS.md` (recommended) or drop it from the list |
| F2 | `Masar_Case_Study.docx` does not exist under that name; the file is `NaviTech_Case_Study.docx`. | Case study updated (see F3) and delivered under its existing name |
| F3 | The case study still described a staged "first version", only 2 to 3 tracks, and a Node/Python backend. | Updated to the complete scope, 19 tracks, React/Vite/TypeScript and Supabase |
| F4 | `TECHNICAL_ARCHITECTURE.md` described a folder structure that does not match what was built. | §4 replaced with the real structure |
| F5 | The case study's title page name for the course project (Software Engineering) and supervisor were kept as you gave them. | No change |

## 5. Verification actually performed for M0/M1 (environment: Node 22.15.0, npm 10.9.2)

| Check | Result |
|---|---|
| `npm install` (with `engine-strict=true`) | Passed |
| `npm run typecheck` | Passed |
| `npm run lint` | Passed, no warnings |
| `npm run format:check` | Passed |
| `npm run build` | Passed (43 modules; CSS 8.4 kB, JS 291 kB before gzip) |
| `npm run dev` | Server started, page served |
| `npm run preview`, including deep link `/roadmap/web` | Served (HTTP 200) |
| 27 screenshot pairs, original vs React (desktop EN dark, Arabic, light, mobile) | 17 identical; the rest differ by at most 0.37% of pixels, all explained by single-pixel text rendering and a toast that was still on screen in one capture because of timing |
| Recommendation engine, all 729 answer combinations | 0 differences from the prototype |
| React behavior checks (deep link, 404, redirect, back button, retake, XP rule, search, filters, RTL switch) | All pass |

**Not tested:** Windows itself and your exact machine, Safari/Firefox, real phones, screen readers, and the page with Google Fonts loaded from the internet (screenshots used local copies of the same fonts). Please run `npm install`, `npm run dev`, `npm run build` yourself and tell me if anything differs.

## 6. Open decisions (from earlier documents, still waiting)
Guest mode; match-score wording; assessment length and two-step recommendation; content depth per track; additional optional tracks; reviewers; contacting roadmap.sh; whether to write `REQUIREMENTS.md`. Full list: `TECHNICAL_ARCHITECTURE.md` §13.

---

# M2 additions

## 7. Behavior decisions approved by the owner (D1 to D5), now verified
D1 animations do not replay on every click · D2 explanations follow the current language · D3 retaking the quiz restarts at question 1 · D4 points once per task · D5 direct routes work and unknown routes show a 404 page. Evidence is in `M2_COMPLETION_REPORT.md` section 1 (automated tests for D2 to D5, a real-browser check for D1). Each test was proven able to fail by re-introducing the bug on purpose.

## 8. New decisions made in M2 (please review and confirm)
| ID | Decision | Why |
|---|---|---|
| **D6** | Added an additive CSS block that fixes the **phone layout of Explore** (the coding bar moves under the title below 700 px). Nothing in the approved CSS was changed or removed (diff: 0 lines removed, 17 added). | A defect inherited from the prototype made the page scroll sideways on phones (441 px of content in a 390 px window) |
| **D7** | Opportunities are **sample data**: titles start with "Sample", the organisation is "Sample organization" (no real organisations), no links, `sample: true` in code, a label on both screens. Deadlines are generated relative to today so "days left" is always computed from a date; expired items are hidden; the list is sorted nearest-deadline first. | You prohibited fabricated opportunities, deadlines, organisations and links. Real data arrives in M8/M13 |
| **D8** | **Language and theme are remembered** in the browser (`localStorage`, only these two values). Progress and results are not stored. | "The selected language must remain consistent"; a refresh or direct link should not reset it. Wrapped so blocked storage never breaks the app |
| **D9** | Dashboard: greeting is **"Welcome"** with a guest-mode note; achievements show a name, **Locked/Unlocked**, and how to earn them. Toast texts (e.g. "First discovery unlocked") stay as notifications only. | The old text claimed things were unlocked while locked |
| **D10** | The **19 tracks** are in code from the draft catalog. Short ids (`net`, `web`, `data`, `ux`, `mkt` kept; new: `sw`, `mobile`, `cloud`, `devops`, `nsec`, `soc`, `pen`, `ds`, `ai`, `ml`, `gd`, `mg`, `ve`, `cc`) are used in URLs; the catalog slug is stored for the database. The old single `sec` track is retired (split into `nsec`, `soc`, `pen`). | Complete scope; existing URLs keep working |
| **D11** | Interface text uses **i18next core** with `src/locales/{en,ar}.json`; `react-i18next` is **not** used. Content (track names, quiz, labs) stays as `[English, Arabic]` pairs until it comes from the database. | The app already re-renders on language change, so the extra package adds nothing (decision C8: avoid unnecessary dependencies) |
| **D12** | Roadmap task rows became **keyboard-accessible checkboxes** (role, focus, Space/Enter). | They were clickable `div`s; leaving a mouse-only control would be a non-functional interaction. This is only a small part of the core accessibility work that decision C3 assigns to M3 |
| **D13** | The roadmap shows a note that the structure is a **sample** and that real roadmaps and resources come with the content library. | Prevents implying that resources exist when none do |
| **D14** | The recommendation engine takes the **track list as a parameter**. Two fixtures: `recommend.legacy.cases.json` (from the approved prototype, with its six original tracks) and `recommend.catalog.cases.json` (regression snapshot on the 19-track draft catalog). | Keeps decision C6 (shared test cases, TypeScript is authoritative) while the catalog grows |

## 9. Engineering decisions in M2
| ID | Decision | Why |
|---|---|---|
| **E10** | Test stack: Vitest 5, React Testing Library 16, user-event, jest-dom, jsdom **29**. | jsdom 31 requires Node 22.22 or newer; the owner has 22.15.0 (same kind of constraint as E3) |
| **E11** | Tests are written to check behavior (clicking, typing, routing), and key ones were mutation-checked (six bugs re-introduced; all caught). | Rendering alone would not catch regressions |
| **E12** | Unknown URLs show the 404 screen, but the dev/preview server answers HTTP 200 (single-page app). | Normal for this architecture; a real 404 status depends on hosting (M18) |

## 10. M2 verification summary
Clean install (`npm ci`, engine-strict) on Node 22.15.0 / npm 10.9.2: typecheck, lint, format:check passed; 126 tests passed (10 files); build passed; 16/16 URLs correct on both the dev server and the production build; engine identical to the prototype on 729 combinations; 110 responsive page views without problems (browser emulation). Details: `M2_COMPLETION_REPORT.md`.

## 11. Still open (decisions or work that did not belong to M2)
`REQUIREMENTS.md` (F1); content depth and review owners; guest-mode details when accounts arrive (what is saved on sign-up); quiz expansion timing (measured: Machine Learning and Graphic Design are never ranked first by the 6-question quiz); real roadmaps and resources; real devices testing.

## 12. Engine notes added after the Passion test (please review)
| ID | Decision | Why |
|---|---|---|
| **D15** | The displayed fit index stays the 40 to 97 whole number (clamp kept, no decimals). It **saturates at 97 by design**, so several tracks can show 97% together. The **order comes from the raw match**, never from the rounded index. | A rounded sort let catalog order decide close results. Showing decimals or regenerating cases for display reasons was considered and rejected: the number is only a readable aid |
| **D16** | **C6 parity can no longer be shown with the 24-question test.** `recommend.legacy.cases.json` was golden from the approved prototype on its six questions; its expected values were regenerated from the current engine, so it is now a regression snapshot, not proof of prototype parity. | The six questions it depended on were replaced by the Passion test, and the engine changed (raw sort, coding normalisation). To show parity again, the old six questions would have to live in a test fixture |
