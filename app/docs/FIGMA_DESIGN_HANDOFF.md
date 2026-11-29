# MASAR — Figma Design Handoff

**Audience:** the designer building MASAR's UI/UX in Figma (an independent academic deliverable).
**Independence:** this document does not depend on the software implementation roadmap, and software development does not wait for Figma. The approved interactive prototype remains the visual reference for the software. Where the prototype shows a screen, it is the **source of truth**; where it does not, this document gives **proposals**.

**Legend:** **[Prototype]** exists in the approved prototype and must be matched · **[New]** not in the prototype, designed in the same visual language · **[Recommended]** my suggestion for the designer to accept or change.

---

## 1. Summary

| Item | Count |
|---|---|
| **Unique page-level screens** | **42** |
| Reusable templates inside those screens | 6 (see §3.2) |
| Modal / overlay designs | 16 |
| Languages | 2 (English LTR, Arabic RTL) |
| Breakpoints | 3 (desktop, tablet, mobile) |

Career tracks (19) **do not** count as separate screens: all use the Track Details template and the Roadmap templates.

**Frames the designer should plan [Recommended]**
- Minimum: 42 screens × 2 (desktop + mobile) = **84 frames**, English.
- Plus tablet for ~12 key screens, and **Arabic RTL for ~12 key screens** (Landing, Explore, Track Details, Assessment question, Results, Dashboard, Roadmap, Stage Detail, Lab step, Opportunities, Login, Admin Tracks List).
- Full coverage (all screens × 3 breakpoints × 2 languages) would be 252 frames; treat it as optional.

---

## 2. Navigation structure

### 2.1 Learner app
| Area | Items |
|---|---|
| **Top bar (all sizes)** | Logo/home · language switch (EN / ع) · theme toggle · account menu (Profile, Settings, Saved, Sign out) when signed in, or Log in / Sign up when not |
| **Desktop sidebar (≥ 900 px) [Prototype]** | Home · Explore · Discover (assessment) · Labs · Roadmap · Radar (Opportunities) · Dashboard. **[New / Recommended]** add **Resources** |
| **Mobile bottom bar (< 900 px) [Prototype]** | Home · Explore · Roadmap · Opportunities · Dashboard. **[Recommended]** a "More" sheet for Discover, Labs, Resources, Saved |
| **Admin area [New]** | Separate section, visible only to administrators: Overview · Tracks · Roadmaps · Resources · Quiz · Labs · Opportunities · Users · Import |

### 2.2 Site map
```
Public ─ Landing · About · Explore · Track Details · Login · Sign Up · Forgot/Reset Password · Email Confirmation
Onboarding ─ Welcome · Choose Starting Point · Assessment Intro · Question · Results
App ─ Dashboard · Roadmap · Stage Detail · Resources · Labs (Catalog · Overview · Step · Result)
      · Progress · Achievements · Opportunities (List · Details) · Saved · Profile · Settings
Admin ─ Overview · Tracks (List · Editor) · Roadmap Editor · Resources · Quiz · Labs (List · Editor)
        · Opportunities · Users · Bulk Import
System ─ Not Found · Error / Access Denied
```

---

## 3. Screen inventory

### 3.1 The 42 unique screens

**A. Public (9)**
| ID | Screen | Purpose | Status |
|---|---|---|---|
| P01 | Landing | Explain the product, show the "not everything is code" bars, how it works, two entry paths | [Prototype] |
| P02 | About MASAR | Mission, how recommendations work, honesty note ("guidance, not a verdict"), team | [New] |
| P03 | Explore Tracks | All tracks grouped by category, search, filters (category, coding level, difficulty) | [Prototype] extended |
| P04 | Track Details | **Template for every track:** intro, what professionals do, skills/tools, prerequisites, projects, related tracks, opportunities, roadmap preview, lab recommendation | [Prototype] extended |
| P05 | Log In | Email + password | [New] |
| P06 | Sign Up | Name, email, password | [New] |
| P07 | Forgot Password | Request reset link | [New] |
| P08 | Reset Password | Set a new password | [New] |
| P09 | Email Confirmation | "Check your inbox" and "Email confirmed" states | [New] |

