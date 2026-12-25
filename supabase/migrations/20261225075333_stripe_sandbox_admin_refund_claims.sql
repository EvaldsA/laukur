create table public.stripe_sandbox_refunds (
 id uuid primary key default gen_random_uuid(),
 report_id uuid not null unique references public.reservation_problem_reports(id) on delete restrict,
 payment_id uuid not null unique references public.reservation_payment_tests(id) on delete restrict,
 approved_by uuid not null references auth.users(id) on delete restrict,
 amount_cents integer not null check(amount_cents>0),
 reversal_amount_cents integer not null check(reversal_amount_cents>0 and reversal_amount_cents<=amount_cents),
 status text not null default 'requested' check(status in ('requested','pending','requires_action','succeeded','failed','canceled')),
 reversal_status text not null default 'not_started' check(reversal_status in ('not_started','retry','reversed')),
 stripe_refund_id text unique,
 stripe_reversal_id text unique,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.stripe_sandbox_refunds enable row level security;
revoke all on public.stripe_sandbox_refunds from public,anon,authenticated;
grant select,insert,update on public.stripe_sandbox_refunds to service_role;
create function public.laukur_stripe_sandbox_claim_refund(p_report uuid,p_admin uuid,p_expected integer) returns public.stripe_sandbox_refunds language plpgsql security invoker set search_path='' as $$
declare report public.reservation_problem_reports%rowtype;
pay public.reservation_payment_tests%rowtype;
outrow public.stripe_sandbox_refunds%rowtype;
begin
 if current_user<>'service_role' then raise exception 'not permitted' using errcode='42501';end if;
 select * into report from public.reservation_problem_reports where id=p_report for update;
 if not found then raise exception 'report missing';end if;
 select * into outrow from public.stripe_sandbox_refunds where report_id=p_report;
 if found then
  if outrow.amount_cents<>p_expected then raise exception 'amount mismatch';end if;
  return outrow;
 end if;
 if report.status not in ('open','reviewing') then raise exception 'active report required';end if;
 perform 1 from public.reservations where id=report.reservation_id and buyer_id=report.buyer_id and status='received' for update;
 if not found then raise exception 'received order required';end if;
 select * into pay from public.reservation_payment_tests where reservation_id=report.reservation_id and test_mode and status='captured' and transfer_status='transferred' and stripe_payment_intent_id is not null and stripe_transfer_id is not null for update;
 if not found or pay.amount_cents<>p_expected or pay.currency<>'eur' or pay.transfer_amount_cents is null or pay.transfer_amount_cents>pay.amount_cents then raise exception 'eligible payment missing';end if;
 insert into public.stripe_sandbox_refunds(report_id,payment_id,approved_by,amount_cents,reversal_amount_cents)
 values(report.id,pay.id,p_admin,pay.amount_cents,pay.transfer_amount_cents)
 returning * into outrow;
 return outrow;
end $$;
create function public.laukur_stripe_sandbox_record_refund(p_id uuid,p_refund text,p_status text) returns boolean language plpgsql security invoker set search_path='' as $$
declare r public.stripe_sandbox_refunds%rowtype;
begin
 if current_user<>'service_role' then raise exception 'not permitted' using errcode='42501';end if;
 if p_refund is null or p_refund not like 're_%' or p_status not in ('pending','requires_action','succeeded','failed','canceled') then raise exception 'invalid refund';end if;
 select * into r from public.stripe_sandbox_refunds where id=p_id for update;
 if not found or (r.stripe_refund_id is not null and r.stripe_refund_id<>p_refund) then raise exception 'refund mismatch';end if;
 if r.status not in ('succeeded','failed','canceled') then
  update public.stripe_sandbox_refunds set stripe_refund_id=p_refund,status=p_status,updated_at=now() where id=r.id;
 elsif r.status<>p_status then return false;
 end if;
 if p_status='succeeded' then
  update public.reservation_payment_tests set status='refunded',updated_at=now() where id=r.payment_id and test_mode and status='captured';
 end if;
 return true;
end $$;
revoke all on function public.laukur_stripe_sandbox_claim_refund(uuid,uuid,integer),public.laukur_stripe_sandbox_record_refund(uuid,text,text) from public,anon,authenticated;
grant execute on function public.laukur_stripe_sandbox_claim_refund(uuid,uuid,integer),public.laukur_stripe_sandbox_record_refund(uuid,text,text) to service_role;
create function laukur_admin_private.sandbox_refund_summary(p_report uuid,p_reservation uuid) returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('amount_cents',p.amount_cents,'eligible',p.status='captured' and p.transfer_status='transferred' and p.stripe_transfer_id is not null and p.stripe_payment_intent_id is not null,'status',r.status,'reversal_status',r.reversal_status)
 from public.reservation_payment_tests p left join public.stripe_sandbox_refunds r on r.report_id=p_report and r.payment_id=p.id
 where p.reservation_id=p_reservation and p.test_mode limit 1
$$;
revoke all on function laukur_admin_private.sandbox_refund_summary(uuid,uuid) from public,anon,authenticated;
CREATE OR REPLACE FUNCTION laukur_admin_private.problem_reports_filtered(p_search text, p_offset integer, p_filter text, p_user uuid, p_role text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare result jsonb;
begin
 if auth.uid() is null or not laukur_admin_private.is_admin() then raise exception 'Administrator access required' using errcode='42501';end if;
 if p_filter is null or p_filter not in ('all','active','archive','open','reviewing','resolved','closed') then raise exception 'Invalid filter' using errcode='22023';end if;
 if (p_user is null and p_role is not null) or (p_user is not null and (p_role is null or p_role not in ('buyer','seller'))) then raise exception 'Invalid participant filter' using errcode='22023';end if;
 with matched as (
 select p.id,p.reservation_id,p.description,p.contact_attempted,p.status,p.resolution_note,p.created_at,p.updated_at,p.resolved_at,
 r.buyer_id,r.seller_id,r.product_name,r.buyer_name,r.seller_name,r.quantity,r.unit,r.price_cents
 from public.reservation_problem_reports p join public.reservations r on r.id=p.reservation_id
 where (p_user is null or (p_role='buyer' and r.buyer_id=p_user) or (p_role='seller' and r.seller_id=p_user))
 and strpos(lower(concat_ws(' ',r.product_name,r.buyer_name,r.seller_name,p.description,p.reservation_id::text)),lower(left(btrim(coalesce(p_search,'')),100)))>0
 ), filtered as (
 select * from matched where p_filter='all' or status=p_filter or (p_filter='active' and status in ('open','reviewing')) or (p_filter='archive' and status in ('resolved','closed'))
 ), page_rows as (
 select * from filtered order by case when status='open' then 0 when status='reviewing' then 1 else 2 end,created_at desc,id limit 30 offset greatest(coalesce(p_offset,0),0)
 )
 select jsonb_build_object(
 'total',(select count(*) from filtered),
 'active_total',(select count(*) from matched where status in ('open','reviewing')),
 'archive_total',(select count(*) from matched where status in ('resolved','closed')),
 'all_total',(select count(*) from matched),
 'rows',coalesce((select jsonb_agg((to_jsonb(page_rows)-'buyer_id'-'seller_id')||jsonb_build_object('buyer_stats',laukur_admin_private.participant_stats(page_rows.buyer_id,'buyer'),'seller_stats',laukur_admin_private.participant_stats(page_rows.seller_id,'seller'),'refund',laukur_admin_private.sandbox_refund_summary(page_rows.id,page_rows.reservation_id)) order by case when page_rows.status='open' then 0 when page_rows.status='reviewing' then 1 else 2 end,page_rows.created_at desc,page_rows.id) from page_rows),'[]'::jsonb)
 ) into result;
 return result;
end $function$;
