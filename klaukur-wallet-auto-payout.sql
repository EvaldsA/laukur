-- KlauKur synthetic wallet automatic payout schedule. Never accesses Stripe or real transactions.
alter table klaukur_wallet_private.sandbox_payouts add column source text not null default 'manual' check(source in ('manual','automatic','automatic_test'));
create function klaukur_wallet_private.example_due_at(p_owner uuid) returns timestamptz
language sql stable security invoker set search_path='' as $$
 select min(j.created_at)+interval '1920 hours' from klaukur_wallet_private.sandbox_journal j where j.owner_id=p_owner and j.event_type='released' and j.available_delta_cents>0
$$;
revoke all on function klaukur_wallet_private.example_due_at(uuid) from public,anon,authenticated,service_role;
-- Caller is the restricted scheduler or the admin-only own-wallet RPC. Reserve only the remaining example balance.
create function klaukur_wallet_private.auto_example_payout(p_owner uuid,p_simulate boolean) returns boolean
language plpgsql volatile security invoker set search_path='' as $$
declare available bigint; due_at timestamptz;
begin
 if p_owner is null or p_simulate is null or not exists(select 1 from public.stripe_sandbox_testers t where t.user_id=p_owner) then return false;end if;
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,58092));
 due_at:=klaukur_wallet_private.example_due_at(p_owner);
 available:=klaukur_wallet_private.example_available(p_owner);
 if due_at is null or (not p_simulate and due_at>now()) or available is null or available<1 or available>1000 then return false;end if;
 if (select count(*) from klaukur_wallet_private.sandbox_payouts p where p.owner_id=p_owner)>=50 then return false;end if;
 insert into klaukur_wallet_private.sandbox_payouts(owner_id,request_id,amount_cents,source) values(p_owner,gen_random_uuid(),available::integer,case when p_simulate then 'automatic_test' else 'automatic' end);
 return true;
end $$;
revoke all on function klaukur_wallet_private.auto_example_payout(uuid,boolean) from public,anon,authenticated,service_role;
create function klaukur_wallet_private.run_example_auto_payouts() returns integer
language plpgsql volatile security invoker set search_path='' as $$
declare u uuid; n integer:=0;
begin
 for u in select distinct j.owner_id from klaukur_wallet_private.sandbox_journal j join public.stripe_sandbox_testers t on t.user_id=j.owner_id where j.event_type='released' and j.created_at+interval '1920 hours'<=now() order by j.owner_id loop
  if klaukur_wallet_private.auto_example_payout(u,false) then n:=n+1;end if;
 end loop;
 return n;
end $$;
revoke all on function klaukur_wallet_private.run_example_auto_payouts() from public,anon,authenticated,service_role;
create or replace function klaukur_wallet_private.payout_simulation(p_action text,p_amount_cents integer,p_request_id uuid) returns jsonb
language plpgsql volatile security definer set search_path='' as $$
declare uid uuid:=auth.uid(); existing klaukur_wallet_private.sandbox_payouts%rowtype; available bigint; result jsonb;
begin
 if uid is null or not exists(select 1 from public.stripe_sandbox_testers t where t.user_id=uid) then
  raise exception 'sandbox access required' using errcode='42501';
 end if;
 if p_action is null or p_action not in ('read','start','succeeded','failed','auto_test') then raise exception 'invalid action' using errcode='22023';end if;
 if p_action='auto_test' then
  if p_request_id is not null or p_amount_cents is not null or not laukur_admin_private.is_admin() then raise exception 'admin test required' using errcode='42501';end if;
  perform klaukur_wallet_private.auto_example_payout(uid,true);
 elsif p_action='read' then
  if p_request_id is not null or p_amount_cents is not null then raise exception 'invalid read' using errcode='22023';end if;
 else
  if p_request_id is null then raise exception 'missing request' using errcode='22023';end if;
  -- Serialize all mutations for the same owner across browser tabs.
  perform pg_advisory_xact_lock(hashtextextended(uid::text,58092));
  select * into existing from klaukur_wallet_private.sandbox_payouts p where p.owner_id=uid and p.request_id=p_request_id for update;
  if p_action='start' then
   if p_amount_cents is null or p_amount_cents<1 or p_amount_cents>1000 then raise exception 'invalid test amount' using errcode='22023';end if;
   if existing.request_id is not null then
    if existing.amount_cents<>p_amount_cents then raise exception 'request amount mismatch' using errcode='22023';end if;
   else
    if (select count(*) from klaukur_wallet_private.sandbox_payouts p where p.owner_id=uid)>=50 then raise exception 'test limit reached' using errcode='22023';end if;
    available:=klaukur_wallet_private.example_available(uid);
    if available is null or available<p_amount_cents then raise exception 'insufficient test balance' using errcode='22023';end if;
    insert into klaukur_wallet_private.sandbox_payouts(owner_id,request_id,amount_cents) values(uid,p_request_id,p_amount_cents);
   end if;
  else
   if p_amount_cents is not null or existing.request_id is null then raise exception 'invalid test request' using errcode='22023';end if;
   if existing.status='pending' then
    update klaukur_wallet_private.sandbox_payouts p set status=p_action,resolved_at=now() where p.owner_id=uid and p.request_id=p_request_id and p.status='pending';
   elsif existing.status<>p_action then raise exception 'test payout already resolved' using errcode='22023';
   end if;
  end if;
 end if;
 select jsonb_build_object('sandbox',true,'synthetic',true,'currency','EUR',
  'available_cents',klaukur_wallet_private.example_available(uid),
  'auto_due_at',case when klaukur_wallet_private.example_available(uid)>0 then klaukur_wallet_private.example_due_at(uid) end,
  'auto_days_remaining',case when klaukur_wallet_private.example_available(uid)>0 then greatest(0,ceil(extract(epoch from (klaukur_wallet_private.example_due_at(uid)-now()))/86400))::integer end,
  'auto_test_allowed',laukur_admin_private.is_admin(),
  'pending_cents',coalesce(sum(p.amount_cents) filter(where p.status='pending'),0),
  'paid_cents',coalesce(sum(p.amount_cents) filter(where p.status='succeeded'),0),
  'rows',coalesce(jsonb_agg(jsonb_build_object('request_id',p.request_id,'amount_cents',p.amount_cents,'status',p.status,'source',p.source,'requested_at',p.requested_at,'resolved_at',p.resolved_at) order by p.requested_at desc,p.request_id desc),'[]'::jsonb))
 into result from klaukur_wallet_private.sandbox_payouts p where p.owner_id=uid;
 return result;
end $$;

-- Hourly and independent of browser sessions; only synthetic pending payout reservations.
select cron.schedule('klaukur_sandbox_wallet_auto_payout','17 * * * *','select klaukur_wallet_private.run_example_auto_payouts()');
