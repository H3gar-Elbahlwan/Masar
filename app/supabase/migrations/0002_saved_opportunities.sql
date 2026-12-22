-- MASAR: saved opportunities per user. Same rules as card_progress: own rows only, nothing for anon.
create table public.saved_opportunities (
  user_id uuid not null references auth.users (id) on delete cascade,
  opportunity_id text not null check (char_length(opportunity_id) between 3 and 61 and opportunity_id ~ '^[a-z0-9][a-z0-9-]+$'),
  saved_at timestamptz not null default now(),
  primary key (user_id, opportunity_id)
);

alter table public.saved_opportunities enable row level security;
alter table public.saved_opportunities force row level security;

create policy saved_select_own on public.saved_opportunities for select to authenticated using (user_id = (select auth.uid()));
create policy saved_insert_own on public.saved_opportunities for insert to authenticated with check (user_id = (select auth.uid()));
create policy saved_delete_own on public.saved_opportunities for delete to authenticated using (user_id = (select auth.uid()));
-- no update policy: a saved row is only added or removed

revoke all on public.saved_opportunities from anon, authenticated;
grant select, insert, delete on public.saved_opportunities to authenticated;
-- The opportunities themselves are NOT in the database yet: they live in src/data/radar/opportunities.seed.json
-- (see docs/RADAR.md). opportunity_id therefore has no foreign key; the app only saves ids that exist in the seed.
