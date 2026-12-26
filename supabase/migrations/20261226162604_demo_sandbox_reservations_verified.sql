-- Only operator-created products can be marked as fictional Sandbox fixtures.
alter table public.products add column is_demo boolean not null default false;
alter table public.reservations add column is_demo boolean not null default false;
grant select(is_demo) on public.products to anon,authenticated;
grant select(is_demo) on public.reservations to authenticated;
create or replace function laukur_private.guard_demo_product_flag() returns trigger language plpgsql set search_path='' as $$
begin
 if tg_op='INSERT' then
  if new.is_demo and current_user not in ('postgres','service_role') then raise exception 'demo flag is server controlled' using errcode='42501';end if;
 elsif new.is_demo is distinct from old.is_demo and current_user not in ('postgres','service_role') then raise exception 'demo flag is server controlled' using errcode='42501';
 end if;
 return new;
end $$;
create trigger products_guard_demo_flag before insert or update of is_demo on public.products for each row execute function laukur_private.guard_demo_product_flag();
create or replace function laukur_private.guard_demo_reservation_flag() returns trigger language plpgsql set search_path='' as $$
begin
 if new.is_demo is distinct from old.is_demo then raise exception 'demo reservation flag immutable' using errcode='42501';end if;
 return new;
end $$;
create trigger reservation_demo_flag_immutable before update of is_demo on public.reservations for each row execute function laukur_private.guard_demo_reservation_flag();
CREATE OR REPLACE FUNCTION laukur_private.reservation_prepare()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare p public.products%rowtype;
begin
 if auth.uid() is null or new.buyer_id is distinct from auth.uid() then raise exception 'not permitted'; end if;
 select * into p from public.products where id=new.product_id and is_active and quantity>=new.quantity and (available_until is null or available_until>now());
 if not found or p.seller_id=auth.uid() then raise exception 'product unavailable'; end if;
 if new.price_cents is distinct from p.price_cents then raise exception 'price changed'; end if;
 if new.pickup_eta is not null and p.available_until is not null and new.pickup_eta>=p.available_until then raise exception 'product unavailable at pickup'; end if;
 new.is_demo:=p.is_demo;
 if p.is_demo and not exists(select 1 from public.stripe_sandbox_testers t where t.user_id=auth.uid()) then raise exception 'demo sandbox buyer access required'; end if;
 new.seller_id:=p.seller_id; new.product_name:=p.name; new.unit:=p.unit; new.icon:=p.icon; new.area:=p.area; new.latitude:=p.latitude; new.longitude:=p.longitude; new.status:='pending';
 select coalesce(nullif(btrim(display_name),''),'Pircējs') into new.buyer_name from public.profiles where id=auth.uid();
 new.buyer_name:=coalesce(new.buyer_name,'Pircējs');
 select coalesce(nullif(btrim(farm),''),nullif(btrim(display_name),''),'Pārdevējs') into new.seller_name from public.seller_public_profiles where seller_id=p.seller_id;
 new.seller_name:=coalesce(new.seller_name,'Pārdevējs');
 return new;
