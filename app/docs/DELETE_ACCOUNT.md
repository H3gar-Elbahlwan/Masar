# Deleting an account

What "Delete my account" on `/account` does now, what it needs on the server, and what is still
missing. Read this before telling anyone the button works.

## The problem it fixes

The button used to call `delete_my_account()` and report success whenever the call returned no
error. That function returned nothing, so the app could not tell a real delete from a call that
removed zero rows. A student could see "Your account was deleted", then sign in again and find the
login and the data still there.

Now nothing is reported as deleted unless the server confirmed it.

## How the delete runs

1. The browser calls the Edge Function `delete-account` (code in `supabase/functions/delete-account`).
   It takes the caller from their JWT, deletes that user's rows from `card_progress`,
   `saved_opportunities`, `xp_events`, `quiz_results` and `profiles`, then deletes the auth user with
   the admin API, then reads the user back to prove it is gone. Only then does it answer
   `{ "deleted": true }`.
2. If that function is not deployed, the browser falls back to the SQL function `delete_my_account()`
   (migration `0006_delete_account_hard.sql`). It removes the same rows and the auth row, and returns
   how many auth users it removed. The app accepts only a count of 1 or more.
3. Only after one of those confirms does the app clear the device copies (test result, progress,
   saved opportunities, XP) and sign out. Those copies matter: the first sign-in on a browser merges
   them into the account, so leaving them would hand the old data to the next account on that device.
4. If neither path can confirm, the app says nothing was deleted and keeps the session. It never
   signs the student out and never claims a delete that did not happen.

## Switch it on

Pick one. The function is the supported route; the SQL function is the fallback.

    supabase functions deploy delete-account

Nothing to configure: `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` are
provided to every Edge Function by Supabase. The service_role key stays on the server, where it
belongs; it must never be added to the app's `.env`.

    # or, in the Supabase SQL editor
    # run supabase/migrations/0006_delete_account_hard.sql

## What still cannot be deleted from the browser

The auth user. Without the function or the migration, the browser can only remove the app's own rows
and cannot touch `auth.users`, so the email and password stay and the account can be signed into
again. In that state the button honestly reports that nothing was deleted.

Two other things worth knowing:

- Stage 2 of the Passion test is now kept with the account result too, in `quiz_results.s2`
  (migration `0007_quiz_results_s2.sql`). Run that migration in the Supabase SQL Editor to switch it
  on. Until it is run, nothing breaks: the app tries the full row, and when the column is missing it
  writes the row it has always written, so stage 1, the three and the fit index are saved exactly as
  before and the narrowing stays on the device. With the column in place, a student on a second
  device or a cleared browser gets the narrowed single track back.
- A deleted account cannot be undeleted. That is the point, but it means the button must not be
  clicked by mistake: it asks first, and the warning copy says the delete cannot be undone.

## Check by hand

1. Sign in on the live site, finish a card so there is progress to lose.
2. Delete the account. The message must be "Your account was deleted."
3. Sign in again with the same email. You must land as a new account with no progress, no saved
   opportunities and no test result.
4. If step 2 shows "Nothing was deleted..." instead, the server path is not switched on: do the
   deploy or run the migration, then try again.
