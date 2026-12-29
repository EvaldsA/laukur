-- Read-only admin dashboard. Private source schema remains unavailable to client roles.
create function laukur_admin_private.finance_dashboard(p_period text,p_offset integer) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if (select auth.uid()) is null or not laukur_admin_private.is_admin() then raise exception 'not permitted' using errcode='42501';end if;
 if p_period is null or p_period not in ('all','month','30d','7d') or p_offset is null or p_offset<0 or p_offset>1000000 then raise exception 'invalid filter' using errcode='22023';end if;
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
   from records p join public.reservations r on r.id=p.reservation_id order by coalesce(p.captured_at,p.created_at) desc,p.reservation_id desc,p.payment_id desc limit 30 offset p_offset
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
end $$;
revoke all on function laukur_admin_private.finance_dashboard(text,integer) from public,anon,authenticated;
grant execute on function laukur_admin_private.finance_dashboard(text,integer) to authenticated;
create function public.klaukur_admin_finance_dashboard(p_period text default 'all',p_offset integer default 0) returns jsonb
language sql stable security invoker set search_path='' as $$ select laukur_admin_private.finance_dashboard(p_period,p_offset) $$;
revoke all on function public.klaukur_admin_finance_dashboard(text,integer) from public,anon,authenticated;
grant execute on function public.klaukur_admin_finance_dashboard(text,integer) to authenticated;
