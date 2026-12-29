-- Stable, non-secret transaction number, independent of UUID and payment state.
create table laukur_private.transaction_number_registry (
 number text primary key check (number ~ '^KK-[0-9]{4}-[0-9]{4}-[0-9]{4}$')
);
alter table laukur_private.transaction_number_registry enable row level security;
revoke all on laukur_private.transaction_number_registry from public, anon, authenticated;
create function laukur_private.allocate_transaction_number() returns text
language plpgsql volatile security definer set search_path='' as $$
declare digits text; candidate text; inserted text;
begin
 for i in 1..100 loop
  digits := lpad(((('x'||substr(replace(gen_random_uuid()::text,'-',''),1,12))::bit(48)::bigint)%1000000000000)::text,12,'0');
  candidate := 'KK-'||substr(digits,1,4)||'-'||substr(digits,5,4)||'-'||substr(digits,9,4);
  insert into laukur_private.transaction_number_registry(number) values(candidate) on conflict do nothing returning number into inserted;
  if inserted is not null then return inserted; end if;
 end loop;
 raise exception 'transaction number unavailable';
end $$;
revoke all on function laukur_private.allocate_transaction_number() from public,anon,authenticated;
alter table public.reservations add column transaction_number text;
update public.reservations set transaction_number=laukur_private.allocate_transaction_number();
alter table public.reservations alter column transaction_number set not null;
alter table public.reservations add constraint reservations_transaction_number_unique unique(transaction_number),
 add constraint reservations_transaction_number_format check(transaction_number ~ '^KK-[0-9]{4}-[0-9]{4}-[0-9]{4}$');
create function laukur_private.guard_transaction_number() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if tg_op='INSERT' then
  new.transaction_number:=laukur_private.allocate_transaction_number();
 elsif new.transaction_number is distinct from old.transaction_number then
  raise exception 'transaction number is immutable' using errcode='42501';
 end if;
 return new;
end $$;
revoke all on function laukur_private.guard_transaction_number() from public,anon,authenticated;
create trigger reservation_transaction_number before insert or update of transaction_number on public.reservations
for each row execute function laukur_private.guard_transaction_number();