**B. Onboarding and assessment (5)**
| ID | Screen | Purpose | Status |
|---|---|---|---|
| O01 | Welcome | First-run greeting after sign up | [New] |
| O02 | Choose Your Starting Point | Two paths: take the assessment, or explore tracks directly | [Prototype] (two CTAs on Landing) |
| O03 | Assessment Intro | Instructions, time estimate, "optional" message, privacy note | [New] |
| O04 | Assessment Question | **Template:** progress, question, 3 option cards, back; slide transition | [Prototype] |
| O05 | Assessment Results | Top 3 recommended tracks with fit and reasons, RIASEC radar, "guidance not a verdict" note | [Prototype] |

> "Recommended Career Paths" from the owner's page list is merged into O05, because separating them would duplicate content. **[Recommended]**

**C. Learning app (15)**
| ID | Screen | Purpose | Status |
|---|---|---|---|
| L01 | Dashboard | Progress ring, next step, achievements, relevant opportunities | [Prototype] |
| L02 | Roadmap Overview | Track roadmap with stages and progress; track switcher; start-point choice | [Prototype] extended |
| L03 | Stage Detail | Tasks, resources (core/optional), project, outcomes, estimated hours | [New] |
| L04 | Learning Resources | Library with search and filters (type, language, difficulty, skill, verified) | [New] |
| L05 | Taster Labs Catalog | All labs by category, status (available / coming soon) | [Prototype] extended |
| L06 | Lab Overview | Scenario intro, time, what you will practice, start | [New] |
| L07 | Lab Step | **Template:** scenario text, optional terminal block, 3 options, feedback, next | [Prototype] |
| L08 | Lab Result and Reflection | Score, explanation, "did you enjoy it?", next actions | [Prototype] |
| L09 | Learning Progress | Per-track progress, history, XP over time | [New] |
| L10 | Achievements and Badges | All badges, locked and unlocked | [New] (3 badges live inside the Dashboard in the prototype) |
| L11 | Opportunities (Radar) | Search, type chips, governorate, track filters, list | [Prototype] extended |
| L12 | Opportunity Details | Full details, eligibility, deadline, apply link, save | [New] |
| L13 | Saved Items | Bookmarked opportunities and resources | [New] |
| L14 | Profile | Name, avatar, governorate, education level, current track | [New] |
| L15 | Settings | Language, theme, password change, delete account | [New] |

**D. Admin (11) [New]**
| ID | Screen | Purpose |
|---|---|---|
| A01 | Admin Overview | Counts, items needing review, broken-link reports |
| A02 | Tracks List | Table with status, category, completeness checklist |
| A03 | Track Editor | **Template:** tabs for Basics, Skills, Responsibilities, Prerequisites, Projects, Roles, Relations, Labs |
| A04 | Roadmap Editor | Stages and tasks with drag-and-drop, attach resources, versions |
| A05 | Resources Manager | Table with filters and verification status; edit in a modal |
| A06 | Quiz Manager | Questions, options, weights |
| A07 | Labs List | All labs and their status |
| A08 | Lab Editor | Scenario builder: steps, options, correct answer, feedback |
| A09 | Opportunities Manager | Table with workflow: draft, review, published, archived; edit in a drawer |
| A10 | Users and Roles | List of users, role assignment |
| A11 | Bulk Import and Validation | Upload CSV/JSON, validation report, confirm import |

**E. System (2)**
| ID | Screen | Purpose |
|---|---|---|
| S01 | Not Found (404) | Friendly message and way back |
| S02 | Error / Access Denied | Generic failure and "you don't have access" variants |

**Total: 9 + 5 + 15 + 11 + 2 = 42 unique screens.**

### 3.2 Reusable templates (not counted as extra screens)
1. **Track Details** (P04), used by all 19 tracks.
2. **Assessment Question** (O04), used by every question.
3. **Lab Step** (L07), used by every scenario step.
4. **Track Editor** (A03), one layout with tabs.
5. **Data table** (admin lists A02, A05, A09, A10).
6. **Detail/form page** pattern shared by editors.