end $function$; 
CREATE OR REPLACE FUNCTION laukur_private.reservation_transition()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare actor uuid := (select auth.uid());
begin
 -- System expiry is only permitted in the privileged scheduled database transaction.
 if actor is null and session_user=current_user and current_setting('role',true) in ('none','postgres')
 and current_setting('laukur.expiry_job',true)='on'
 and old.status in ('pending','confirmed') and new.status='cancelled' and new.cancelled_by='system'
 and exists(select 1 from laukur_private.expiry_policy c
   where c.singleton and old.created_at>=c.enabled_from
   and new.cancellation_reason=laukur_private.expiry_reason(old.status,old.created_at,old.pickup_eta,
      (select p.capture_before from public.reservation_payment_tests p where p.reservation_id=old.id),now(),c.pending_hours,c.grace_hours,c.max_days))
 and not exists(select 1 from public.reservation_payment_tests p where p.reservation_id=old.id and (not p.test_mode or p.receipt_requested_at is not null or p.status not in ('cancelled','expired','refunded')))
 then
   if old.status='confirmed' and not old.is_demo then
     update public.products set quantity=quantity+old.quantity where id=old.product_id and seller_id=old.seller_id;
   end if;
   new.updated_at:=now();return new;
 end if;
 -- A verified sandbox capture can close the order only after the buyer's durable receipt request.
 if actor is null and (select auth.jwt()->>'role')='service_role'
   and old.status='confirmed' and new.status='received'
   and new.cancellation_reason is not distinct from old.cancellation_reason
   and new.cancelled_by is not distinct from old.cancelled_by
   and exists(select 1 from public.reservation_payment_tests p where p.reservation_id=old.id and p.test_mode and p.status='captured' and p.receipt_requested_at is not null)
 then new.updated_at:=now();return new;end if;
 -- Demo reservations are confirmed only after verified Sandbox authorization.
 if old.is_demo and old.status='pending' and new.status='confirmed' then
   if actor is not null or (select auth.jwt()->>'role') is distinct from 'service_role' or new.cancelled_by is distinct from old.cancelled_by or new.cancellation_reason is distinct from old.cancellation_reason or not exists(
     select 1 from public.reservation_payment_tests p where p.reservation_id=old.id and p.test_mode and p.status='authorized' and p.amount_cents=old.quantity*old.price_cents and p.capture_before>now() and p.release_requested_at is null and (old.pickup_eta is null or old.pickup_eta<p.capture_before)
   ) then raise exception 'demo sandbox authorization required'; end if;
   if not exists(select 1 from public.products p where p.id=old.product_id and p.is_demo and p.is_active and p.seller_id=old.seller_id and p.quantity>=old.quantity) then raise exception 'demo product unavailable'; end if;
   new.updated_at:=now();return new;
 end if;
 if actor is null or actor not in (old.buyer_id,old.seller_id) then raise exception 'not permitted' using errcode='42501'; end if;
 if old.status=new.status then
   if new.cancellation_reason is distinct from old.cancellation_reason or new.cancelled_by is distinct from old.cancelled_by then
     raise exception 'cancellation details can only be set on cancellation';
   end if;
   return new;
 end if;
 if new.status<>'cancelled' and (new.cancellation_reason is distinct from old.cancellation_reason or new.cancelled_by is distinct from old.cancelled_by) then
   raise exception 'cancellation details can only be set on cancellation';
 end if;
 if old.status='pending' and actor=old.seller_id and new.status='confirmed' then
   update public.products set quantity=quantity-old.quantity where id=old.product_id and seller_id=actor and is_active and quantity>=old.quantity and (available_until is null or (available_until>now() and (old.pickup_eta is null or old.pickup_eta<available_until)));
   if not found then raise exception 'product unavailable'; end if;
 elsif old.status='pending' and actor=old.seller_id and new.status='rejected' then null;
 elsif old.status='pending' and actor=old.buyer_id and new.status='cancelled' then
   new.cancelled_by:='buyer';
   new.cancellation_reason:=nullif(btrim(new.cancellation_reason),'');
 elsif old.status='confirmed' and new.status='cancelled' and actor in (old.buyer_id,old.seller_id) then
   new.cancelled_by:=case when actor=old.buyer_id then 'buyer' else 'seller' end;
   new.cancellation_reason:=nullif(btrim(new.cancellation_reason),'');
   -- Restore only the original product and never change activation or expiry.
   if not old.is_demo then update public.products set quantity=quantity+old.quantity where id=old.product_id and seller_id=old.seller_id; end if;
 elsif old.status='confirmed' and actor=old.buyer_id and new.status='received' then null;
 else raise exception 'invalid reservation transition';
 end if;
 new.updated_at:=now();
 return new;
end $function$;
create or replace function laukur_private.confirm_demo_after_authorization() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if new.test_mode and new.status='authorized' and new.capture_before>now() and new.release_requested_at is null and (select auth.jwt()->>'role')='service_role' then
  update public.reservations r set status='confirmed'
    where r.id=new.reservation_id and r.is_demo and r.status='pending' and new.amount_cents=r.quantity*r.price_cents
    and (r.pickup_eta is null or r.pickup_eta<new.capture_before)
    and exists(select 1 from public.products p where p.id=r.product_id and p.seller_id=r.seller_id and p.is_demo and p.is_active and p.quantity>=r.quantity);
 end if;
 return new;
end $$;
revoke all on function laukur_private.confirm_demo_after_authorization() from public,anon,authenticated;
create trigger demo_confirm_authorized after insert or update of status,capture_before on public.reservation_payment_tests for each row execute function laukur_private.confirm_demo_after_authorization();

CREATE OR REPLACE FUNCTION public.require_verified_product_pickup()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
  if new.is_demo and current_user in ('postgres','service_role') then return new; end if;
  if tg_op = 'UPDATE' then
    if new.seller_id is not distinct from old.seller_id and new.area is not distinct from old.area and new.latitude is not distinct from old.latitude and new.longitude is not distinct from old.longitude then
      return new;
    end if;
  end if;
  if not exists (
    select 1 from public.verified_pickup_addresses v
    where v.seller_id=new.seller_id and v.address=new.area
    and v.latitude=new.latitude and v.longitude=new.longitude
  ) then
    raise exception 'verified pickup address required' using errcode='23514';
  end if;
  return new;
