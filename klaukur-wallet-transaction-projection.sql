-- Read-only counterfactual Sandbox wallet projection, not a balance or ledger posting.
-- Existing Stripe transfers and synthetic example entries are not added as wallet funds.
create function klaukur_wallet_private.transaction_projection() returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare uid uuid:=auth.uid(); result jsonb;
begin
 if uid is null or not exists(select 1 from public.stripe_sandbox_testers t where t.user_id=uid) then
  raise exception 'sandbox access required' using errcode='42501';
 end if;
 select (
 with source as (
  select p.reservation_id,r.product_name, r.status as reservation_status,p.status as payment_status,
   p.payment_requested_cents,p.captured_cents,p.refunded_cents,p.open_refunds,p.open_reversals,p.planned_rate_bps,p.planned_fixed_cents,
   coalesce(p.captured_at,p.created_at) as event_at
  from klaukur_finance.payment_cost_overview p
  join public.reservations r on r.id=p.reservation_id and r.seller_id=uid
  where p.seller_id=uid and p.test_mode and p.currency='eur' and not p.is_demo
 ), classified as (
 select s.*,
 case
  when captured_cents>0 and (refunded_cents is null or refunded_cents<0 or refunded_cents>captured_cents) then 'review'
  when captured_cents>0 and (open_refunds>0 or open_reversals>0) then 'review'
  when captured_cents>0 and refunded_cents=captured_cents then 'refunded'
  when captured_cents>0 and reservation_status='received' and payment_status in ('captured','refunded') and planned_rate_bps is not null and planned_fixed_cents is not null then 'completed'
  when captured_cents>0 and reservation_status='received' then 'review'
  when captured_cents>0 and reservation_status in ('cancelled','rejected') then 'review'
  when captured_cents>0 then 'pending'
  when payment_status in ('cancelled','expired','failed') or reservation_status in ('cancelled','rejected') then 'cancelled'
  when payment_status='authorized' then 'authorized'
  else 'waiting_payment'
 end as wallet_status,
 case when captured_cents>0 and refunded_cents between 0 and captured_cents then captured_cents-refunded_cents else null end as net_cents
 from source s
 ), calculated as (
 select c.*,
 case when wallet_status='completed' then least(net_cents,round(net_cents::numeric*planned_rate_bps/10000)::bigint+planned_fixed_cents) when wallet_status='refunded' then 0::bigint else null end as fee_cents,
 case when wallet_status in ('review','pending') then net_cents when wallet_status='authorized' then payment_requested_cents::bigint else 0::bigint end as pending_cents
 from classified c
 ), projection as (
 select c.*,case when wallet_status='completed' then net_cents-fee_cents else 0::bigint end as available_cents from calculated c
 ),
 totals as (
  select count(*) as total,coalesce(sum(available_cents),0) as available_cents,
   coalesce(sum(pending_cents),0) as known_pending_cents,count(*) filter(where pending_cents is null) as pending_unknown,
   count(*) filter(where wallet_status='review') as review_count
  from projection
 ), history as (
  select coalesce(jsonb_agg(to_jsonb(q) order by q.event_at desc,q.reservation_id desc),'[]'::jsonb) rows from (
   select reservation_id,product_name,event_at,wallet_status,payment_requested_cents,captured_cents,refunded_cents,fee_cents,pending_cents,available_cents
   from projection order by event_at desc,reservation_id desc limit 30
  ) q
 )
 select jsonb_build_object('sandbox',true,'projection',true,'currency','EUR','summary',to_jsonb(t),'rows',h.rows) from totals t cross join history h
 ) into result;
 return result;
end $$;
revoke all on function klaukur_wallet_private.transaction_projection() from public,anon,authenticated;
grant execute on function klaukur_wallet_private.transaction_projection() to authenticated;

create function public.klaukur_wallet_transaction_projection() returns jsonb
language sql stable security invoker set search_path='' as $$ select klaukur_wallet_private.transaction_projection() $$;
revoke all on function public.klaukur_wallet_transaction_projection() from public,anon,authenticated;
grant execute on function public.klaukur_wallet_transaction_projection() to authenticated;
comment on function public.klaukur_wallet_transaction_projection() is 'Own non-demo Sandbox payment projection only. No credit, cash account, payout, payment initiation or commission collection.';
