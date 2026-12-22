
 MASAR — مسار

A career-discovery platform for Egyptian university students. MASAR helps a student find the technology
careers that fit their interests, see what each one asks for, and find opportunities they can act on.

**Live:** https://masar-ten-lilac.vercel.app

 What it does

- A two-stage interest assessment: 12 preference items, then an optional narrowing stage of 2, 4 or 6
  questions built only from the families of the top three results.
- A result report with six dimension shares that add up to 100, plus the top three tracks.
- 19 career tracks in 6 categories, each with a roadmap of modules and cards.
- An opportunities radar with official links and deadlines.
- Optional accounts on Supabase (save results, progress, saved opportunities, delete the account).
- Arabic and English, light and dark mode, responsive down to phone width.

 Repository layout

| Path | What it is |
| --- | --- |
| `app/` | The application: React + TypeScript + Vite, Supabase, tested with Vitest. |
| `docs/` | Design and course artifacts: architecture, database schema, UML (PlantUML), patterns, refactoring, testing, traceability. |
| `reference/` | The approved HTML prototype the app was built from. |
| `*.md` at the root | Requirements, technical architecture, decision log and the roadmap the project was planned from. |

 Run it

```bash
cd app
npm install
npm run dev      # local development
npm test         # 24 files, 314 tests
npm run build    # type-check and production build
```

`app/.env.example` lists the Supabase variables. Without them the app runs guest-only.

 Course mapping

The Software Engineering labs are applied in this project, not only described:

| Lab | Where it lives |
| --- | --- |
| 1. Git and GitHub | The commit history, the `docs/lab-artifacts` branch and pull request #1. |
| 2. Requirements and backlog | 12 backlog issues, each traced to a requirement id. |
| 3. Use case and class diagrams | `docs/uml/use-case.puml`, `docs/uml/class.puml`. |
| 4. Sequence, state and architecture | `docs/uml/sequence-*.puml`, `docs/uml/state-assessment.puml`, `TECHNICAL_ARCHITECTURE.md`. |
| 5. Design principles and patterns | `docs/PATTERNS.md`. |
| 6. Clean code and refactoring | `docs/REFACTORING.md`, ESLint and Prettier, `npm run lint`. |
| Unit testing | `app/src/**/*.test.*`, summarised in `docs/TESTING.md`. |

`docs/LAB_ARTIFACTS.md` is the one-page index, and `docs/TRACEABILITY.md` links each issue to its use case.

 Team

Hagar Elbahlwan, Somaya Nasef, and Habiba Khaled.
