# Design principles and patterns in MASAR

Every row points at the file and the symbol where the pattern actually lives in this repository, and says in one line why it counts. Nothing here is a pattern the project would like to have: if it is not in the code, it is in the last section, named as missing.

Paths are relative to the repository root. The application lives under `app/`.

## Principles

| Principle | Where it lives | Why it is that principle |
|---|---|---|
| Single responsibility | `app/src/lib/stage2.ts` : `stage2Families`, `stage2QuestionsFor`, `scoreStage2`, `stage2State` | One module answers two questions and nothing else: which stage-2 questions can move this result, and how the answers add up. No React, no storage, no network. |
| Single responsibility | `app/src/lib/recommend.ts` : `recommend`, `sharesOf`, `normalise` | The interest engine plus the two arithmetic helpers it needs. It does not know about screens, storage or the database. |
| Single responsibility | `app/src/lib/radar.ts` : `checkOpportunity`, `filterOpportunities`, `deadlineState`, `isStale` | The radar rules only, so every rule can be tested in plain node. |
| Single responsibility | `app/src/lib/opportunitiesRepo.ts` : `supabaseStore` | Knows the table name, the 17 columns and three calls. It does not validate, filter or render. |
| Single responsibility | `app/src/lib/validators.ts` : `checkName`, `checkEmail`, `checkPassword` | Input rules only, returning a text key instead of a sentence, so the same check serves English and Arabic. |
| Single responsibility | `app/src/lib/accountDelete.ts` : `deleteAccountEverywhere` | One job: delete the account, in the two ways the server allows, and never claim more than the server confirmed. |
| Open/closed through a parameter | `app/src/lib/recommend.ts` : `recommend(answers, tracks = TRACKS)` | The catalog is a parameter, so the same engine runs on the 19 tracks and on the legacy fixture tracks without editing the function (decision D14). |
| Dependency inversion | `app/src/lib/opportunitiesRepo.ts` : `interface OpportunitiesStore` + `app/src/state/opportunitiesContext.ts` : `OpportunitiesContext` | The radar page depends on a three-method interface, not on Supabase. `app/src/pages/masar/MasarRoot.tsx` fills it with `supabaseStore(supabase)`; a test fills it with `memoryStore(...)`. |
| Dependency inversion | `app/src/lib/progressRepo.ts` : `loadProgress(client)`, `saveCard(client, ...)`; `app/src/lib/xpRepo.ts` : `loadXp(client)`, `awardXp(client, ...)`; `app/src/lib/resultRow.ts` : `selectResultRow(client)` | The client is a parameter, not an import inside the function, so a fake client can stand in. |
| Fail fast | `app/src/lib/recommend.ts` : the four guards at the top of `recommend` | An empty answer list, an answer index that does not exist, or more answers than items throws with a readable message before any scoring happens. |
| Fail closed | `app/src/lib/accountDelete.ts` : `deleteAccountEverywhere` | Success is reported only when the server confirmed it: the Edge Function must answer `{deleted: true}` or the SQL function must report at least one row removed. Anything else leaves the session alone and says so. |
| Graceful degradation | `app/src/lib/supabase.ts` : `supabase` | The client is `null` when the two public keys are missing; `app/src/lib/auth.ts` then returns `notReady` and the radar shows its `off` state instead of crashing. |
| Rules kept out of the view | `app/src/lib/stage2.ts`, `app/src/lib/recommend.ts`, `app/src/lib/radar.ts`, `app/src/lib/progressModel.ts`, `app/src/lib/opportunityForm.ts`, `app/src/lib/dates.ts` | Pure functions: same input, same output, no I/O. The interesting rules are testable without a browser. |
| One direction of dependency | `app/src/lib/` imported by `app/src/state/` and `app/src/pages/` | No file in `app/src/lib` imports a page or a provider, with one deliberate exception: `app/src/lib/useSyncTrack.ts` is a React hook that reads the app context. |

## Patterns

