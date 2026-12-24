alter table public.reservation_payment_tests
 add column if not exists receipt_requested_at timestamptz,
 add column if not exists release_requested_at timestamptz,
 add column if not exists transfer_status text not null default 'not_started' check(transfer_status in ('not_started','pending','transferred','retry','review')),
 add column if not exists transfer_amount_cents integer check(transfer_amount_cents is null or transfer_amount_cents>0),
 add column if not exists transfer_destination_account_id text,
 add column if not exists transfer_started_at timestamptz,
 add column if not exists stripe_transfer_id text unique,
 add column if not exists transferred_at timestamptz;
grant select(receipt_requested_at,release_requested_at,transfer_status,transfer_amount_cents,transferred_at) on public.reservation_payment_tests to authenticated;

create or replace function public.laukur_stripe_sandbox_request_capture(p_reservation_id uuid,p_buyer_id uuid)
returns public.reservation_payment_tests language plpgsql security invoker set search_path='' as $$
declare r public.reservations%rowtype; p public.reservation_payment_tests%rowtype; dest text;
begin
 if current_user<>'service_role' then raise exception 'not permitted' using errcode='42501';end if;
 select * into r from public.reservations where id=p_reservation_id and buyer_id=p_buyer_id for update;
 if not found or r.status not in ('confirmed','received') then raise exception 'reservation must be confirmed';end if;
 if not exists(select 1 from public.stripe_sandbox_testers where user_id=r.buyer_id) or not exists(select 1 from public.stripe_sandbox_testers where user_id=r.seller_id) then raise exception 'tester access required';end if;
 select * into p from public.reservation_payment_tests where reservation_id=r.id and test_mode for update;
 if not found or p.stripe_payment_intent_id is null or p.release_requested_at is not null then raise exception 'payment not eligible';end if;
 if p.receipt_requested_at is not null and p.status in ('authorized','captured') then return p;end if;
 if p.status<>'authorized' or p.capture_before is null or p.capture_before<=now() or r.status<>'confirmed' then raise exception 'authorization not available';end if;
 select stripe_account_id into dest from public.stripe_sandbox_sellers where user_id=r.seller_id and test_mode;
 if dest is null then raise exception 'seller not enrolled';end if;
 -- Pilot only: zero platform commission. The amount is set from the immutable server amount.
 update public.reservation_payment_tests set receipt_requested_at=now(),transfer_destination_account_id=dest,transfer_amount_cents=amount_cents,updated_at=now() where id=p.id returning * into p;
 return p;
end $$;
revoke all on function public.laukur_stripe_sandbox_request_capture(uuid,uuid) from public,anon,authenticated;
grant execute on function public.laukur_stripe_sandbox_request_capture(uuid,uuid) to service_role;
create or replace function public.laukur_stripe_sandbox_request_release(p_reservation_id uuid,p_actor_id uuid)
returns public.reservation_payment_tests language plpgsql security invoker set search_path='' as $$
declare r public.reservations%rowtype;p public.reservation_payment_tests%rowtype;
begin
 if current_user<>'service_role' then raise exception 'not permitted' using errcode='42501';end if;
 select * into r from public.reservations where id=p_reservation_id and p_actor_id in (buyer_id,seller_id) for update;
 if not found then raise exception 'reservation not found';end if;
 select * into p from public.reservation_payment_tests where reservation_id=r.id and test_mode for update;
 if not found then raise exception 'payment not found';end if;
 if p.status in ('cancelled','expired','refunded') then return p;end if;
 if p.receipt_requested_at is not null or p.status='captured' then raise exception 'capture already requested';end if;
 update public.reservation_payment_tests set release_requested_at=coalesce(release_requested_at,now()),updated_at=now() where id=p.id returning * into p;
 return p;
end $$;
revoke all on function public.laukur_stripe_sandbox_request_release(uuid,uuid) from public,anon,authenticated;
grant execute on function public.laukur_stripe_sandbox_request_release(uuid,uuid) to service_role;
create or replace function public.laukur_stripe_sandbox_begin_transfer(p_payment_id uuid)
returns public.reservation_payment_tests language plpgsql security invoker set search_path='' as $$
declare p public.reservation_payment_tests%rowtype;
begin
 if current_user<>'service_role' then raise exception 'not permitted' using errcode='42501';end if;
 select * into p from public.reservation_payment_tests where id=p_payment_id and test_mode for update;
 if not found or p.status<>'captured' or p.receipt_requested_at is null or p.transfer_amount_cents is null or p.transfer_destination_account_id is null then raise exception 'transfer not eligible';end if;
 if not exists(select 1 from public.reservations r where r.id=p.reservation_id and r.status='received') then raise exception 'receipt missing';end if;
 if p.stripe_transfer_id is not null then return p;end if;
 if p.transfer_status='review' or (p.transfer_started_at is not null and p.transfer_started_at<now()-interval '23 hours') then raise exception 'transfer requires review';end if;
 update public.reservation_payment_tests set transfer_started_at=coalesce(transfer_started_at,now()),transfer_status='pending',updated_at=now() where id=p.id returning * into p;
 return p;
