alter table public.stripe_sandbox_refunds add column seller_reason text check(seller_reason is null or char_length(btrim(seller_reason)) between 10 and 1000);
create table public.seller_refund_notices(
 id uuid primary key default gen_random_uuid(),
 refund_id uuid not null references public.stripe_sandbox_refunds(id) on delete restrict,
 reservation_id uuid not null references public.reservations(id) on delete restrict,
 seller_id uuid not null references auth.users(id) on delete cascade,
 kind text not null check(kind in ('refund','reversal_retry','reversal_completed')),
 product_name text not null,
 amount_cents integer not null check(amount_cents>0),
 reversal_amount_cents integer not null check(reversal_amount_cents>0 and reversal_amount_cents<=amount_cents),
 seller_reason text not null check(char_length(seller_reason) between 10 and 1000),
 reversal_status text not null check(reversal_status in ('not_started','retry','reversed')),
 created_at timestamptz not null default now(),
 read_at timestamptz,
 unique(refund_id,kind)
);
create index seller_refund_notices_seller_idx on public.seller_refund_notices(seller_id,created_at desc,id);
alter table public.seller_refund_notices enable row level security;
revoke all on public.seller_refund_notices from public,anon,authenticated;
grant select(id,refund_id,reservation_id,kind,product_name,amount_cents,reversal_amount_cents,seller_reason,reversal_status,created_at,read_at) on public.seller_refund_notices to authenticated;
grant update(read_at) on public.seller_refund_notices to authenticated;
grant select,insert,update on public.seller_refund_notices to service_role;
create policy seller_refund_notices_select on public.seller_refund_notices for select to authenticated using(seller_id=(select auth.uid()));
create policy seller_refund_notices_mark_read on public.seller_refund_notices for update to authenticated using(seller_id=(select auth.uid()) and read_at is null) with check(seller_id=(select auth.uid()) and read_at is not null);
create function laukur_admin_private.emit_seller_refund_notice() returns trigger language plpgsql security invoker set search_path='' as $$
declare o record; event_kind text;
begin
 if new.status<>'succeeded' or new.seller_reason is null then return new;end if;
 if old.status is distinct from new.status or old.seller_reason is null then event_kind:='refund';
 elsif old.reversal_status is distinct from new.reversal_status and new.reversal_status='reversed' then event_kind:='reversal_completed';
 elsif old.reversal_status is distinct from new.reversal_status and new.reversal_status='retry' then event_kind:='reversal_retry';
 else return new;end if;
 select r.id,r.seller_id,r.product_name into o from public.reservation_payment_tests p join public.reservations r on r.id=p.reservation_id where p.id=new.payment_id and p.test_mode;
 if not found then raise exception 'seller refund mapping missing';end if;
 insert into public.seller_refund_notices(refund_id,reservation_id,seller_id,kind,product_name,amount_cents,reversal_amount_cents,seller_reason,reversal_status)
 values(new.id,o.id,o.seller_id,event_kind,coalesce(o.product_name,'Darījums'),new.amount_cents,new.reversal_amount_cents,new.seller_reason,new.reversal_status)
 on conflict(refund_id,kind) do nothing;
 return new;
end $$;
revoke all on function laukur_admin_private.emit_seller_refund_notice() from public,anon,authenticated;
create trigger seller_refund_notice_after_update after update of status,reversal_status,seller_reason on public.stripe_sandbox_refunds for each row execute function laukur_admin_private.emit_seller_refund_notice();
CREATE OR REPLACE FUNCTION public.laukur_stripe_sandbox_claim_refund_with_reason(p_report uuid,p_admin uuid,p_expected integer,p_reason text,p_existing_only boolean)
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
 if not found or pay.amount_cents<>p_expected or pay.currency<>'eur' or pay.transfer_amount_cents is null or pay.transfer_amount_cents>pay.amount_cents then raise exception 'eligible payment missing';end if;
 insert into public.stripe_sandbox_refunds(report_id,payment_id,approved_by,amount_cents,reversal_amount_cents,seller_reason)
 values(report.id,pay.id,p_admin,pay.amount_cents,pay.transfer_amount_cents,reason)
 returning * into outrow;
 return outrow;
end $function$;
revoke all on function public.laukur_stripe_sandbox_claim_refund_with_reason(uuid,uuid,integer,text,boolean) from public,anon,authenticated;
grant execute on function public.laukur_stripe_sandbox_claim_refund_with_reason(uuid,uuid,integer,text,boolean) to service_role;
revoke execute on function public.laukur_stripe_sandbox_claim_refund(uuid,uuid,integer) from service_role;
CREATE OR REPLACE FUNCTION laukur_admin_private.sandbox_refund_summary(p_report uuid, p_reservation uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 select jsonb_build_object('amount_cents',p.amount_cents,'eligible',p.status='captured' and p.transfer_status='transferred' and p.stripe_transfer_id is not null and p.stripe_payment_intent_id is not null,'status',r.status,'reversal_status',r.reversal_status,'seller_reason',r.seller_reason)
 from public.reservation_payment_tests p left join public.stripe_sandbox_refunds r on r.report_id=p_report and r.payment_id=p.id
 where p.reservation_id=p_reservation and p.test_mode limit 1
$function$;
revoke all on function laukur_admin_private.sandbox_refund_summary(uuid,uuid) from public,anon,authenticated;