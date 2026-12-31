-- KlauKur: bounded, account-based budgets for accepted high-volume writes.
-- Fixed five-minute windows. No IP, payload or permanent user history is recorded.
create table laukur_private.abuse_rate_buckets (
  actor uuid not null,
  action text not null,
  bucket_start timestamptz not null,
  used integer not null check (used > 0),
  primary key (actor, action, bucket_start)
);
alter table laukur_private.abuse_rate_buckets enable row level security;
revoke all on laukur_private.abuse_rate_buckets from public, anon, authenticated, service_role;
create index abuse_rate_buckets_expiry_idx on laukur_private.abuse_rate_buckets(bucket_start);

create function laukur_private.consume_abuse_budget(p_actor uuid, p_action text, p_at timestamptz)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare
  v_limit integer;
  v_bucket timestamptz;
  v_used integer;
begin
  v_limit := case p_action
    when 'chat_messages' then 150
    when 'chat_threads' then 40
    when 'reservations' then 80
    when 'products' then 80
    when 'problem_reports' then 20
    when 'reviews' then 40
    when 'address_search' then 120
    else null end;
  if p_actor is null or v_limit is null or p_at is null then return false; end if;
  v_bucket := pg_catalog.date_bin('5 minutes'::interval, p_at, '2000-01-01 00:00:00+00'::timestamptz);
  insert into laukur_private.abuse_rate_buckets as b(actor,action,bucket_start,used)
    values(p_actor,p_action,v_bucket,1)
    on conflict(actor,action,bucket_start) do update
      set used=b.used+1 where b.used<v_limit
    returning used into v_used;
  return v_used is not null;
end;
$$;
revoke all on function laukur_private.consume_abuse_budget(uuid,text,timestamptz) from public, anon, authenticated, service_role;

create function laukur_private.guard_abuse_insert()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare v_actor uuid := auth.uid();
begin
  -- Trusted internal jobs with no user JWT are not subject to user quotas.
  if v_actor is null then return new; end if;
  if not laukur_private.consume_abuse_budget(v_actor,TG_ARGV[0],pg_catalog.statement_timestamp()) then
    raise sqlstate 'PT429' using message='Too many requests. Please wait a few minutes and try again.';
  end if;
  return new;
end;
$$;
revoke all on function laukur_private.guard_abuse_insert() from public, anon, authenticated, service_role;

create trigger abuse_guard_insert after insert on public.chat_messages for each row execute function laukur_private.guard_abuse_insert('chat_messages');
create trigger abuse_guard_insert after insert on public.chat_threads for each row execute function laukur_private.guard_abuse_insert('chat_threads');
create trigger abuse_guard_insert after insert on public.reservations for each row execute function laukur_private.guard_abuse_insert('reservations');
create trigger abuse_guard_insert after insert on public.products for each row execute function laukur_private.guard_abuse_insert('products');
create trigger abuse_guard_insert after insert on public.reservation_problem_reports for each row execute function laukur_private.guard_abuse_insert('problem_reports');
create trigger abuse_guard_insert after insert on public.transaction_reviews for each row execute function laukur_private.guard_abuse_insert('reviews');

-- Only trusted Edge functions may call this entry point after verifying a user JWT.
create function public.laukur_address_rate_allow(p_actor uuid)
returns boolean language sql security definer set search_path = ''
as $$ select laukur_private.consume_abuse_budget(p_actor,'address_search',pg_catalog.clock_timestamp()); $$;
revoke all on function public.laukur_address_rate_allow(uuid) from public, anon, authenticated, service_role;
grant execute on function public.laukur_address_rate_allow(uuid) to service_role;

-- Daily cleanup retains counters for no longer than approximately 48 hours.
select cron.schedule('laukur-abuse-bucket-retention','23 3 * * *',
  $job$delete from laukur_private.abuse_rate_buckets where bucket_start < now()-interval '24 hours'$job$);
