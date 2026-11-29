# MASAR — M2 Audit Report

**What this is:** an audit of the project **as delivered at the end of M1**, done at the start of M2, before any M2 change.
**What was audited:** the M1 ZIP (`masar-m1-react-project.zip`), extracted fresh and installed on **Node 22.15.0 / npm 10.9.2**. I cannot see the owner's laptop, so her local copy was not inspected; her two screenshots (`/dashboard`, `/roadmap/net`) were used as additional evidence.
**Rule followed:** nothing is reported as working unless it was run. "(code)" marks findings from reading source only.
**Fixes:** every problem below was handled in M2. Section 10 says which, and `M2_COMPLETION_REPORT.md` has the results.

---

## 1. Which documents are authoritative
| Item | Authoritative copy | Duplicates (not authoritative) |
|---|---|---|
| Project documentation | `docs/` inside the project ZIP (latest) | `masar-docs/` folder and the loose `.md` files from earlier downloads; older copies in earlier ZIPs |
| Approved prototype | `reference/prototype-approved/masar-prototype-final.html` | three earlier iterations in `reference/prototype-archive/` (kept, superseded) |
| Case study | `NaviTech_Case_Study.docx` (also stored in `docs/`) | the user's brief calls it `Masar_Case_Study.docx`; same document |
| `REQUIREMENTS.md` | **does not exist** (finding F1 in `DECISION_LOG.md`) | n/a |

## 2. What was inspected
`package.json`, `package-lock.json`, `vite.config.ts`, ESLint/Prettier/TypeScript configs, all 28 files in `src/`, routing, components, state, recommendation engine, quiz, roadmaps, dashboard, Explore, Discover, Labs, Radar, translations, tests, and all project documents.

**Facts (verified by running):**
- 26 TypeScript source files (28 files in `src/` including CSS and JSON), **0 test files, no test runner installed**.
- Dependencies: react, react-dom, react-router 7.18; dev: vite 8, TypeScript 6.0, ESLint 10, Prettier 3. No i18next, no TanStack Query (decision C8).
- `npm run typecheck`, `lint`, `format:check`, `build` all passed at M1.
- Production bundle: JS 291 kB, CSS 8.4 kB (before gzip).

## 3. Answers to the dashboard questions (A1 to A8)
Each was checked in a real browser run of the M1 build (`/dashboard` on a fresh visit).

| # | Question | Finding | Verdict |
|---|---|---|---|
| A1 | Are the achievements really unlocked, or placeholders? | **Locked.** The rows have no `on` state. Their text was the *toast message* ("First discovery unlocked") reused as the badge name | Defect: misleading wording |
| A2 | Why are they dimmed? | The CSS dims every badge that is not unlocked (opacity 0.4). That is the intended "locked" look, but nothing in the text said "locked" | Design is fine; missing wording |
| A3 | Why "Stage complete!" with 0% progress? | Same cause: it is the *name* of the third badge (locked), taken from the toast text "Stage complete! 🎉" | Defect: misleading wording |
| A4 | Is progress calculated from completed tasks? | **Yes:** completed tasks of the current track ÷ 6, verified (0% on a fresh start; 17% after one task) | Correct |
| A5 | Is XP correct? | **Yes:** 0 at start; task 20, stage 100 (once), quiz 50, lab 75; duplicate XP was already blocked in M1 (D4) | Correct |
| A6 | Are opportunities real data? | **No. Static demonstration data** ("ITI – Network Administration", "Cloud & Networking Open Day"). They named real organisations (ITI, NTI, DEPI) for programs that **do not exist**, which is exactly the fabrication the owner prohibited | Defect |
| A7 | Are countdowns based on actual deadlines? | **No.** "8 days left" and "9 days left" were hard-coded numbers that never change | Defect |
| A8 | Does "Welcome back" suit a guest? | **No.** A first-time visitor was told "Welcome back". The app is guest-only (no accounts) and nothing is saved | Defect |

## 4. Track coverage finding (B)
- **Only 6 tracks existed in code** (`TRACKS` array): Networking, Cybersecurity, Data Analysis, UI/UX, Web, Digital Marketing. The 19-track catalog existed only in `TRACK_CATALOG.md`.
- The six visible roadmap tabs were therefore **the whole implemented catalog**, not a subset of 19.
- Explore (6 rows), Roadmap (6 tabs) and Discover (recommends among 6) were **consistent with each other but incomplete** against the approved scope.
- "Cybersecurity" was a single track; the catalog splits it into Network Security, SOC Analysis and Penetration Testing.
- All 19 tracks were missing from: Explore, Details, Roadmap, Discover (13 tracks) and the prototype's Cybersecurity split.

