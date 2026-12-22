# Opportunity Radar: how items get in and how they are updated

## Rule
An item is shown only if it has all of: a real organization, an official https link (the organization's own page), a deadline in YYYY-MM-DD or an explicit `null` (no fixed deadline), a track list from the master, and a `last_checked` date (the day a person opened that official page). Anything that fails is hidden and listed in the browser console. Nothing is guessed or repaired. The project had no real opportunities (the M2 sample page used invented placeholder data), so the seed file starts empty and the Radar shows an honest empty state.

## Fields
Required: `id`, `title`, `organization`, `type` (internship, scholarship, program), `country`, `tracks` (master ids, may be empty), `deadline` (YYYY-MM-DD or null), `official_url` (https), `last_checked`, `level` (beginner, intermediate, advanced), `mode` (onsite, online, hybrid), `requirements` (list of short texts, may be empty).
Optional: `city`, `duration_text` (up to 100 characters), `summary` (up to 600 characters). Copy these only from the official page; leave an optional field out rather than guessing it.

## What the page does with them
Search (title and organization), filters (track, country, type, mode, deadline, saved only) and a reset button. Each card has a Details dialog (Esc closes it, focus returns to the button). When the student picked a track in the app, or finished the quiz, items for that track come first with a "Fits your track" marker; with no known track the order is unchanged.

## Where items live now
In the Supabase table `opportunities` (migration `supabase/migrations/0003_opportunities.sql`). The Radar page, the dashboard block and the admin screen all read from it through one data layer (`src/lib/opportunitiesRepo.ts`). Anyone can read; only admins can insert, update or delete (Row Level Security, using `public.is_admin()`).
`src/data/radar/opportunities.seed.json` is seed only: its 13 items are loaded into the table by the migration, and nothing in the app reads the file at run time. Check the file against the rules with `node --experimental-strip-types scripts/radar-smoke.mjs`.
Without Supabase keys the Radar shows a plain message that there is no database connection (it does not fall back to the file).

## Admin screen
`/admin/opportunities`, shown in the side menu for admins only: list, add, edit, delete. A form goes through the same validator as the Radar (`validateOpportunities`), so an item that would be hidden on the Radar cannot be saved. Whether the page is shown is decided by `is_admin()`, but what may be written is decided by the database policies. Make someone an admin in the SQL editor:
`insert into public.admin_users (user_id) select id from auth.users where email = 'admin@example.com';`

## Who updates it, from where
- A person adds or edits an item by opening the organization's own official page (the company careers page, the university or ministry scholarship page, the program's own site), copying the facts, and setting `last_checked` to that day.
- Review rule: a second person confirms the official link opens and the deadline matches the page before the change is merged.
- Aggregator sites and social posts are leads, not sources: follow them to the official page first.
- Items older than 60 days since `last_checked` show "last check is old"; re-check them or remove them. Items past their deadline are hidden by default (filter "Closed" shows them).

## Later (not built, on purpose)
Move the items into an `opportunities` table (public read, writes only for admins through `is_admin()`), with an admin screen. Only if you want automatic checks (for example a weekly scan that flags dead links or passed deadlines) would an Edge Function on a schedule make sense; it should flag items for a person, never publish on its own.

## Saved items
`saved_opportunities` (migration `0002_saved_opportunities.sql`): one row per user and opportunity id, Row Level Security own rows only, nothing for anonymous users. Signed out, saved ids stay on the device and move into the account on first sign-in.
