-- Sandbox reconciliation only: read Stripe; write private accounting evidence, never move money.
create table klaukur_finance.sync_runs (
  token uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(),
  expires_at timestamptz not null, claimed_at timestamptz, finished_at timestamptz,
  charge_saved integer, refund_saved integer, payout_saved integer, errors integer
);
create table klaukur_finance.refund_cost_evidence (
  refund_id uuid primary key references public.stripe_sandbox_refunds(id) on delete restrict,
  balance_transaction_ref text not null unique check(balance_transaction_ref ~ '^txn_[A-Za-z0-9]+$'),
  fee_cents integer not null, recorded_at timestamptz not null default now()
);
create table klaukur_finance.seller_payouts (
  seller_id uuid not null, stripe_account_id text not null check(stripe_account_id ~ '^acct_[A-Za-z0-9]+$'),
  payout_ref text not null check(payout_ref ~ '^po_[A-Za-z0-9]+$'), amount_cents bigint not null check(amount_cents>0),
  currency text not null check(currency='eur'), status text not null check(status in ('pending','in_transit','paid','failed','canceled')),
  created_at timestamptz not null, arrival_date timestamptz not null, observed_at timestamptz not null default now(),
  primary key(stripe_account_id,payout_ref)
);
create table klaukur_finance.seller_payout_sync (
  seller_id uuid primary key, stripe_account_id text not null check(stripe_account_id ~ '^acct_[A-Za-z0-9]+$'),
  observed_at timestamptz not null default now(), complete boolean not null
);
create table klaukur_finance.sync_attempts (
  kind text not null check(kind in ('charge','refund','seller')), item_id uuid not null, attempted_at timestamptz not null, primary key(kind,item_id)
);
alter table klaukur_finance.sync_runs enable row level security;
alter table klaukur_finance.refund_cost_evidence enable row level security;
alter table klaukur_finance.seller_payouts enable row level security;
alter table klaukur_finance.seller_payout_sync enable row level security;
alter table klaukur_finance.sync_attempts enable row level security;
revoke all on klaukur_finance.sync_runs,klaukur_finance.refund_cost_evidence,klaukur_finance.seller_payouts,klaukur_finance.seller_payout_sync,klaukur_finance.sync_attempts from public,anon,authenticated,service_role;
grant select,update on klaukur_finance.sync_runs to service_role;
grant select,insert on klaukur_finance.payment_cost_evidence,klaukur_finance.refund_cost_evidence to service_role;
grant select,insert,update on klaukur_finance.seller_payouts,klaukur_finance.seller_payout_sync,klaukur_finance.sync_attempts to service_role;

-- All public RPCs are invoker functions; only server service_role can execute them.
create function public.klaukur_finance_claim(p_token uuid) returns jsonb language plpgsql security invoker set search_path='' as $$
declare charges jsonb; refunds jsonb; sellers jsonb;
begin
 update klaukur_finance.sync_runs set claimed_at=now() where token=p_token and expires_at>now() and claimed_at is null;
 if not found then return null; end if;
 select coalesce(jsonb_agg(to_jsonb(q)),'[]'::jsonb) into charges from (
 select p.id,p.reservation_id,p.stripe_payment_intent_id,coalesce(p.capture_amount_cents,p.amount_cents) capture_cents
 from public.reservation_payment_tests p left join klaukur_finance.sync_attempts a on a.kind='charge' and a.item_id=p.id
 where p.test_mode and p.provider='stripe' and p.currency='eur' and p.status in ('captured','refunded') and p.captured_at is not null and p.stripe_payment_intent_id is not null
 and not exists(select 1 from klaukur_finance.payment_cost_evidence e where e.payment_id=p.id)
 order by a.attempted_at nulls first,p.created_at,p.id limit 20) q;
 select coalesce(jsonb_agg(to_jsonb(q)),'[]'::jsonb) into refunds from (
 select r.id,r.payment_id,r.stripe_refund_id,r.amount_cents,p.stripe_payment_intent_id
 from public.stripe_sandbox_refunds r join public.reservation_payment_tests p on p.id=r.payment_id left join klaukur_finance.sync_attempts a on a.kind='refund' and a.item_id=r.id
 where p.test_mode and p.provider='stripe' and p.currency='eur' and r.status='succeeded' and r.stripe_refund_id is not null
 and not exists(select 1 from klaukur_finance.refund_cost_evidence e where e.refund_id=r.id)
 order by a.attempted_at nulls first,r.created_at,r.id limit 20) q;
 select coalesce(jsonb_agg(to_jsonb(q)),'[]'::jsonb) into sellers from (
 select s.user_id,s.stripe_account_id from public.stripe_sandbox_sellers s left join klaukur_finance.sync_attempts a on a.kind='seller' and a.item_id=s.user_id
 where s.test_mode and s.stripe_account_id is not null order by a.attempted_at nulls first,s.user_id limit 10) q;
 insert into klaukur_finance.sync_attempts(kind,item_id,attempted_at)
 select 'charge', (j->>'id')::uuid,now() from jsonb_array_elements(charges) j union all
 select 'refund', (j->>'id')::uuid,now() from jsonb_array_elements(refunds) j union all
 select 'seller', (j->>'user_id')::uuid,now() from jsonb_array_elements(sellers) j
 on conflict(kind,item_id) do update set attempted_at=excluded.attempted_at;
 return jsonb_build_object('charges',charges,'refunds',refunds,'sellers',sellers);
