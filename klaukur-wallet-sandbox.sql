-- Test-only, isolated journal. No Stripe, payment, reservation or real-money operations.
create schema klaukur_wallet_private;
revoke all on schema klaukur_wallet_private from public,anon,authenticated;
grant usage on schema klaukur_wallet_private to authenticated;

create table klaukur_wallet_private.sandbox_journal (
 owner_id uuid not null references auth.users(id) on delete cascade,
 event_no smallint not null check(event_no between 1 and 5),
 example_ref text not null check(example_ref in ('A','B','C')),
 event_type text not null check(event_type in ('pending','released','cancelled')),
 pending_delta_cents integer not null,
 available_delta_cents integer not null,
 created_at timestamptz not null default now(),
 primary key(owner_id,event_no),
 check (
  (event_type='pending' and pending_delta_cents>0 and available_delta_cents=0) or
  (event_type='released' and pending_delta_cents<0 and available_delta_cents=-pending_delta_cents) or
  (event_type='cancelled' and pending_delta_cents<0 and available_delta_cents=0)
 )
);
alter table klaukur_wallet_private.sandbox_journal enable row level security;
revoke all on klaukur_wallet_private.sandbox_journal from public,anon,authenticated,service_role;
comment on table klaukur_wallet_private.sandbox_journal is 'Synthetic fixed demonstration events only; never records real payments or balances. No API update/delete privileges. Account deletion removes synthetic data.';

create function klaukur_wallet_private.statement(p_create_example boolean) returns jsonb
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
  'available_cents',coalesce(sum(j.available_delta_cents),0),
  'pending_cents',coalesce(sum(j.pending_delta_cents),0),
  'events',coalesce(jsonb_agg(jsonb_build_object('event_no',j.event_no,'example_ref',j.example_ref,'event_type',j.event_type,'pending_delta_cents',j.pending_delta_cents,'available_delta_cents',j.available_delta_cents,'created_at',j.created_at) order by j.event_no desc),'[]'::jsonb))
 into result from klaukur_wallet_private.sandbox_journal j where j.owner_id=uid;
 return result;
end $$;
revoke all on function klaukur_wallet_private.statement(boolean) from public,anon,authenticated;
grant execute on function klaukur_wallet_private.statement(boolean) to authenticated;

create function public.klaukur_wallet_sandbox(p_create_example boolean default false) returns jsonb
language sql volatile security invoker set search_path='' as $$ select klaukur_wallet_private.statement(p_create_example) $$;
revoke all on function public.klaukur_wallet_sandbox(boolean) from public,anon,authenticated;
grant execute on function public.klaukur_wallet_sandbox(boolean) to authenticated;
comment on function public.klaukur_wallet_sandbox(boolean) is 'Testers only. Own synthetic sample journal, no real money, no payment or payout commands.';
