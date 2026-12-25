alter table public.reservation_payment_tests
 add column correction_status text not null default 'none' check(correction_status in ('none','pending','approved','rejected','withdrawn')),
 add column correction_amount_cents integer,
 add column correction_revision integer not null default 0 check(correction_revision>=0),
 add column capture_amount_cents integer check(capture_amount_cents is null or capture_amount_cents between 50 and amount_cents),
 add constraint correction_amount_valid check ((correction_status in ('none','withdrawn') and correction_amount_cents is null) or (correction_status in ('pending','approved','rejected') and correction_amount_cents is not null and correction_amount_cents>=50 and correction_amount_cents<amount_cents));
grant select(correction_status,correction_amount_cents,correction_revision,capture_amount_cents) on public.reservation_payment_tests to authenticated;

create table public.payment_correction_notices(
 id uuid primary key default gen_random_uuid(),
 reservation_id uuid not null references public.reservations(id) on delete restrict,
 recipient_id uuid not null references auth.users(id) on delete cascade,
 actor_id uuid not null references auth.users(id) on delete cascade,
 revision integer not null,
 kind text not null check(kind in ('proposed','approved','rejected','withdrawn')),
 amount_cents integer not null check(amount_cents>=50),
 created_at timestamptz not null default now(),
 read_at timestamptz,
 unique(reservation_id,revision,kind)
);
create index payment_correction_notice_recipient on public.payment_correction_notices(recipient_id,created_at desc);
alter table public.payment_correction_notices enable row level security;
revoke all on public.payment_correction_notices from public,anon,authenticated;
grant select(id,reservation_id,revision,kind,amount_cents,created_at,read_at),update(read_at) on public.payment_correction_notices to authenticated;
create policy correction_notice_select on public.payment_correction_notices for select to authenticated using(recipient_id=(select auth.uid()));
create policy correction_notice_read on public.payment_correction_notices for update to authenticated using(recipient_id=(select auth.uid()) and read_at is null) with check(recipient_id=(select auth.uid()) and read_at is not null);

