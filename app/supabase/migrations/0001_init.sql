-- MASAR stage 2: profiles + per-card progress. Row Level Security on every table.
-- Run in the Supabase SQL editor (or `supabase db push`). Safe to read before running.

create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

-- ---------- profiles ----------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default '' check (char_length(display_name) <= 60 and display_name !~ '[[:cntrl:]]'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, left(btrim(regexp_replace(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', ''), '[[:cntrl:]]', '', 'g')), 60))
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- card_progress ----------
-- Shared modules are stored once, under the owner card ids (the app maps them to every track).
create table public.card_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  card_id text not null check (char_length(card_id) <= 120 and card_id ~ '^[a-z0-9-]+\.[A-Za-z0-9._-]+$'),
  done boolean not null default false,
  lab_done boolean not null default false,
  criterion_met boolean not null default false,
  seconds_spent integer not null default 0 check (seconds_spent between 0 and 31536000),
  last_position text check (char_length(last_position) <= 200),
  updated_at timestamptz not null default now(),
  primary key (user_id, card_id)
);
create trigger card_progress_updated before update on public.card_progress
  for each row execute function public.set_updated_at();

-- ---------- admin (reserved for a later stage; no client access at all) ----------
create table public.admin_users (user_id uuid primary key references auth.users (id) on delete cascade);
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admin_users where user_id = (select auth.uid()))
$$;

-- ---------- RLS ----------
alter table public.profiles enable row level security;
alter table public.card_progress enable row level security;
alter table public.admin_users enable row level security;
alter table public.profiles force row level security;
alter table public.card_progress force row level security;

create policy profiles_select_own on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy progress_select_own on public.card_progress for select to authenticated using (user_id = (select auth.uid()));
create policy progress_insert_own on public.card_progress for insert to authenticated with check (user_id = (select auth.uid()));
create policy progress_update_own on public.card_progress for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy progress_delete_own on public.card_progress for delete to authenticated using (user_id = (select auth.uid()));
-- admin_users: RLS on with no policy = nobody from the client can read or write it.

-- ---------- privileges: least needed, nothing for anon ----------
revoke all on public.profiles, public.card_progress, public.admin_users from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;
grant select, insert, delete on public.card_progress to authenticated;
grant update (done, lab_done, criterion_met, seconds_spent, last_position) on public.card_progress to authenticated;
-- supabase-js upsert() sends ON CONFLICT (user_id, card_id) DO UPDATE SET <every payload column>, key columns included.
-- Postgres checks UPDATE privilege on all of those columns, so the key columns need it too, or the whole statement is refused (403).
-- The RLS policies still stop anyone from writing, or moving a row to, another user_id.
grant update (user_id, card_id) on public.card_progress to authenticated;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