### 3.3 Modal and overlay designs (16)
| # | Modal / overlay | Used from |
|---|---|---|
| 1 | Save my results (guest → sign up prompt) | O05 |
| 2 | Exit assessment confirmation | O04 |
| 3 | Exit lab confirmation | L07 |
| 4 | Change starting point | L02 |
| 5 | Switch current track confirmation | L02, Explore |
| 6 | Resource quick view | L03, L04 |
| 7 | Rate a resource | L03, L04 |
| 8 | Report a broken or outdated resource | L03, L04 |
| 9 | Stage completed (celebration) | L03 |
| 10 | Achievement unlocked (celebration) | anywhere |
| 11 | Delete account confirmation | L15 |
| 12 | Sign out confirmation (optional) | account menu |
| 13 | Resource editor | A05 |
| 14 | Opportunity editor (side drawer) | A09 |
| 15 | Publish / unpublish confirmation | admin editors |
| 16 | Delete confirmation | admin |

Also design **toasts** (success, error, info) and **tooltips**.

---

## 4. User flows

1. **First visit, not sure what to choose:** Landing → Choose Starting Point → Assessment Intro → Questions → Results → Track Details → Lab → "Start roadmap" → Roadmap.
2. **Knows the track:** Landing/Explore → Track Details → Roadmap → choose starting point.
3. **Guest saves results:** Results → "Save my results" modal → Sign Up → Email Confirmation → Welcome → Dashboard.
4. **Learning loop:** Dashboard → next step → Stage Detail → open resource → mark task done → stage complete celebration → Dashboard.
5. **Taster Lab:** Labs Catalog → Lab Overview → Steps (feedback after each) → Result and Reflection → Roadmap or another lab.
6. **Opportunities:** Opportunities → filters → Opportunity Details → Apply (external) / Save → Saved.
7. **Password reset:** Log In → Forgot Password → email → Reset Password → Log In.
8. **Admin publishes content:** Tracks List → Track Editor → Roadmap Editor → Resources → verification → publish confirmation.
9. **Admin bulk import:** Bulk Import → upload → validation report → fix or confirm → Resources Manager.

---

## 5. Layout specifications

### 5.1 Grid and containers **[Prototype]**
| Item | Value |
|---|---|
| Desktop sidebar | 220 px wide, fixed, border on its inner edge |
| Top bar | ~58 px tall, sticky, border-bottom |
| Content container | max width **980 px**, centered, 20 px side padding |
| Narrow container (quiz, results, lab, roadmap) | max width **660 px** |
| Two-column grids | collapse to one column below 760 px |
| Track rows | 3 columns on mobile → 4 columns from 700 px |
| Page bottom space on mobile | ~96 px (clear of the bottom bar) |

### 5.2 Breakpoints
| Name | Width | Behavior |
|---|---|---|
| Mobile | 360 to 699 | Bottom navigation, single column |
| Tablet | 700 to 899 | Bottom navigation, two-column grids from 760 |
| Desktop | ≥ 900 | Sidebar navigation, container 980 |

**Frame sizes [Recommended]:** mobile 390 × 844, tablet 820 × 1180, desktop 1440 × 1024.

### 5.3 Desktop, tablet, mobile notes
- **Desktop:** sidebar + centered content; Admin uses wider tables (consider 1200 px content width) **[Recommended]**.
- **Tablet:** portrait uses the bottom bar (as in the prototype); landscape ≥ 900 uses the sidebar.
- **Mobile:** every CTA full-width or thumb-reachable; tables in Admin become stacked cards or horizontal scroll.
- **Landing hero:** two columns on desktop (text + animated route graphic), stacked on mobile.

---

## 6. Design tokens

### 6.1 Colors **[Prototype]**
| Token | Dark | Light | Use |
|---|---|---|---|
| `bg` | `#0A1C20` | `#F5F2EA` | Page background (with a subtle dotted grid) |
| `s1` (surface) | `#10282D` | `#FFFFFF` | Panels, nav, inputs |
| `s2` (surface 2) | `#173439` | `#EAE5D8` | Selected states, progress track, badges |
| `bd` (border) | `rgba(220,240,230,.12)` | `rgba(10,28,32,.15)` | All borders |
| `tx` (text) | `#E9F1EC` | `#0E2A2E` | Primary text |
| `mu` (muted) | `#8FA8A6` | `#566D6C` | Secondary text |
| `br` (brand lime) | `#C6F36B` | `#C6F36B` | Primary buttons, active markers |
| `brt` (brand text/accent) | `#C6F36B` | `#2F6B12` | Brand-colored text, bars, icons |
| `on` (on-brand text) | `#0A1C20` | `#0A1C20` | Text on lime |
| `co` (coral) | `#FF7A59` | `#D8502B` | Logo dot, urgent deadlines |
| `ok` (success) | `#5EE0A0` | `#1E9E6A` | Correct answers |
| `er` (error) | `#FF6B6B` | `#D44A4A` | Wrong answers, errors |

