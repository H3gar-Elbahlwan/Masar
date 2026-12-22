-- Stage 2 of the Passion test (narrowing the top three to one) is kept with the result, so a signed-in
-- student gets it back on another device or after clearing the browser. Before this, stage 2 lived only
-- in the device copy and a new browser silently dropped the narrowing back to the three tracks.
--
-- Additive and idempotent: one nullable column, no data touched, no policy changed. A row written
-- before this column exists reads back with s2 null, which is exactly the stage-1 state.
alter table public.quiz_results
  add column if not exists s2 jsonb;

comment on column public.quiz_results.s2 is
  'Stage 2 narrowing: {answers, status, points}. Null until the student takes it.';
