# MASAR — Feature Status & Technical Audit (Revision 2)

> **Revision 2.** The audit of the approved prototype (§1 to §5) is unchanged, because the prototype has not changed. New in this revision: §6 compares the prototype with the **complete-project scope** you confirmed (19 tracks, full content model, all listed features), and §7 lists what is confirmed versus recommended. **Legend:** **[Confirmed]** stated by the owner · **[Recommended]** my proposal.

**Audited artifact:** `masar-prototype-final.html` (the approved prototype). Single file, 188 lines, ~35 KB.
Earlier iterations (`masar-prototype.html`, `masar-v2-prototype.html`, `masar-v3-signature.html`) are superseded and were not audited.

**Method:** full read of the source plus an automated DOM smoke test (jsdom) that walked: quiz → results → track → roadmap → lab → dashboard → opportunities → language switch. Result: no runtime errors. **No real-device or browser visual testing was done in this audit**, so responsive and visual claims below come from reading the CSS, not from screenshots.

---

## 1. Headline findings

1. **The prototype is not a React/TypeScript project.** It is one HTML file with vanilla JavaScript. There is no build tool, router, component tree, package manifest, or test suite.
2. **Styling is hand-written CSS with custom properties** (no Tailwind, no UI kit). Animations are CSS keyframes/transitions plus one `IntersectionObserver`. Icons are inline SVG paths. There is no Framer Motion/GSAP/Lucide dependency.
3. **All state lives in one in-memory object (`S`).** Refreshing the page erases everything.
4. **All content is mock data embedded in the script**, written as `[English, Arabic]` pairs.
5. **Consequence for Phase 2:** the brief assumes a React/TS codebase to "work within". It does not exist yet, so Phase 2 must begin with a *faithful port* (CSS copied verbatim, markup 1:1, same keyframes) before any backend work. See `TECHNICAL_ARCHITECTURE.md` §5.

---

## 2. Architecture inventory (the 12 audit points)

| # | Area | Finding |
|---|---|---|
| 1 | Architecture | Single-file SPA. `render()` rebuilds `#m` via template strings; one global click handler dispatches on `data-a`/`data-v` to a single `act()` switch (14 actions). |
| 2 | Folder structure | None (one file). |
| 3 | Pages / routes | 9 views: `home`, `explore`, `track`, `quiz`, `res`, `lab` (list + player + result), `road`, `opp`, `dash`. **No URLs, no history/back-button support, no deep links.** |
| 4 | Reusable components | No component boundaries. Reusable helpers: nav item `ni()`, progress `bar()`, hero route SVG, radar SVG, ring SVG, `toast()`. |
| 5 | Styling system | CSS variables: colors (light + dark via `data-theme` and `prefers-color-scheme`), `--r` radius, `--ease`, font stacks `--fh`/`--fb`. Uses logical properties (`inset-inline-*`, `margin-inline-*`) for RTL. |
| 6 | Animation | Page-enter, progress grow, route draw + node pop, quiz slide (direction-aware for RTL), scroll reveal, radar grow, badge pop, toast. A global `prefers-reduced-motion` rule disables them. |
| 7 | State management | In-memory `S` only. No persistence. |
| 8 | Mock data | 6 tracks, 6 quiz questions × 3 options (with RIASEC weights), 1 lab (3 steps), 8 opportunities, 3 achievements. Roadmap = 3 stages × 2 tasks, **generated from the same template for every track**. |
| 9 | Interactions | Navigation, language and theme toggle, quiz answering/back, results, track open, roadmap task toggling, lab decisions with feedback, lab reflection, opportunity search/type/governorate filters. |
| 10 | Responsive | Sidebar ≥ 900 px, bottom nav below; grids collapse at 760 px. Logic reviewed from CSS only. |
| 11 | Dependencies | None at runtime except Google Fonts (CDN). |
| 12 | Functionality | See matrix below. |

---

## 3. Feature matrix

**Legend:** ✅ Implemented (client-only, mock data) · 🟡 Partial · 👁 Visual-only · ❌ Missing