**[New] Warning color** is not defined in the approved palette. Proposal (needs approval): `#F5B74A` dark / `#B7791F` light.
Also check contrast of lime on the light background for text uses; the prototype avoids this by using `brt` (dark green) for text on light.

### 6.2 Typography **[Prototype]**
| Role | Font | Weights |
|---|---|---|
| English headings | Space Grotesk | 500, 700 |
| English body | Inter | 400, 500, 600 |
| Arabic headings | Cairo | 500, 700, 800 |
| Arabic body | IBM Plex Sans Arabic | 400, 500 |

| Style | Size / line-height | Notes |
|---|---|---|
| Display / H1 | 37 to 67 px fluid (`clamp(2.3rem, 6.5vw, 4.2rem)`) / 1.05 | Tracking −3%. Arabic: line-height 1.3, tracking 0 |
| H2 | 24 px / 1.3 | Bold |
| H3 | 17.6 px | Semibold |
| Body | 16 px / 1.7 | |
| Lead | 17.6 px | Muted |
| Small | 13.6 px | |
| Tag / label | 11.5 px, uppercase, +8% tracking | English only |
| Code / terminal | ui-monospace, 13.6 px | Always LTR |

### 6.3 Radius, spacing, elevation, motion
| Token | Value | Source |
|---|---|---|
| Radius: panels / options | 14 px | [Prototype] |
| Radius: buttons | 12 px | [Prototype] |
| Radius: chips / tags / pills | 99 px | [Prototype] |
| Radius: small controls | 8 to 10 px | [Prototype] |
| Spacing | 4-pt scale: 4, 8, 12, 16, 20, 24, 32, 48 (prototype uses 18 px panel padding, 10 px gaps) | [Recommended] normalize to the scale |
| Elevation | Flat: borders instead of shadows. Hover/active uses border color and 2 to 4 px movement | [Prototype] |
| Motion easing | `cubic-bezier(.2, .7, .2, 1)` | [Prototype] |
| Durations | page enter 450 ms · quiz slide 400 ms · scroll reveal 600 ms · progress fill 1000 ms · route draw 2400 ms | [Prototype] |
| Reduced motion | Animations are disabled when the user asks for reduced motion | [Prototype] |

---

## 7. Component inventory

| Component | States to design | Status |
|---|---|---|
| Primary button (lime) | default, hover (lifts 2 px), pressed, disabled, loading | [Prototype] |
| Ghost button | default, hover, pressed, disabled | [Prototype] |
| Chip / filter chip | default, selected (lime), hover | [Prototype] |
| Tag (small outlined label) | default | [Prototype] |
| Panel | default | [Prototype] |
| Top bar, sidebar item, bottom-nav item | default, hover, active (lime marker) | [Prototype] |
| Track row (explore list) | default, hover (slides in), focus | [Prototype] |
| Progress bar and progress ring | 0%, partial, complete | [Prototype] |
| Radar chart (6 axes) | with data | [Prototype] |
| Route hero graphic | animated | [Prototype] |
| Option card (A/B/C) | default, hover, selected, correct, incorrect, disabled | [Prototype] |
| Terminal block | default | [Prototype] |
| Feedback block | default | [Prototype] |
| Task row with checkbox | default, done, hover | [Prototype] |
| Badge | locked, unlocked | [Prototype] |
| Toast | success, info, error | [Prototype] success; others [New] |
| Text input, search input, select | default, focus, filled, error, disabled | [Prototype] basic; error states [New] |
| Tabs | default, active, disabled | [New] |
| Dropdown / account menu | closed, open | [New] |
| Modal and side drawer | open, closing | [New] |
| Tooltip | default | [New] |
| Form field with validation message | default, error, success | [New] |
| Checkbox, radio, switch | off, on, disabled | [New] |
| Data table (Admin) | default, sorted, row hover, selected, empty | [New] |
| Pagination | default, active | [New] |
| Skeleton loaders | line, card, row | [New] |
| Status badge (draft, review, published, archived, verified, stale, broken) | one per status | [New] |
| Alert / banner | info, warning, error, success | [New] |
| Avatar | image, initials | [New] |
| Stepper | steps with done/current/upcoming | [New] |

