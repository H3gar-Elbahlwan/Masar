# MASAR — Screen Inventory (original prototype)

Source: `masar-prototype-final.html`. Screenshot files are in `screenshots-original.zip` (same names in `screenshots-react.zip` for the React version). Desktop screenshots are 1440 px wide, mobile 390 px.

**Shell on every screen:** top bar (logo, language, theme), side navigation (desktop) or bottom navigation (mobile), toast messages.

| # | Screen | Purpose | Main sections | Important components | Navigation destinations | Screenshots |
|---|---|---|---|---|---|---|
| 1 | **Home** | Explain MASAR and offer two entry paths | Hero (tag, headline, lead, two buttons, optional note, animated route graphic); "Not everything is code" bars; "How it works" 4 panels | Hero, route graphic, code bars, panels | Start discovery → Quiz; Explore tracks → Explore | `01-home`, `18-home-arabic`, `20-home-light`, `m01-home` |
| 2 | **Explore** | Browse all tracks | Title, lead, 6 track rows (number, name, description, code bar, percentage, arrow) | Track rows | Each row → Track Detail | `02-explore`, `19-explore-arabic`, `m02-explore` |
| 3 | **Track Detail** | Understand one track | Back button; name and description; level and duration panels; coding bar; skills chips; learning path (3 stages); two buttons | Panels, chips, bar | Back → Explore; Start roadmap → Roadmap; Try the lab (Networking only) → Labs | `03-track-networking` |
| 4 | **Quiz** | Optional interest test (6 questions) | Counter and "optional" note; progress bar; question; 3 option cards; Back button from question 2 | Option cards, progress bar | Answering the last question → Results; Back → previous question | `04-quiz-q1`, `05-quiz-q4`, `m03-quiz-q1` |
| 5 | **Results** | Show the top 3 tracks | Title; three result panels (rank, track name, fit %, bar, explanation, Open track button); interest-profile panel (radar chart); guidance note; Retry | Panels, bars, radar chart | Open track → Track Detail; Retry → Quiz | `06-results` |
| 6 | **Labs catalog** | List taster labs | Title and lead; 1 available lab card (Networking: No Internet); 2 disabled "Coming soon" cards | Panels, tags | Try the lab → Lab player | `07-labs-catalog` |
| 7 | **Lab player (steps)** | Practice a scenario | Lab tag; step counter and bar; optional terminal block (step 2); question; 3 options; feedback; Next / See result | Option cards, terminal block, feedback block | Next → next step; See result → Lab result | `08-lab-step1`, `09-lab-step1-answered`, `10-lab-step2-terminal`, `11-lab-step3-answered` |
| 8 | **Lab result** | Show the score and collect a reaction | Score "n/3 ✓"; "Did you enjoy it?" chips (Yes / Somewhat / No); two buttons | Chips, panels | Start roadmap → Roadmap (Networking); Retry → restart lab | `12-lab-result` |
| 9 | **Roadmap** | Follow a learning path | Track chips (6); track name; progress counter and bar; 3 stage panels with 2 tasks each (checkbox, title, type and minutes) | Chips, task rows, progress bar | Track chip → switch track; task click → toggle done | `13-roadmap`, `14-roadmap-tasks-done`, `m04-roadmap` |
| 10 | **Opportunities (Radar)** | Find local programs | Title; search field; governorate select; type chips; list of opportunity panels (title, days-left chip, organisation, governorate, type, track); sample-data note | Input, select, chips, panels | Filters change the list | `15-opportunities-training`, `m05-opportunities` |
| 11 | **Dashboard** | Track progress | Greeting; progress ring with track name and XP; "Next step" panel with Start roadmap button; achievements list; opportunities for the current track | Progress ring, badges, panels | Start roadmap → Roadmap | `16-dashboard`, `17-dashboard-arabic`, `21-dashboard-light`, `m06-dashboard` |

**Count:** 11 screens if the Lab result is counted separately from the Lab steps (10 views in the code: the Lab view has three modes: catalog, steps, result).

## Screens that do NOT exist in the prototype
About, Login, Sign Up, Password reset, Welcome/onboarding, Learning Resources, Stage Detail, Progress history, Achievements page, Opportunity Details, Saved items, Profile, Settings, Admin screens, 404. (Planned in `FIGMA_DESIGN_HANDOFF.md` and `IMPLEMENTATION_ROADMAP.md`.)

## Direction and themes
Every screen exists in English (LTR) and Arabic (RTL), and in dark and light themes. Screenshots cover Arabic for Home, Explore and Dashboard, and light theme for Home and Dashboard.