| Feature | Status | Notes |
|---|---|---|
| Landing page | ✅ | Static copy. Code-percentage bars are driven by the mock track data. |
| Explore tracks | ✅ | 6 tracks, rows with code % bars. |
| Track details | 🟡 | Level, duration, code %, skills, stage titles. Missing: "what professionals do", separate tools list, opportunities list, related labs for non-networking tracks. |
| Interest quiz | ✅ | 6 questions, progress, back, animated transitions. No save/resume, no auth link. |
| Recommendation engine | ✅ | Client-side: cosine similarity − coding-affinity penalty. See §4 for caveats. |
| Results + radar chart | ✅ | Top 3 with reason text, six-axis radar. |
| Taster Labs | 🟡 | One lab (Networking, 3 steps) fully works. Two other labs are disabled placeholders (👁). |
| Roadmap | 🟡 | Task toggling and progress work. Content is generic, no real resources/links, no per-track stage names. |
| Progress & XP | 🟡 | XP rules exist (task 20, stage 100, quiz 50, lab 75). No levels, no streaks. |
| Achievements | 🟡 | 3 badges inside the dashboard. No dedicated page. |
| Local opportunities | 🟡 | Search, type chips, governorate filter. Missing: track filter UI, sorting, bookmarking, apply link. |
| Dashboard | ✅ | Progress ring, next step, badges, related opportunities (mock state). |
| English/Arabic + RTL | ✅ | Full switch. A few strings are English-only (e.g. "3 steps · ~10 min", "min" in task meta). |
| Dark/Light theme | ✅ | Toggle + system preference. |
| Sign up / Log in / Reset password | ❌ | |
| Profile & Settings | ❌ | |
| About page | ❌ | |
| Learning resources page + ratings | ❌ | Roadmap tasks show type and duration only. |
| Bookmarks | ❌ | |
| Admin dashboard | ❌ | |
| Persistence / backend | ❌ | |
| Routing / deep links | ❌ | |
| Automated tests | ❌ | Only the one-off smoke test used for this audit. |

---

## 4. Defects and technical debt found

| # | Issue | Why it matters | Fix in Phase 2 |
|---|---|---|---|
| 1 | **XP can be farmed.** Un-checking and re-checking a task awards +20 each time. | Any real progress/XP system would be exploitable. | Server-side `xp_events` with a unique key per (user, source, source_id). |
| 2 | **Recommendation reason text is stored as a finished string** in the language active at quiz time. Switching language afterwards leaves it in the old language. | Visible i18n bug. | Store reason *codes* (dimension ids, values); render text in the UI language. |
| 3 | **Lab answer keys ship inside the client bundle** (`ok` flags). | Users can read the answers. Low stakes now, wrong pattern for a real app. | Keep keys in a private table; grade through an RPC. |
| 4 | **Match % is a heuristic rescale** (clamped 40–97) of a cosine score. | Can be misread as a probability. | Document it as a relative fit index; decide on UI wording (see architecture §13). |
| 5 | **Search re-renders the whole page** on each keystroke (focus is restored manually). | Works now, will not scale. | Component state in React. |
| 6 | **Nav item is not highlighted** on `track` and `res` views. | Minor orientation gap. | Route-aware active state. |
| 7 | **Accessibility gaps:** no `:focus-visible` styling, only 2 `aria-label`s, toast is not `aria-live`, radar chart has no text alternative, quiz options are not exposed as a radio group, lime-on-paper contrast in light mode is not verified. | Keyboard/screen-reader users are under-served. | Core accessibility implementation in **M3**, audit and refinement in **M17** (decision C3). |
| 8 | **Lab list strings** ("3 steps · ~10 min") are hard-coded English. | Arabic UI inconsistency. | Move to the i18n resource files. |

---

## 5. Preservation contract (what must not change during the port)

- All CSS custom properties (colors, radius, easing, font stacks) and both themes.
- Every keyframe and transition listed in §2 row 6, including the reduced-motion rule.
- Layout rules: sidebar/bottom-nav breakpoint, grid collapse points, row-style track list, panel styling.
- Copy in both languages, and RTL behavior (logical properties, direction-aware quiz slide).
- **Acceptance check:** screenshot comparison of every screen in EN/AR × dark/light × desktop/mobile against the approved prototype before any port is accepted.

---

## 6. Gap analysis: approved prototype vs. the complete project **[Confirmed scope]**

| Area | Prototype today | Required for the complete project | Gap |
|---|---|---|---|
| **Tracks** | 6 | 19 across 6 categories (`TRACK_CATALOG.md`) | 13 more tracks; the single Cybersecurity track becomes three |
| **Track content** | Name, short description, level, duration, skills, code % | 17 content items per track (responsibilities, prerequisites, projects, roles, related paths, ...) | Most items missing; data model and authoring needed |
| **Assessment** | 6 questions | Enough to separate 19 tracks (about 15 to 20 recommended) | Question bank must grow; engine must handle many close neighbors |
| **Recommendations** | Client-side, top 3 | Server-side, reproducible, explainable | Move to a database function |
| **Roadmaps** | One generic template for every track (3 stages × 2 tasks) | Real roadmap per track, several per track where appropriate | All real content missing |
| **Learning resources** | None | Resource library with type, language, difficulty, duration, skills, stage, verification | Entire feature missing |
| **Taster Labs** | 1 lab (Networking) | Meaningful labs across tracks (1 per track is the target) | About 18 more labs |
| **Progress, XP, achievements** | In memory; XP farming bug | Persistent, idempotent | Backend and fix |
| **Opportunities** | 8 sample items | Admin-managed, verified, filterable | Real data and workflow |
| **Authentication, profiles** | None | Sign up, log in, reset password, profile | Missing |
| **Admin dashboard** | None | Content management for tracks, roadmaps, resources, quiz, labs, opportunities, users, import | Missing |
| **Bilingual content** | UI strings in pairs; short data in pairs | All content in both languages | Content translation and review |
| **Persistence, routing** | None | URLs, saved state | Missing |
| **Tests** | None | Unit, RLS, end-to-end, visual, accessibility | Missing |

