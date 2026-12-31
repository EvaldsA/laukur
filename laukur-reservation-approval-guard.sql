-- Reservation approval is serialized with release/capture requests by the reservation row lock.
-- Keep the existing payment recovery flow and demo authorization rules intact.
create or replace function laukur_private.reservation_approval_block_reason(
  p_created timestamptz, p_pickup timestamptz, p_checked_at timestamptz,
  p_has_payment boolean, p_payment_status text, p_capture_before timestamptz,
  p_release_requested_at timestamptz, p_policy_enabled_from timestamptz,
  p_pending integer, p_grace integer, p_days integer
) returns text language sql immutable set search_path = '' as $$
 select case
   when p_has_payment and p_release_requested_at is not null then 'reservation release in progress'
   when p_created >= p_policy_enabled_from and
     laukur_private.expiry_reason('pending',p_created,p_pickup,p_capture_before,p_checked_at,p_pending,p_grace,p_days) is not null
     then 'reservation approval expired'
   when p_has_payment and (p_payment_status is distinct from 'authorized'
     or p_capture_before is null or p_capture_before<=p_checked_at)
     then 'sandbox payment authorization required'
   when p_has_payment and p_pickup is not null and p_pickup>=p_capture_before
     then 'pickup exceeds payment authorization'
   else null end
$$;
revoke all on function laukur_private.reservation_approval_block_reason(timestamptz,timestamptz,timestamptz,boolean,text,timestamptz,timestamptz,timestamptz,integer,integer,integer) from public, anon, authenticated, service_role;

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
     old.created_at,new.pickup_eta,clock_timestamp(),has_payment,p.status,p.capture_before,
     p.release_requested_at,c.enabled_from,c.pending_hours,c.grace_hours,c.max_days);
   if block_reason is not null then
     raise exception using message=block_reason,errcode='23514';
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

-- Deterministic regression tests; no business rows or Stripe calls.
do $$
declare
 t timestamptz := '2026-01-20 12:00:00+00';
 activation timestamptz := t-interval '10 days';
 x record;
 actual text;
begin
 for x in select * from (values
   ('fresh unpaid',t-interval '1 hour',null::timestamptz,false,null::text,null::timestamptz,null::timestamptz,activation,null::text),
   ('legacy unpaid',t-interval '11 days',null,false,null,null,null,activation,null),
   ('pending deadline exact',t-interval '24 hours',null,false,null,null,null,activation,'reservation approval expired'),
   ('pickup grace exact',t-interval '3 hours',t-interval '2 hours',false,null,null,null,activation,'reservation approval expired'),
   ('fresh authorization',t-interval '1 hour',t+interval '1 hour',true,'authorized',t+interval '2 hours',null,activation,null),
   ('release started',t-interval '1 hour',null,true,'authorized',t+interval '2 hours',t,activation,'reservation release in progress'),
   ('release without policy',t-interval '1 hour',null,true,'authorized',t+interval '2 hours',t,null,'reservation release in progress'),
   ('capture expired exact',t-interval '1 hour',null,true,'authorized',t,null,activation,'reservation approval expired'),
   ('legacy capture expired',t-interval '11 days',null,true,'authorized',t,null,activation,'sandbox payment authorization required'),
   ('missing capture',t-interval '1 hour',null,true,'authorized',null,null,activation,'sandbox payment authorization required'),
   ('not authorized',t-interval '1 hour',null,true,'cancelled',t+interval '2 hours',null,activation,'sandbox payment authorization required'),
   ('pickup exceeds capture',t-interval '1 hour',t+interval '2 hours',true,'authorized',t+interval '2 hours',null,activation,'pickup exceeds payment authorization'),
   ('release wins over expiry',t-interval '24 hours',null,true,'authorized',t+interval '2 hours',t,activation,'reservation release in progress')
 ) v(label,created,pickup,has_payment,payment_status,capture_before,release_requested,enabled_from,expected)
 loop
   actual:=laukur_private.reservation_approval_block_reason(x.created,x.pickup,t,x.has_payment,x.payment_status,x.capture_before,x.release_requested,x.enabled_from,24,2,5);
   if actual is distinct from x.expected then raise exception 'approval regression: %, got % expected %',x.label,actual,x.expected; end if;
 end loop;
end $$;
