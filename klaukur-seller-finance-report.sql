-- Seller-facing read-only Sandbox statement. No internal processor fees or other sellers' data.
create schema klaukur_seller_private;
revoke all on schema klaukur_seller_private from public, anon, authenticated;
grant usage on schema klaukur_seller_private to authenticated;

create function klaukur_seller_private.finance_report(p_reservation_ids uuid[]) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare uid uuid := auth.uid(); result jsonb;
begin
 if uid is null then raise exception 'not permitted' using errcode='42501';end if;
 if p_reservation_ids is null or cardinality(p_reservation_ids)>100 then raise exception 'invalid request' using errcode='22023';end if;
 select jsonb_build_object('sandbox',true,'payments',(
   select coalesce(jsonb_agg(jsonb_build_object(
      'reservation_id',p.reservation_id,'captured_cents',p.captured_cents,'refunded_cents',p.refunded_cents,
      -- A nonzero retained amount alone does not establish a seller service charge.
      'service_fee_cents',case when p.captured_cents>0 and p.actual_retained_before_costs_cents=0 then 0 else null end,
      'net_transfer_cents',p.net_seller_transfer_cents,'transfer_status',p.transfer_status,
      'settled',p.captured_cents>0 and p.actual_retained_before_costs_cents is not null and p.open_refunds=0 and p.open_reversals=0
   ) order by p.reservation_id),'[]'::jsonb)
   from klaukur_finance.payment_cost_overview p
   where p.seller_id=uid and p.reservation_id=any(p_reservation_ids) and p.test_mode and p.currency='eur' and not p.is_demo
 ),'payout',(
  select case when count(*)=0 then null else jsonb_build_object(
   'complete',bool_and(coalesce(v.complete and v.observed_at>=now()-interval '2 hours',false)),
   'observed_at',min(v.observed_at),
   'paid_cents',case when bool_and(coalesce(v.complete and v.observed_at>=now()-interval '2 hours',false)) then sum(v.stripe_reported_paid_cents) end,
   'pending_cents',case when bool_and(coalesce(v.complete and v.observed_at>=now()-interval '2 hours',false)) then sum(v.pending_cents) end,
   'failed_cents',case when bool_and(coalesce(v.complete and v.observed_at>=now()-interval '2 hours',false)) then sum(v.failed_or_canceled_cents) end
  ) end from klaukur_finance.seller_payout_overview v where v.seller_id=uid
 )) into result;
 return result;
end $$;
revoke all on function klaukur_seller_private.finance_report(uuid[]) from public,anon,authenticated;
grant execute on function klaukur_seller_private.finance_report(uuid[]) to authenticated;

create function public.klaukur_seller_finance_report(p_reservation_ids uuid[] default '{}'::uuid[]) returns jsonb
language sql stable security invoker set search_path='' as $$ select klaukur_seller_private.finance_report(p_reservation_ids) $$;
revoke all on function public.klaukur_seller_finance_report(uuid[]) from public,anon,authenticated;
grant execute on function public.klaukur_seller_finance_report(uuid[]) to authenticated;
comment on function public.klaukur_seller_finance_report(uuid[]) is 'Authenticated seller only; own non-demo Sandbox payments and own account-level Sandbox payouts. Not a wallet or payout command.';
