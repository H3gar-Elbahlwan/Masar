# Lab artifacts: what is in this folder

One page that says what each file is, which lab session it serves, and how to open it. Everything here was written against the code in `app/`: every claim names the file it comes from.

| File | What it is | Lab |
|---|---|---|
| `docs/uml/use-case.puml` | Use case diagram: guest, student, admin; the 15 use cases the code implements; one `<<include>>` from the test to the result, one `<<extend>>` from the narrowing to the result, and two `<<include>>` into Sign in | Lab 3 (use case modelling) |
| `docs/uml/class.puml` | Domain class diagram: Category, Track, Card, Module in the bundled catalog; User, Result, Recommendation, Stage2State, Opportunity, SavedOpportunity in Supabase, with the real attributes and multiplicities | Lab 3 (class modelling) |
| `docs/uml/sequence-assessment.puml` | Sequence of both stages: the quiz page, the provider, `recommend()`, the stored result, then the narrowing page, `stage2.ts` and the result page | Lab 4 (behavioural modelling) |
| `docs/uml/sequence-radar.puml` | Sequence of the radar: the page, its rules, the repository, Supabase, the details dialog, saving | Lab 4 (behavioural modelling) |
| `docs/uml/state-assessment.puml` | State of one attempt: not started, answering stage 1, scored, three shown, answering stage 2, narrowed, one shown | Lab 4 (behavioural modelling) |
| `docs/PATTERNS.md` | The design principles and patterns that are actually in the code, each with the file and symbol, plus a section naming the patterns that are not there | Lab 5 (design principles and patterns) |
| `docs/REFACTORING.md` | One real refactor: the saved-result literal written in four places, the after version, and the exact commit message | Lab 6 (refactoring) |
| `docs/TESTING.md` | The 28 Vitest files and their 233 test blocks by layer, how to run them, one test quoted with Arrange / Act / Assert, and what the suite does not cover | Lab 6 (testing) |
| `docs/TRACEABILITY.md` | The 12 backlog items with their requirement ids, the use case each produces, and what the code does today, so lab 2 connects to lab 3 | Lab 2 to lab 3 |
| `docs/uml/png/` | The same five diagrams rendered to PNG, for the report | all diagram labs |

## Opening the diagrams

- **PlantUML:** open a `.puml` file in the PlantUML extension for VS Code (or IntelliJ) and use its preview.
- **Command line:** `java -jar plantuml.jar -tpng docs/uml/*.puml` writes the PNGs next to the sources. The files in `docs/uml/png/` were produced this way with PlantUML 1.2024.7, and all five parse without an error.
- **Online:** paste a file into any PlantUML server, for example `plantuml.com/plantuml`.

## Where this folder sits

It is a drop-in at the repository root, next to `REQUIREMENTS.md`, `UML_DESIGN.md` and `TECHNICAL_ARCHITECTURE.md`. The application's own engineering documents stay where they are, in `app/docs/`. If you would rather keep every document under `app/docs/`, move this `docs/` folder there unchanged: all the paths inside are relative to the repository root, so only the "app/…" prefixes stay as they are.

## How these diagrams differ from the Mermaid ones in `UML_DESIGN.md`

The Mermaid diagrams at the repository root are the **plan**; the PlantUML here is the **implemented** system. Four differences are worth knowing before the doctor asks:

1. **The narrowing is optional.** `UML_DESIGN.md` has no stage 2. In the code it exists (`app/src/lib/stage2.ts`) and the result page offers it, so it is drawn as an `<<extend>>` of "See the result". Change that one line to `<<include>>` if the course wants it compulsory; the code does not force it.
2. **No login before the test.** `UML_DESIGN.md` draws "«precondition» Take Quiz → Login". In the code a guest can take the whole test and the result is kept on the device; an account is only needed to keep it in the account, to save opportunities there, and to delete it. The use case diagram therefore lets Guest reach the test.
3. **The class diagram is the database that exists, not the one planned.** `UML_DESIGN.md` and `app/docs/DATABASE_SCHEMA.md` describe a target schema (`quiz_questions`, `quiz_options`, `user_roadmaps`, `opportunities.governorate`, a `role` column). Migrations `0001` to `0007` implement a smaller one: `quiz_results` with `u`, `top` and `s2`, `opportunities` with `country` and `city`, and `admin_users` instead of a role column. `docs/uml/class.puml` draws what the migrations create, because that is what the code reads and writes.
4. **The result has six shares, and they add up to 100.** `UML_DESIGN.md` gives `QuizResult` six separate integers and a Holland code. The implementation keeps the raw vector in `u`, and each recommendation carries `shares[6]` (largest remainder, total exactly 100) and `dims[3]`. The class diagram shows the real shape.

## Two facts to keep straight when presenting

Both are stated in the diagrams themselves, in a legend or a note, so nothing is hidden:

1. **Stage 2 is adaptive in which questions it asks, not in how it scores.** It serves only the families the top three span (2, 4 or 6 questions), every choice credits exactly one of the three tracks, and the tie is broken on the stage-1 percentage and then on catalog order (`app/src/lib/stage2.ts`).
2. **The compatibility percentage is a shape similarity on 0..100, not a probability.** The shares are a share of that match and they sum to 100 (`app/src/lib/recommend.ts`).

## One thing to run first

`app/src/test/progress.test.tsx` and `app/src/test/labs.test.tsx` open `/roadmap/net` and `/labs`, and `app/src/app/AppRoutes.tsx` has no such routes; `app/src/test/routing.test.tsx` expects both of those URLs to show the 404 page. Run `npm test` in `app/` before quoting a green suite. `docs/TESTING.md` says the same in its last section.
