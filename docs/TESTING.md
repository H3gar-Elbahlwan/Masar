# Testing: what the Vitest files cover

The project has **28 test files and 233 `it()` blocks**, in three layers. Several blocks are `it.each`, so a run reports more than 233 results: `app/src/lib/recommend.test.ts` repeats its snapshot blocks once per case in the two JSON case files, and `app/src/test/routing.test.tsx` repeats its 404 check once per URL.

Run everything with `npm test`, which is `vitest run` (`app/package.json`). Node `^20.19.0 || >=22.12.0` (`engines` in the same file).

## How to run

```bash
cd app
npm install                 # first time only
npm test                    # vitest run, all 28 files, then exits
npm run test:watch          # vitest, re-runs on save
npx vitest run src/lib/stage2.test.ts         # one file
npx vitest run -t "serves only the families"  # one test by name
```

The setup lives in `app/vite.config.ts` (`test` block) and `app/src/test/setup.ts`:

- `environment: 'jsdom'`, so the page tests get a DOM and a `localStorage`.
- `setupFiles: ['./src/test/setup.ts']`: loads `@testing-library/jest-dom/vitest`, stubs `IntersectionObserver` and `scrollTo`, and after every test runs `cleanup()`, clears `localStorage` and resets `lang` / `dir` on the document element.
- `testTimeout: 15000` and `hookTimeout: 15000`, because a full run renders 12 items plus the narrowing through lazily loaded chunks.
- `restoreMocks: true` and `css: false`.

## Layer 1: the rules, with no DOM (`app/src/lib/*.test.ts`)

| File | Blocks | What it pins down |
|---|---|---|
| `app/src/lib/stage2.test.ts` | 18 | The 12 questions and their four options; every option credits a track in the question's own family; all 19 tracks are reachable; six families of two; **which questions are served (2, 4 or 6)**; one point per choice and only the three can score; the winner, and the tie broken on the stage-1 fit index then catalog order; a half-finished run is not complete; an answer that is not an option is ignored. |
| `app/src/lib/radar.test.ts` | 19 | `checkOpportunity` rejects each field in turn, `validateOpportunities` keeps the first reason per row, the deadline helpers, every deadline filter, fit ordering, `knownTrack`, `nearestForTrack`. |
| `app/src/lib/recommend.test.ts` | 15 | The regression snapshots in `recommend.catalog.cases.json` and `recommend.legacy.cases.json`; every dimension gets a share and **the six add up to 100**; the largest-remainder rounding still adds up to 100; the raw score wins over the rounded percentage; Machine Learning is a distinct, reachable track; the four input guards. |
| `app/src/lib/opportunities.test.ts` | 7 | The M2 sample-opportunity helpers: calendar-day counting, the open list sorted by deadline, the relative deadlines, the "last day" label. |
| `app/src/lib/accountDelete.test.ts` | 7 | The delete path: the Edge Function when it answers, the SQL function when it reports at least one row, no success from the old function that reports nothing, "not available" when neither path exists, and the device copies removed so a new account cannot inherit them. |
| `app/src/lib/opportunityForm.test.ts` | 6 | The admin form goes through the same validator as the Radar: empty optional fields left out, requirements split one per line, "no fixed deadline" as `null`, a row read back into the form. |
| `app/src/lib/resultModel.test.ts` | 6 | `parseResult` and `parseStage2`: the narrowing reads back with its points, a result saved before stage 2 still reads, a broken stage 2 drops only the narrowing, and `latestResult` never shows an old narrowing over a newer run. |
| `app/src/lib/opportunitiesRepo.test.ts` | 5 | `memoryStore` honours the table contract; `toRow` writes explicit `null`s; `supabaseStore` calls `select`, `upsert ... on conflict id`, `delete` and `eq` in the right order through a hand-written fake client. |
| `app/src/lib/resultRow.test.ts` | 5 | The account copy: the row with `s2`, the fallback row without it, and the read that falls back when the column is missing. |

## Layer 2: data and catalog (`app/src/data`, `app/src/test/*.test.ts`)

| File | Blocks | What it pins down |
|---|---|---|
| `app/src/test/bank.test.ts` | 8 | The item bank: twelve interest items and eight task items with stable unique ids, the same total weight on every dimension, comparable item mass, the fourth "none of these" option scoring nothing, bilingual text, and every task option pointing at a real track inside its own cluster. |
| `app/src/data/catalog.test.ts` | 6 | Exactly the 19 approved tracks in order, unique ids and slugs, the 6 categories split, complete data in both languages, and the English and Arabic interface files having the same keys and placeholders. |
| `app/src/data/master/readable.test.ts` | 5 | `readableText` / `readableCandidate` turn the master's object-shaped fields into text, so a page can never print `[object Object]`. |
| `app/src/test/assess.test.ts` | 6 | The unwired second engine: interest scoring, the confidence level, and the part-B reorder window. |

## Layer 3: screens and routes (`app/src/test/*.test.tsx`, jsdom + React Testing Library)

These render the real app through `app/src/test/helpers.tsx` (`renderApp`, `answerQuiz`, `clickNav`, `firstHeading`), so they walk routes and read the DOM the way a person would.

