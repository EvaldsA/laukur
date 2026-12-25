alter table public.stripe_sandbox_testers add column buyer_only boolean not null default false;
grant select(buyer_only) on public.stripe_sandbox_testers to authenticated;
create table laukur_payment_private.google_buyer_test_access (id boolean primary key check (id), enabled boolean not null default false);
insert into laukur_payment_private.google_buyer_test_access(id,enabled) values(true,false);
revoke all on laukur_payment_private.google_buyer_test_access from public, anon, authenticated;
create or replace function laukur_payment_private.enroll_google_buyer_test() returns jsonb language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); only_buyer boolean;
begin
 if uid is null then return jsonb_build_object('buyer',false,'seller',false); end if;
 select buyer_only into only_buyer from public.stripe_sandbox_testers where user_id=uid;
 if not found and exists(select 1 from laukur_payment_private.google_buyer_test_access where id and enabled)
 and exists(select 1 from auth.users u join auth.identities i on i.user_id=u.id where u.id=uid and u.email_confirmed_at is not null and i.provider='google' and i.identity_data->>'email_verified'='true') then
 insert into public.stripe_sandbox_testers(user_id,buyer_only) values(uid,true) on conflict(user_id) do nothing;
 select buyer_only into only_buyer from public.stripe_sandbox_testers where user_id=uid;
 end if;
 return jsonb_build_object('buyer',only_buyer is not null,'seller',coalesce(not only_buyer,false));
end; $$;
revoke all on function laukur_payment_private.enroll_google_buyer_test() from public, anon, authenticated;
grant execute on function laukur_payment_private.enroll_google_buyer_test() to authenticated;
create or replace function public.laukur_enroll_google_buyer_test() returns jsonb language sql security invoker set search_path='' as $$ select laukur_payment_private.enroll_google_buyer_test(); $$;
revoke all on function public.laukur_enroll_google_buyer_test() from public, anon, authenticated;
grant execute on function public.laukur_enroll_google_buyer_test() to authenticated;
CREATE OR REPLACE FUNCTION public.laukur_stripe_sandbox_begin(p_reservation_id uuid, p_buyer_id uuid)
 RETURNS reservation_payment_tests
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare r public.reservations%rowtype; a numeric; p public.reservation_payment_tests%rowtype;
begin
 if current_user<>'service_role' then raise exception 'not permitted' using errcode='42501';end if;
 select * into r from public.reservations where id=p_reservation_id and buyer_id=p_buyer_id for update;
 if not found or r.status<>'pending' or r.buyer_id=r.seller_id then raise exception 'reservation unavailable';end if;
 if not exists(select 1 from public.stripe_sandbox_testers where user_id=r.buyer_id) or not exists(select 1 from public.stripe_sandbox_testers where user_id=r.seller_id and not buyer_only) then raise exception 'tester access required';end if;
 a:=r.quantity*r.price_cents;
 if a<>trunc(a) or a<50 or a>99999999 then raise exception 'invalid amount';end if;
 select * into p from public.reservation_payment_tests where reservation_id=r.id;
 if found then return p;end if;
 insert into public.reservation_payment_tests(reservation_id,amount_cents) values(r.id,a::integer) returning * into p;
 return p;
end $function$
;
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
 if not exists(select 1 from public.stripe_sandbox_testers where user_id=r.buyer_id) or not exists(select 1 from public.stripe_sandbox_testers where user_id=r.seller_id and not buyer_only) then raise exception 'tester access required';end if;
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
 if not exists(select 1 from public.stripe_sandbox_testers where user_id=r.buyer_id) or not exists(select 1 from public.stripe_sandbox_testers where user_id=r.seller_id and not buyer_only) then raise exception 'tester access required';end if;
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
CREATE OR REPLACE FUNCTION laukur_payment_private.payment_correction_action_v2(p_reservation uuid, p_action text, p_amount integer, p_revision integer, p_reason text, p_note text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=(select auth.uid()); r public.reservations%rowtype; p public.reservation_payment_tests%rowtype; target uuid; next_status text; next_amount integer; next_rev integer; notice_kind text; next_reason text; next_note text;
begin
 if uid is null then raise exception 'not permitted' using errcode='42501';end if;
 select * into r from public.reservations where id=p_reservation and uid in (buyer_id,seller_id) for update;
 if not found or r.status<>'confirmed' then raise exception 'confirmed reservation required';end if;
 if not exists(select 1 from public.stripe_sandbox_testers where user_id=r.buyer_id) or not exists(select 1 from public.stripe_sandbox_testers where user_id=r.seller_id and not buyer_only) then raise exception 'sandbox only';end if;
 select * into p from public.reservation_payment_tests where reservation_id=r.id and test_mode for update;
 if not found or p.status<>'authorized' or p.capture_before is null or p.capture_before<=now() or p.receipt_requested_at is not null or p.release_requested_at is not null or p.capture_amount_cents is not null then raise exception 'authorization not available';end if;
 if p_revision is distinct from p.correction_revision then raise exception 'correction changed';end if;
 next_rev:=p.correction_revision;next_reason:=p.correction_reason;next_note:=p.correction_note;
 if p_action='propose' and uid=r.buyer_id then
   if p_amount is null or p_amount<50 or p_amount>=p.amount_cents then raise exception 'invalid reduced amount';end if;
   next_reason:=p_reason;next_note:=nullif(btrim(coalesce(p_note,'')),'');
   if next_reason is null or next_reason not in ('quantity','quality','other') or char_length(coalesce(next_note,''))>200 or (next_reason='other' and next_note is null) then raise exception 'correction reason required' using errcode='23514';end if;
   next_status:='pending';next_amount:=p_amount;next_rev:=next_rev+1;target:=r.seller_id;notice_kind:='proposed';
 elsif p_action in ('approve','reject') and uid=r.seller_id and p.correction_status='pending' and p_amount is not distinct from p.correction_amount_cents then
   next_status:=case when p_action='approve' then 'approved' else 'rejected' end; next_amount:=p.correction_amount_cents;target:=r.buyer_id;notice_kind:=next_status;
 elsif p_action='withdraw' and uid=r.buyer_id and p.correction_status in ('pending','approved','rejected') and p_amount=p.amount_cents then
   next_status:='withdrawn';next_amount:=null;next_rev:=next_rev+1;target:=r.seller_id;notice_kind:='withdrawn';
 else raise exception 'invalid correction action' using errcode='42501';end if;
 update public.reservation_payment_tests set correction_status=next_status,correction_amount_cents=next_amount,correction_revision=next_rev,correction_reason=case when next_status='withdrawn' then null else next_reason end,correction_note=case when next_status='withdrawn' then null else next_note end,updated_at=now() where id=p.id returning * into p;
 insert into public.payment_correction_notices(reservation_id,recipient_id,actor_id,revision,kind,amount_cents,reason,note) values(r.id,target,uid,next_rev,notice_kind,coalesce(next_amount,p.amount_cents),next_reason,next_note);
 return jsonb_build_object('correction_status',p.correction_status,'correction_amount_cents',p.correction_amount_cents,'correction_revision',p.correction_revision,'correction_reason',p.correction_reason,'correction_note',p.correction_note);
end $function$
;