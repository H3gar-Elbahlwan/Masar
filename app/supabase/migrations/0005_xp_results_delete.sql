-- MASAR: XP, achievements, the saved Passion test result, and account deletion.
-- Run in the Supabase SQL editor (or `supabase db push`), after 0001-0004. Safe to read before running.
--
-- XP is stored as one row per award, keyed (user_id, item). The primary key is what stops the same
-- card, lab, phase or quiz from being paid twice, whatever the app does or how often it retries.

create table public.xp_events (
  user_id uuid not null references auth.users (id) on delete cascade,
  item text not null check (char_length(item) <= 200),
  created_at timestamptz not null default now(),
  primary key (user_id, item)
);

-- One saved Passion test result per student (the last run wins).
create table public.quiz_results (
  user_id uuid primary key references auth.users (id) on delete cascade,
  answers integer[] not null check (array_length(answers, 1) between 1 and 40),
  u integer[] not null check (array_length(u, 1) = 6),
  top jsonb not null,
  updated_at timestamptz not null default now()
);
create trigger quiz_results_updated before update on public.quiz_results
  for each row execute function public.set_updated_at();

alter table public.xp_events enable row level security;
alter table public.quiz_results enable row level security;
alter table public.xp_events force row level security;
alter table public.quiz_results force row level security;

create policy xp_select_own on public.xp_events for select to authenticated using (user_id = (select auth.uid()));
create policy xp_insert_own on public.xp_events for insert to authenticated with check (user_id = (select auth.uid()));
-- No update or delete policy: an award cannot be edited or moved to another user.

create policy quiz_select_own on public.quiz_results for select to authenticated using (user_id = (select auth.uid()));
create policy quiz_insert_own on public.quiz_results for insert to authenticated with check (user_id = (select auth.uid()));
create policy quiz_update_own on public.quiz_results for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy quiz_delete_own on public.quiz_results for delete to authenticated using (user_id = (select auth.uid()));

revoke all on public.xp_events, public.quiz_results from anon, authenticated;
grant select, insert on public.xp_events to authenticated;
grant select, insert, update, delete on public.quiz_results to authenticated;
-- upsert() sends ON CONFLICT (user_id, item) DO UPDATE SET user_id, item, so both key columns need UPDATE.
grant update (user_id, item) on public.xp_events to authenticated;

-- ---------- deleting one's own account ----------
-- "Delete my account" on the Account page calls this. It removes the auth user; every table above
-- references auth.users with ON DELETE CASCADE, so the profile, progress, saved items, test result and
-- XP rows go with it. Security definer, and it can only ever touch the caller's own row.
create or replace function public.delete_my_account() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = (select auth.uid());
$$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
