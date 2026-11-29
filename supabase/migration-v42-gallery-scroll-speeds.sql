begin;

-- Store independent loop durations for the homepage lookbook and public stories gallery.
create table if not exists public.site_gallery_settings (
  id smallint primary key default 1 check (id = 1),
  homepage_lookbook_seconds smallint not null default 72
    check (homepage_lookbook_seconds between 30 and 180),
  customer_stories_gallery_seconds smallint not null default 64
    check (customer_stories_gallery_seconds between 30 and 180),
  updated_at timestamptz not null default now()
);

insert into public.site_gallery_settings (id)
values (1)
on conflict (id) do nothing;

alter table public.site_gallery_settings enable row level security;
revoke all on table public.site_gallery_settings from public, anon, authenticated;
grant select on table public.site_gallery_settings to anon, authenticated;
grant update on table public.site_gallery_settings to authenticated;

drop policy if exists site_gallery_settings_anon_read on public.site_gallery_settings;
create policy site_gallery_settings_anon_read on public.site_gallery_settings
  for select to anon using (true);

drop policy if exists site_gallery_settings_owner_read on public.site_gallery_settings;
create policy site_gallery_settings_owner_read on public.site_gallery_settings
  for select to authenticated using ((select public.is_owner()));

drop policy if exists site_gallery_settings_owner_update on public.site_gallery_settings;
create policy site_gallery_settings_owner_update on public.site_gallery_settings
  for update to authenticated
  using ((select public.is_owner()))
  with check ((select public.is_owner()));

commit;
