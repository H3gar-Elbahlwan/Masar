# Refactoring: one place that builds the stored result

**Smell: duplicated code.** The same object literal, copying the same arrays, is written out in four places across three layers.

## Before

`app/src/state/AppProvider.tsx`, line 114:

```tsx
const saved: SavedResult = { answers, u: [...finished.u], top: finished.top.map((r) => ({ id: r.id, p: r.p, dims: [...r.dims], shares: [...r.shares] })) }
```

`app/src/pages/Quiz.tsx`, line 74:

```tsx
save({ answers, u: [...finished.u], top: finished.top.map((r) => ({ id: r.id, p: r.p, dims: [...r.dims], shares: [...r.shares] })) })
```

`app/src/pages/Stage2.tsx`, lines 42-46:

```tsx
const base = {
  answers: [...current.answers],
  u: [...current.u],
  top: current.top.map((rec) => ({ id: rec.id, p: rec.p, dims: [...rec.dims], shares: [...rec.shares] })),
}
```

`app/src/lib/resultModel.ts`, line 49:

```ts
parsed = recommend(answers as number[]).top.map((r) => ({ id: r.id, p: r.p, dims: [...r.dims], shares: [...r.shares] }))
```

The copies are not decoration. `SavedResult` (`app/src/lib/resultModel.ts`) is stored in `localStorage` and sent to `quiz_results`, and `parseResult` re-validates the six shares and the three `dims` of every recommendation, so an array shared with the in-memory result would be mutated through one path and read through another.

**Why it matters.** `Recommendation` is the one shape that crosses the page, the device, the database and the stage-2 narrowing. Adding a field, or changing `dims` from two to three entries as the engine did, means editing four literals that no compiler links together. They live in four files across three layers, so a missed one fails quietly: the device copy and the account copy would disagree, and `parseResult` would then rebuild the row from the answers on read, which hides the mistake instead of reporting it.

## After

New helpers in `app/src/lib/resultModel.ts`, next to `serializeResult`, with `import type { QuizResult, Recommendation } from '../types'` added at the top:

```ts
/** Fresh copies of the three recommendations, so no caller shares an array with the in-memory result. */
export function copyTop(top: readonly Recommendation[]): SavedResult['top'] {
  return top.map((r) => ({ id: r.id, p: r.p, dims: [...r.dims], shares: [...r.shares] }))
}

/** The stored shape of a finished stage-1 run. */
export function toSaved(answers: readonly number[], result: QuizResult): SavedResult {
  return { answers: [...answers], u: [...result.u], top: copyTop(result.top) }
}
```

The four call sites become:

```tsx
// app/src/state/AppProvider.tsx
const saved = toSaved(answers, finished)

// app/src/pages/Quiz.tsx
save(toSaved(answers, finished))

// app/src/pages/Stage2.tsx
const base = toSaved(current.answers, current)

// app/src/lib/resultModel.ts, inside parseResult
parsed = copyTop(recommend(answers as number[]).top)
```

`answers` is still built at the two call sites that have the quiz state; the mapping itself, which is the part that must not drift, now exists once.

## Behaviour check

- Same value in, same value out: the copies of `answers`, `u`, `dims` and `shares` are kept, so `parseResult` accepts the stored result exactly as before and `toRow` writes the same row.
- No API change to `save`, `writeDeviceResult`, `SavedResult`, `quiz_results` or `s2`.
- The suites that walk this path are `app/src/test/quiz.test.tsx` (a full run, a retake, a resumed run), `app/src/test/stage2.test.tsx` (the narrowing, a stop partway, a reload), `app/src/test/paths-and-result.test.tsx` and `app/src/lib/resultModel.test.ts`. Run `npm test` after the change.

## Commit message

```
refactor(result): one toSaved() for the stored result shape

The same literal was built in AppProvider.tsx:114, Quiz.tsx:74,
Stage2.tsx:42 and resultModel.ts:49. They now call toSaved() and
copyTop() in resultModel.ts, so a field added to SavedResult or to
Recommendation is added in one place.

No behaviour change: the copies of answers, u, dims and shares are kept.
```

## One more candidate, not done here

`app/src/lib/assess.ts` computes shares a second time with plain rounding:

```ts
const shares = total > 0 ? parts.map((x) => Math.round((x / total) * 100)) : parts.map(() => 0)
```

`recommend.ts` uses `sharesOf` (largest remainder), which is the version that provably adds up to 100. The two disagree whenever rounding drifts, and `assess.ts` is not wired to a page, so the honest fix is to delete it or to make it call `sharesOf`. That is a bigger decision than a refactor, which is why it is named here and not done.
