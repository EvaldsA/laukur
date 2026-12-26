alter table public.products add column photo_path text;
alter table public.products add constraint products_photo_path_matches_owner
  check (photo_path is null or photo_path = seller_id::text || '/' || id::text || '.jpg');
grant select (photo_path) on public.products to anon;
grant select (photo_path), insert (photo_path), update (photo_path) on public.products to authenticated;
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('laukur-product-photos', 'laukur-product-photos', true, 200000, array['image/jpeg']::text[]);
create policy laukur_product_photos_insert_own on storage.objects
  for insert to authenticated with check (
    bucket_id = 'laukur-product-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$'
  );
create policy laukur_product_photos_select_own on storage.objects
  for select to authenticated using (
    bucket_id = 'laukur-product-photos' and (storage.foldername(name))[1] = (select auth.uid())::text
  );
create policy laukur_product_photos_update_own on storage.objects
  for update to authenticated using (
    bucket_id = 'laukur-product-photos' and (storage.foldername(name))[1] = (select auth.uid())::text
  ) with check (
    bucket_id = 'laukur-product-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.jpg$'
  );
create policy laukur_product_photos_delete_own on storage.objects
  for delete to authenticated using (
    bucket_id = 'laukur-product-photos' and (storage.foldername(name))[1] = (select auth.uid())::text
  );
