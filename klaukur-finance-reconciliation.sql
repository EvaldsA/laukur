-- Sandbox only: recurring comparison of previously verified Stripe evidence, and read-only admin alerts.
alter table klaukur_finance.sync_attempts add column verified_at timestamptz;
alter table klaukur_finance.sync_attempts add column last_result text not null default 'pending' check(last_result in ('pending','verified','conflict'));
CREATE OR REPLACE FUNCTION public.klaukur_finance_claim(p_token uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare charges jsonb; refunds jsonb; sellers jsonb;
begin
 update klaukur_finance.sync_runs set claimed_at=now() where token=p_token and expires_at>now() and claimed_at is null;
 if not found then return null; end if;
 select coalesce(jsonb_agg(to_jsonb(q)),'[]'::jsonb) into charges from (
 select p.id,p.reservation_id,p.stripe_payment_intent_id,coalesce(p.capture_amount_cents,p.amount_cents) capture_cents
 from public.reservation_payment_tests p left join klaukur_finance.sync_attempts a on a.kind='charge' and a.item_id=p.id
 where p.test_mode and p.provider='stripe' and p.currency='eur' and p.status in ('captured','refunded') and p.captured_at is not null and p.stripe_payment_intent_id is not null
 and (not exists(select 1 from klaukur_finance.payment_cost_evidence e where e.payment_id=p.id) or a.verified_at is null or a.verified_at<=now()-interval '24 hours' or a.last_result='conflict')
 order by a.attempted_at nulls first,p.created_at,p.id limit 20) q;
 select coalesce(jsonb_agg(to_jsonb(q)),'[]'::jsonb) into refunds from (
 select r.id,r.payment_id,r.stripe_refund_id,r.amount_cents,p.stripe_payment_intent_id
 from public.stripe_sandbox_refunds r join public.reservation_payment_tests p on p.id=r.payment_id left join klaukur_finance.sync_attempts a on a.kind='refund' and a.item_id=r.id
 where p.test_mode and p.provider='stripe' and p.currency='eur' and r.status='succeeded' and r.stripe_refund_id is not null
 and (not exists(select 1 from klaukur_finance.refund_cost_evidence e where e.refund_id=r.id) or a.verified_at is null or a.verified_at<=now()-interval '24 hours' or a.last_result='conflict')
 order by a.attempted_at nulls first,r.created_at,r.id limit 20) q;
 select coalesce(jsonb_agg(to_jsonb(q)),'[]'::jsonb) into sellers from (
 select s.user_id,s.stripe_account_id from public.stripe_sandbox_sellers s left join klaukur_finance.sync_attempts a on a.kind='seller' and a.item_id=s.user_id
 where s.test_mode and s.stripe_account_id is not null order by a.attempted_at nulls first,s.user_id limit 10) q;
 insert into klaukur_finance.sync_attempts(kind,item_id,attempted_at)
 select 'charge', (j->>'id')::uuid,now() from jsonb_array_elements(charges) j union all
 select 'refund', (j->>'id')::uuid,now() from jsonb_array_elements(refunds) j union all
 select 'seller', (j->>'user_id')::uuid,now() from jsonb_array_elements(sellers) j
 on conflict(kind,item_id) do update set attempted_at=excluded.attempted_at,last_result=case when klaukur_finance.sync_attempts.last_result='conflict' then 'conflict' else 'pending' end;
 return jsonb_build_object('charges',charges,'refunds',refunds,'sellers',sellers);
end $function$
;
CREATE OR REPLACE FUNCTION public.klaukur_finance_record_charge(p_id uuid, p_intent text, p_amount integer, p_txn text, p_fee integer)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare matched boolean;
begin
 if p_fee<0 or p_txn !~ '^txn_[A-Za-z0-9]+$' or not exists(select 1 from public.reservation_payment_tests p where p.id=p_id and p.test_mode and p.provider='stripe' and p.currency='eur' and p.status in ('captured','refunded') and p.captured_at is not null and p.stripe_payment_intent_id=p_intent and coalesce(p.capture_amount_cents,p.amount_cents)=p_amount) then update klaukur_finance.sync_attempts set last_result='conflict' where kind='charge' and item_id=p_id;return false; end if;
 insert into klaukur_finance.payment_cost_evidence(payment_id,balance_transaction_ref,processing_fee_cents) values(p_id,p_txn,p_fee) on conflict(payment_id) do nothing;
 select exists(select 1 from klaukur_finance.payment_cost_evidence e where e.payment_id=p_id and e.balance_transaction_ref=p_txn and e.processing_fee_cents=p_fee) into matched;
 update klaukur_finance.sync_attempts set last_result=case when matched then 'verified' else 'conflict' end,verified_at=case when matched then now() else verified_at end where kind='charge' and item_id=p_id;
 return matched;
end $function$
;
CREATE OR REPLACE FUNCTION public.klaukur_finance_record_refund(p_id uuid, p_refund text, p_amount integer, p_txn text, p_fee integer)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare matched boolean;
begin
 if p_txn !~ '^txn_[A-Za-z0-9]+$' or not exists(select 1 from public.stripe_sandbox_refunds r join public.reservation_payment_tests p on p.id=r.payment_id where r.id=p_id and r.stripe_refund_id=p_refund and r.amount_cents=p_amount and r.status='succeeded' and p.test_mode and p.provider='stripe' and p.currency='eur') then update klaukur_finance.sync_attempts set last_result='conflict' where kind='refund' and item_id=p_id;return false; end if;
 insert into klaukur_finance.refund_cost_evidence(refund_id,balance_transaction_ref,fee_cents) values(p_id,p_txn,p_fee) on conflict(refund_id) do nothing;
 select exists(select 1 from klaukur_finance.refund_cost_evidence e where e.refund_id=p_id and e.balance_transaction_ref=p_txn and e.fee_cents=p_fee) into matched;
 update klaukur_finance.sync_attempts set last_result=case when matched then 'verified' else 'conflict' end,verified_at=case when matched then now() else verified_at end where kind='refund' and item_id=p_id;
 return matched;
end $function$
;
-- Keep all provider records immutable: changed evidence remains rejected, never overwritten.
create function laukur_admin_private.finance_reconciliation() returns jsonb
language plpgsql stable security definer set search_path='' as $$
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
  select i.code,i.severity,i.reservation_id,i.event_at,r.product_name from incidents i left join public.reservations r on r.id=i.reservation_id order by (i.severity='high') desc,i.event_at desc nulls last,i.code,i.item_id limit 30
 )
 select jsonb_build_object('sandbox',true,'checked_at',now(),'expected',c.expected,'verified',c.verified,'waiting',c.waiting,'attention',c.attention,'last_sync',(select finished_at from latest),'alert_count',(select count(*) from incidents),'high_count',(select count(*) from incidents where severity='high'),'categories',coalesce((select jsonb_agg(to_jsonb(k) order by (k.severity='high') desc,k.code) from categories k),'[]'::jsonb),'rows',coalesce((select jsonb_agg(to_jsonb(a) order by (a.severity='high') desc,a.event_at desc nulls last,a.code) from incident_rows a),'[]'::jsonb)) into result from counts c;
 return result;
end $$;
revoke all on function laukur_admin_private.finance_reconciliation() from public,anon,authenticated,service_role;
grant execute on function laukur_admin_private.finance_reconciliation() to authenticated;
create function public.klaukur_admin_finance_reconciliation() returns jsonb language sql stable security invoker set search_path='' as $$ select laukur_admin_private.finance_reconciliation() $$;
revoke all on function public.klaukur_admin_finance_reconciliation() from public,anon,authenticated,service_role;
grant execute on function public.klaukur_admin_finance_reconciliation() to authenticated;

