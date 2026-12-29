-- Administrator-only detail. Fetch on expansion, not in the transaction search results.
create function laukur_admin_private.transaction_detail(p_number text)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if (select auth.uid()) is null or not laukur_admin_private.is_admin() then raise exception 'not permitted' using errcode='42501';end if;
 if p_number is null or p_number !~ '^KK-[0-9]{4}-[0-9]{4}-[0-9]{4}$' then raise exception 'invalid transaction number' using errcode='22023';end if;
 select jsonb_build_object(
 'sandbox',true,'transaction_number',r.transaction_number,
 'buyer_name',r.buyer_name,'buyer_id',r.buyer_id,'seller_name',r.seller_name,'seller_id',r.seller_id,
 'product_name',r.product_name,'quantity',r.quantity,'unit',r.unit,'unit_price_cents',r.price_cents,'reserved_cents',round(r.quantity*r.price_cents),
 'area',r.area,'latitude',r.latitude,'longitude',r.longitude,'is_demo',r.is_demo,
 'status',r.status,'created_at',r.created_at,'updated_at',r.updated_at,'pickup_eta',r.pickup_eta,
 'cancelled_by',r.cancelled_by,'cancellation_reason',r.cancellation_reason,
 'pickup',(select jsonb_build_object('verified_at',v.verified_at,'method',case when v.verified_at is not null then v.method end) from laukur_private.pickup_verification v where v.reservation_id=r.id limit 1),
 'payment',(select jsonb_build_object('status',p.status,'authorized_at',p.authorized_at,'captured_at',p.captured_at,'receipt_requested_at',p.receipt_requested_at,'released_at',p.released_at,'transfer_status',p.transfer_status,'transferred_at',p.transferred_at,'correction_status',p.correction_status,'correction_amount_cents',p.correction_amount_cents,'stripe_checked_at',a.verified_at,'stripe_check_result',a.last_result)
 from public.reservation_payment_tests p left join klaukur_finance.sync_attempts a on a.item_id=p.id and a.kind='charge' where p.reservation_id=r.id and p.test_mode and p.currency='eur' limit 1),
 'corrections',coalesce((select jsonb_agg(to_jsonb(c) order by c.created_at desc,c.id desc) from (select id,kind,amount_cents,created_at from public.payment_correction_notices where reservation_id=r.id order by created_at desc,id desc limit 20) c),'[]'::jsonb),
 'reports',coalesce((select jsonb_agg(to_jsonb(b) order by b.created_at desc) from (select p.status,p.created_at,p.resolved_at,(p.buyer_id=r.buyer_id) participant_match from public.reservation_problem_reports p where p.reservation_id=r.id order by p.created_at desc limit 10) b),'[]'::jsonb),
 'refund',(select jsonb_build_object('status',f.status,'reversal_status',f.reversal_status,'amount_cents',f.amount_cents,'created_at',f.created_at,'updated_at',f.updated_at) from public.stripe_sandbox_refunds f join public.reservation_payment_tests p on p.id=f.payment_id where p.reservation_id=r.id and p.test_mode and p.currency='eur' limit 1)
 ) into result from public.reservations r where r.transaction_number=p_number;
 return result;
end $$;
revoke all on function laukur_admin_private.transaction_detail(text) from public,anon,authenticated;
grant execute on function laukur_admin_private.transaction_detail(text) to authenticated;
create function public.klaukur_admin_transaction_detail(p_number text) returns jsonb
language sql stable security invoker set search_path='' as $$ select laukur_admin_private.transaction_detail(p_number) $$;
revoke all on function public.klaukur_admin_transaction_detail(text) from public,anon,authenticated;
grant execute on function public.klaukur_admin_transaction_detail(text) to authenticated;

-- One unresolved synthetic payout per account, including manual vs automatic races.
create unique index sandbox_payouts_one_pending_per_owner on klaukur_wallet_private.sandbox_payouts(owner_id) where status='pending';
CREATE OR REPLACE FUNCTION klaukur_wallet_private.auto_example_payout(p_owner uuid, p_simulate boolean)
 RETURNS boolean
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare available bigint; due_at timestamptz;
begin
 if p_owner is null or p_simulate is null or not exists(select 1 from public.stripe_sandbox_testers t where t.user_id=p_owner) then return false;end if;
 perform pg_advisory_xact_lock(hashtextextended(p_owner::text,58092));
 if exists(select 1 from klaukur_wallet_private.sandbox_payouts q where q.owner_id=p_owner and q.status='pending') then return false;end if;
 due_at:=klaukur_wallet_private.example_due_at(p_owner);
 available:=klaukur_wallet_private.example_available(p_owner);
 if due_at is null or (not p_simulate and due_at>now()) or available is null or available<1 or available>1000 then return false;end if;
 if (select count(*) from klaukur_wallet_private.sandbox_payouts p where p.owner_id=p_owner)>=50 then return false;end if;
 insert into klaukur_wallet_private.sandbox_payouts(owner_id,request_id,amount_cents,source) values(p_owner,gen_random_uuid(),available::integer,case when p_simulate then 'automatic_test' else 'automatic' end);
 return true;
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

