create table public.laukur_live_seller_locations (
 reservation_id uuid primary key references public.reservations(id) on delete cascade,
 latitude double precision not null check (latitude between -90 and 90),
 longitude double precision not null check (longitude between -180 and 180),
 accuracy double precision not null check (accuracy between 0 and 100),
 updated_at timestamptz not null default now()
);
alter table public.laukur_live_seller_locations enable row level security;
revoke all on public.laukur_live_seller_locations from public, anon, authenticated;
grant select, delete on public.laukur_live_seller_locations to authenticated;
grant insert (reservation_id,latitude,longitude,accuracy), update (reservation_id,latitude,longitude,accuracy) on public.laukur_live_seller_locations to authenticated;
create function public.laukur_live_seller_stamp() returns trigger language plpgsql set search_path='' as $$
begin
 if tg_op='UPDATE' and new.reservation_id<>old.reservation_id then raise exception 'Reservation cannot change'; end if;
 new.updated_at=now(); return new;
end $$;
revoke execute on function public.laukur_live_seller_stamp() from public, anon, authenticated;
create trigger laukur_live_seller_stamp before insert or update on public.laukur_live_seller_locations for each row execute function public.laukur_live_seller_stamp();
create policy live_seller_read on public.laukur_live_seller_locations for select to authenticated using (
 exists (select 1 from public.reservations r where r.id=reservation_id and (
 r.seller_id=(select auth.uid()) or (
 r.buyer_id=(select auth.uid()) and r.status='confirmed' and not r.is_demo
 and now() between r.pickup_eta-interval '30 minutes' and r.pickup_eta+interval '30 minutes'
 and laukur_live_seller_locations.updated_at>now()-interval '45 seconds'
 and exists(select 1 from public.reservation_departures d where d.reservation_id=r.id)
 and exists(select 1 from public.laukur_live_pickup_locations b where b.reservation_id=r.id and b.updated_at>now()-interval '45 seconds')
 ))));
create policy live_seller_insert on public.laukur_live_seller_locations for insert to authenticated with check (
 exists(select 1 from public.reservations r where r.id=reservation_id and r.seller_id=(select auth.uid()) and r.status='confirmed' and not r.is_demo and now() between r.pickup_eta-interval '30 minutes' and r.pickup_eta+interval '30 minutes' and exists(select 1 from public.reservation_departures d where d.reservation_id=r.id) and exists(select 1 from public.laukur_live_pickup_locations b where b.reservation_id=r.id and b.updated_at>now()-interval '45 seconds')));
create policy live_seller_update on public.laukur_live_seller_locations for update to authenticated using (
 exists(select 1 from public.reservations r where r.id=reservation_id and r.seller_id=(select auth.uid()))) with check (
 exists(select 1 from public.reservations r where r.id=reservation_id and r.seller_id=(select auth.uid()) and r.status='confirmed' and not r.is_demo and now() between r.pickup_eta-interval '30 minutes' and r.pickup_eta+interval '30 minutes' and exists(select 1 from public.reservation_departures d where d.reservation_id=r.id) and exists(select 1 from public.laukur_live_pickup_locations b where b.reservation_id=r.id and b.updated_at>now()-interval '45 seconds')));
create policy live_seller_delete on public.laukur_live_seller_locations for delete to authenticated using (
 exists(select 1 from public.reservations r where r.id=reservation_id and r.seller_id=(select auth.uid())));
select cron.schedule('laukur-live-seller-cleanup','* * * * *', $job$
 delete from public.laukur_live_seller_locations l where l.updated_at < now()-interval '45 seconds' or not exists (
 select 1 from public.reservations r where r.id=l.reservation_id and r.status='confirmed' and not r.is_demo and now() between r.pickup_eta-interval '30 minutes' and r.pickup_eta+interval '30 minutes' and exists(select 1 from public.reservation_departures d where d.reservation_id=r.id) and exists(select 1 from public.laukur_live_pickup_locations b where b.reservation_id=r.id and b.updated_at>now()-interval '45 seconds'));
$job$);