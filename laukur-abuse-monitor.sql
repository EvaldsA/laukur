-- Aggregate security telemetry; no IP addresses, SQL text, payloads or user IDs.
create table laukur_private.abuse_monitor_samples (
  sampled_at timestamptz primary key,
  stats_reset timestamptz not null,
  dealloc bigint not null,
  anon_total bigint not null,
  auth_total bigint not null,
  exec_total_ms double precision not null,
  anon_delta bigint,
  auth_delta bigint,
  exec_delta_ms double precision,
  saturated integer not null check (saturated>=0),
  level text not null check(level in ('baseline','normal','watch','alert'))
);
alter table laukur_private.abuse_monitor_samples enable row level security;
revoke all on laukur_private.abuse_monitor_samples from public, anon, authenticated, service_role;

-- A signal is not proof of an attack. Require consecutive load spikes; a
-- saturated quota is immediately noteworthy but may be legitimate use.
create function laukur_private.abuse_monitor_level(p_saturated int,p_high boolean,p_prev_high boolean,p_valid boolean)
returns text language sql immutable set search_path=''
as $$ select case when p_saturated>0 then 'alert'
 when not p_valid then 'baseline'
 when p_high and p_prev_high then 'alert'
 when p_high then 'watch' else 'normal' end $$;
revoke all on function laukur_private.abuse_monitor_level(int,boolean,boolean,boolean) from public, anon, authenticated, service_role;

create function laukur_private.sample_abuse_monitor()
returns void language plpgsql security definer set search_path=''
as $$
declare
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_reset timestamptz;
  v_dealloc bigint;
  v_anon bigint;
  v_auth bigint;
  v_ms double precision;
  v_prev laukur_private.abuse_monitor_samples%rowtype;
  v_anon_delta bigint;
  v_auth_delta bigint;
  v_ms_delta double precision;
  v_elapsed double precision;
  v_valid boolean := false;
  v_high boolean := false;
  v_prev_high boolean := false;
  v_saturated integer;
  v_level text;
begin
  if not pg_catalog.pg_try_advisory_xact_lock(pg_catalog.hashtextextended('laukur-abuse-monitor',0)) then return; end if;
  select stats_reset,dealloc into v_reset,v_dealloc from extensions.pg_stat_statements_info;
  select coalesce(sum(s.calls) filter(where r.rolname='anon'),0)::bigint,
         coalesce(sum(s.calls) filter(where r.rolname='authenticated'),0)::bigint,
         coalesce(sum(s.total_exec_time),0)
       into v_anon,v_auth,v_ms
  from extensions.pg_stat_statements s join pg_catalog.pg_roles r on r.oid=s.userid
  where s.toplevel and r.rolname in ('anon','authenticated');
  select * into v_prev from laukur_private.abuse_monitor_samples order by sampled_at desc limit 1;
  if found then
    v_elapsed:=extract(epoch from v_now-v_prev.sampled_at);
    if v_elapsed<60 then return; end if;
    v_valid:=v_elapsed between 120 and 600 and v_prev.stats_reset=v_reset
      and v_prev.dealloc=v_dealloc and v_anon>=v_prev.anon_total
      and v_auth>=v_prev.auth_total and v_ms>=v_prev.exec_total_ms;
    if v_valid then
      v_anon_delta:=v_anon-v_prev.anon_total;
      v_auth_delta:=v_auth-v_prev.auth_total;
      v_ms_delta:=v_ms-v_prev.exec_total_ms;
      v_high:=v_anon_delta*300.0/v_elapsed>=3000 or v_auth_delta*300.0/v_elapsed>=10000
        or v_ms_delta*300.0/v_elapsed>=180000;
      v_prev_high:=v_prev.level in ('watch','alert') and v_prev.anon_delta is not null;
    end if;
  end if;
  select count(*)::int into v_saturated from laukur_private.abuse_rate_buckets b
   where b.bucket_start>=pg_catalog.date_bin('5 minutes'::interval,v_now,'2000-01-01+00'::timestamptz)-interval '5 minutes'
    and b.bucket_start<=v_now
    and b.used>=case b.action when 'chat_messages' then 150 when 'chat_threads' then 40 when 'reservations' then 80
      when 'products' then 80 when 'problem_reports' then 20 when 'reviews' then 40 when 'address_search' then 120 else 2147483647 end;
  v_level:=laukur_private.abuse_monitor_level(v_saturated,v_high,v_prev_high,v_valid);
  insert into laukur_private.abuse_monitor_samples values(v_now,v_reset,v_dealloc,v_anon,v_auth,v_ms,v_anon_delta,v_auth_delta,v_ms_delta,v_saturated,v_level);
  delete from laukur_private.abuse_monitor_samples where sampled_at<v_now-interval '7 days';
end $$;
revoke all on function laukur_private.sample_abuse_monitor() from public, anon, authenticated, service_role;

-- Use the application's existing admin membership, verified TOTP and AAL2 session check.
create function laukur_admin_private.abuse_monitor_overview()
returns jsonb language plpgsql stable security definer set search_path=''
as $$
declare v_latest jsonb; v_alerts integer; v_last timestamptz;
begin
  if not laukur_admin_private.is_admin() then raise exception 'admin MFA required' using errcode='42501'; end if;
  select jsonb_build_object('sampled_at',sampled_at,'level',level,'anon_delta',anon_delta,'auth_delta',auth_delta,
    'exec_delta_ms',round(exec_delta_ms::numeric),'saturated',saturated) into v_latest
    from laukur_private.abuse_monitor_samples order by sampled_at desc limit 1;
  select count(*)::int,max(sampled_at) into v_alerts,v_last from laukur_private.abuse_monitor_samples
    where sampled_at>now()-interval '24 hours' and level='alert';
  return jsonb_build_object('latest',v_latest,'alert_windows_24h',v_alerts,'last_alert',v_last);
end $$;
revoke all on function laukur_admin_private.abuse_monitor_overview() from public, anon, authenticated, service_role;
grant execute on function laukur_admin_private.abuse_monitor_overview() to authenticated;
create function public.laukur_admin_abuse_monitor()
returns jsonb language sql stable set search_path=''
as $$ select laukur_admin_private.abuse_monitor_overview() $$;
revoke all on function public.laukur_admin_abuse_monitor() from public, anon, authenticated, service_role;
grant execute on function public.laukur_admin_abuse_monitor() to authenticated;

select cron.schedule('laukur-abuse-monitor','*/5 * * * *',$job$select laukur_private.sample_abuse_monitor()$job$);
select laukur_private.sample_abuse_monitor();