create function laukur_private.payment_correction_action(p_reservation uuid,p_action text,p_amount integer,p_revision integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=(select auth.uid()); r public.reservations%rowtype; p public.reservation_payment_tests%rowtype; target uuid; next_status text; next_amount integer; next_rev integer; notice_kind text;
begin
 if uid is null then raise exception 'not permitted' using errcode='42501';end if;
 select * into r from public.reservations where id=p_reservation and uid in (buyer_id,seller_id) for update;
 if not found or r.status<>'confirmed' then raise exception 'confirmed reservation required';end if;
 if not exists(select 1 from public.stripe_sandbox_testers where user_id=r.buyer_id) or not exists(select 1 from public.stripe_sandbox_testers where user_id=r.seller_id) then raise exception 'sandbox only';end if;
 select * into p from public.reservation_payment_tests where reservation_id=r.id and test_mode for update;
 if not found or p.status<>'authorized' or p.capture_before is null or p.capture_before<=now() or p.receipt_requested_at is not null or p.release_requested_at is not null or p.capture_amount_cents is not null then raise exception 'authorization not available';end if;
 if p_revision is distinct from p.correction_revision then raise exception 'correction changed';end if;
 next_rev:=p.correction_revision;
 if p_action='propose' and uid=r.buyer_id then
   if p_amount is null or p_amount<50 or p_amount>=p.amount_cents then raise exception 'invalid reduced amount';end if;
   next_status:='pending';next_amount:=p_amount;next_rev:=next_rev+1;target:=r.seller_id;notice_kind:='proposed';
 elsif p_action in ('approve','reject') and uid=r.seller_id and p.correction_status='pending' and p_amount is not distinct from p.correction_amount_cents then
   next_status:=case when p_action='approve' then 'approved' else 'rejected' end; next_amount:=p.correction_amount_cents;target:=r.buyer_id;notice_kind:=next_status;
 elsif p_action='withdraw' and uid=r.buyer_id and p.correction_status in ('pending','approved','rejected') and p_amount=p.amount_cents then
   next_status:='withdrawn';next_amount:=null;next_rev:=next_rev+1;target:=r.seller_id;notice_kind:='withdrawn';
 else raise exception 'invalid correction action' using errcode='42501';end if;
 update public.reservation_payment_tests set correction_status=next_status,correction_amount_cents=next_amount,correction_revision=next_rev,updated_at=now() where id=p.id returning * into p;
 insert into public.payment_correction_notices(reservation_id,recipient_id,actor_id,revision,kind,amount_cents) values(r.id,target,uid,next_rev,notice_kind,coalesce(next_amount,p.amount_cents));
 return jsonb_build_object('correction_status',p.correction_status,'correction_amount_cents',p.correction_amount_cents,'correction_revision',p.correction_revision);
end $$;
revoke all on function laukur_private.payment_correction_action(uuid,text,integer,integer) from public,anon,authenticated;
grant execute on function laukur_private.payment_correction_action(uuid,text,integer,integer) to authenticated;
create function public.laukur_payment_correction(p_reservation uuid,p_action text,p_amount integer,p_revision integer) returns jsonb language sql security invoker set search_path='' as $$
 select laukur_private.payment_correction_action(p_reservation,p_action,p_amount,p_revision)
$$;
revoke all on function public.laukur_payment_correction(uuid,text,integer,integer) from public,anon,authenticated;
grant execute on function public.laukur_payment_correction(uuid,text,integer,integer) to authenticated;

CREATE OR REPLACE FUNCTION public.laukur_stripe_sandbox_request_capture_v2(p_reservation_id uuid, p_buyer_id uuid, p_expected integer)
 RETURNS reservation_payment_tests
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare r public.reservations%rowtype; p public.reservation_payment_tests%rowtype; dest text; final_amount integer;
begin
 if current_user<>'service_role' then raise exception 'not permitted' using errcode='42501';end if;
 select * into r from public.reservations where id=p_reservation_id and buyer_id=p_buyer_id for update;
 if not found or r.status not in ('confirmed','received') then raise exception 'reservation must be confirmed';end if;
 if not exists(select 1 from public.stripe_sandbox_testers where user_id=r.buyer_id) or not exists(select 1 from public.stripe_sandbox_testers where user_id=r.seller_id) then raise exception 'tester access required';end if;
 select * into p from public.reservation_payment_tests where reservation_id=r.id and test_mode for update;
 if not found or p.stripe_payment_intent_id is null or p.release_requested_at is not null then raise exception 'payment not eligible';end if;
 if p.receipt_requested_at is not null and p.status in ('authorized','captured') then
  if p_expected is distinct from coalesce(p.capture_amount_cents,p.amount_cents) then raise exception 'capture amount changed';end if;return p;end if;
 if p.correction_status in ('pending','rejected') then raise exception 'correction not approved';end if;
 final_amount:=case when p.correction_status='approved' then p.correction_amount_cents else p.amount_cents end;
 if final_amount is null or final_amount<50 or final_amount>p.amount_cents or final_amount is distinct from p_expected then raise exception 'capture amount changed';end if;
 if p.status<>'authorized' or p.capture_before is null or p.capture_before<=now() or r.status<>'confirmed' then raise exception 'authorization not available';end if;
 select stripe_account_id into dest from public.stripe_sandbox_sellers where user_id=r.seller_id and test_mode;
 if dest is null then raise exception 'seller not enrolled';end if;
 -- Pilot only: zero platform commission. The amount is set from the immutable server amount.
 update public.reservation_payment_tests set receipt_requested_at=now(),transfer_destination_account_id=dest,capture_amount_cents=final_amount,transfer_amount_cents=final_amount,updated_at=now() where id=p.id returning * into p;
 return p;
end $function$
;
revoke all on function public.laukur_stripe_sandbox_request_capture_v2(uuid,uuid,integer) from public,anon,authenticated;
grant execute on function public.laukur_stripe_sandbox_request_capture_v2(uuid,uuid,integer) to service_role;
CREATE OR REPLACE FUNCTION public.laukur_stripe_sandbox_request_capture(p_reservation_id uuid, p_buyer_id uuid)
 RETURNS reservation_payment_tests
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare r public.reservations%rowtype; p public.reservation_payment_tests%rowtype; dest text;
begin
 if current_user<>'service_role' then raise exception 'not permitted' using errcode='42501';end if;
 select * into r from public.reservations where id=p_reservation_id and buyer_id=p_buyer_id for update;
 if not found or r.status not in ('confirmed','received') then raise exception 'reservation must be confirmed';end if;
 if not exists(select 1 from public.stripe_sandbox_testers where user_id=r.buyer_id) or not exists(select 1 from public.stripe_sandbox_testers where user_id=r.seller_id) then raise exception 'tester access required';end if;
 select * into p from public.reservation_payment_tests where reservation_id=r.id and test_mode for update;
 if not found or p.stripe_payment_intent_id is null or p.release_requested_at is not null then raise exception 'payment not eligible';end if;
 if p.correction_status in ('pending','approved','rejected') or (p.capture_amount_cents is not null and p.capture_amount_cents<>p.amount_cents) then raise exception 'updated capture required';end if;
 if p.receipt_requested_at is not null and p.status in ('authorized','captured') then return p;end if;
 if p.status<>'authorized' or p.capture_before is null or p.capture_before<=now() or r.status<>'confirmed' then raise exception 'authorization not available';end if;
 select stripe_account_id into dest from public.stripe_sandbox_sellers where user_id=r.seller_id and test_mode;
 if dest is null then raise exception 'seller not enrolled';end if;
 -- Pilot only: zero platform commission. The amount is set from the immutable server amount.
 update public.reservation_payment_tests set receipt_requested_at=now(),transfer_destination_account_id=dest,capture_amount_cents=amount_cents,transfer_amount_cents=amount_cents,updated_at=now() where id=p.id returning * into p;
 return p;
end $function$
;
CREATE OR REPLACE FUNCTION public.laukur_stripe_sandbox_event_v2(p_event_id text, p_event_type text, p_object_id text, p_event_created bigint, p_payment_id uuid, p_reservation_id uuid, p_amount_cents integer, p_currency text, p_status text, p_capture_before timestamp with time zone, p_received_cents integer)
 RETURNS text
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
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
  if p_status='captured' and (p_received_cents is distinct from coalesce(row_payment.capture_amount_cents,row_payment.amount_cents) or (row_payment.receipt_requested_at is not null and row_payment.transfer_amount_cents is distinct from p_received_cents)) then raise exception 'captured amount mismatch';end if;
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
end $function$
;
revoke all on function public.laukur_stripe_sandbox_event_v2(text,text,text,bigint,uuid,uuid,integer,text,text,timestamptz,integer) from public,anon,authenticated;
grant execute on function public.laukur_stripe_sandbox_event_v2(text,text,text,bigint,uuid,uuid,integer,text,text,timestamptz,integer) to service_role;
CREATE OR REPLACE FUNCTION public.laukur_stripe_sandbox_event(p_event_id text, p_event_type text, p_object_id text, p_event_created bigint, p_payment_id uuid, p_reservation_id uuid, p_amount_cents integer, p_currency text, p_status text, p_capture_before timestamp with time zone)
 RETURNS text
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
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
  if p_status='captured' and coalesce(row_payment.capture_amount_cents,row_payment.amount_cents)<>p_amount_cents then raise exception 'updated event handler required';end if;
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
end $function$
;
CREATE OR REPLACE FUNCTION public.laukur_stripe_sandbox_claim_refund_with_reason(p_report uuid, p_admin uuid, p_expected integer, p_reason text, p_existing_only boolean)
 RETURNS stripe_sandbox_refunds
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare report public.reservation_problem_reports%rowtype;
pay public.reservation_payment_tests%rowtype;
outrow public.stripe_sandbox_refunds%rowtype;
reason text:=nullif(btrim(coalesce(p_reason,'')),'');
begin
 if current_user<>'service_role' then raise exception 'not permitted' using errcode='42501';end if;
 select * into report from public.reservation_problem_reports where id=p_report for update;
 if not found then raise exception 'report missing';end if;
 select * into outrow from public.stripe_sandbox_refunds where report_id=p_report;
 if found then
  if outrow.amount_cents<>p_expected then raise exception 'amount mismatch';end if;
  if outrow.seller_reason is null then
   if reason is null or char_length(reason) not between 10 and 1000 then raise exception 'seller reason required';end if;
   update public.stripe_sandbox_refunds set seller_reason=reason,updated_at=now() where id=outrow.id returning * into outrow;
  elsif reason is not null and reason<>outrow.seller_reason then raise exception 'seller reason already recorded';end if;
  return outrow;
 end if;
 if p_existing_only then raise exception 'existing refund required';end if;
 if reason is null or char_length(reason) not between 10 and 1000 then raise exception 'seller reason required';end if;
 if report.status not in ('open','reviewing') then raise exception 'active report required';end if;
 perform 1 from public.reservations where id=report.reservation_id and buyer_id=report.buyer_id and status='received' for update;
 if not found then raise exception 'received order required';end if;
 select * into pay from public.reservation_payment_tests where reservation_id=report.reservation_id and test_mode and status='captured' and transfer_status='transferred' and stripe_payment_intent_id is not null and stripe_transfer_id is not null for update;
 if not found or coalesce(pay.capture_amount_cents,pay.amount_cents)<>p_expected or pay.currency<>'eur' or pay.transfer_amount_cents is null or pay.transfer_amount_cents>coalesce(pay.capture_amount_cents,pay.amount_cents) then raise exception 'eligible payment missing';end if;
 insert into public.stripe_sandbox_refunds(report_id,payment_id,approved_by,amount_cents,reversal_amount_cents,seller_reason)
 values(report.id,pay.id,p_admin,coalesce(pay.capture_amount_cents,pay.amount_cents),pay.transfer_amount_cents,reason)
 returning * into outrow;
 return outrow;
end $function$
;
CREATE OR REPLACE FUNCTION laukur_admin_private.sandbox_refund_summary(p_report uuid, p_reservation uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 select jsonb_build_object('amount_cents',coalesce(p.capture_amount_cents,p.amount_cents),'eligible',p.status='captured' and p.transfer_status='transferred' and p.stripe_transfer_id is not null and p.stripe_payment_intent_id is not null,'status',r.status,'reversal_status',r.reversal_status,'seller_reason',r.seller_reason)
 from public.reservation_payment_tests p left join public.stripe_sandbox_refunds r on r.report_id=p_report and r.payment_id=p.id
 where p.reservation_id=p_reservation and p.test_mode limit 1
$function$
;
