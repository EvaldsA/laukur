-- Synthetic payout state machine. Only the independent fixed demo example is debited.
-- No connection to bank accounts, Stripe, real money, reservations or transaction projection.
create table klaukur_wallet_private.sandbox_payouts (
 owner_id uuid not null references auth.users(id) on delete cascade,
 request_id uuid not null,
 amount_cents integer not null check(amount_cents between 1 and 1000),
 status text not null default 'pending' check(status in ('pending','succeeded','failed')),
 requested_at timestamptz not null default now(),
 resolved_at timestamptz,
 primary key(owner_id,request_id),
 check ((status='pending' and resolved_at is null) or (status<>'pending' and resolved_at is not null))
);
alter table klaukur_wallet_private.sandbox_payouts enable row level security;
revoke all on klaukur_wallet_private.sandbox_payouts from public,anon,authenticated,service_role;
comment on table klaukur_wallet_private.sandbox_payouts is 'Fixed example payout simulation only. No private bank data or money operations.';

-- Internal only; callers already validate auth.uid and tester membership.
create function klaukur_wallet_private.example_available(p_owner uuid) returns bigint
language sql stable security invoker set search_path='' as $$
 select (select coalesce(sum(j.available_delta_cents),0) from klaukur_wallet_private.sandbox_journal j where j.owner_id=p_owner)
 - (select coalesce(sum(p.amount_cents),0) from klaukur_wallet_private.sandbox_payouts p where p.owner_id=p_owner and p.status in ('pending','succeeded'))
$$;
revoke all on function klaukur_wallet_private.example_available(uuid) from public,anon,authenticated,service_role;

create function klaukur_wallet_private.payout_simulation(p_action text,p_amount_cents integer,p_request_id uuid) returns jsonb
language plpgsql volatile security definer set search_path='' as $$
declare uid uuid:=auth.uid(); existing klaukur_wallet_private.sandbox_payouts%rowtype; available bigint; result jsonb;
begin
 if uid is null or not exists(select 1 from public.stripe_sandbox_testers t where t.user_id=uid) then
  raise exception 'sandbox access required' using errcode='42501';
 end if;
 if p_action is null or p_action not in ('read','start','succeeded','failed') then raise exception 'invalid action' using errcode='22023';end if;
 if p_action='read' then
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
  'pending_cents',coalesce(sum(p.amount_cents) filter(where p.status='pending'),0),
  'paid_cents',coalesce(sum(p.amount_cents) filter(where p.status='succeeded'),0),
  'rows',coalesce(jsonb_agg(jsonb_build_object('request_id',p.request_id,'amount_cents',p.amount_cents,'status',p.status,'requested_at',p.requested_at,'resolved_at',p.resolved_at) order by p.requested_at desc,p.request_id desc),'[]'::jsonb))
 into result from klaukur_wallet_private.sandbox_payouts p where p.owner_id=uid;
 return result;
end $$;
revoke all on function klaukur_wallet_private.payout_simulation(text,integer,uuid) from public,anon,authenticated;
grant execute on function klaukur_wallet_private.payout_simulation(text,integer,uuid) to authenticated;
create function public.klaukur_wallet_payout_simulation(p_action text default 'read',p_amount_cents integer default null,p_request_id uuid default null) returns jsonb
language sql volatile security invoker set search_path='' as $$ select klaukur_wallet_private.payout_simulation(p_action,p_amount_cents,p_request_id) $$;
revoke all on function public.klaukur_wallet_payout_simulation(text,integer,uuid) from public,anon,authenticated;
grant execute on function public.klaukur_wallet_payout_simulation(text,integer,uuid) to authenticated;

-- Keep the existing example balance and example split quote consistent with simulated payouts.
create or replace function klaukur_wallet_private.statement(p_create_example boolean) returns jsonb
language plpgsql volatile security definer set search_path='' as $$
declare uid uuid:=auth.uid(); result jsonb;
begin
 if uid is null or not exists(select 1 from public.stripe_sandbox_testers t where t.user_id=uid) then
  raise exception 'sandbox access required' using errcode='42501';
 end if;
 if p_create_example is null then raise exception 'invalid request' using errcode='22023';end if;
 if p_create_example then
  -- Same five events for each account, atomic and idempotent on repeated calls.
  -- A: 10 EUR pending then released. B: 5 EUR pending. C: 2 EUR pending then cancelled.
  insert into klaukur_wallet_private.sandbox_journal(owner_id,event_no,example_ref,event_type,pending_delta_cents,available_delta_cents)
  select uid,v.event_no,v.example_ref,v.event_type,v.pending_delta_cents,v.available_delta_cents
  from (values (1,'A','pending',1000,0),(2,'A','released',-1000,1000),(3,'B','pending',500,0),(4,'C','pending',200,0),(5,'C','cancelled',-200,0)) v(event_no,example_ref,event_type,pending_delta_cents,available_delta_cents)
  on conflict(owner_id,event_no) do nothing;
 end if;
 select jsonb_build_object('sandbox',true,'synthetic',true,'currency','EUR',
  'available_cents',klaukur_wallet_private.example_available(uid),
  'pending_cents',coalesce(sum(j.pending_delta_cents),0),
  'events',coalesce(jsonb_agg(jsonb_build_object('event_no',j.event_no,'example_ref',j.example_ref,'event_type',j.event_type,'pending_delta_cents',j.pending_delta_cents,'available_delta_cents',j.available_delta_cents,'created_at',j.created_at) order by j.event_no desc),'[]'::jsonb))
 into result from klaukur_wallet_private.sandbox_journal j where j.owner_id=uid;
 return result;
end $$;

create or replace function klaukur_wallet_private.split_quote(p_price_cents integer,p_source text,p_use_wallet boolean) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare uid uuid:=auth.uid(); balance bigint; wallet_part bigint;
begin
 if uid is null or not exists(select 1 from public.stripe_sandbox_testers t where t.user_id=uid) then
  raise exception 'sandbox access required' using errcode='42501';
 end if;
 if p_price_cents is null or p_price_cents<1 or p_price_cents>100000 or p_source is null or p_source not in ('transactions','example') or p_use_wallet is null then
  raise exception 'invalid simulated payment' using errcode='22023';
 end if;
 if p_source='transactions' then
  balance:=(klaukur_wallet_private.transaction_projection()->'summary'->>'available_cents')::bigint;
 else
  balance:=klaukur_wallet_private.example_available(uid);
 end if;
 if balance is null or balance<0 then raise exception 'balance unavailable' using errcode='22023';end if;
 wallet_part:=case when p_use_wallet then least(balance,p_price_cents::bigint) else 0::bigint end;
 return jsonb_build_object('sandbox',true,'quote_only',true,'currency','EUR','source',p_source,
  'price_cents',p_price_cents,'balance_cents',balance,'use_wallet',p_use_wallet,
  'wallet_cents',wallet_part,'card_cents',p_price_cents-wallet_part,'remaining_cents',balance-wallet_part);
end $$;
