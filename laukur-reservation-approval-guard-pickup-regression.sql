create or replace function laukur_private.guard_sandbox_payment_transition()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
 p public.reservation_payment_tests%rowtype;
 c laukur_private.expiry_policy%rowtype;
 has_payment boolean;
 block_reason text;
begin
 if old.status=new.status then return new; end if;
 select * into p from public.reservation_payment_tests where reservation_id=old.id;
 has_payment:=found;
 if old.status='pending' and new.status='confirmed' then
   -- UPDATE already owns the reservation row lock. The release RPC takes this
   -- same lock before setting release_requested_at. Do not reverse lock order.
   if not old.is_demo then
     select * into c from laukur_private.expiry_policy where singleton;
   end if;
   -- Wall-clock time, not the transaction start, includes time spent waiting.
   block_reason:=laukur_private.reservation_approval_block_reason(
     old.created_at,old.pickup_eta,clock_timestamp(),has_payment,p.status,p.capture_before,
     p.release_requested_at,c.enabled_from,c.pending_hours,c.grace_hours,c.max_days);
   if block_reason is not null then
     raise exception using message=block_reason,errcode='23514';
   end if;
   if has_payment and new.pickup_eta is not null and new.pickup_eta>=p.capture_before then
     raise exception using message='pickup exceeds payment authorization',errcode='23514';
   end if;
   return new;
 end if;
 if not has_payment then return new; end if;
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

-- Trigger-level regression with isolated temporary tables (no real orders).
create temporary table approval_reservation_fixture (
 id uuid primary key,status text,created_at timestamptz,pickup_eta timestamptz,is_demo boolean
) on commit drop;
create temporary table approval_payment_fixture (
 reservation_id uuid primary key,status text,capture_before timestamptz,release_requested_at timestamptz
) on commit drop;
do $$
declare def text;
begin
 select pg_get_functiondef('laukur_private.guard_sandbox_payment_transition()'::regprocedure) into def;
 def:=replace(replace(def,'laukur_private.guard_sandbox_payment_transition()','pg_temp.approval_guard_with_fixture()'),'public.reservation_payment_tests','pg_temp.approval_payment_fixture');
 execute def;
end $$;
create trigger approval_fixture_guard before update of status on approval_reservation_fixture
 for each row execute function pg_temp.approval_guard_with_fixture();
do $$
declare c laukur_private.expiry_policy%rowtype;
 a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); d uuid:=gen_random_uuid();
 t timestamptz:=clock_timestamp();
begin
 select * into strict c from laukur_private.expiry_policy where singleton;
 -- Fresh policy-covered order, valid authorization.
 insert into pg_temp.approval_reservation_fixture values
 (a,'pending',t,null,false),(b,'pending',t,null,false),
 (d,'pending',t-make_interval(hours=>c.pending_hours)-interval '1 second',null,false);
 insert into pg_temp.approval_payment_fixture values
 (a,'authorized',t+interval '2 hours',null),(b,'authorized',t+interval '2 hours',t);
 update pg_temp.approval_reservation_fixture set status='confirmed' where id=a;
 if not exists(select 1 from pg_temp.approval_reservation_fixture where id=a and status='confirmed') then raise exception 'valid approval failed'; end if;
 begin
   update pg_temp.approval_reservation_fixture set status='confirmed' where id=b;
   raise exception 'release marker failed to block approval';
 exception when check_violation then
   if sqlerrm<>'reservation release in progress' then raise; end if;
 end;
 if not exists(select 1 from pg_temp.approval_reservation_fixture where id=b and status='pending') then raise exception 'blocked approval changed status'; end if;
 if t-make_interval(hours=>c.pending_hours)-interval '1 second'>=c.enabled_from then
   begin
     update pg_temp.approval_reservation_fixture set status='confirmed',pickup_eta=t+interval '1 hour' where id=d;
     raise exception 'expired approval failed to block';
   exception when check_violation then
     if sqlerrm<>'reservation approval expired' then raise; end if;
   end;
 else raise exception 'expiry policy not old enough for isolated test'; end if;
 update pg_temp.approval_payment_fixture set status='cancelled' where reservation_id=b;
 update pg_temp.approval_reservation_fixture set status='cancelled' where id=b;
 if not exists(select 1 from pg_temp.approval_reservation_fixture where id=b and status='cancelled') then raise exception 'released cancellation failed'; end if;
end $$;
