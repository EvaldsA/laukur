-- Limit live pickup sharing to 30 minutes before and after the planned pickup.
-- The buyer retains access to and can delete their own records; the seller
-- can read only a recent GPS update for their own confirmed reservation.
alter policy live_pickup_buyer_insert on public.laukur_live_pickup_locations
  with check (exists (select 1 from public.reservations r where r.id = laukur_live_pickup_locations.reservation_id and r.buyer_id = (select auth.uid()) and r.status = 'confirmed' and not r.is_demo and r.pickup_eta is not null and now() >= r.pickup_eta - interval '30 minutes' and now() <= r.pickup_eta + interval '30 minutes'));

alter policy live_pickup_buyer_update on public.laukur_live_pickup_locations
  with check (exists (select 1 from public.reservations r where r.id = laukur_live_pickup_locations.reservation_id and r.buyer_id = (select auth.uid()) and r.status = 'confirmed' and not r.is_demo and r.pickup_eta is not null and now() >= r.pickup_eta - interval '30 minutes' and now() <= r.pickup_eta + interval '30 minutes'));

alter policy live_pickup_read_participants on public.laukur_live_pickup_locations
  using (exists (
    select 1 from public.reservations r
    where r.id = laukur_live_pickup_locations.reservation_id
      and (r.buyer_id = (select auth.uid()) or (
        r.seller_id = (select auth.uid()) and r.status = 'confirmed'
        and not r.is_demo and r.pickup_eta is not null
        and now() >= r.pickup_eta - interval '30 minutes'
        and now() <= r.pickup_eta + interval '30 minutes'
        and laukur_live_pickup_locations.updated_at > now() - interval '90 seconds'
      ))
  ));