end $$;
revoke all on function public.laukur_stripe_sandbox_begin_transfer(uuid) from public,anon,authenticated;
grant execute on function public.laukur_stripe_sandbox_begin_transfer(uuid) to service_role;
CREATE OR REPLACE FUNCTION laukur_private.reservation_transition()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare actor uuid := (select auth.uid());
begin
 -- A verified sandbox capture can close the order only after the buyer's durable receipt request.
 if actor is null and (select auth.jwt()->>'role')='service_role'
   and old.status='confirmed' and new.status='received'
   and new.cancellation_reason is not distinct from old.cancellation_reason
   and new.cancelled_by is not distinct from old.cancelled_by
   and exists(select 1 from public.reservation_payment_tests p where p.reservation_id=old.id and p.test_mode and p.status='captured' and p.receipt_requested_at is not null)
 then new.updated_at:=now();return new;end if;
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
   update public.products set quantity=quantity+old.quantity where id=old.product_id and seller_id=old.seller_id;
 elsif old.status='confirmed' and actor=old.buyer_id and new.status='received' then null;
 else raise exception 'invalid reservation transition';
 end if;
 new.updated_at:=now();
 return new;
end $function$
;
create or replace function public.laukur_stripe_sandbox_event(
 p_event_id text,p_event_type text,p_object_id text,p_event_created bigint,
 p_payment_id uuid,p_reservation_id uuid,p_amount_cents integer,p_currency text,
 p_status text,p_capture_before timestamptz
) returns text language plpgsql security invoker set search_path='' as $$
declare row_payment public.reservation_payment_tests%rowtype;
 outcome text:='ignored';
begin
 if current_user<>'service_role' then raise exception 'not permitted' using errcode='42501';end if;
 if exists(select 1 from public.stripe_sandbox_webhook_receipts where event_id=p_event_id) then return 'duplicate';end if;
 if p_event_type in ('charge.dispute.created','charge.refunded','payout.failed') then outcome:='review';
 elsif p_event_type like 'payment_intent.%' and p_payment_id is not null then
  perform 1 from public.reservations where id=p_reservation_id for update;
  select * into row_payment from public.reservation_payment_tests where id=p_payment_id and reservation_id=p_reservation_id and test_mode for update;
  if not found then raise exception 'payment mapping not found';end if;
  if row_payment.amount_cents<>p_amount_cents or row_payment.currency<>p_currency or p_object_id not like 'pi_%'
      or (row_payment.stripe_payment_intent_id is not null and row_payment.stripe_payment_intent_id<>p_object_id) then
    raise exception 'payment mapping mismatch';
  end if;
  -- Ignore out-of-order events and never regress terminal or authorized states.
  if p_event_created>=row_payment.last_stripe_event_created and p_status is not null
     and row_payment.status not in ('captured','cancelled','expired','refunded')
     and not (row_payment.status='authorized' and p_status not in ('authorized','captured','cancelled','expired')) then
    update public.reservation_payment_tests set
      stripe_payment_intent_id=p_object_id,status=p_status,
      last_stripe_event_created=p_event_created,updated_at=now(),
      authorized_at=case when p_status='authorized' then coalesce(authorized_at,to_timestamp(p_event_created)) else authorized_at end,
      capture_before=coalesce(p_capture_before,capture_before),
      captured_at=case when p_status='captured' then coalesce(captured_at,to_timestamp(p_event_created)) else captured_at end,
      released_at=case when p_status in ('cancelled','expired') then coalesce(released_at,to_timestamp(p_event_created)) else released_at end
    where id=p_payment_id;
    outcome:='applied';
    if p_status='captured' and row_payment.receipt_requested_at is not null then
      update public.reservations set status='received' where id=p_reservation_id and status='confirmed';
    elsif p_status='captured' then
      update public.reservation_payment_tests set transfer_status='review' where id=p_payment_id;
    end if;
  end if;
 end if;
 insert into public.stripe_sandbox_webhook_receipts(event_id,event_type,object_id,event_created,outcome)
 values(p_event_id,p_event_type,p_object_id,p_event_created,outcome) on conflict(event_id) do nothing;
 return outcome;
end $$;
revoke all on function public.laukur_stripe_sandbox_event(text,text,text,bigint,uuid,uuid,integer,text,text,timestamptz) from public,anon,authenticated;
grant execute on function public.laukur_stripe_sandbox_event(text,text,text,bigint,uuid,uuid,integer,text,text,timestamptz) to service_role;