end;
$function$
;
CREATE OR REPLACE FUNCTION laukur_private.queue_product_watch_notices()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare available_now boolean; label text;
begin
 if new.is_demo then return new; end if;
 if (select auth.uid()) is null then return new;end if;
 if not new.is_active or new.quantity<=0 or (new.available_until is not null and new.available_until<=now()) then return new;end if;
 if tg_op='UPDATE' then
  if old.is_active and old.quantity>0 and (old.available_until is null or old.available_until>now()) and old.name=new.name then return new;end if;
 end if;
 available_now:=public.watch_seller_available_now(new.seller_id);
 select coalesce(nullif(btrim(farm),''),nullif(btrim(display_name),''),'Pārdevējs') into label from public.seller_public_profiles where seller_id=new.seller_id;
 insert into public.product_watch_notices(user_id,product_id,seller_id,product_name,seller_name,icon,area,match_seller,match_product,delivered_at)
 select hits.user_id,new.id,new.seller_id,new.name,coalesce(label,'Pārdevējs'),new.icon,new.area,bool_or(hits.by_seller),bool_or(hits.by_product),case when available_now then now() else null end
 from (
  select f.user_id,true as by_seller,false as by_product from public.seller_follows f where f.seller_id=new.seller_id and f.alerts
  union all
  select w.user_id,false,true from public.product_watches w where strpos(lower(new.name),w.keyword)>0
 ) hits where hits.user_id<>new.seller_id group by hits.user_id
 on conflict(user_id,product_id) do nothing;
 return new;
end $function$
;
-- Atomic smoke test: all fixture purchases and payment records are rolled back before commit.
do $verify$
declare seller uuid; buyer uuid; product uuid; booking uuid; stock numeric; state text; marker boolean;
begin
 select id into strict seller from auth.users where lower(email)='laukur.demo@gmail.com';
 select t.user_id into strict buyer from public.stripe_sandbox_testers t join public.profiles p on p.id=t.user_id where t.user_id<>seller limit 1;
 begin
  perform set_config('request.jwt.claim.sub',seller::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',seller,'role','authenticated')::text,true);
  insert into public.products(seller_id,name,category,unit,price_cents,quantity,area,is_active,icon,latitude,longitude,is_demo)
  values(seller,'Temporary verification fixture','Test','kg',300,10,'Test location',true,'🍎',56.9,24.1,true) returning id into product;
  perform set_config('request.jwt.claim.sub',buyer::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',buyer,'role','authenticated')::text,true);
  insert into public.reservations(product_id,buyer_id,quantity,price_cents) values(product,buyer,2,300) returning id,status,is_demo into booking,state,marker;
  if state<>'pending' or not marker then raise exception 'demo reservation must begin pending'; end if;
  -- Seller cannot approve a demo purchase manually before authorization.
  perform set_config('request.jwt.claim.sub',seller::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',seller,'role','authenticated')::text,true);
  begin
   update public.reservations set status='confirmed' where id=booking;
   raise exception using errcode='ZX002',message='unexpected manual approval';
  exception when raise_exception then
   if sqlerrm<>'demo sandbox authorization required' then raise;end if;
  end;
  perform set_config('request.jwt.claim.sub','',true);
  perform set_config('request.jwt.claims','{"role":"service_role"}',true);
  insert into public.reservation_payment_tests(reservation_id,amount_cents,status) values(booking,600,'created');
  if (select status from public.reservations where id=booking)<>'pending' then raise exception 'early confirmation';end if;
  -- Simulates the already-verified webhook database transition only, not a Stripe event or charge.
  update public.reservation_payment_tests set status='authorized',capture_before=now()+interval '1 day' where reservation_id=booking;
  if (select status from public.reservations where id=booking)<>'confirmed' then raise exception 'demo auto confirmation failed';end if;
  if (select quantity from public.products where id=product)<>10 then raise exception 'demo stock changed';end if;
  update public.reservation_payment_tests set status='cancelled' where reservation_id=booking;
  perform set_config('request.jwt.claim.sub',buyer::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',buyer,'role','authenticated')::text,true);
  update public.reservations set status='cancelled' where id=booking;
  if (select quantity from public.products where id=product)<>10 then raise exception 'demo stock restored incorrectly';end if;
  raise exception using errcode='ZX001',message='rollback verification fixture';
 exception when sqlstate 'ZX001' then null;
 end;
 if exists(select 1 from public.products where id=product) or exists(select 1 from public.reservations where id=booking) then raise exception 'test data leaked';end if;
end $verify$;
