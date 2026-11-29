-- Migration v40: let public visitors read published customer stories without calling owner-only functions.
-- Signed-in owners retain access to unpublished drafts.

begin;

drop policy if exists site_customer_stories_public_read on public.site_customer_stories;
drop policy if exists site_customer_stories_anon_read on public.site_customer_stories;
drop policy if exists site_customer_stories_authenticated_read on public.site_customer_stories;

create policy site_customer_stories_anon_read on public.site_customer_stories
  for select to anon using (is_published);

create policy site_customer_stories_authenticated_read on public.site_customer_stories
  for select to authenticated using (is_published or (select public.is_owner()));

commit;
