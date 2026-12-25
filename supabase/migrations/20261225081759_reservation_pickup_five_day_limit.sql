create function laukur_private.reservation_pickup_limit() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if new.pickup_eta is not null and new.pickup_eta > statement_timestamp() + interval '120 hours' then
   raise exception 'reservation pickup exceeds 5 days' using errcode='23514';
 end if;
 return new;
end $$;
revoke all on function laukur_private.reservation_pickup_limit() from public,anon,authenticated;
create trigger reservation_pickup_limit before insert or update of pickup_eta on public.reservations
for each row execute function laukur_private.reservation_pickup_limit();

create or replace function laukur_private.guard_sandbox_payment_transition() returns trigger
language plpgsql security definer set search_path='' as $$
declare p public.reservation_payment_tests%rowtype;
begin
 if old.status=new.status then return new;end if;
 select * into p from public.reservation_payment_tests where reservation_id=old.id;
 if not found then return new;end if;
 if new.status='confirmed' and (p.status<>'authorized' or p.capture_before is null or p.capture_before<=now()) then
   raise exception 'sandbox payment authorization required';
 elsif new.status='confirmed' and new.pickup_eta is not null and new.pickup_eta>=p.capture_before then
   raise exception 'pickup exceeds payment authorization';
 elsif new.status in ('cancelled','rejected') and p.status not in ('cancelled','expired','refunded') then
   raise exception 'release sandbox payment first';
 elsif new.status='received' and p.status<>'captured' then
   raise exception 'sandbox capture not enabled';
 end if;
 return new;
end $$;