create table public.laukur_live_pickup_locations (
 reservation_id uuid primary key references public.reservations(id) on delete cascade,
 latitude double precision not null check (latitude between -90 and 90),
 longitude double precision not null check (longitude between -180 and 180),
 heading double precision check (heading >= 0 and heading < 360),
 route_line jsonb not null default '[]'::jsonb check (jsonb_typeof(route_line)='array' and jsonb_array_length(route_line)<=500 and octet_length(route_line::text)<=24000),
 updated_at timestamptz not null default now()
);
alter table public.laukur_live_pickup_locations enable row level security;
revoke all on public.laukur_live_pickup_locations from public,anon,authenticated;
grant select,insert,update,delete on public.laukur_live_pickup_locations to authenticated;
create policy live_pickup_read_participants on public.laukur_live_pickup_locations for select to authenticated using (
 exists (select 1 from public.reservations r where r.id=laukur_live_pickup_locations.reservation_id and (
 r.buyer_id=(select auth.uid()) or (r.seller_id=(select auth.uid()) and r.status='confirmed' and not r.is_demo and r.pickup_eta is not null and now()>=r.pickup_eta-interval '30 minutes' and laukur_live_pickup_locations.updated_at>now()-interval '90 seconds')
 ))
);
create policy live_pickup_buyer_insert on public.laukur_live_pickup_locations for insert to authenticated with check (
 exists (select 1 from public.reservations r where r.id=laukur_live_pickup_locations.reservation_id and r.buyer_id=(select auth.uid()) and r.status='confirmed' and not r.is_demo and r.pickup_eta is not null and now()>=r.pickup_eta-interval '30 minutes')
);
create policy live_pickup_buyer_update on public.laukur_live_pickup_locations for update to authenticated using (
 exists (select 1 from public.reservations r where r.id=laukur_live_pickup_locations.reservation_id and r.buyer_id=(select auth.uid()))
) with check (
 exists (select 1 from public.reservations r where r.id=laukur_live_pickup_locations.reservation_id and r.buyer_id=(select auth.uid()) and r.status='confirmed' and not r.is_demo and r.pickup_eta is not null and now()>=r.pickup_eta-interval '30 minutes')
);
create policy live_pickup_buyer_delete on public.laukur_live_pickup_locations for delete to authenticated using (
 exists (select 1 from public.reservations r where r.id=laukur_live_pickup_locations.reservation_id and r.buyer_id=(select auth.uid()))
);
create function public.laukur_live_pickup_stamp() returns trigger language plpgsql security invoker set search_path='' as $$
begin new.updated_at:=statement_timestamp(); return new; end;
$$;
revoke all on function public.laukur_live_pickup_stamp() from public,anon,authenticated;
create trigger laukur_live_pickup_stamp before insert or update on public.laukur_live_pickup_locations for each row execute function public.laukur_live_pickup_stamp();
create index laukur_live_pickup_updated_idx on public.laukur_live_pickup_locations(updated_at);
select cron.schedule('laukur-live-pickup-cleanup','* * * * *',$job$
 delete from public.laukur_live_pickup_locations l where l.updated_at < now()-interval '90 seconds' or not exists (select 1 from public.reservations r where r.id=l.reservation_id and r.status='confirmed' and not r.is_demo and r.pickup_eta is not null and now()>=r.pickup_eta-interval '30 minutes');
$job$);