end $$;

create function public.klaukur_finance_record_charge(p_id uuid,p_intent text,p_amount integer,p_txn text,p_fee integer) returns boolean language plpgsql security invoker set search_path='' as $$
begin
 if p_fee<0 or p_txn !~ '^txn_[A-Za-z0-9]+$' or not exists(select 1 from public.reservation_payment_tests p where p.id=p_id and p.test_mode and p.provider='stripe' and p.currency='eur' and p.status in ('captured','refunded') and p.captured_at is not null and p.stripe_payment_intent_id=p_intent and coalesce(p.capture_amount_cents,p.amount_cents)=p_amount) then return false; end if;
 insert into klaukur_finance.payment_cost_evidence(payment_id,balance_transaction_ref,processing_fee_cents) values(p_id,p_txn,p_fee) on conflict(payment_id) do nothing;
 return exists(select 1 from klaukur_finance.payment_cost_evidence e where e.payment_id=p_id and e.balance_transaction_ref=p_txn and e.processing_fee_cents=p_fee);
end $$;
create function public.klaukur_finance_record_refund(p_id uuid,p_refund text,p_amount integer,p_txn text,p_fee integer) returns boolean language plpgsql security invoker set search_path='' as $$
begin
 if p_txn !~ '^txn_[A-Za-z0-9]+$' or not exists(select 1 from public.stripe_sandbox_refunds r join public.reservation_payment_tests p on p.id=r.payment_id where r.id=p_id and r.stripe_refund_id=p_refund and r.amount_cents=p_amount and r.status='succeeded' and p.test_mode and p.provider='stripe' and p.currency='eur') then return false; end if;
 insert into klaukur_finance.refund_cost_evidence(refund_id,balance_transaction_ref,fee_cents) values(p_id,p_txn,p_fee) on conflict(refund_id) do nothing;
 return exists(select 1 from klaukur_finance.refund_cost_evidence e where e.refund_id=p_id and e.balance_transaction_ref=p_txn and e.fee_cents=p_fee);
end $$;
create function public.klaukur_finance_record_payout(p_seller uuid,p_account text,p_ref text,p_amount bigint,p_status text,p_created timestamptz,p_arrival timestamptz) returns boolean language plpgsql security invoker set search_path='' as $$
begin
 if not exists(select 1 from public.stripe_sandbox_sellers s where s.user_id=p_seller and s.stripe_account_id=p_account and s.test_mode) then return false; end if;
 insert into klaukur_finance.seller_payouts(seller_id,stripe_account_id,payout_ref,amount_cents,currency,status,created_at,arrival_date) values(p_seller,p_account,p_ref,p_amount,'eur',p_status,p_created,p_arrival)
 on conflict(stripe_account_id,payout_ref) do update set status=excluded.status,arrival_date=excluded.arrival_date,observed_at=now()
 where klaukur_finance.seller_payouts.seller_id=excluded.seller_id and klaukur_finance.seller_payouts.amount_cents=excluded.amount_cents and klaukur_finance.seller_payouts.created_at=excluded.created_at;
 return found;
end $$;
create function public.klaukur_finance_payout_scan(p_seller uuid,p_account text,p_complete boolean) returns boolean language plpgsql security invoker set search_path='' as $$
begin
 if not exists(select 1 from public.stripe_sandbox_sellers s where s.user_id=p_seller and s.stripe_account_id=p_account and s.test_mode) then return false; end if;
 insert into klaukur_finance.seller_payout_sync(seller_id,stripe_account_id,complete) values(p_seller,p_account,p_complete) on conflict(seller_id) do update set stripe_account_id=excluded.stripe_account_id,observed_at=now(),complete=excluded.complete;
 return true;
end $$;
create function public.klaukur_finance_finish(p_token uuid,p_charges integer,p_refunds integer,p_payouts integer,p_errors integer) returns boolean language plpgsql security invoker set search_path='' as $$
begin
 update klaukur_finance.sync_runs set finished_at=now(),charge_saved=p_charges,refund_saved=p_refunds,payout_saved=p_payouts,errors=p_errors where token=p_token and claimed_at is not null and finished_at is null;
 return found;
