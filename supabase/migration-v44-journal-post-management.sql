-- Migration v44: owner-managed Journal posts and their public cover-image uploads.

begin;

create table if not exists public.site_journal_articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) between 3 and 100),
  title text not null check (char_length(btrim(title)) between 3 and 180),
  category text not null check (char_length(btrim(category)) between 2 and 80),
  description text not null check (char_length(btrim(description)) between 3 and 320),
  image_url text not null check (char_length(btrim(image_url)) between 1 and 2048),
  storage_path text check (storage_path is null or char_length(storage_path) <= 500),
  image_alt text not null check (char_length(btrim(image_alt)) between 3 and 180),
  lead text not null check (char_length(btrim(lead)) between 3 and 1200),
  blocks jsonb not null default '[]'::jsonb check (jsonb_typeof(blocks) = 'array'),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists site_journal_articles_order_idx on public.site_journal_articles (sort_order, created_at desc);

alter table public.site_journal_articles enable row level security;
revoke all on table public.site_journal_articles from public, anon, authenticated;
grant select on table public.site_journal_articles to anon, authenticated;
grant insert, update, delete on table public.site_journal_articles to authenticated;

drop policy if exists site_journal_articles_public_read on public.site_journal_articles;
create policy site_journal_articles_public_read on public.site_journal_articles
  for select to anon, authenticated using (true);

drop policy if exists site_journal_articles_owner_insert on public.site_journal_articles;
create policy site_journal_articles_owner_insert on public.site_journal_articles
  for insert to authenticated with check ((select public.is_owner()));

drop policy if exists site_journal_articles_owner_update on public.site_journal_articles;
create policy site_journal_articles_owner_update on public.site_journal_articles
  for update to authenticated using ((select public.is_owner()))
  with check ((select public.is_owner()));

drop policy if exists site_journal_articles_owner_delete on public.site_journal_articles;
create policy site_journal_articles_owner_delete on public.site_journal_articles
  for delete to authenticated using ((select public.is_owner()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('journal-images', 'journal-images', true, 12582912, array['image/png', 'image/jpeg', 'image/webp'])
on conflict (id) do update set
  name = excluded.name,
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists journal_images_public_read on storage.objects;
create policy journal_images_public_read on storage.objects
  for select to anon, authenticated using (bucket_id = 'journal-images');

drop policy if exists journal_images_owner_insert on storage.objects;
create policy journal_images_owner_insert on storage.objects
  for insert to authenticated with check (bucket_id = 'journal-images' and (select public.is_owner()));

drop policy if exists journal_images_owner_update on storage.objects;
create policy journal_images_owner_update on storage.objects
  for update to authenticated using (bucket_id = 'journal-images' and (select public.is_owner()))
  with check (bucket_id = 'journal-images' and (select public.is_owner()));

drop policy if exists journal_images_owner_delete on storage.objects;
create policy journal_images_owner_delete on storage.objects
  for delete to authenticated using (bucket_id = 'journal-images' and (select public.is_owner()));

comment on table public.site_journal_articles is 'Owner-managed public editorial posts for the Swaasa Journal.';

commit;
