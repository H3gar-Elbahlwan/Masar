# MASAR

An intelligent technology career-discovery platform (graduation project, Software Engineering course).
It helps learners discover suitable tech careers, understand each field, try it through practical scenarios, follow learning roadmaps, and find local opportunities. Arabic and English, desktop and mobile.

**Status:** M0, M1 and **M2 are done**. The approved prototype is now a React app with all 19 approved tracks, tests, and English/Arabic support. It runs on mock data with no backend yet. See `docs/M2_COMPLETION_REPORT.md` for what was verified and what is still open.

**Important to know when you demo it**

- Track descriptions are **draft** content; all roadmaps are **placeholders**; there are no learning resources yet.
- Opportunities are **sample data** (marked "Sample"), not real programs.
- It is **guest mode**: progress lives only while the page is open. Only language and theme are remembered.

## What you need

| Tool    | Version used and tested                                               |
| ------- | --------------------------------------------------------------------- |
| Windows | 11                                                                    |
| Node.js | **22.15.0** (Vite itself needs 20.19+ or 22.12+; see the notes below) |
| npm     | **10.9.2**                                                            |
| Editor  | Visual Studio Code                                                    |

Check your versions in PowerShell: `node -v` and `npm -v`.
Notes: `react-router` is pinned to 7.x and `jsdom` to 29 on purpose, because the newest versions need Node 22.22 or newer (decisions E3 and E10 in `docs/DECISION_LOG.md`).

## Run it

Open the project folder in VS Code (for example `E:\Masar`), open a terminal (**Terminal → New Terminal**), then:

```powershell
npm install        # first time only: downloads the libraries
npm run dev        # starts the development server, open the address it prints (usually http://localhost:5173)
```

Stop the server with `Ctrl + C`.

## Commands

| Command                | What it does                                            |
| ---------------------- | ------------------------------------------------------- |
| `npm run dev`          | Development server with live reload                     |
| `npm run build`        | Type-checks and creates the production build in `dist/` |
| `npm run preview`      | Serves the production build locally (run `build` first) |
| `npm run lint`         | Finds code problems with ESLint                         |
| `npm run typecheck`    | Checks TypeScript types                                 |
| `npm run format`       | Formats all files with Prettier                         |
| `npm run format:check` | Checks formatting without changing files                |
| `npm run test`         | Runs all automated tests once (126 tests)               |
| `npm run test:watch`   | Re-runs tests whenever you save a file                  |

Before you finish a work session: `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build`. How to read the results and a manual checklist are in `docs/M2_TESTING_GUIDE.md`.

## Main addresses (URLs)

`/` home · `/explore` all 19 tracks · `/tracks/net` track details · `/discover` career quiz · `/results` results · `/labs` and `/labs/networking` · `/roadmap/net` roadmap (replace `net` with any track id, e.g. `web`, `pen`, `cc`) · `/opportunities` · `/dashboard`. Anything else shows a 404 page.

## Project structure

```
src/
  app/          routes and the page shell (top bar, navigation, toast)
  pages/        one file per screen
  components/   small reusable pieces (progress bar, radar chart, ring, hero graphic)
  data/         track catalog (draft), quiz, lab and roadmap template, sample opportunities
  locales/      en.json and ar.json: all interface text (i18next)
  lib/          recommendation engine, i18n, dates/deadlines, preferences, helpers
  state/        in-memory app state
  test/         test setup and helpers (tests also sit next to the code they check)
  styles/       the approved CSS, copied unchanged from the prototype
docs/           all project documentation
reference/      the approved prototype (prototype-approved/) and older versions (prototype-archive/)
```

To see the original prototype, open `reference/prototype-approved/masar-prototype-final.html` in a browser. It is the visual reference: the React version must look and behave the same.

## Languages

All interface text lives in `src/locales/en.json` and `ar.json` and must have the same keys (a test enforces this). Track names, quiz questions and lab texts are content and still sit in `src/data` as English/Arabic pairs until they come from the database. Arabic switches the page to right-to-left.

## Environment variables

Copy `.env.example` to `.env` if you need to change a value. **Never commit `.env`** (it is already ignored). Variables that start with `VITE_` are bundled into the browser code and are **public**; never put passwords or secret keys in them.

## Troubleshooting

| Problem                              | What to do                                                                                   |
| ------------------------------------ | -------------------------------------------------------------------------------------------- |
| `npm install` shows `EBADENGINE`     | Your Node version is too old. Install Node 22 LTS (22.15.0 or newer)                         |
| "Port 5173 is already in use"        | Close the other terminal running `npm run dev`, or run `npm run dev -- --port 5174`          |
| Fonts look different                 | The page loads fonts from Google Fonts and needs internet; without it default fonts are used |
| White page after `npm run build`     | Use `npm run preview`, do not open `dist/index.html` directly                                |
| A test fails after you change a text | The tests read the visible text. Update the test or the text, and re-run `npm run test`      |

## Documentation

`docs/TECHNICAL_ARCHITECTURE.md` · `DATABASE_SCHEMA.md` · `IMPLEMENTATION_ROADMAP.md` · `FEATURE_STATUS.md` · `TRACK_CATALOG.md` · `ROADMAP_CONTENT_STRATEGY.md` · `FIGMA_DESIGN_HANDOFF.md` · `PROTOTYPE_AUDIT.md` · `SCREEN_INVENTORY.md` · `INTERACTION_MAP.md` · `DECISION_LOG.md` · `M2_AUDIT_REPORT.md` · `M2_COMPLETION_REPORT.md` · `M2_TESTING_GUIDE.md`

## Rules of this project

The approved prototype is the visual source of truth; no redesign. The scope is complete (19 tracks); milestones are order, not reduction. No Supabase until M4, no deployment until M18, and nothing is pushed or deployed without the owner's approval.
