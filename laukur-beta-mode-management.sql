-- Central beta controls. Defaults preserve the current beta. No live payments enabled.
create table public.klaukur_beta_settings(
 id boolean primary key default true check(id),
 demo_enabled boolean not null default true,
 reports_enabled boolean not null default true,
 new_testers_enabled boolean not null default true,
 sandbox_enabled boolean not null default true,
 revision bigint not null default 1 check(revision>0),
 updated_at timestamptz not null default now()
);
insert into public.klaukur_beta_settings(id) values(true);
alter table public.klaukur_beta_settings enable row level security;
revoke all on public.klaukur_beta_settings from public,anon,authenticated;
grant select on public.klaukur_beta_settings to anon,authenticated,service_role;
create policy beta_settings_read on public.klaukur_beta_settings for select to anon,authenticated using (id);
create schema laukur_beta_private;
revoke all on schema laukur_beta_private from public,anon,authenticated;
grant usage on schema laukur_beta_private to authenticated;
create table laukur_beta_private.members(user_id uuid primary key references auth.users(id) on delete cascade,joined_at timestamptz not null default now());
alter table laukur_beta_private.members enable row level security;
insert into laukur_beta_private.members(user_id)
select tester_id from public.laukur_beta_reports union select user_id from public.stripe_sandbox_testers
on conflict do nothing;
create table laukur_beta_private.settings_audit(id bigint generated always as identity primary key, actor uuid references auth.users(id) on delete set null, previous jsonb not null, next jsonb not null, created_at timestamptz not null default now());
alter table laukur_beta_private.settings_audit enable row level security;
create function laukur_beta_private.can_report() returns boolean
language sql stable security definer set search_path='' as $$
 select coalesce((select reports_enabled and (new_testers_enabled or exists(select 1 from laukur_beta_private.members where user_id=(select auth.uid())) or exists(select 1 from public.stripe_sandbox_testers where user_id=(select auth.uid()))) from public.klaukur_beta_settings where id),false) and (select auth.uid()) is not null;
$$;
create function laukur_beta_private.join_test() returns boolean
language plpgsql volatile security definer set search_path='' as $$
begin
 if auth.uid() is null or not laukur_beta_private.can_report() then return false;end if;
 insert into laukur_beta_private.members(user_id) values(auth.uid()) on conflict do nothing;return true;
end $$;
create function laukur_beta_private.set_settings(p_revision bigint,p_demo boolean,p_reports boolean,p_new_testers boolean,p_sandbox boolean) returns jsonb
language plpgsql volatile security definer set search_path='' as $$
declare old public.klaukur_beta_settings%rowtype; fresh public.klaukur_beta_settings%rowtype;
begin
 if auth.uid() is null or not laukur_admin_private.is_admin() then raise exception 'not permitted' using errcode='42501';end if;
 if p_revision is null or p_demo is null or p_reports is null or p_new_testers is null or p_sandbox is null then raise exception 'invalid settings' using errcode='22023';end if;
 select * into old from public.klaukur_beta_settings where id for update;
 if old.revision<>p_revision then raise exception 'settings changed' using errcode='40001';end if;
 if (old.demo_enabled,old.reports_enabled,old.new_testers_enabled,old.sandbox_enabled) is not distinct from (p_demo,p_reports,p_new_testers,p_sandbox) then return to_jsonb(old);end if;
 update public.klaukur_beta_settings set demo_enabled=p_demo,reports_enabled=p_reports,new_testers_enabled=p_new_testers,sandbox_enabled=p_sandbox,revision=revision+1,updated_at=now() where id returning * into fresh;
 insert into laukur_beta_private.settings_audit(actor,previous,next) values(auth.uid(),to_jsonb(old),to_jsonb(fresh));
 return to_jsonb(fresh);