end $$;
revoke all on function public.klaukur_finance_claim(uuid),public.klaukur_finance_record_charge(uuid,text,integer,text,integer),public.klaukur_finance_record_refund(uuid,text,integer,text,integer),public.klaukur_finance_record_payout(uuid,text,text,bigint,text,timestamptz,timestamptz),public.klaukur_finance_payout_scan(uuid,text,boolean),public.klaukur_finance_finish(uuid,integer,integer,integer,integer) from public,anon,authenticated;
grant execute on function public.klaukur_finance_claim(uuid),public.klaukur_finance_record_charge(uuid,text,integer,text,integer),public.klaukur_finance_record_refund(uuid,text,integer,text,integer),public.klaukur_finance_record_payout(uuid,text,text,bigint,text,timestamptz,timestamptz),public.klaukur_finance_payout_scan(uuid,text,boolean),public.klaukur_finance_finish(uuid,integer,integer,integer,integer) to service_role;

-- Scheduler uses a short-lived, single-use token instead of sending a service-role key over HTTP.
create function klaukur_finance.queue_sync() returns bigint language plpgsql security invoker set search_path='' as $$
declare t uuid; request_id bigint;
begin
 if current_user<>'postgres' or session_user<>'postgres' then raise exception 'not permitted' using errcode='42501';end if;
 if not pg_try_advisory_xact_lock(65173413) then return null;end if;
 if exists(select 1 from klaukur_finance.sync_runs where finished_at is null and created_at>now()-interval '10 minutes') then return null;end if;
 delete from klaukur_finance.sync_runs where created_at<now()-interval '30 days';
 insert into klaukur_finance.sync_runs(expires_at) values(now()+interval '3 minutes') returning token into t;
 select net.http_post(url:='https://gpfcdvpzhcdqcrnmveno.supabase.co/functions/v1/stripe-finance-sync',headers:='{"Content-Type":"application/json"}'::jsonb,body:=jsonb_build_object('token',t),timeout_milliseconds:=120000) into request_id;
 return request_id;
end $$;
revoke all on function klaukur_finance.queue_sync() from public,anon,authenticated,service_role;
-- Schedule is activated only after Edge deployment and a verified manual run.

-- Charge fee + separately verified refund fees. Unknown evidence remains NULL.
create view klaukur_finance.payment_cost_overview with (security_invoker=true) as
with f as (
 select r.payment_id,count(*) succeeded_refunds,count(e.refund_id) verified_refunds,sum(e.fee_cents) refund_fee_cents
 from public.stripe_sandbox_refunds r left join klaukur_finance.refund_cost_evidence e on e.refund_id=r.id where r.status='succeeded' group by r.payment_id
), q as (
 select p.*,case when p.refunded_cents is null then null when p.refunded_cents=0 then 0::bigint when f.succeeded_refunds=f.verified_refunds then f.refund_fee_cents else null end as verified_refund_fee_cents
 from klaukur_finance.payment_overview p left join f on f.payment_id=p.payment_id
)
select q.*, case when captured_cents>0 then processing_fee_cents+verified_refund_fee_cents end as verified_payment_cost_cents,
 actual_retained_before_costs_cents-processing_fee_cents-verified_refund_fee_cents as platform_after_payment_cost_cents
from q;
create view klaukur_finance.seller_payout_overview with (security_invoker=true) as
select s.user_id as seller_id,s.stripe_account_id,t.observed_at,t.complete,
 case when t.complete then coalesce(sum(p.amount_cents) filter(where p.status='paid'),0) end as stripe_reported_paid_cents,
 case when t.complete then coalesce(sum(p.amount_cents) filter(where p.status in ('pending','in_transit')),0) end as pending_cents,
 case when t.complete then coalesce(sum(p.amount_cents) filter(where p.status in ('failed','canceled')),0) end as failed_or_canceled_cents
from public.stripe_sandbox_sellers s left join klaukur_finance.seller_payout_sync t on t.seller_id=s.user_id and t.stripe_account_id=s.stripe_account_id
left join klaukur_finance.seller_payouts p on p.seller_id=s.user_id and p.stripe_account_id=s.stripe_account_id where s.test_mode group by s.user_id,s.stripe_account_id,t.observed_at,t.complete;
revoke all on klaukur_finance.payment_cost_overview,klaukur_finance.seller_payout_overview from public,anon,authenticated,service_role;
grant select on klaukur_finance.payment_cost_overview,klaukur_finance.seller_payout_overview to service_role;
