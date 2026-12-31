alter table laukur_private.abuse_monitor_samples add column high_load boolean not null default false;
create or replace function laukur_private.sample_abuse_monitor()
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
      v_prev_high:=v_prev.high_load;
    end if;
  end if;
  select count(*)::int into v_saturated from laukur_private.abuse_rate_buckets b
   where b.bucket_start>=pg_catalog.date_bin('5 minutes'::interval,v_now,'2000-01-01+00'::timestamptz)-interval '5 minutes'
    and b.bucket_start<=v_now
    and b.used>=case b.action when 'chat_messages' then 150 when 'chat_threads' then 40 when 'reservations' then 80
      when 'products' then 80 when 'problem_reports' then 20 when 'reviews' then 40 when 'address_search' then 120 else 2147483647 end;
  v_level:=laukur_private.abuse_monitor_level(v_saturated,v_high,v_prev_high,v_valid);
  insert into laukur_private.abuse_monitor_samples values(v_now,v_reset,v_dealloc,v_anon,v_auth,v_ms,v_anon_delta,v_auth_delta,v_ms_delta,v_saturated,v_level,v_high);
  delete from laukur_private.abuse_monitor_samples where sampled_at<v_now-interval '7 days';
end $$;