end $$;
revoke all on function laukur_beta_private.can_report(),laukur_beta_private.join_test(),laukur_beta_private.set_settings(bigint,boolean,boolean,boolean,boolean) from public,anon,authenticated;
grant execute on function laukur_beta_private.can_report(),laukur_beta_private.join_test(),laukur_beta_private.set_settings(bigint,boolean,boolean,boolean,boolean) to authenticated;
create function public.klaukur_beta_can_report() returns boolean language sql stable security invoker set search_path='' as $$select laukur_beta_private.can_report()$$;
create function public.klaukur_beta_join() returns boolean language sql volatile security invoker set search_path='' as $$select laukur_beta_private.join_test()$$;
create function public.klaukur_beta_set(p_revision bigint,p_demo boolean,p_reports boolean,p_new_testers boolean,p_sandbox boolean) returns jsonb language sql volatile security invoker set search_path='' as $$select laukur_beta_private.set_settings(p_revision,p_demo,p_reports,p_new_testers,p_sandbox)$$;
revoke all on function public.klaukur_beta_can_report(),public.klaukur_beta_join(),public.klaukur_beta_set(bigint,boolean,boolean,boolean,boolean) from public,anon,authenticated;
grant execute on function public.klaukur_beta_can_report(),public.klaukur_beta_join(),public.klaukur_beta_set(bigint,boolean,boolean,boolean,boolean) to authenticated;
-- Hide demo inventory from every client catalogue, including the world summary.
create policy beta_demo_catalog on public.products as restrictive for select to anon,authenticated using (not is_demo or (select demo_enabled from public.klaukur_beta_settings where id));
-- Existing reservations, reports and financial history are not changed.
create function laukur_beta_private.guard_demo_reservation() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if new.is_demo and not coalesce((select demo_enabled and sandbox_enabled from public.klaukur_beta_settings where id),false) then raise exception 'demo reservations paused' using errcode='42501';end if;return new;
end $$;
create trigger zz_beta_demo_reservation before insert on public.reservations for each row execute function laukur_beta_private.guard_demo_reservation();
create policy beta_tasks_mode on public.laukur_beta_tasks as restrictive for select to authenticated using ((select public.laukur_admin_access()) or (select public.klaukur_beta_can_report()));
create function laukur_beta_private.guard_report() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or new.tester_id is distinct from auth.uid() or not laukur_beta_private.join_test() then raise exception 'beta reporting paused or access closed' using errcode='42501';end if;return new;
end $$;
create trigger beta_mode_report_guard before insert on public.laukur_beta_reports for each row execute function laukur_beta_private.guard_report();
create function laukur_beta_private.guard_new_payment() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if not coalesce((select sandbox_enabled from public.klaukur_beta_settings where id),false) then raise exception 'sandbox paused' using errcode='42501';end if;return new;
end $$;
create trigger beta_mode_new_payment before insert on public.reservation_payment_tests for each row execute function laukur_beta_private.guard_new_payment();
revoke all on function laukur_beta_private.guard_demo_reservation(),laukur_beta_private.guard_report(),laukur_beta_private.guard_new_payment() from public,anon,authenticated;
-- Preserve existing enrollment; do not enroll new testers when admission is closed.
CREATE OR REPLACE FUNCTION laukur_payment_private.enroll_google_buyer_test()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid := auth.uid(); only_buyer boolean;
begin
 if uid is null then return jsonb_build_object('buyer',false,'seller',false); end if;
 if (select sandbox_enabled and (new_testers_enabled or exists(select 1 from laukur_beta_private.members where user_id=uid) or exists(select 1 from public.stripe_sandbox_testers where user_id=uid)) from public.klaukur_beta_settings where id)
 and exists(select 1 from laukur_payment_private.google_buyer_test_access where id and seller_enabled)
 and exists(select 1 from auth.users u where u.id=uid and u.email_confirmed_at is not null and not u.is_anonymous)
 and exists(select 1 from public.laukur_terms_acceptances t where t.user_id=uid and t.version='beta-0.1-2026-12-25') then
   insert into public.stripe_sandbox_testers(user_id,buyer_only,seller_auto_enrolled)
   values(uid,false,true)
   on conflict(user_id) do update set buyer_only=false,seller_auto_enrolled=true
   where public.stripe_sandbox_testers.buyer_only=true;
 end if;
 select buyer_only into only_buyer from public.stripe_sandbox_testers where user_id=uid;
 if not found and (select sandbox_enabled and (new_testers_enabled or exists(select 1 from laukur_beta_private.members where user_id=uid)) from public.klaukur_beta_settings where id)
 and exists(select 1 from laukur_payment_private.google_buyer_test_access where id and enabled)
 and exists(select 1 from auth.users u join auth.identities i on i.user_id=u.id where u.id=uid and u.email_confirmed_at is not null and i.provider='google' and i.identity_data->>'email_verified'='true') then
   insert into public.stripe_sandbox_testers(user_id,buyer_only) values(uid,true) on conflict(user_id) do nothing;
   select buyer_only into only_buyer from public.stripe_sandbox_testers where user_id=uid;
 end if;
 return jsonb_build_object('buyer',only_buyer is not null,'seller',coalesce(not only_buyer,false));
end;
$function$;
CREATE OR REPLACE FUNCTION klaukur_wallet_private.statement(p_create_example boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid(); result jsonb;
begin
 if uid is null or not exists(select 1 from public.stripe_sandbox_testers t where t.user_id=uid) then
  raise exception 'sandbox access required' using errcode='42501';
 end if;
 if p_create_example is null then raise exception 'invalid request' using errcode='22023';end if;
 if p_create_example and not coalesce((select sandbox_enabled from public.klaukur_beta_settings where id),false) then raise exception 'sandbox paused' using errcode='42501';end if;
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
end $function$;
CREATE OR REPLACE FUNCTION klaukur_wallet_private.payout_simulation(p_action text, p_amount_cents integer, p_request_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid(); existing klaukur_wallet_private.sandbox_payouts%rowtype; available bigint; result jsonb;
begin
 if uid is null or not exists(select 1 from public.stripe_sandbox_testers t where t.user_id=uid) then
  raise exception 'sandbox access required' using errcode='42501';
 end if;
 if p_action is null or p_action not in ('read','start','succeeded','failed','auto_test') then raise exception 'invalid action' using errcode='22023';end if;
 if p_action in ('auto_test','start') and not coalesce((select sandbox_enabled from public.klaukur_beta_settings where id),false) then raise exception 'sandbox paused' using errcode='42501';end if;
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
    if exists(select 1 from klaukur_wallet_private.sandbox_payouts q where q.owner_id=uid and q.status='pending') then raise exception 'payout already pending' using errcode='55000';end if;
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
end $function$;