| Pattern | Where it lives | Why it is that pattern |
|---|---|---|
| Repository | `app/src/lib/opportunitiesRepo.ts` : `OpportunitiesStore`, `toRow`, `supabaseStore` | One object presents "the opportunities" as `list / save / remove` and hides the table, the column list and the PostgREST calls. |
| Repository | `app/src/lib/progressRepo.ts` and `app/src/lib/xpRepo.ts` | The same shape for `card_progress` and `xp_events`: the caller passes a card id, a patch or a list of items, never a query. |
| Repository with a capability check | `app/src/lib/resultRow.ts` : `selectResultRow`, `saveResultRow` | The account copy of the result goes through one module that tries the row with `s2` and falls back to the row without it, so a project that has not run migration 0007 keeps working. |
| Strategy | `supabaseStore` and `memoryStore` in `app/src/lib/opportunitiesRepo.ts` | Two interchangeable implementations of the same three-method contract, chosen at the edge (`MasarRoot.tsx`) or by a test, with no change to the code that uses them. |
| Strategy with a fallback chain | `app/src/lib/accountDelete.ts` : `callDeleteFunction` then the `delete_my_account` RPC | Two server paths for one job, tried in a fixed order, each able to say "not available here" so the next one runs. |
| Adapter / data mapper | `app/src/lib/resultModel.ts` : `toRow`, `toLegacyRow`, `fromRow`; `app/src/lib/opportunitiesRepo.ts` : `toRow`; `app/src/lib/opportunityForm.ts` : `formFromRow`, `candidateFromForm` | Each converts between a database row and the object the app uses, and makes the optional columns explicit (`city: o.city ?? null`). |
| Facade | `app/src/lib/auth.ts` : `signUpWithEmail`, `signInWithEmail`, `signInWithGoogle`, `requestPasswordReset`, `setNewPassword`, `updateDisplayName`, `deleteAccount`, `signOut` | One function per action over `supabase.auth`, the validators and `accountDelete`, always returning a language-neutral `Result` that carries a text key. |
| Factory function | `app/src/lib/opportunitiesRepo.ts` : `memoryStore(initial)`, `supabaseStore(client)` | Both return a fully formed store object; no class hierarchy, no `new` at the call site. |
| Singleton (module scope) | `app/src/lib/supabase.ts` : `supabase` | One browser client per page load, created once at import time from the public env keys. |
| Cache-aside with request coalescing | `app/src/lib/adminCache.ts` : `askOnce` | One answer per user per page session; concurrent callers share the same promise; a failed question is not cached, so a network hiccup is retried later. |
| Observer | `app/src/state/AuthProvider.tsx` : `supabase.auth.onAuthStateChange` | The auth library pushes a session change, and the provider turns it into React state. |
| Observer (provider / consumer) | `app/src/state/context.ts` + `app/src/state/AppProvider.tsx`; `app/src/state/opportunitiesContext.ts`; `app/src/state/progressContext.ts` | A context is the subject and the components that call `useApp()` or `useContext(OpportunitiesContext)` are the observers. It is the React idiom, not the GoF class pair, but it plays the same role. |
| Idempotency by key | `app/supabase/migrations/0005_xp_results_delete.sql` : `xp_events` primary key `(user_id, item)`; `app/src/lib/xpRepo.ts` : `awardXp` | The database refuses a second award of the same item, so a retry or a double click cannot pay twice. |
| Defensive parsing at the boundary | `app/src/lib/resultModel.ts` : `parseResult`, `parseStage2` | A stored result is re-validated on read; a broken stage 2 drops only the narrowing and never stage 1, so a bad row cannot send the student back to item one. |
| Two layers of validation | `app/src/lib/validators.ts` and the `check` constraints in `app/supabase/migrations/0001` to `0007` | The same limits are written twice on purpose: the client gives a readable message, the database refuses bad data whatever the client does. |

## Patterns that are not in this code

Written down so nobody has to invent them for the report:

- **Scoring is not on the server.** `docs/TECHNICAL_ARCHITECTURE.md` §6 plans that "writes with business meaning go through RPC functions ... this keeps scoring, XP and achievements out of the browser". The code does the opposite: `recommend()` and `scoreStage2()` run in the browser and the result is written with a direct `upsert` guarded by Row Level Security. This is the honest state, and it is the first item in `docs/TRACEABILITY.md`.
- **No MVC or MVVM.** There is no controller or view-model layer: React components plus hooks, with the rules in `app/src/lib`.
- **No Command, Visitor, Decorator, Builder, Abstract Factory or Prototype.** None of them appears in `app/src/`.
- **No dependency-injection container.** The only seams are React context (`OpportunitiesContext`) and function parameters (`client`, `tracks`).
- **No ORM, Unit of Work or identity map.** The repositories call PostgREST directly through `@supabase/supabase-js`.
- **No state-management library and no TanStack Query.** The quiz, lab and XP state live in `app/src/state/AppProvider.tsx`; server data is fetched by small hooks such as `app/src/state/opportunitiesContext.ts`. TanStack Query is planned in `docs/TECHNICAL_ARCHITECTURE.md` M3 and is not installed.
- **No feature folders.** `app/src/features/*` is planned in `docs/TECHNICAL_ARCHITECTURE.md` §4 and does not exist yet.
- **The recommendation engine is not a Strategy.** `recommend()` takes the track list as a parameter, which is parameterisation, not a swappable algorithm family: there is one scoring function and no interface for it.
- **No mocking framework.** `app/src/lib/opportunitiesRepo.test.ts` uses `memoryStore` and a hand-written fake client, not `vi.mock`.
- **`app/src/lib/assess.ts` is a pattern that is written but not used.** It is a second, newer two-part scoring design (`scoreInterest`, `scoreTask`, a confidence level) with its own tests (`app/src/test/assess.test.ts`, `app/src/test/bank.test.ts`), and no page imports it. The live assessment is `recommend.ts` plus `stage2.ts`.
