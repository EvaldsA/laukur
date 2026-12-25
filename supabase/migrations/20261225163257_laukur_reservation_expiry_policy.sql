-- Reservation expiry policy, deliberately only applies to orders created after rollout.
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;
create table laukur_private.expiry_policy(
 singleton boolean primary key default true check(singleton),
 enabled_from timestamptz not null default now(),
 pending_hours int not null default 24 check(pending_hours between 1 and 120),
 grace_hours int not null default 2 check(grace_hours between 0 and 48),
 max_days int not null default 5 check(max_days between 1 and 5)
);
alter table laukur_private.expiry_policy enable row level security;
revoke all on laukur_private.expiry_policy from public,anon,authenticated,service_role;
insert into laukur_private.expiry_policy(singleton) values(true);
create table laukur_private.expiry_run_tokens(token uuid primary key default gen_random_uuid(), expires_at timestamptz not null);
alter table laukur_private.expiry_run_tokens enable row level security;
revoke all on laukur_private.expiry_run_tokens from public,anon,authenticated,service_role;

create or replace function laukur_private.expiry_reason(p_status text,p_created timestamptz,p_pickup timestamptz,p_capture timestamptz,p_now timestamptz,p_pending int,p_grace int,p_days int)
returns text language sql immutable set search_path='' as $$
 select case
 when p_status not in ('pending','confirmed') then null
 when p_capture is not null and p_capture<=p_now then 'Beidzies maksājuma autorizācijas termiņš.'
 when p_status='pending' and p_created+make_interval(hours=>p_pending)<=p_now then 'Pārdevējs noteiktajā termiņā neapstiprināja rezervāciju.'
 when p_pickup is not null and p_pickup+make_interval(hours=>p_grace)<=p_now then 'Beidzies plānotais saņemšanas termiņš.'
 when p_pickup is null and p_created+make_interval(hours=>24*p_days)<=p_now then 'Beidzies rezervācijas derīguma termiņš.'
 else null end
$$;
revoke all on function laukur_private.expiry_reason(text,timestamptz,timestamptz,timestamptz,timestamptz,int,int,int) from public,anon,authenticated;
alter table public.reservations drop constraint reservations_cancelled_by_check;
alter table public.reservations add constraint reservations_cancelled_by_check check (cancelled_by in ('buyer','seller','system'));
CREATE OR REPLACE FUNCTION laukur_private.reservation_transition()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare actor uuid := (select auth.uid());
begin
 -- System expiry is only permitted in the privileged scheduled database transaction.
 if actor is null and session_user=current_user and current_setting('role',true) in ('none','postgres')
 and current_setting('laukur.expiry_job',true)='on'
 and old.status in ('pending','confirmed') and new.status='cancelled' and new.cancelled_by='system'
 and exists(select 1 from laukur_private.expiry_policy c
   where c.singleton and old.created_at>=c.enabled_from
   and new.cancellation_reason=laukur_private.expiry_reason(old.status,old.created_at,old.pickup_eta,
      (select p.capture_before from public.reservation_payment_tests p where p.reservation_id=old.id),now(),c.pending_hours,c.grace_hours,c.max_days))
 and not exists(select 1 from public.reservation_payment_tests p where p.reservation_id=old.id and (not p.test_mode or p.receipt_requested_at is not null or p.status not in ('cancelled','expired','refunded')))
 then
   if old.status='confirmed' then
     update public.products set quantity=quantity+old.quantity where id=old.product_id and seller_id=old.seller_id;
   end if;
   new.updated_at:=now();return new;
 end if;
 -- A verified sandbox capture can close the order only after the buyer's durable receipt request.
 if actor is null and (select auth.jwt()->>'role')='service_role'
   and old.status='confirmed' and new.status='received'
   and new.cancellation_reason is not distinct from old.cancellation_reason
   and new.cancelled_by is not distinct from old.cancelled_by
   and exists(select 1 from public.reservation_payment_tests p where p.reservation_id=old.id and p.test_mode and p.status='captured' and p.receipt_requested_at is not null)
 then new.updated_at:=now();return new;end if;
 if actor is null or actor not in (old.buyer_id,old.seller_id) then raise exception 'not permitted' using errcode='42501'; end if;
 if old.status=new.status then
   if new.cancellation_reason is distinct from old.cancellation_reason or new.cancelled_by is distinct from old.cancelled_by then
     raise exception 'cancellation details can only be set on cancellation';
   end if;
   return new;
 end if;
 if new.status<>'cancelled' and (new.cancellation_reason is distinct from old.cancellation_reason or new.cancelled_by is distinct from old.cancelled_by) then
   raise exception 'cancellation details can only be set on cancellation';
 end if;
 if old.status='pending' and actor=old.seller_id and new.status='confirmed' then
   update public.products set quantity=quantity-old.quantity where id=old.product_id and seller_id=actor and is_active and quantity>=old.quantity and (available_until is null or (available_until>now() and (old.pickup_eta is null or old.pickup_eta<available_until)));
   if not found then raise exception 'product unavailable'; end if;
 elsif old.status='pending' and actor=old.seller_id and new.status='rejected' then null;
 elsif old.status='pending' and actor=old.buyer_id and new.status='cancelled' then
   new.cancelled_by:='buyer';
   new.cancellation_reason:=nullif(btrim(new.cancellation_reason),'');
 elsif old.status='confirmed' and new.status='cancelled' and actor in (old.buyer_id,old.seller_id) then
   new.cancelled_by:=case when actor=old.buyer_id then 'buyer' else 'seller' end;
   new.cancellation_reason:=nullif(btrim(new.cancellation_reason),'');
   -- Restore only the original product and never change activation or expiry.
   update public.products set quantity=quantity+old.quantity where id=old.product_id and seller_id=old.seller_id;
 elsif old.status='confirmed' and actor=old.buyer_id and new.status='received' then null;
 else raise exception 'invalid reservation transition';
 end if;
 new.updated_at:=now();
 return new;