## 5. Roadmap interactions (C), verified at M1
| Item | Result at M1 |
|---|---|
| Clicking a task | Works with the mouse. **Not keyboard accessible**: the row is a plain `div` with no role, focus or key handling (verified: tag `DIV`, no `tabindex`, no `role`) |
| Opening learning resources | **Not implemented.** No resource exists and tasks have no links. The rows show "Read · 20 min" which suggests a resource but nothing opens. No fake link is present |
| Completing tasks | Works; the row marks done |
| Progress calculation | Correct (see A4) |
| XP calculation / duplicate XP | Correct; duplicates blocked (D4) |
| Switching tracks, returning | Works; each track keeps its own progress |
| Direct navigation to roadmap routes | The page opens, **but the "current track" did not follow the URL**: after landing on `/roadmap/web` and clicking Dashboard, the Dashboard showed **Networking** (verified) |

## 6. Feature status at M1
**Implemented (verified by running):** all 10 prototype screens; navigation with one URL per screen; quiz, results and radar; recommendation engine (identical to the prototype on all 729 answer combinations); roadmap tasks; labs (1); opportunities filters; dashboard; English/Arabic with RTL; dark/light theme; 404 page; deep links.
**Partially implemented:** Roadmap (generic template, no resources); Labs (1 lab, 2 placeholders); Achievements (display only, misleading text); Opportunities (sample data presented as if real); i18n (a custom dictionary, several hard-coded strings).
**Missing:** 13 of the 19 tracks; real roadmaps and resources; automated tests; i18next; keyboard access for task rows; authentication, backend, admin (planned for later milestones).

## 7. Broken interactions
1. Dashboard greeting and achievement wording (A1, A3, A8).
2. Task rows not keyboard-operable.
3. Direct visit to a roadmap or track page did not set the current track.
4. On phones (390 px and 360 px wide) the Explore page **scrolled sideways**: the coding bar was squeezed into the 24 px arrow column of the track row (a defect inherited from the approved prototype; measured width 441 px in a 390 px window).

## 8. Data consistency issues
- Opportunities: invented programs attached to real organisation names; static countdowns; no deadline concept; order not tied to deadlines.
- Track list in code (6) versus approved catalog (19); "Cybersecurity" unsplit.
- Lab placeholder cards referred to the old Cybersecurity track id.

## 9. Architectural issues
- Recommendation engine tied to the fixed 6-track list (not reusable on the catalog).
- Toast messages stored as finished text, so a visible toast kept its old language after a language switch.
- User-visible strings hard-coded in components: "3 steps · ~10 min", "min" in task details, the theme button label, the route graphic label, the 404 screen.
- UI language and theme not remembered on reload.
- Current track not derived from the URL.
- (Not changed, by design) all state is in memory; data and content live in TypeScript files until M5 to M7.

## 10. Testing gaps (at M1)
No automated tests at all. Verification relied on one-off scripts (screenshot comparison, a 729-combination engine comparison, ten behavior checks) that were not part of the project.

## 11. Recommended M2 fixes and what happened
| Recommendation | Done in M2 |
|---|---|
| Separate achievement names from toast messages; show locked/unlocked and how to unlock | Yes |
| Guest greeting and guest-mode note | Yes |
| Make opportunity data explicit sample data, no real organisations, countdown computed from deadlines, expired items hidden | Yes |
| Implement the 19-track catalog across Explore, Details, Roadmap, Discover, Dashboard | Yes (catalog is **draft** content; roadmaps are placeholders) |
| Sync current track with the URL | Yes |
| Keyboard access for task rows | Yes |
| i18next with JSON resource files; remove hard-coded strings; toast by key | Yes |
| Remember language and theme | Yes |
| Fix horizontal scroll on phones | Yes |
| Parameterise the engine; shared fixtures (decision C6) | Yes |
| Vitest and React Testing Library with behavior tests | Yes (126 tests) |
| Real roadmap content, learning resources, more labs, quiz expansion | **No** (later milestones; see completion report) |
