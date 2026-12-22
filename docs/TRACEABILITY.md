# Traceability: backlog item to use case

This table is the bridge between lab 2 (the requirements and the backlog) and lab 3 (the use case model). Each row is one backlog item, the document that states it, the use case it produces, and what the code does today.

**A note on the numbering.** The rows are numbered `#1` to `#12` because the GitHub issues are not readable from here. Each row carries the requirement id it comes from (`FR-…` in `REQUIREMENTS.md`, or the document named in the third column), so when the issues exist you put the issue number in the first column and keep the rest of the row as the issue body.

Use case names in **bold** are the ellipses in `docs/uml/use-case.puml`.

| # | Backlog item | Where the repository states it | Use case it produces | State in the code today |
|---|---|---|---|---|
| #1 | A visitor can register with an email and a password | `REQUIREMENTS.md` FR-1.1, FR-1.2 | **Sign up** | Done: `app/src/lib/auth.ts:signUpWithEmail`, checked by `app/src/lib/validators.ts` |
| #2 | A registered user can sign in and sign out, with Google as an option | `REQUIREMENTS.md` FR-1.3, FR-1.7 | **Sign in** | Done: `signInWithEmail`, `signInWithGoogle`, `signOut` in `app/src/lib/auth.ts`; session in `app/src/state/AuthProvider.tsx` |
| #3 | A user who forgot the password can reset it by email | `REQUIREMENTS.md` FR-1.4 | **Reset password** | Done: `requestPasswordReset` and `setNewPassword` in `app/src/lib/auth.ts`, page in `app/src/pages/masar/ResetPasswordPage.tsx` |
| #4 | The RIASEC test, item by item, with a progress bar and a way back | `REQUIREMENTS.md` FR-2.1, FR-2.2, FR-2.3 | **Take the Passion test** | Done: `app/src/pages/Quiz.tsx`, 12 items from `app/src/data/bank.ts` through `app/src/data/content.ts` |
| #5 | A second, optional stage that narrows the top three to one, asking only the questions that can move the result | `app/src/data/stage2.ts` header ("approved specification v2"); `app/docs/FEATURE_STATUS.md` §4.4 | **Narrow the three to one** | Done: `app/src/pages/Stage2.tsx` and `app/src/lib/stage2.ts`; 2, 4 or 6 questions served |
| #6 | Results show the profile, a ranked list, a percentage per track and an explanation, and the six shares add up to 100 | `REQUIREMENTS.md` FR-3.1, FR-3.2, FR-3.3 | **See the result** | Done: `app/src/pages/Results.tsx`; shares from `sharesOf` in `app/src/lib/recommend.ts` |
| #7 | Each recommended track opens a details page | `REQUIREMENTS.md` FR-3.4 | **Open a track profile** | Done: `app/src/pages/TrackDetail.tsx` at `/tracks/:trackId` |
| #8 | Taster labs: a catalogue by track, a scenario, a duration, and a completion record | `REQUIREMENTS.md` FR-4.1 to FR-4.4 | **Play a taster lab** (not in the diagram: the feature is not reachable) | Written but not routed: `app/src/pages/Labs.tsx` and `app/src/pages/LabPlayer.tsx`, no route in `app/src/app/AppRoutes.tsx` |
| #9 | A roadmap per track, stages in order, and progress the student can mark | `REQUIREMENTS.md` FR-5.1, FR-5.3 | **Open a track roadmap** | Done for structure and progress: `app/src/pages/masar/PathPage.tsx`, `app/src/lib/progressRepo.ts`. The resource library and the language/cost filters (FR-5.2, FR-5.4) are not built |
| #10 | The opportunity radar: a list, filters, a deadline state and stale marking | `REQUIREMENTS.md` FR-6.1 to FR-6.6 | **Open the opportunities radar** | Done, with one difference: the filter is by country and city, not by governorate (see the note below) |
| #11 | A student can save an opportunity and find it again | `REQUIREMENTS.md` FR-6.7 | **Save an opportunity** | Done: `app/src/state/useSaved.ts`, table `saved_opportunities` (migrations 0002 and 0004) |
| #12 | An admin can create, edit and delete opportunities, and only an admin can | `REQUIREMENTS.md` FR-7.2, FR-7.5, FR-1.8 | **Manage opportunities** | Done: `app/src/pages/masar/AdminOpportunitiesPage.tsx`, `public.is_admin()` in migration 0001, write policies in 0003 |

## Use cases with no requirement row

Three use cases in the diagram have no `FR-` id in `REQUIREMENTS.md`. Their grounding is the code and its own document, not the SRS, and that is worth saying out loud in the lab:

| Use case | Where it is grounded | State |
|---|---|---|
| **Delete account** | `app/docs/DELETE_ACCOUNT.md`; `app/src/lib/accountDelete.ts`; migrations 0005 and 0006; `app/supabase/functions/delete-account` | Done, and it refuses to report a delete the server did not confirm |
| **See my progress** | `app/src/pages/masar/ProgressPage.tsx`; `app/src/lib/progressRepo.ts` | Done. The M2 dashboard (`app/src/pages/Dashboard.tsx`) is on disk but not routed, so there is one progress screen, not two |
| **Toggle language** | `app/docs/FEATURE_STATUS.md` §5.1; `app/src/lib/i18n.ts`; `app/src/app/Layout.tsx` | Done, English and Arabic with RTL |

## Two places where the requirements document and the code disagree

Say these out loud rather than letting the table imply otherwise:

- **Governorate (FR-6.3).** The SRS and the Mermaid diagram filter opportunities by governorate. The implemented table has `country` and an optional `city` (migration 0003), and the Radar filters on those (`app/src/lib/radar.ts:Filters`). The governorate field in `app/docs/DATABASE_SCHEMA.md` is part of the planned schema, not the implemented one.
- **Question storage (FR-2.7).** The SRS says the questions and weights shall be stored in the database. They are in the bundle (`app/src/data/bank.ts` and `app/src/data/stage2.ts`), and there is no `quiz_questions` table in migrations 0001 to 0007. Scoring also runs in the browser, although `app/docs/TECHNICAL_ARCHITECTURE.md` §6 plans RPC functions for it.

## How to use the table

- A row that names an **existing** use case changes that ellipse or its description, and the change is what the issue's pull request should show.
- A row whose feature is **not reachable** (`#8`) should not be drawn as a working use case. Fix the route first, or keep the ellipse out of the diagram; lab 3 would otherwise claim a feature the code does not have.
- A row that needs a **new** use case adds one ellipse and one actor association; nothing else in the diagram moves.
