-- Public catalog is read-only and limited to published, in-stock, unexpired listings.
grant select (id,seller_id,name,category,unit,price_cents,quantity,area,is_active,available_until,icon,latitude,longitude) on public.products to anon;
create policy products_guest_catalog on public.products for select to anon
using (is_active and quantity > 0 and (available_until is null or available_until > now()));

grant select (seller_id,display_name,farm,description) on public.seller_public_profiles to anon;
create policy seller_public_guest_catalog on public.seller_public_profiles for select to anon
using (exists (select 1 from public.products p where p.seller_id = seller_public_profiles.seller_id and p.is_active and p.quantity > 0 and (p.available_until is null or p.available_until > now())));

grant select (seller_id,mode,active_until,days,opens_at,closes_at) on public.seller_availability to anon;
create policy seller_availability_guest_catalog on public.seller_availability for select to anon
using (exists (select 1 from public.products p where p.seller_id = seller_availability.seller_id and p.is_active and p.quantity > 0 and (p.available_until is null or p.available_until > now())));

grant select (user_id,role,review_count,rating_sum) on public.user_rating_summary to anon;
create policy seller_rating_guest_catalog on public.user_rating_summary for select to anon
using (role = 'seller' and exists (select 1 from public.products p where p.seller_id = user_rating_summary.user_id and p.is_active and p.quantity > 0 and (p.available_until is null or p.available_until > now())));