All **[New]** components must follow the same visual language: flat surfaces, thin borders, lime as the single primary accent, coral for urgency.

---

## 8. Interactive states (global)

- **Focus:** every interactive element needs a visible focus ring (the prototype has none; **[Recommended]** a 2 px lime ring with 2 px offset, `brt` in light mode).
- **Hover:** subtle lift or border change; never required to understand a control.
- **Pressed:** slight scale-down (about 97%).
- **Disabled:** 40% opacity, no hover effect.
- **Selected:** lime fill for chips and active nav, border highlight for option cards.
- **Correct / incorrect answers:** green / red border with a feedback block; **never rely on color alone** (add an icon or text label).

## 9. Empty states
| Where | Message idea |
|---|---|
| Dashboard, no track chosen | "Pick a track or take the assessment" with two buttons |
| Saved items | "Nothing saved yet" with a link to Opportunities |
| Opportunities, no results | "No matches. Try removing a filter" with a reset button |
| Resources, no results | Same pattern |
| Achievements, none unlocked | Locked badges shown with how to unlock |
| Admin tables, empty | "No items yet" with an "Add" button |
| Progress, no activity | "Complete your first task" |

## 10. Loading states
Skeleton rows for track lists, skeleton cards for dashboard panels, a skeleton for the roadmap, spinner on buttons that submit, and a quiet full-page loader only for first load. Keep layout stable (no jumping).

## 11. Error states
Form validation (inline under the field), failed save (toast with retry), network error (banner with retry), not found (S01), access denied (S02), expired session (modal asking to log in again), import validation errors (a table of row-level problems in A11).

## 12. Modal and popup specifications
- Width: 480 px desktop (640 px for editors); full-screen sheet on mobile.
- Scrim: 60% of the background color; click outside closes unless it has unsaved changes.
- Header (title + close), body, footer with the primary action on the **end** side (right in LTR, left in RTL).
- Destructive actions use the error color and ask for confirmation.
- Focus is trapped inside; `Esc` closes; focus returns to the trigger.
- Celebration modals (stage completed, achievement) are short, dismissible, and respect reduced motion.

---

## 13. Arabic (RTL) requirements

1. **Mirror the layout:** sidebar on the right, text right-aligned, progress bars fill from right to left, the quiz slide transition reverses direction, arrows `→` become `←`.
2. **Do not mirror** logos, the route illustration, charts' data order where meaning would change, media icons, or numbers. Icons that imply direction (arrows, back) do mirror.
3. **Type:** Arabic uses Cairo (headings) and IBM Plex Sans Arabic (body). Increase line-height (about 1.3 on large headings, 1.7 on body). **No letter-spacing and no uppercase styling** on Arabic.
4. **Mixed text:** English technical terms (Wireshark, SQL, Figma) stay Latin inside Arabic sentences. Check punctuation placement at direction changes.
5. **Numbers:** the prototype uses Western digits (0 to 9) in both languages. Keep consistent unless the owner decides otherwise.
6. **Terminal/code blocks** stay left-to-right and left-aligned, even in the Arabic UI.
7. **Text expansion:** Arabic strings are often shorter in characters but taller in line height; design buttons and chips to flex, not fix widths.
8. **Forms:** labels on the right, inputs flow right-to-left; email and password fields stay LTR.
9. **Radar chart** axis labels are translated; keep legible at mobile size.
10. Build each component with an **RTL variant** (Figma variables/modes help); verify at least the 12 key screens listed in §1.

## 14. Designer deliverable checklist **[Recommended]**
1. Styles and variables: colors (dark + light), typography, radius, spacing, effects.
2. Component library with all states (§7), LTR and RTL.
3. The 42 screens at desktop and mobile; tablet for key screens; RTL for key screens.
4. The 16 modals, toasts, empty, loading, and error states.
5. Clickable prototype for flows 1 to 4 (§4) at minimum.
6. A short "design decisions" page for the course submission.
