-- Sandbox only: authenticated participants retain the existing read-only view.
alter table public.reservation_payment_tests add column if not exists last_stripe_event_created bigint not null default 0;
create table if not exists public.stripe_sandbox_webhook_receipts(
 event_id text primary key check(event_id like 'evt_%'),
 event_type text not null,
 object_id text not null,
 event_created bigint not null,
 received_at timestamptz not null default now(),
 outcome text not null check(outcome in ('applied','ignored','review'))
);
alter table public.stripe_sandbox_webhook_receipts enable row level security;
revoke all on public.stripe_sandbox_webhook_receipts from public,anon,authenticated;
grant select,insert,update on public.stripe_sandbox_webhook_receipts to service_role;
create or replace function public.laukur_stripe_sandbox_event(
 p_event_id text,p_event_type text,p_object_id text,p_event_created bigint,
 p_payment_id uuid,p_reservation_id uuid,p_amount_cents integer,p_currency text,
 p_status text,p_capture_before timestamptz
) returns text language plpgsql security invoker set search_path='' as $$
declare row_payment public.reservation_payment_tests%rowtype;
 outcome text:='ignored';
begin
 if current_user<>'service_role' then raise exception 'not permitted' using errcode='42501';end if;
 if exists(select 1 from public.stripe_sandbox_webhook_receipts where event_id=p_event_id) then return 'duplicate';end if;
 if p_event_type in ('charge.dispute.created','charge.refunded','payout.failed') then outcome:='review';
 elsif p_event_type like 'payment_intent.%' and p_payment_id is not null then
  select * into row_payment from public.reservation_payment_tests where id=p_payment_id and reservation_id=p_reservation_id and test_mode for update;
  if not found then raise exception 'payment mapping not found';end if;
  if row_payment.amount_cents<>p_amount_cents or row_payment.currency<>p_currency or p_object_id not like 'pi_%'
      or (row_payment.stripe_payment_intent_id is not null and row_payment.stripe_payment_intent_id<>p_object_id) then
    raise exception 'payment mapping mismatch';
  end if;
  -- Ignore out-of-order events and never regress terminal or authorized states.
  if p_event_created>=row_payment.last_stripe_event_created and p_status is not null
     and row_payment.status not in ('captured','cancelled','expired','refunded')
     and not (row_payment.status='authorized' and p_status not in ('authorized','captured','cancelled','expired')) then
    update public.reservation_payment_tests set
      stripe_payment_intent_id=p_object_id,status=p_status,
      last_stripe_event_created=p_event_created,updated_at=now(),
      authorized_at=case when p_status='authorized' then coalesce(authorized_at,to_timestamp(p_event_created)) else authorized_at end,
      capture_before=coalesce(p_capture_before,capture_before),
      captured_at=case when p_status='captured' then coalesce(captured_at,to_timestamp(p_event_created)) else captured_at end,
      released_at=case when p_status in ('cancelled','expired') then coalesce(released_at,to_timestamp(p_event_created)) else released_at end
    where id=p_payment_id;
    outcome:='applied';
  end if;
 end if;
 insert into public.stripe_sandbox_webhook_receipts(event_id,event_type,object_id,event_created,outcome)
 values(p_event_id,p_event_type,p_object_id,p_event_created,outcome) on conflict(event_id) do nothing;
 return outcome;
end $$;
revoke all on function public.laukur_stripe_sandbox_event(text,text,text,bigint,uuid,uuid,integer,text,text,timestamptz) from public,anon,authenticated;
grant execute on function public.laukur_stripe_sandbox_event(text,text,text,bigint,uuid,uuid,integer,text,text,timestamptz) to service_role;