end $function$;

-- One-use scoped nonce permits only the scheduled release batch; no payment key is stored in SQL.
create or replace function public.laukur_expiry_jobs(p_token uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare jobs jsonb;
begin
 if (select auth.jwt()->>'role') is distinct from 'service_role' then raise exception 'not permitted' using errcode='42501';end if;
 delete from laukur_private.expiry_run_tokens where token=p_token and expires_at>now();
 if not found then return null;end if;
 select coalesce(jsonb_agg(to_jsonb(j)),'[]'::jsonb) into jobs from (
  select p.id,p.reservation_id,p.stripe_payment_intent_id,p.amount_cents
  from public.reservation_payment_tests p join public.reservations r on r.id=p.reservation_id
  cross join laukur_private.expiry_policy c
  where c.singleton and r.created_at>=c.enabled_from and p.test_mode and p.provider='stripe'
    and p.release_requested_at is not null and p.receipt_requested_at is null and p.stripe_payment_intent_id is not null
    and p.status in ('created','requires_action','processing','authorized','failed')
    and laukur_private.expiry_reason(r.status,r.created_at,r.pickup_eta,p.capture_before,now(),c.pending_hours,c.grace_hours,c.max_days) is not null
  order by p.release_requested_at,p.id limit 20
 ) j;
 return jobs;
end $$;
revoke all on function public.laukur_expiry_jobs(uuid) from public,anon,authenticated;
grant execute on function public.laukur_expiry_jobs(uuid) to service_role;
create or replace function laukur_private.expiry_tick()
returns jsonb language plpgsql set search_path='' as $$
declare c laukur_private.expiry_policy%rowtype; r public.reservations%rowtype; p public.reservation_payment_tests%rowtype; why text; t uuid; n_closed int:=0; n_release int:=0;
begin
 if current_user<>'postgres' or session_user<>'postgres' then raise exception 'not permitted' using errcode='42501';end if;
 if not pg_try_advisory_xact_lock(65173412) then return jsonb_build_object('busy',true);end if;
 select * into c from laukur_private.expiry_policy where singleton;
 perform set_config('laukur.expiry_job','on',true);
 for r in
   select rr.* from public.reservations rr left join public.reservation_payment_tests pp on pp.reservation_id=rr.id
   where rr.created_at>=c.enabled_from and rr.status in ('pending','confirmed')
   and (pp.id is null or (pp.test_mode and pp.receipt_requested_at is null and pp.status<>'captured'))
   and laukur_private.expiry_reason(rr.status,rr.created_at,rr.pickup_eta,pp.capture_before,now(),c.pending_hours,c.grace_hours,c.max_days) is not null
   order by rr.created_at,rr.id limit 100 for update of rr skip locked
 loop
   -- Lock in the same reservation -> payment order as existing capture and release RPCs.
   select * into p from public.reservation_payment_tests where reservation_id=r.id for update;
   why:=laukur_private.expiry_reason(r.status,r.created_at,r.pickup_eta,p.capture_before,now(),c.pending_hours,c.grace_hours,c.max_days);
   if why is null or (p.id is not null and (not p.test_mode or p.receipt_requested_at is not null or p.status='captured')) then continue;end if;
   if p.id is not null and p.status not in ('cancelled','expired','refunded') then
     update public.reservation_payment_tests set release_requested_at=coalesce(release_requested_at,now()),updated_at=now() where id=p.id and release_requested_at is null;
     -- A create that never issued a client secret can be safely abandoned after a grace period.
     -- Otherwise wait for Stripe's authenticated cancellation webhook before restoring stock.
     if p.stripe_payment_intent_id is null and p.last_stripe_event_created=0 and p.created_at<now()-interval '10 minutes' then
       update public.reservation_payment_tests set status='cancelled',released_at=now(),updated_at=now()
       where id=p.id and stripe_payment_intent_id is null and last_stripe_event_created=0;
       if not found then continue;end if;
     else
       if p.stripe_payment_intent_id is not null then n_release:=n_release+1;end if;
       continue;
     end if;
   end if;
   update public.reservations set status='cancelled',cancelled_by='system',cancellation_reason=why where id=r.id and status=r.status;
   if found then n_closed:=n_closed+1;end if;
 end loop;
 delete from laukur_private.expiry_run_tokens where expires_at<=now();
 if n_release>0 then
   insert into laukur_private.expiry_run_tokens(expires_at) values(now()+interval '4 minutes') returning token into t;
   perform net.http_post(url:='https://gpfcdvpzhcdqcrnmveno.supabase.co/functions/v1/reservation-expiry-release',
    headers:=jsonb_build_object('Content-Type','application/json'),body:=jsonb_build_object('token',t),timeout_milliseconds:=180000);
 end if;
 perform set_config('laukur.expiry_job','off',true);
 return jsonb_build_object('closed',n_closed,'release_pending',n_release);
end $$;
revoke all on function laukur_private.expiry_tick() from public,anon,authenticated,service_role;
