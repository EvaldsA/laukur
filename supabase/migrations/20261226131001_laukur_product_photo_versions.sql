alter table public.products drop constraint products_photo_path_matches_owner;
alter table public.products add constraint products_photo_path_matches_owner check (
  photo_path is null or photo_path = seller_id::text || '/' || id::text || '.jpg'
  or (left(photo_path, 74) = seller_id::text || '/' || id::text || '-' and substring(photo_path from 75) ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}[.]jpg$')
);
alter policy laukur_product_photos_insert_own on storage.objects with check (
  bucket_id = 'laukur-product-photos' and (storage.foldername(name))[1] = (select auth.uid())::text
  and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})?[.]jpg$'
);
alter policy laukur_product_photos_update_own on storage.objects with check (
  bucket_id = 'laukur-product-photos' and (storage.foldername(name))[1] = (select auth.uid())::text
  and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}(-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})?[.]jpg$'
);