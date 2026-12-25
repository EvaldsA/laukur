alter table public.reservation_payment_tests
 add column correction_reason text check(correction_reason in ('quantity','quality','other')),
 add column correction_note text check(char_length(correction_note)<=200),
 add constraint correction_reason_note_valid check(correction_reason is distinct from 'other' or nullif(btrim(correction_note),'') is not null);
grant select(correction_reason,correction_note) on public.reservation_payment_tests to authenticated;
alter table public.payment_correction_notices
 add column reason text check(reason in ('quantity','quality','other')),
 add column note text check(char_length(note)<=200);
grant select(reason,note) on public.payment_correction_notices to authenticated;
create index payment_correction_notices_reservation_idx on public.payment_correction_notices(reservation_id,revision desc,created_at desc);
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
 if not exists(select 1 from public.stripe_sandbox_testers where user_id=r.buyer_id) or not exists(select 1 from public.stripe_sandbox_testers where user_id=r.seller_id) then raise exception 'sandbox only';end if;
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
revoke all on function laukur_payment_private.payment_correction_action_v2(uuid,text,integer,integer,text,text) from public,anon,authenticated;
grant execute on function laukur_payment_private.payment_correction_action_v2(uuid,text,integer,integer,text,text) to authenticated;
create function public.laukur_payment_correction_v2(p_reservation uuid,p_action text,p_amount integer,p_revision integer,p_reason text,p_note text) returns jsonb language sql security invoker set search_path='' as $$
 select laukur_payment_private.payment_correction_action_v2(p_reservation,p_action,p_amount,p_revision,p_reason,p_note)
$$;
revoke all on function public.laukur_payment_correction_v2(uuid,text,integer,integer,text,text) from public,anon,authenticated;
grant execute on function public.laukur_payment_correction_v2(uuid,text,integer,integer,text,text) to authenticated;
create or replace function laukur_payment_private.payment_correction_action(p_reservation uuid,p_action text,p_amount integer,p_revision integer) returns jsonb language sql security invoker set search_path='' as $$
 select laukur_payment_private.payment_correction_action_v2(p_reservation,p_action,p_amount,p_revision,null,null)
$$;
CREATE OR REPLACE FUNCTION laukur_admin_private.sandbox_refund_summary(p_report uuid, p_reservation uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 select jsonb_build_object('amount_cents',coalesce(p.capture_amount_cents,p.amount_cents),'eligible',p.status='captured' and p.transfer_status='transferred' and p.stripe_transfer_id is not null and p.stripe_payment_intent_id is not null,'status',r.status,'reversal_status',r.reversal_status,'seller_reason',r.seller_reason,'original_amount_cents',p.amount_cents,'correction_history',coalesce((select jsonb_agg(to_jsonb(h) order by h.revision desc,h.created_at desc) from (select n.revision,n.kind,n.amount_cents,n.reason,n.note,n.created_at from public.payment_correction_notices n where n.reservation_id=p.reservation_id order by n.revision desc,n.created_at desc,n.id desc limit 50) h),'[]'::jsonb))
 from public.reservation_payment_tests p left join public.stripe_sandbox_refunds r on r.report_id=p_report and r.payment_id=p.id
 where p.reservation_id=p_reservation and p.test_mode limit 1
$function$
;
