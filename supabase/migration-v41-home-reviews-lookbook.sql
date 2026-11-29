-- Migration v41: owner-managed homepage Google reviews and a curated bridal lookbook.
-- Lookbook images reuse the public customer-story-images bucket; only the active owner may upload or remove them.

begin;

create table if not exists public.site_google_reviews (
  id uuid primary key default gen_random_uuid(),
  author text not null check (char_length(btrim(author)) between 2 and 120),
  review_text text not null check (char_length(btrim(review_text)) between 1 and 4000),
  stars smallint not null default 5 check (stars between 1 and 5),
  when_label text not null default '' check (char_length(when_label) <= 80),
  review_url text check (review_url is null or char_length(review_url) <= 500),
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists site_google_reviews_public_order_idx
  on public.site_google_reviews (is_published, sort_order, created_at desc);

alter table public.site_google_reviews enable row level security;
revoke all on table public.site_google_reviews from public, anon, authenticated;
grant select on table public.site_google_reviews to anon, authenticated;
grant insert, update, delete on table public.site_google_reviews to authenticated;

drop policy if exists site_google_reviews_anon_read on public.site_google_reviews;
create policy site_google_reviews_anon_read on public.site_google_reviews
  for select to anon using (is_published);

drop policy if exists site_google_reviews_authenticated_read on public.site_google_reviews;
create policy site_google_reviews_authenticated_read on public.site_google_reviews
  for select to authenticated using (is_published or (select public.is_owner()));

drop policy if exists site_google_reviews_owner_insert on public.site_google_reviews;
create policy site_google_reviews_owner_insert on public.site_google_reviews
  for insert to authenticated with check ((select public.is_owner()));

drop policy if exists site_google_reviews_owner_update on public.site_google_reviews;
create policy site_google_reviews_owner_update on public.site_google_reviews
  for update to authenticated using ((select public.is_owner())) with check ((select public.is_owner()));

drop policy if exists site_google_reviews_owner_delete on public.site_google_reviews;
create policy site_google_reviews_owner_delete on public.site_google_reviews
  for delete to authenticated using ((select public.is_owner()));

-- Preserve the manually featured Google reviews already shown by the homepage.
insert into public.site_google_reviews (author, review_text, stars, sort_order, is_published)
select seed.author, seed.review_text, 5, seed.sort_order, true
from (values
  ('Ashli Elizabath Chacko', 'Recently I purchased a grape wine color lehanga for rent from Swaasa Bridal Rental shop, Trivandrum. It was really amazing, and affordable. No words to describe the look when I wear it on my engagement day. Thank you Swaasa for your beautiful outfit, support and really amazing team who helped me and my family for the end to end process. I''m really happy and my family too. ❤️🫂', 10),
  ('Sashi Kalathil', 'Had a wonderful experience visiting this place! My friend''s daughter rent out a lehenga from here, They have a very beautiful collection of dresses. Every piece is well-maintained and in excellent condition. Definitely worth a visit if you''re looking for high end dress in a low budget.', 20),
  ('Rohini Devi R', 'A big thanks to Swaasa for providing such amazing service and beautiful rental outfits at truly affordable rates. These days, most of us look for quality alternatives for event wear since we may not use them again and Swaasa made that possible without compromising on my dream look. I’m so glad I chose their outfit for my special day. I wouldn’t have been able to afford such a gorgeous lehenga if I had gone for a custom one, but Swaasa gave me that experience at a fraction of the price. The staff were also incredibly empathetic, helpful, and caring, which made the entire service smooth and pleasant. I also loved that they offer semi-stitched options at very budget-friendly prices. Overall, I had a wonderful experience with the boutique and would highly recommend Swaasa to anyone looking for stunning yet affordable outfits and rentals.', 30),
  ('Littu Mol', 'Rented my reception outfit from @swaasa wedding rentals and I''m SO glad I did... I wore their maroon lehenga with gold embroidery and felt like an absolute queen. The pics came out stunning and it was even prettier in person. So many compliments all night...🥹❤️ The Swaasa team altered it exactly to my measurements. Quality was 10/10. No stains, no loose threads. It was heavy but surprisingly comfy to wear.💃🏻 The girl Sumayya Super sweet and so helpful🫂 If you''re a Tvm bride looking for a rental, don''t think twice. Thank you Swaasa Rentals for making me feel so beautiful on our reception night...❤️💯', 40),
  ('Ancy L Mohan', 'Excellent service! The staff are very cordial and make you feel completely comfortable. The collection and quality of the dresses are far better compared to other shops, and the prices are very reasonable.', 50),
  ('Aswathy Asok', 'We rented a dress from Swasaa and it was absolutely stunning! The fit, the quality, and the elegance were beyond our expectations. Thank you so much, team, for making our day extra special. Your service, timely delivery, and attention to detail truly stood out. Highly recommended for anyone looking for perfect outfits and a hassle-free experience!', 60),
  ('Shajeena Sharafudeen', 'I had a very good time with swaasa the outfits provided for my events was absolutely fantastic. The staff handled everything perfectly. And I loved the ambiance. For your rentals and customisation visit swaasa they are the masters in this', 70)
) as seed(author, review_text, sort_order)
where not exists (
  select 1 from public.site_google_reviews existing
  where lower(existing.author) = lower(seed.author) and existing.review_text = seed.review_text
);

create table if not exists public.site_lookbook_photos (
  id uuid primary key default gen_random_uuid(),
  image_url text not null check (char_length(btrim(image_url)) > 0),
  storage_path text not null check (char_length(btrim(storage_path)) > 0),
  caption text not null check (char_length(btrim(caption)) between 5 and 180),
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists site_lookbook_photos_public_order_idx
  on public.site_lookbook_photos (is_published, sort_order, created_at desc);

alter table public.site_lookbook_photos enable row level security;
revoke all on table public.site_lookbook_photos from public, anon, authenticated;
grant select on table public.site_lookbook_photos to anon, authenticated;
grant insert, update, delete on table public.site_lookbook_photos to authenticated;

drop policy if exists site_lookbook_photos_anon_read on public.site_lookbook_photos;
create policy site_lookbook_photos_anon_read on public.site_lookbook_photos
  for select to anon using (is_published);

drop policy if exists site_lookbook_photos_authenticated_read on public.site_lookbook_photos;
create policy site_lookbook_photos_authenticated_read on public.site_lookbook_photos
  for select to authenticated using (is_published or (select public.is_owner()));

drop policy if exists site_lookbook_photos_owner_insert on public.site_lookbook_photos;
create policy site_lookbook_photos_owner_insert on public.site_lookbook_photos
  for insert to authenticated with check ((select public.is_owner()));

drop policy if exists site_lookbook_photos_owner_update on public.site_lookbook_photos;
create policy site_lookbook_photos_owner_update on public.site_lookbook_photos
  for update to authenticated using ((select public.is_owner())) with check ((select public.is_owner()));

drop policy if exists site_lookbook_photos_owner_delete on public.site_lookbook_photos;
create policy site_lookbook_photos_owner_delete on public.site_lookbook_photos
  for delete to authenticated using ((select public.is_owner()));

commit;
