-- Laukur buyer-only planned journeys. Deleting a journey never deletes a reservation.
create table public.buyer_trips (
 id uuid primary key default gen_random_uuid(),
 buyer_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 plan jsonb not null check (jsonb_typeof(plan)='object' and octet_length(plan::text)<=1000000),
 created_at timestamptz not null default now()
);
create index buyer_trips_owner_created_idx on public.buyer_trips(buyer_id,created_at desc);
alter table public.buyer_trips enable row level security;
revoke all on public.buyer_trips from public,anon,authenticated;
grant select,insert,delete on public.buyer_trips to authenticated;
create policy buyer_trips_read on public.buyer_trips for select to authenticated using ((select auth.uid())=buyer_id);
create policy buyer_trips_insert on public.buyer_trips for insert to authenticated with check ((select auth.uid())=buyer_id);
create policy buyer_trips_delete on public.buyer_trips for delete to authenticated using ((select auth.uid())=buyer_id);

create table public.buyer_trip_reservations (
 reservation_id uuid primary key references public.reservations(id) on delete cascade,
 trip_id uuid not null references public.buyer_trips(id) on delete cascade,
 buyer_id uuid not null default auth.uid() references auth.users(id) on delete cascade
);
create index buyer_trip_reservations_trip_idx on public.buyer_trip_reservations(trip_id);
create index buyer_trip_reservations_owner_idx on public.buyer_trip_reservations(buyer_id);
alter table public.buyer_trip_reservations enable row level security;
revoke all on public.buyer_trip_reservations from public,anon,authenticated;
grant select,insert on public.buyer_trip_reservations to authenticated;
create policy buyer_trip_reservations_read on public.buyer_trip_reservations for select to authenticated using ((select auth.uid())=buyer_id);
create policy buyer_trip_reservations_insert on public.buyer_trip_reservations for insert to authenticated with check (
 (select auth.uid())=buyer_id
 and exists (select 1 from public.buyer_trips t where t.id=trip_id and t.buyer_id=(select auth.uid()))
 and exists (select 1 from public.reservations r where r.id=reservation_id and r.buyer_id=(select auth.uid()))
);

-- Keep the existing reservation INSERT triggers/RLS and make the trip, orders and links atomic.
create function public.laukur_submit_buyer_trip(p_trip_id uuid,p_plan jsonb,p_requests jsonb,p_reservation_ids uuid[])
returns setof public.reservations
language plpgsql security invoker set search_path=''
as $$
declare
 v_uid uuid := auth.uid();
 v_ids uuid[];
 v_count integer;
begin
 if v_uid is null or p_trip_id is null or p_plan is null or jsonb_typeof(p_plan)<>'object'
  or p_requests is null or jsonb_typeof(p_requests)<>'array'
  or jsonb_array_length(p_requests) not between 1 and 100
  or coalesce(cardinality(p_reservation_ids),0) not between 1 and 100
  or array_position(p_reservation_ids,null) is not null then
  raise exception 'invalid trip request' using errcode='22023';
 end if;
 select array_agg(x.id),count(distinct x.id) into v_ids,v_count
 from jsonb_to_recordset(p_requests) as x(id uuid,product_id uuid,quantity numeric,price_cents integer,pickup_eta timestamptz);
 if v_count<>jsonb_array_length(p_requests) or not (v_ids <@ p_reservation_ids) then
  raise exception 'invalid trip links' using errcode='22023';
 end if;
 if exists(select 1 from public.buyer_trips t where t.id=p_trip_id and t.buyer_id=v_uid) then
  if (select count(*) from public.buyer_trip_reservations l where l.trip_id=p_trip_id and l.reservation_id=any(v_ids))<>v_count then
   raise exception 'trip retry mismatch' using errcode='22023';
  end if;
  return query select r.* from public.reservations r where r.id=any(v_ids) and r.buyer_id=v_uid;
  return;
 end if;
 if exists(select 1 from public.buyer_trip_reservations l where l.reservation_id=any(p_reservation_ids)) then
  raise exception 'reservation already linked to trip' using errcode='23505';
 end if;
 if exists(select 1 from jsonb_to_recordset(p_requests) as x(id uuid,product_id uuid,quantity numeric,price_cents integer,pickup_eta timestamptz)
  where x.product_id is null or x.pickup_eta is null or x.pickup_eta<=now() or x.pickup_eta>now()+interval '5 days') then
  raise exception 'invalid pickup time' using errcode='22023';
 end if;
 insert into public.buyer_trips(id,buyer_id,plan) values(p_trip_id,v_uid,p_plan);
 insert into public.reservations(id,product_id,quantity,price_cents,pickup_eta)
 select x.id,x.product_id,x.quantity,x.price_cents,x.pickup_eta
 from jsonb_to_recordset(p_requests) as x(id uuid,product_id uuid,quantity numeric,price_cents integer,pickup_eta timestamptz);
 insert into public.buyer_trip_reservations(trip_id,reservation_id,buyer_id)
 select p_trip_id,r.id,v_uid from public.reservations r where r.id=any(p_reservation_ids) and r.buyer_id=v_uid;
 get diagnostics v_count=row_count;
 if v_count<>cardinality(p_reservation_ids) then
  raise exception 'invalid trip reservation ownership' using errcode='42501';
 end if;
 return query select r.* from public.reservations r where r.id=any(v_ids) and r.buyer_id=v_uid;
end;
$$;
revoke all on function public.laukur_submit_buyer_trip(uuid,jsonb,jsonb,uuid[]) from public,anon,authenticated;
grant execute on function public.laukur_submit_buyer_trip(uuid,jsonb,jsonb,uuid[]) to authenticated;
