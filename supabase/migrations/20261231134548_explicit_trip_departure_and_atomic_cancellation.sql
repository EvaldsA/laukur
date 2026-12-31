-- Planned pickup countdowns are only enabled by an explicit departure.
create table public.reservation_departures (
 reservation_id uuid primary key references public.reservations(id) on delete cascade,
 trip_id uuid not null references public.buyer_trips(id) on delete cascade,
 started_at timestamptz not null default now()
);
create index reservation_departures_trip_idx on public.reservation_departures(trip_id);
alter table public.reservation_departures enable row level security;
revoke all on public.reservation_departures from public,anon,authenticated;
grant select,delete on public.reservation_departures to authenticated;
grant insert(reservation_id,trip_id) on public.reservation_departures to authenticated;
create policy reservation_departures_read on public.reservation_departures for select to authenticated using (
 exists(select 1 from public.reservations r where r.id=reservation_id and ((select auth.uid())=r.buyer_id or (select auth.uid())=r.seller_id))
);
create policy reservation_departures_insert on public.reservation_departures for insert to authenticated with check (
 exists(select 1 from public.buyer_trip_reservations l join public.reservations r on r.id=l.reservation_id
 where l.reservation_id=reservation_departures.reservation_id and l.trip_id=reservation_departures.trip_id
 and l.buyer_id=(select auth.uid()) and r.buyer_id=(select auth.uid()) and r.status in ('pending','confirmed'))
);
create policy reservation_departures_delete on public.reservation_departures for delete to authenticated using (
 exists(select 1 from public.reservations r where r.id=reservation_id and r.buyer_id=(select auth.uid()))
);

create function public.laukur_start_buyer_trip(p_trip_id uuid) returns uuid[]
language plpgsql security invoker set search_path='' as $$
declare actor uuid := (select auth.uid()); result uuid[];
begin
 if actor is null then raise exception 'not permitted' using errcode='42501'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(actor::text,0));
 perform 1 from public.buyer_trips t where t.id=p_trip_id and t.buyer_id=actor for update;
 if not found then raise exception 'trip not found' using errcode='42501'; end if;
 if not exists(select 1 from public.buyer_trip_reservations l join public.reservations r on r.id=l.reservation_id
  where l.trip_id=p_trip_id and l.buyer_id=actor and r.buyer_id=actor and r.status in ('pending','confirmed')) then
  raise exception 'trip has no active reservations';
 end if;
 -- Switching to a different journey stops its old countdowns without cancelling its orders.
 delete from public.reservation_departures d using public.reservations r
  where r.id=d.reservation_id and r.buyer_id=actor and d.trip_id<>p_trip_id;
 insert into public.reservation_departures(reservation_id,trip_id)
  select r.id,p_trip_id from public.buyer_trip_reservations l join public.reservations r on r.id=l.reservation_id
  where l.trip_id=p_trip_id and l.buyer_id=actor and r.buyer_id=actor and r.status in ('pending','confirmed')
  on conflict (reservation_id) do nothing;
 select coalesce(array_agg(d.reservation_id),'{}'::uuid[]) into result from public.reservation_departures d
  join public.reservations r on r.id=d.reservation_id where d.trip_id=p_trip_id and r.buyer_id=actor and r.status in ('pending','confirmed');
 return result;
end $$;
revoke all on function public.laukur_start_buyer_trip(uuid) from public,anon,authenticated;
grant execute on function public.laukur_start_buyer_trip(uuid) to authenticated;

-- Cancellation uses the same reservation transition, inventory, payment and notification guards
-- as a normal cancellation. If a Stripe release is unfinished, the transaction rolls back.
create function public.laukur_cancel_buyer_trip(p_trip_id uuid) returns integer
language plpgsql security invoker set search_path='' as $$
declare actor uuid := (select auth.uid()); cancelled integer;
begin
 if actor is null then raise exception 'not permitted' using errcode='42501'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(actor::text,0));
 perform 1 from public.buyer_trips t where t.id=p_trip_id and t.buyer_id=actor for update;
 if not found then raise exception 'trip not found' using errcode='42501'; end if;
 perform r.id from public.reservations r join public.buyer_trip_reservations l on l.reservation_id=r.id
  where l.trip_id=p_trip_id and l.buyer_id=actor and r.buyer_id=actor and r.status in ('pending','confirmed')
  order by r.id for update of r;
 update public.reservations r set status='cancelled',cancellation_reason='Atcelts brauciens'
  where r.buyer_id=actor and r.status in ('pending','confirmed') and exists(
   select 1 from public.buyer_trip_reservations l where l.trip_id=p_trip_id and l.buyer_id=actor and l.reservation_id=r.id);
 get diagnostics cancelled=row_count;
 delete from public.buyer_trips t where t.id=p_trip_id and t.buyer_id=actor;
 if not found then raise exception 'trip not found'; end if;
 return cancelled;
end $$;
revoke all on function public.laukur_cancel_buyer_trip(uuid) from public,anon,authenticated;
grant execute on function public.laukur_cancel_buyer_trip(uuid) to authenticated;
