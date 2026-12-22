# Opportunity Radar: how items get in and how they are updated

## Rule
An item is shown only if it has all of: a real organization, an official https link (the organization's own page), a deadline in YYYY-MM-DD or an explicit `null` (no fixed deadline), a track list from the master, and a `last_checked` date (the day a person opened that official page). Anything that fails is hidden and listed in the browser console. Nothing is guessed or repaired. The project had no real opportunities (the M2 sample page used invented placeholder data), so the seed file starts empty and the Radar shows an honest empty state.

## Where items live now
`src/data/radar/opportunities.seed.json` (field list in its `_readme`). Check it with `node --experimental-strip-types scripts/radar-smoke.mjs`.

## Who updates it, from where
- A person adds or edits an item by opening the organization's own official page (the company careers page, the university or ministry scholarship page, the program's own site), copying the facts, and setting `last_checked` to that day.
- Review rule: a second person confirms the official link opens and the deadline matches the page before the change is merged.
- Aggregator sites and social posts are leads, not sources: follow them to the official page first.
- Items older than 60 days since `last_checked` show "last check is old"; re-check them or remove them. Items past their deadline are hidden by default (filter "Closed" shows them).

## Later (not built, on purpose)
Move the items into an `opportunities` table (public read, writes only for admins through `is_admin()`), with an admin screen. Only if you want automatic checks (for example a weekly scan that flags dead links or passed deadlines) would an Edge Function on a schedule make sense; it should flag items for a person, never publish on its own.

## Saved items
`saved_opportunities` (migration `0002_saved_opportunities.sql`): one row per user and opportunity id, Row Level Security own rows only, nothing for anonymous users. Signed out, saved ids stay on the device and move into the account on first sign-in.