-- Compatibility: existing clients may still request a paginated dashboard; -1 is summary only.
CREATE OR REPLACE FUNCTION laukur_admin_private.finance_dashboard(p_period text, p_offset integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare result jsonb;
begin
 if (select auth.uid()) is null or not laukur_admin_private.is_admin() then raise exception 'not permitted' using errcode='42501';end if;
 if p_period is null or p_period not in ('all','month','30d','7d') or p_offset is null or p_offset< -1 or p_offset>1000000 then raise exception 'invalid filter' using errcode='22023';end if;
 select (
 with scope as (
  select case p_period when 'month' then date_trunc('month',now() at time zone 'Europe/Riga') at time zone 'Europe/Riga' when '30d' then now()-interval '30 days' when '7d' then now()-interval '7 days' else null end as start_at
 ), records as (
  select p.* from klaukur_finance.payment_cost_overview p cross join scope s where p.test_mode and p.currency='eur' and (s.start_at is null or coalesce(p.captured_at,p.created_at)>=s.start_at)
 ), totals as (
  select count(*) as attempts,count(*) filter(where captured_cents>0) as captured_count,count(*) filter(where status in ('cancelled','expired')) as cancelled_count,
   count(*) filter(where status='authorized') as authorized_count,coalesce(sum(captured_cents),0) as captured_cents,
   coalesce(sum(refunded_cents),0) as known_refunded_cents,count(*) filter(where refunded_cents is null) as refund_unknown,
   coalesce(sum(net_customer_payment_cents),0) as known_net_customer_cents,
   coalesce(sum(net_seller_transfer_cents),0) as known_net_seller_cents,count(*) filter(where captured_cents>0 and net_seller_transfer_cents is null) as seller_unknown,
   count(*) filter(where captured_cents>0 and actual_retained_before_costs_cents is null) as retained_unknown,
   coalesce(sum(actual_retained_before_costs_cents),0) as known_retained_cents,
   coalesce(sum(verified_payment_cost_cents),0) as known_cost_cents,count(*) filter(where captured_cents>0 and verified_payment_cost_cents is null) as cost_unknown,
   coalesce(sum(platform_after_payment_cost_cents),0) as known_result_cents,count(*) filter(where captured_cents>0 and platform_after_payment_cost_cents is null) as result_unknown,
   coalesce(sum(planned_commission_cents),0) as planned_cents,count(*) filter(where captured_cents>0 and planned_commission_cents is null) as planned_unknown,
   count(*) filter(where reconciliation_status='reconciliation_needed') as reconciliation_needed
  from records
 ), page_rows as (
  select coalesce(jsonb_agg(to_jsonb(q) order by q.event_at desc,q.reservation_id desc),'[]'::jsonb) rows from (
   select p.reservation_id,coalesce(p.captured_at,p.created_at) event_at,p.status,p.transfer_status,p.is_demo,p.captured_cents,p.payment_requested_cents,p.refunded_cents,p.net_seller_transfer_cents,p.actual_retained_before_costs_cents,p.verified_payment_cost_cents,p.platform_after_payment_cost_cents,p.planned_commission_cents,p.reconciliation_status,r.product_name
   from records p join public.reservations r on r.id=p.reservation_id order by coalesce(p.captured_at,p.created_at) desc,p.reservation_id desc,p.payment_id desc limit case when p_offset=-1 then 0 else 30 end offset greatest(p_offset,0)
  ) q
 ), payouts as (
  select count(*) as sellers,count(*) filter(where complete and observed_at>=now()-interval '2 hours') as complete_sellers,
   coalesce(sum(stripe_reported_paid_cents) filter(where complete and observed_at>=now()-interval '2 hours'),0) as known_paid_cents,
   coalesce(sum(pending_cents) filter(where complete and observed_at>=now()-interval '2 hours'),0) as known_pending_cents,
   coalesce(sum(failed_or_canceled_cents) filter(where complete and observed_at>=now()-interval '2 hours'),0) as known_failed_cents,
   min(observed_at) as oldest_scan from klaukur_finance.seller_payout_overview
 ), sync as (
  select created_at,finished_at,errors from klaukur_finance.sync_runs order by created_at desc limit 1
 ), rule as (
  select effective_from,rate_bps,fixed_cents from klaukur_finance.commission_rules where currency='eur' and effective_from<=now() order by effective_from desc limit 1
 )
 select jsonb_build_object('sandbox',true,'period',p_period,'period_start',s.start_at,'total',t.attempts,'summary',to_jsonb(t),'rows',p.rows,'payouts',to_jsonb(b),'sync',(select to_jsonb(x) from sync x),'rule',(select to_jsonb(x) from rule x)) from scope s cross join totals t cross join page_rows p cross join payouts b
 ) into result;
 return result;
end $function$;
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
 r.transaction_number,r.buyer_id,r.seller_id,r.product_name,r.buyer_name,r.seller_name,r.quantity,r.unit,r.price_cents
 from public.reservation_problem_reports p join public.reservations r on r.id=p.reservation_id
 where (p_user is null or (p_role='buyer' and r.buyer_id=p_user) or (p_role='seller' and r.seller_id=p_user))
 and strpos(lower(concat_ws(' ',r.product_name,r.buyer_name,r.seller_name,p.description,p.reservation_id::text,r.transaction_number)),lower(left(btrim(coalesce(p_search,'')),100)))>0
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

-- A full number bypasses date input; other searches require a bounded date range.
create function laukur_admin_private.finance_history(p_from date,p_to date,p_status text,p_search text,p_offset integer)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb; query_text text:=btrim(coalesce(p_search,'')); number_text text; digits text;
begin
 if (select auth.uid()) is null or not laukur_admin_private.is_admin() then raise exception 'not permitted' using errcode='42501';end if;
 if p_status is null or p_status not in ('all','captured','refunded','cancelled','expired','authorized','failed','processing','created','requires_action','no_payment') or p_offset is null or p_offset<0 or p_offset>1000000 or length(query_text)>100 then raise exception 'invalid filter' using errcode='22023';end if;
 if upper(query_text) ~ '^(KK[- ]?)?[0-9]{4}[- ]?[0-9]{4}[- ]?[0-9]{4}$' then
  digits:=regexp_replace(query_text,'[^0-9]','','g');
  number_text:='KK-'||substr(digits,1,4)||'-'||substr(digits,5,4)||'-'||substr(digits,9,4);
 elsif p_from is null or p_to is null or p_to<p_from or p_to-p_from>90 or not isfinite(p_from) or not isfinite(p_to) then
  raise exception 'date range required (maximum 91 days)' using errcode='22023';
 end if;
 with matched as (
 select r.id reservation_id,r.transaction_number,r.product_name,r.is_demo,r.status reservation_status,
  coalesce(p.captured_at,p.created_at,r.created_at) event_at,coalesce(p.status,'no_payment') status,p.payment_id,
  p.captured_cents,p.payment_requested_cents,p.refunded_cents,p.net_seller_transfer_cents,
  p.actual_retained_before_costs_cents,p.verified_payment_cost_cents,p.platform_after_payment_cost_cents
 from public.reservations r left join klaukur_finance.payment_cost_overview p on p.reservation_id=r.id and p.test_mode and p.currency='eur'
 where (p.payment_id is not null or not exists(select 1 from klaukur_finance.payment_cost_overview other where other.reservation_id=r.id))
 and (case when number_text is not null then r.transaction_number=number_text else
    coalesce(p.captured_at,p.created_at,r.created_at)>=(p_from::timestamp at time zone 'Europe/Riga')
    and coalesce(p.captured_at,p.created_at,r.created_at)<((p_to+1)::timestamp at time zone 'Europe/Riga')
    and (query_text='' or strpos(lower(coalesce(r.product_name,'')),lower(query_text))>0) end)
 and (p_status='all' or coalesce(p.status,'no_payment')=p_status)
 ), page_rows as (select * from matched order by event_at desc,reservation_id desc,payment_id desc nulls last limit 30 offset p_offset)
 select jsonb_build_object('sandbox',true,'total',(select count(*) from matched),'rows',coalesce((select jsonb_agg(to_jsonb(q) order by q.event_at desc,q.reservation_id desc,q.payment_id desc nulls last) from page_rows q),'[]'::jsonb)) into result;
 return result;
end $$;
revoke all on function laukur_admin_private.finance_history(date,date,text,text,integer) from public,anon,authenticated;
grant execute on function laukur_admin_private.finance_history(date,date,text,text,integer) to authenticated;
create function public.klaukur_admin_finance_history(p_from date,p_to date,p_status text,p_search text,p_offset integer)
returns jsonb language sql stable security invoker set search_path='' as $$ select laukur_admin_private.finance_history(p_from,p_to,p_status,p_search,p_offset) $$;
revoke all on function public.klaukur_admin_finance_history(date,date,text,text,integer) from public,anon,authenticated;
grant execute on function public.klaukur_admin_finance_history(date,date,text,text,integer) to authenticated;

CREATE OR REPLACE FUNCTION laukur_admin_private.finance_reconciliation()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare result jsonb;
begin
 if auth.uid() is null or not laukur_admin_private.is_admin() then raise exception 'not permitted' using errcode='42501';end if;
 with checks as (
  select 'charge'::text kind,p.id item_id,p.reservation_id,coalesce(p.captured_at,p.created_at) event_at,e.payment_id is not null has_evidence,a.attempted_at,a.verified_at,a.last_result
  from public.reservation_payment_tests p left join klaukur_finance.payment_cost_evidence e on e.payment_id=p.id left join klaukur_finance.sync_attempts a on a.kind='charge' and a.item_id=p.id
  where p.test_mode and p.provider='stripe' and p.currency='eur' and p.status in ('captured','refunded') and p.captured_at is not null
  union all
  select 'refund',r.id,p.reservation_id,r.created_at,e.refund_id is not null,a.attempted_at,a.verified_at,a.last_result
  from public.stripe_sandbox_refunds r join public.reservation_payment_tests p on p.id=r.payment_id left join klaukur_finance.refund_cost_evidence e on e.refund_id=r.id left join klaukur_finance.sync_attempts a on a.kind='refund' and a.item_id=r.id
  where p.test_mode and p.provider='stripe' and p.currency='eur' and r.status='succeeded'
 ), status as (
  select *,case
   when last_result='conflict' then 'conflict'
   when not has_evidence and event_at<=now()-interval '2 hours' then 'missing_evidence'
   when last_result='pending' and attempted_at<=now()-interval '10 minutes' and (verified_at is null or attempted_at>verified_at) then 'not_confirmed'
   when verified_at is not null and verified_at<=now()-interval '48 hours' then 'stale'
   when last_result='verified' and verified_at>now()-interval '48 hours' and has_evidence then 'verified'
   else 'waiting'
  end as state from checks
 ), latest as (
  select finished_at,errors from klaukur_finance.sync_runs where finished_at is not null order by finished_at desc limit 1
 ), incidents as (
  select (kind||'_'||state) code,case when state='conflict' then 'high' else 'warning' end severity,reservation_id,item_id,coalesce(attempted_at,event_at) event_at
  from status where state in ('conflict','missing_evidence','not_confirmed','stale')
  union all
  select 'internal_reconciliation','warning',p.reservation_id,p.payment_id,coalesce(p.captured_at,p.created_at)
  from klaukur_finance.payment_cost_overview p where p.test_mode and p.currency='eur' and p.reconciliation_status='reconciliation_needed' and coalesce(p.captured_at,p.created_at)<=now()-interval '2 hours'
  union all
  select 'payout_scan','warning',null,null,observed_at from klaukur_finance.seller_payout_overview where stripe_account_id is not null and (complete is distinct from true or observed_at is null or observed_at<now()-interval '2 hours')
  union all
  select 'sync_stale','high',null,null,(select finished_at from latest) where not exists(select 1 from latest where finished_at>=now()-interval '2 hours')
  union all
  select 'sync_errors','warning',null,null,finished_at from latest where errors>0
 ), counts as (
  select count(*) expected,count(*) filter(where state='verified') verified,count(*) filter(where state='waiting') waiting,count(*) filter(where state not in ('verified','waiting')) attention from status
 ), categories as (
  select code,severity,count(*) n from incidents group by code,severity
 ), incident_rows as (
  select i.code,i.severity,i.reservation_id,i.event_at,r.product_name,r.transaction_number from incidents i left join public.reservations r on r.id=i.reservation_id order by (i.severity='high') desc,i.event_at desc nulls last,i.code,i.item_id limit 30
 )
 select jsonb_build_object('sandbox',true,'checked_at',now(),'expected',c.expected,'verified',c.verified,'waiting',c.waiting,'attention',c.attention,'last_sync',(select finished_at from latest),'alert_count',(select count(*) from incidents),'high_count',(select count(*) from incidents where severity='high'),'categories',coalesce((select jsonb_agg(to_jsonb(k) order by (k.severity='high') desc,k.code) from categories k),'[]'::jsonb),'rows',coalesce((select jsonb_agg(to_jsonb(a) order by (a.severity='high') desc,a.event_at desc nulls last,a.code) from incident_rows a),'[]'::jsonb)) into result from counts c;
 return result;
end $function$;
