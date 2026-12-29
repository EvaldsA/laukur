-- KlauKur finance foundation (sandbox only). No payment behavior is changed.
-- Deploy as a single transaction. Existing reservations, Stripe functions and permissions are untouched.
create schema klaukur_finance;
revoke all on schema klaukur_finance from public, anon, authenticated;
grant usage on schema klaukur_finance to service_role;

-- Append-only versions: future changes must add a future effective_from, never edit history.
-- The rule below is a forecast, NOT a deduction from an existing Stripe transfer.
create table klaukur_finance.commission_rules (
  effective_from timestamptz primary key default clock_timestamp(),
  rate_bps integer not null check (rate_bps between 0 and 10000),
  fixed_cents integer not null check (fixed_cents between 0 and 100000),
  currency text not null check (currency = 'eur')
);
alter table klaukur_finance.commission_rules enable row level security;
revoke all on klaukur_finance.commission_rules from public, anon, authenticated, service_role;
grant select on klaukur_finance.commission_rules to service_role;
insert into klaukur_finance.commission_rules (rate_bps,fixed_cents,currency) values (500,40,'eur');

-- Only verified provider costs belong here. Missing information must remain NULL.
-- Initial migration does not fabricate Stripe fees, payouts or VAT.
create table klaukur_finance.payment_cost_evidence (
  payment_id uuid primary key references public.reservation_payment_tests(id) on delete restrict,
  balance_transaction_ref text not null unique check (length(balance_transaction_ref) between 1 and 200),
  processing_fee_cents integer not null check (processing_fee_cents >= 0),
  recorded_at timestamptz not null default now(),
  vat_cents integer check (vat_cents >= 0)
);
alter table klaukur_finance.payment_cost_evidence enable row level security;
revoke all on klaukur_finance.payment_cost_evidence from public, anon, authenticated, service_role;
grant select on klaukur_finance.payment_cost_evidence to service_role;

-- One row per sandbox payment. Aggregate refunds FIRST, preventing multiplication of amounts.
-- Actual cash movement is sourced exclusively from trusted existing payment/refund records.
-- Neither an authorization nor a seller's Stripe transfer is a bank payout.
create view klaukur_finance.payment_overview with (security_invoker = true) as
with refunds as (
  select payment_id,
    sum(amount_cents) filter (where status='succeeded') as refunded_cents,
    sum(reversal_amount_cents) filter (where reversal_status='reversed') as reversed_cents,
    count(*) filter (where status in ('requested','pending','requires_action')) as open_refunds,
    count(*) filter (where status='succeeded' and reversal_status <> 'reversed') as open_reversals
  from public.stripe_sandbox_refunds group by payment_id
), movements as (
  select p.id as payment_id, p.reservation_id, r.seller_id, r.buyer_id, p.provider, p.currency,
    p.created_at, p.captured_at, p.status, p.transfer_status, p.test_mode, r.is_demo,
    p.amount_cents as payment_requested_cents,
    case when p.captured_at is not null and p.status in ('captured','refunded') then coalesce(p.capture_amount_cents,p.amount_cents)::bigint else 0::bigint end as captured_cents,
    case when p.status='refunded' and f.refunded_cents is null then null else coalesce(f.refunded_cents,0) end as refunded_cents,
    case when p.transfer_status='transferred' and p.stripe_transfer_id is not null and p.transferred_at is not null then p.transfer_amount_cents::bigint
      when p.transfer_status='not_started' then 0::bigint else null end as seller_transfer_cents,
    coalesce(f.reversed_cents,0) as seller_reversal_cents,
    coalesce(f.open_refunds,0) as open_refunds, coalesce(f.open_reversals,0) as open_reversals,
    rule.effective_from as planned_rule_version, rule.rate_bps as planned_rate_bps, rule.fixed_cents as planned_fixed_cents,
    e.processing_fee_cents, e.vat_cents
  from public.reservation_payment_tests p
  join public.reservations r on r.id=p.reservation_id
  left join refunds f on f.payment_id=p.id
  left join lateral (
    select cr.* from klaukur_finance.commission_rules cr where cr.currency=p.currency and cr.effective_from<=p.created_at
    order by cr.effective_from desc limit 1
  ) rule on true
  left join klaukur_finance.payment_cost_evidence e on e.payment_id=p.id
  where p.test_mode is true and p.currency='eur'
), net as (
  select m.*,
    captured_cents-refunded_cents as net_customer_payment_cents,
    seller_transfer_cents-seller_reversal_cents as net_seller_transfer_cents,
    case when captured_cents>0 and planned_rate_bps is not null then
      least(captured_cents,round(captured_cents::numeric*planned_rate_bps/10000)::bigint+planned_fixed_cents) end as planned_commission_cents,
    case when captured_cents>0 and transfer_status='transferred' and seller_transfer_cents is not null and refunded_cents is not null
      and open_refunds=0 and open_reversals=0 and refunded_cents<=captured_cents and seller_reversal_cents<=seller_transfer_cents
      then captured_cents-refunded_cents-seller_transfer_cents+seller_reversal_cents end as actual_retained_before_costs_cents
  from movements m
)
select n.*, actual_retained_before_costs_cents-processing_fee_cents as platform_after_processing_cents,
  null::bigint as seller_bank_payout_cents,
  null::bigint as seller_withdrawable_balance_cents,
  case when status in ('captured','refunded') and (captured_cents=0 or actual_retained_before_costs_cents is null) then 'reconciliation_needed'
       when captured_cents>0 and processing_fee_cents is null then 'provider_cost_missing'
       when captured_cents>0 then 'recorded' else 'not_captured' end as reconciliation_status
from net n;
revoke all on klaukur_finance.payment_overview from public, anon, authenticated, service_role;
grant select on klaukur_finance.payment_overview to service_role;
comment on view klaukur_finance.payment_overview is 'Internal sandbox reporting; not a ledger for production, not a balance or payout statement. NULL indicates unavailable evidence. No bank payouts inferred from Stripe transfers.';
