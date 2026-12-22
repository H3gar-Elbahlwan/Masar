-- MASAR: deleting one's own account, for real.
-- Run in the Supabase SQL editor (or `supabase db push`), after 0001-0005.
--
-- What was wrong with the 0005 version: it returned nothing, so the browser could not tell a delete
-- that removed the auth user from one that removed nothing at all. A missing auth user is the whole
-- point of the button, so this version reports how many auth users it removed, and the app treats
-- anything below 1 as "nothing happened".
--
-- This is the fallback path. The supported way to delete an auth user is the admin API with the
-- service_role key, which is what supabase/functions/delete-account does. Deploy that function and the
-- app uses it first; this function is used when it is not deployed.
--
-- The return type changes from void to integer, which CREATE OR REPLACE cannot do, so the function is
-- dropped and created again, and its grants are restored at the bottom.

drop function if exists public.delete_my_account();

create function public.delete_my_account() returns integer
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select auth.uid());
  removed integer;
begin
  if me is null then
    raise exception 'delete_my_account: not signed in';
  end if;

  -- The rows are named one by one instead of relying on the cascade, so a table added later without
  -- the cascade cannot silently keep the student's data.
  delete from public.card_progress where user_id = me;
  delete from public.saved_opportunities where user_id = me;
  delete from public.xp_events where user_id = me;
  delete from public.quiz_results where user_id = me;
  delete from public.profiles where id = me;

  delete from auth.users where id = me;
  get diagnostics removed = row_count;
  return removed;
end $$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
