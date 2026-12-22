-- MASAR: a saved opportunity must point at a real opportunity. Run after 0002 and 0003.
-- (The comment in 0002 says there is no foreign key; this migration adds it.)
-- When an admin deletes an opportunity, the saved rows that point at it are deleted too (on delete cascade).

-- Rows that point at nothing would stop the constraint from being added, so remove them first.
-- (FORCE is switched off for this one statement so it works whichever role runs the migration.)
alter table public.saved_opportunities no force row level security;
delete from public.saved_opportunities s
  where not exists (select 1 from public.opportunities o where o.id = s.opportunity_id);
alter table public.saved_opportunities force row level security;

alter table public.saved_opportunities
  add constraint saved_opportunities_opportunity_fk
  foreign key (opportunity_id) references public.opportunities (id) on delete cascade;

-- The primary key starts with user_id, so the cascade needs its own index to find rows by opportunity.
create index saved_opportunities_opportunity_idx on public.saved_opportunities (opportunity_id);
