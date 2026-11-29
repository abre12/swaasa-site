-- Migration v43: owner-controlled visibility for the homepage Journal preview.
-- The existing site_home_content table already has public-read and owner-update RLS policies.

begin;

alter table public.site_home_content
  add column if not exists show_journal boolean not null default true;

insert into public.site_home_content (id, show_journal)
values (1, true)
on conflict (id) do nothing;

comment on column public.site_home_content.show_journal is
  'Whether to show the Journal preview on the public homepage. The /journal page stays public either way.';

commit;