### Status of every feature in the owner's list **[Confirmed list]**

| Feature | Prototype status | Phase 2 target |
|---|---|---|
| Landing Page | ✅ | Keep; data-driven bars |
| Career Track Exploration | 🟡 (6 tracks, no categories) | Categories, filters, 19 tracks |
| Track Details | 🟡 | Full 17-item template |
| RIASEC Career Assessment | ✅ (short) | Expanded, server-scored |
| Career Recommendations | ✅ (client-side) | Server-side with reason codes |
| Taster Labs | 🟡 (1) | Lab engine + labs per track |
| Interactive Scenarios | ✅ (inside the lab) | Same engine |
| Learning Roadmaps | 🟡 (generic) | Real, multiple per track |
| Learning Resources | ❌ | Library + verification |
| Progress Tracking | 🟡 (memory) | Persistent |
| Achievements | 🟡 (3, in dashboard) | Dedicated page, more badges |
| Local Opportunities | 🟡 (sample) | Real, admin-managed |
| User Profiles | ❌ | Profile + settings |
| Authentication | ❌ | Supabase Auth |
| Admin Dashboard | ❌ | Full content management |
| Arabic and English | ✅ (UI) | Content too |
| Responsive layouts | ✅ (reviewed from CSS only) | Verify on real devices |

## 7. Confirmed vs. recommended (quick reference)

**Confirmed by you:** the complete scope; the two independent workstreams; the 19-track starting list and categories; the 17 content items per track; resources must have the ten listed fields and six types; content must be data-driven and admin-manageable; no fabricated links and no false "verified"; roadmap.sh as the external reference; the Figma handoff document; revised docs plus three new ones.

**Recommended by me (needs approval):** Vite SPA; guest mode; expanded quiz and two-step recommendation; publish gate; verification workflow; content depth targets; the 6 optional extra tracks; the extra screens in the Figma handoff; independent authoring of roadmaps rather than copying any external site.

---

## 8. Status after M1 (React foundation)

**What now exists in code (Windows-ready project, verified on Node 22.15.0 and npm 10.9.2):** a Vite + React + TypeScript app with React Router 7, ESLint, Prettier, and all prototype screens ported 1:1 with the original CSS. One URL per screen, a "not found" screen, and a reference recommendation engine in TypeScript.

**Verification actually run (details in `DECISION_LOG.md`):** `npm install`, `dev`, `build`, `preview`, `lint`, `typecheck`, `format:check` all pass; 27 screenshot pairs (original vs React) compared pixel by pixel; the engine compared against the prototype on all 729 answer combinations (0 differences); 10 behavior checks.

**Unchanged and still open:** everything under "Missing" in §3 and §6 (authentication, admin, backend, 13 more tracks, resources, real roadmaps, persistence) and the items listed as open for M2/M3.

---

## 9. Status after M2

Verified in M2 (details in `M2_COMPLETION_REPORT.md`). **Legend:** ✅ implemented and tested · 🟡 partial · ❌ missing.

| Feature | Status | Notes |
|---|---|---|
| Landing, navigation, themes | ✅ | Unchanged visual identity (CSS: 0 lines removed) |
| Track catalog | 🟡 | 19 of 19 tracks in Explore, Details, Roadmap and Discover; content is **draft** |
| Track details | 🟡 | Basic template (category, level, duration, coding bar, skills, stages). The 17-item content model (responsibilities, prerequisites, projects, roles, related paths) is not shown yet |
| RIASEC quiz and recommendations | 🟡 | Works on all 19; 6 questions are too coarse (ML and Graphic Design never ranked first). Expansion planned (M9) |
| Roadmaps | 🟡 | Page and progress work for all 19; **content is a placeholder**; no resources |
| Learning resources | ❌ | Nothing to open yet (no verified resources exist) |
| Progress, XP, achievements | ✅ | Computed from real actions; once-only XP; locked/unlocked wording; in memory only |
| Taster Labs | 🟡 | 1 lab; 2 "coming soon" cards |
| Opportunities | 🟡 | Clearly **sample** data; deadlines computed; expired hidden |
| Dashboard | ✅ | Guest mode wording; consistent with state |
| English / Arabic, RTL | ✅ | i18next JSON for interface text; parity tested; preferences remembered |
| Responsive | ✅ (emulated) | 5 window sizes, English and Arabic, no sideways scrolling; real devices not tested |
| Automated tests | ✅ | 126 tests, 10 files |
| Authentication, profile, admin, backend | ❌ | Later milestones (M4 to M8) |