| File | Blocks | What it pins down |
|---|---|---|
| `app/src/test/passion-test.test.tsx` | 18 | The 12-item structure, no track name inside an item, one answer pattern per track, the profile card and the compare view, the seeded guard that no track takes more than 45% of the top 3. |
| `app/src/test/masar-pages.test.tsx` | 16 | Every master card renders, the path page and first card of all 19 paths, the gaps line, the navigation, the 13 radar items with an https official link. |
| `app/src/test/routing.test.tsx` | 14 | Every route reachable by direct URL, the root URL landing on Home, `/results` without a result redirecting to the test, all 19 tracks reachable and consistent between Explore and the details page, menu items rendered as real links with `aria-current`, and the 404 page for `/roadmap`, `/labs` and other retired URLs. |
| `app/src/test/quiz.test.tsx` | 9 | A full run to the top 3 with the six shares and the radar, Back, Retake, the saved result shown on return instead of an empty test, resuming an unfinished run, each recommended track opening its page, and the explanation following the language selected now (decision D2). |
| `app/src/test/dashboard.test.tsx` | 9 | The M2 dashboard screen: greeting, achievements, progress ring, sample opportunities. |
| `app/src/test/stage2.test.tsx` | 8 | The narrowing end to end: offered after the three, declining keeps the three, only scorable questions asked, six questions when three families are spanned, stop partway and resume, one card after narrowing, the tie, the narrowing after a reload. |
| `app/src/test/admin-opportunities.test.tsx` | 8 | The admin screen lists, adds, edits and deletes through the store, shows every validation failure at once, refuses a duplicate id. |
| `app/src/test/language.test.tsx` | 7 | English to Arabic and back, `dir` and `lang`, the main screens translated, the chosen language kept while navigating. |
| `app/src/test/preferences.test.tsx` | 7 | Language and theme survive a reload, an unsupported stored value falls back. |
| `app/src/test/admin-rpc.test.tsx` | 6 | `useAdminStatus` through the real `supabase.rpc('is_admin')` call with a fake client: one call for two components, loading then admin, not-admin, the cache across mounts, a failure not cached. |
| `app/src/test/radar-dialog.test.tsx` | 4 | The details dialog: opens with every field labelled, focus moves inside, Escape closes and returns focus, Tab stays inside. |
| `app/src/test/labs.test.tsx` | 4 | The M2 taster-lab player: the three steps, the feedback, the reflection. |
| `app/src/test/progress.test.tsx` | 4 | The M2 roadmap task rows: completing a task moves the counter, finishing both tasks of a stage shows the toast, each track keeps its own progress, and the rows work from the keyboard. |
| `app/src/test/paths-and-result.test.tsx` | 3 | Path totals agree with the cards listed, and the saved result survives a reload. |
| `app/src/test/arabic-bodies.test.tsx` | 3 | Every practical lab, completion criterion and assessment has Arabic text, and every Arabic project brief has an English version. |

## Arrange / Act / Assert, quoted from the code

`app/src/lib/stage2.test.ts:70-76`, verbatim:

```ts
it('serves only the families the three span: two questions for one, four for two, six for three', () => {
  expect(stage2Families(['web', 'sw', 'mobile'])).toEqual(['programming'])   // Act, Assert: one family
  expect(stage2QuestionsFor(['web', 'sw', 'mobile'])).toHaveLength(2)        // Act, Assert: 2 questions
  expect(stage2QuestionsFor(['web', 'sw', 'net'])).toHaveLength(4)           // Act, Assert: 4 questions
  expect(stage2QuestionsFor(['web', 'net', 'data'])).toHaveLength(6)         // Act, Assert: 6 questions
})
```

The Arrange half is the argument itself: three real track ids, chosen so the three span one, two and then three of the six families. There is no mock and no fixture file, because `stage2QuestionsFor` is a pure function over the catalog. That is the point of keeping the rules in `app/src/lib`: the narrowing rule is tested by passing three ids, not by clicking through a page.

For a test where the Arrange half needs a fixture, `app/src/test/radar-dialog.test.tsx:17-21` builds one in a helper (`setup()`: a typed `Opportunity`, a `MemoryRouter`, the real `AppProvider`, and a fixed `today` so a deadline never drifts), and each test then only acts and asserts.

## What the suite does not cover

- **The database.** No test runs a migration, and nothing exercises Row Level Security. The policies in `app/supabase/migrations/0001` to `0007` are checked by reading them and by the manual list in `app/docs/SUPABASE_SETUP.md`.
- **The real auth providers and the Edge Function.** Google sign-in, the confirmation email, the reset link and `supabase/functions/delete-account` are not tested; `app/src/lib/accountDelete.test.ts` uses a fake client that answers like the function.
- **A real browser.** Everything runs in jsdom: no layout, no responsive breakpoints, no visual or accessibility audit, no end-to-end run.
- **Coverage numbers.** There is no coverage script in `app/package.json` and no threshold, so no percentage is claimed here.
- **Reachability, and a contradiction inside the suite.** The router (`app/src/app/AppRoutes.tsx`) serves no `/roadmap` and no `/labs`. Two test files still open those URLs: `app/src/test/progress.test.tsx` opens `/roadmap/net` and expects the roadmap counter `0/6`, and `app/src/test/labs.test.tsx` opens `/labs` and expects the lab buttons. `app/src/test/routing.test.tsx` asserts that both of those URLs show the 404 page. Those assertions cannot all pass, and nothing in the repository records a full green run, so run `npm test` before quoting a result and treat these two files as the first thing to fix. The pages they exercise (`app/src/pages/Roadmap.tsx`, `Labs.tsx`, `LabPlayer.tsx`) and `app/src/pages/Dashboard.tsx` are on disk but not routed: `dashboard.test.tsx` and `progress.test.tsx` therefore test screens a student cannot open.
- **The manual checklist.** `app/docs/M2_TESTING_GUIDE.md` is the human test script (screens, languages, themes, window sizes). It is a guide, not an automated suite.
