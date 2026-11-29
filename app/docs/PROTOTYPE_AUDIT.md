# MASAR — Prototype Audit

**Audited file:** `masar-prototype-final.html`, the approved prototype (188 lines, 35,133 bytes). A copy is kept, byte for byte, in `reference/prototype-approved/`.
**Method:** full read of the source; the prototype was also **run in a real browser engine (Chromium)** and driven through every screen to capture screenshots (`screenshots-original.zip`), and its recommendation engine was run on all 729 possible quiz answer combinations.
**Not tested:** real phones/tablets, other browsers (Safari, Firefox), screen readers.
**Screenshot note:** the testing sandbox has no internet, so Google Fonts were served from local copies of the same four font families. Screenshots therefore show the real typography, but they were not taken on a user's machine.

---

## 1. Technical summary
| Item | Finding |
|---|---|
| Format | One self-contained HTML file: one `<style>` block, one `<script>`, no images, no external scripts |
| External dependency | Google Fonts stylesheet (Space Grotesk, Inter, Cairo, IBM Plex Sans Arabic). Without internet the page still works but falls back to default fonts |
| Rendering | `render()` rebuilds the page content with template strings; one global click handler dispatches on `data-a` / `data-v` attributes to a single `act()` switch |
| State | One in-memory object `S`. Nothing is saved (refresh resets everything) |
| Data | Mock data inside the script: 6 tracks, 6 quiz questions, 1 lab with 3 steps, 8 opportunities, a generic roadmap template, 3 badges |
| Routing | None. No URLs, no browser back button support |
| Themes | Dark (default) and light, via `data-theme` and `prefers-color-scheme` |
| Languages | English LTR and Arabic RTL, switched from the top bar |

## 2. Screens (10 views)
Home · Explore · Track Detail · Quiz · Results · Labs catalog · Lab player (3 question steps and a result screen) · Roadmap · Opportunities · Dashboard. Details in `SCREEN_INVENTORY.md`.

## 3. Navigation structure
- **Top bar (always):** logo (goes Home), language toggle, theme toggle.
- **Side navigation (desktop, 900 px and wider):** Home, Explore, Discover (quiz), Labs, Roadmap, Radar (opportunities), Dashboard.
- **Bottom navigation (below 900 px):** Home, Explore, Roadmap, Radar, Dashboard. Discover and Labs are reachable through buttons on Home, Explore and Track pages.
- **Active item** is highlighted by the current screen. Track Detail and Results highlight nothing.

## 4. Components used (by screen)
| Component | Used on |
|---|---|
| Top bar, side nav, bottom nav, toast | All screens |
| Hero with animated route graphic | Home |
| Code-percentage bar rows | Home |
| "How it works" panels | Home |
| Track rows (list) | Explore |
| Panels, chips, progress bar | Track Detail, Results, Roadmap, Opportunities |
| Option cards (A/B/C) | Quiz, Lab |
| Radar chart (6 axes) | Results |
| Terminal block, feedback block | Lab |
| Task rows with checkbox | Roadmap |
| Progress ring, badge rows | Dashboard |
| Search field, select, filter chips | Opportunities |

## 4b. Forms and user input
- **Opportunities:** a text search (filters by title as you type), a governorate dropdown, and type chips.
- **Quiz and lab:** choice buttons only.
- There are **no forms with submission, no login or sign-up, no text areas**.

## 5. Interactive behavior that works
Navigation and language/theme switching; quiz answering with back; results with explanation and radar; opening a track; roadmap task toggling with live progress; lab steps with immediate feedback and result; dashboard updating from actions (XP, badges, progress); opportunity search and filters; scroll-reveal and page animations; reduced-motion respected. Full list in `INTERACTION_MAP.md`.

## 6. Responsive behavior (read from the CSS and checked with desktop and 390 px screenshots)
| Rule | Behavior |
|---|---|
| 900 px and wider | Side navigation (220 px), content offset by the sidebar, two-column hero |
| Below 900 px | Bottom navigation, single-column hero, extra bottom space |
| 760 px and wider | Two-column grids (`g2`) |
| 700 px and wider | Track rows show a fourth column (the coding bar) |
| Arabic | Layout mirrors (logical CSS properties); the quiz slide direction reverses; hover movement on options reverses |
| Reduced motion | All animations and transitions are switched off |
Tablet (700 to 899 px) was **not screenshotted**; it follows the bottom-navigation layout by the CSS rules.

## 7. Incomplete or non-functional parts
| # | Finding |
|---|---|
| 1 | **Quiz has no skip or exit control**, although the text says it is optional. The user can only leave through the navigation |
| 2 | Two lab cards ("Cybersecurity", "Data Analysis") are disabled placeholders |
| 3 | Track Detail's "Learning path" stage rows are static (not clickable) |
| 4 | Roadmap tasks have no resource links; every track gets the same generic tasks |
| 5 | Opportunity cards are not clickable (no details, no apply link, no save) |
| 6 | Badges are display-only; there is no achievements page |
| 7 | No persistence, no authentication, no profile or settings, no admin, no resources page |
| 8 | Quirks in the prototype's behavior: retaking the quiz after finishing starts on the **last** question; toggling a task off and on awards XP again (XP can be farmed); the explanation text stays in the language used when the quiz was finished; the "enjoyed it?" answer is remembered across lab retries |
| 9 | Some strings are English-only (e.g. "3 steps · ~10 min", "min" in task details, "Stage complete" toast text is stored in the language active when shown) |
| 10 | Accessibility gaps: no visible keyboard focus style, very few ARIA labels, toast is not announced, radar chart has no text alternative, quiz options are not exposed as a radio group |

## 8. Recommendation engine check
The prototype's engine (cosine similarity minus a coding-comfort penalty, rescaled to a 40 to 97 "fit index") was run for all 729 combinations of answers (3 options × 6 questions). It is deterministic. The TypeScript engine in the React project produces identical rankings, fit values, explanations and RIASEC vectors for **all 729 combinations**.
