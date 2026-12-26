alter table public.seller_availability add column online_session uuid;
alter table public.seller_availability add constraint seller_presence_timed_check check (online_session is null or mode='timed');

-- The identifier distinguishes activation sessions, not authentication.
-- Only the account owner can renew or stop its current session.
create function public.laukur_seller_presence(p_session uuid, p_action text)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare uid uuid := auth.uid();
        a public.seller_availability%rowtype;
        deadline timestamptz := clock_timestamp() + interval '2 minutes';
begin
  if uid is null or p_session is null then raise exception 'not permitted' using errcode='42501'; end if;
  if p_action='start' then
    insert into public.seller_availability(seller_id,mode,active_until,online_session)
    values (uid,'timed',deadline,p_session)
    on conflict(seller_id) do update set mode='timed',active_until=excluded.active_until,online_session=excluded.online_session
    returning * into a;
  elsif p_action='heartbeat' then
    update public.seller_availability set active_until=deadline
    where seller_id=uid and mode='timed' and online_session=p_session and active_until>clock_timestamp()
    returning * into a;
    if not found then return null; end if;
  elsif p_action='stop' then
    update public.seller_availability set mode='inactive',active_until=null,online_session=null
    where seller_id=uid and mode='timed' and online_session=p_session
    returning * into a;
    if not found then return null; end if;
  else
    raise exception 'invalid presence action' using errcode='22023';
  end if;
  return to_jsonb(a);
end $$;
revoke all on function public.laukur_seller_presence(uuid,text) from public,anon,authenticated;
grant execute on function public.laukur_seller_presence(uuid,text) to authenticated;

-- The online lease is about availability now, not a promise for the entire pickup journey.
-- Keep the existing date, schedule, and timed-mode checks for other modes.
create or replace function laukur_private.reservation_schedule_check()
returns trigger language plpgsql set search_path = '' as $$
declare a public.seller_availability%rowtype;
        at_time timestamptz:=greatest(now(),coalesce(new.pickup_eta,now()));
        local_time timestamp:=at_time at time zone 'Europe/Riga';
        dow smallint:=extract(dow from local_time)::smallint;
        clock time:=local_time::time;
        allowed boolean;
begin
 if auth.uid() is null or auth.uid() is distinct from new.buyer_id then raise exception 'not permitted'; end if;
 select * into a from public.seller_availability where seller_id=new.seller_id;
 if not found or a.mode='active' then return new; end if;
 if a.mode='inactive' then allowed:=false;
 elsif a.mode='timed' and a.online_session is not null then allowed:=now()<a.active_until;
 elsif a.mode='timed' then allowed:=at_time<a.active_until;
 elsif a.opens_at<a.closes_at then allowed:=dow=any(a.days) and clock>=a.opens_at and clock<a.closes_at;
 else allowed:=(dow=any(a.days) and clock>=a.opens_at) or (((dow+6)%7)::smallint=any(a.days) and clock<a.closes_at);
 end if;
 if not allowed then raise exception 'seller unavailable at pickup'; end if;
 return new;
end $$;