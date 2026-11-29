# MASAR — Interaction Map (original prototype)

**Status values:** **Working** (does what a user expects) · **Display only** (visible, not interactive) · **Placeholder** (looks like a control but is disabled) · **Quirk** (works, but with a known oddity).
Every control below was exercised in a real browser run, except where marked "(by code)".

## 1. Global shell
| Element | On click / interaction | Status |
|---|---|---|
| Logo | Go to Home | Working |
| Language button (`ع` / `EN`) | Switch English ↔ Arabic; page direction flips (RTL/LTR) | Working. Toast text already shown keeps its old language |
| Theme button (◐) | Switch dark ↔ light | Working |
| Side nav items (desktop) | Open Home / Explore / Discover / Labs / Roadmap / Radar / Dashboard. Labs always opens the catalog. Roadmap opens the current track | Working. Track Detail and Results leave all items unhighlighted |
| Bottom nav items (mobile) | Home / Explore / Roadmap / Radar / Dashboard | Working |
| Toast | Appears for 2.2 s on achievements and stage completion | Working |

## 2. Home
| Element | Behavior | Status |
|---|---|---|
| "Start discovery" | Open the Quiz | Working. Quirk: if a quiz was finished before, it reopens at the last question |
| "Explore tracks" | Open Explore | Working |
| Route graphic | Draws itself with animated nodes | Display only |
| Code bars, "How it works" panels | None | Display only |
| Sections scrolling into view | Fade and rise in | Working |

## 3. Explore
| Element | Behavior | Status |
|---|---|---|
| Each of 6 track rows | Sets the current track and opens its Track Detail; row slides inward on hover | Working |

## 4. Track Detail
| Element | Behavior | Status |
|---|---|---|
| Back | Return to Explore | Working |
| Level, duration, coding bar, skills chips | None | Display only |
| "Learning path" stage rows | None | Display only |
| "Start roadmap" | Open the Roadmap for this track | Working |
| "Try the lab" (Networking only) | Open Labs catalog | Working |

## 5. Quiz
| Element | Behavior | Status |
|---|---|---|
| Option A/B/C | Record the answer and move to the next question; after question 6 compute results, award "first discovery" (+50 XP, toast) and open Results | Working |
| Back | Previous question | Working |
| "Optional" text | Informational only; there is **no skip or exit button** on this screen | Incomplete |
| Question change | Cards slide in (direction follows language) | Working |

## 6. Results
| Element | Behavior | Status |
|---|---|---|
| "Open track" (×3) | Sets current track, opens Track Detail | Working |
| "Retry" | Back to Quiz | Working. Quirk: starts on the last question with old answers |
| Fit bars, explanation, radar | Display of the computed result | Display only. Quirk: explanation stays in the language active when the quiz ended |

## 7. Labs
| Element | Behavior | Status |
|---|---|---|
| "Try the lab" (Networking) | Starts the lab at step 1 | Working |
| Two "Coming soon" buttons | None | Placeholder (disabled) |
| Lab option (A/B/C) | Locks the step; marks the correct option green and a wrong choice red; shows feedback | Working |
| "Next" / "See result" | Next step / result. Finishing awards "first lab" (+75 XP, toast) | Working |
| Result chips (Yes / Somewhat / No) | Highlight the chosen reaction | Working. Quirk: choice survives retries |
| "Start roadmap" | Open Networking roadmap | Working |
| "Retry" | Restart the lab | Working |

## 8. Roadmap
| Element | Behavior | Status |
|---|---|---|
| Track chips (6) | Switch the roadmap and the current track | Working |
| Task row (6 per track) | Toggle done; updates the counter, bar, ring on the dashboard; +20 XP; completing both tasks of a stage shows a toast and awards +100 XP once | Working. Quirk: un-check and re-check pays XP again |
| Task details | Type and minutes | Display only. No links to learning resources |

## 9. Opportunities
| Element | Behavior | Status |
|---|---|---|
| Search field | Filters titles as you type (case-insensitive) | Working |
| Governorate select | Shows items for that governorate plus nationwide items | Working |
| Type chips | Filter by Internships / Training / Scholarships / Events / All | Working |
| Opportunity cards | None (days-left chip turns coral at 7 days or fewer) | Display only |
| Filters keep their values when you leave and return | | Working |

## 10. Dashboard
| Element | Behavior | Status |
|---|---|---|
| Progress ring, XP | Reflect the current track's tasks and total XP | Working |
| "Next step" + "Start roadmap" | Shows the first unfinished task; opens the roadmap | Working |
| Achievement rows | Light up when earned | Display only |
| Related opportunities | Programs for the current track | Display only |

## 11. Keyboard and accessibility behavior (by code)
Controls are real buttons, so Tab and Enter work. There is no visible focus style, the toast is not announced to screen readers, and the quiz options are not grouped as a radio group.
