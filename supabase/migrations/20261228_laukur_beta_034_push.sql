-- Laukur Beta 0.34. Devices opt in; only generic encrypted notifications are dispatched.
create schema laukur_push_private;
revoke all on schema laukur_push_private from public,anon,authenticated;
grant usage on schema laukur_push_private to service_role;
create table public.laukur_push_devices (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 endpoint text not null unique check(length(endpoint) between 20 and 2048 and endpoint ~ '^https://(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9.-]+\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)(/|$)'),
 p256dh text not null check(p256dh ~ '^[A-Za-z0-9_-]{80,90}$'),
 auth_secret text not null check(auth_secret ~ '^[A-Za-z0-9_-]{20,24}$'),
 categories text[] not null default array['request','status','message','offers','reminder','arrival','completion','review']::text[] check(categories <@ array['request','status','message','offers','reminder','arrival','completion','review']::text[] and cardinality(categories)<=8),
 enabled boolean not null default true,
 created_at timestamptz not null default now()
);
create index laukur_push_device_user on public.laukur_push_devices(user_id) where enabled;
alter table public.laukur_push_devices enable row level security;
revoke all on public.laukur_push_devices from public,anon,authenticated;
grant select(id,user_id,endpoint,categories,enabled,created_at), insert(id,endpoint,p256dh,auth_secret,categories,enabled),update(categories,enabled),delete on public.laukur_push_devices to authenticated;
grant all on public.laukur_push_devices to service_role;
create policy laukur_push_own on public.laukur_push_devices for all to authenticated using ((select auth.uid())=user_id) with check ((select auth.uid())=user_id);
create function laukur_push_private.device_limit() returns trigger language plpgsql security definer set search_path='' as $$
begin
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.user_id::text,34034));
 if (select count(*) from public.laukur_push_devices where user_id=new.user_id)>=5 then raise exception 'device limit' using errcode='P0001';end if;
 return new;
end $$;
revoke all on function laukur_push_private.device_limit() from public,anon,authenticated;
create trigger laukur_push_device_limit before insert on public.laukur_push_devices for each row execute function laukur_push_private.device_limit();

create table laukur_push_private.config (
 singleton boolean primary key default true check(singleton),
 public_key text,
 private_key_secret uuid,
 worker_secret uuid not null
);
insert into laukur_push_private.config(worker_secret) values(vault.create_secret(gen_random_uuid()::text||gen_random_uuid()::text,'laukur_push_worker_token'));
alter table laukur_push_private.config enable row level security;
revoke all on laukur_push_private.config from public,anon,authenticated;
-- The VAPID private key and worker credential stay in Vault; no browser can read them.
create function laukur_push_private.worker_config(p_public text default null,p_private text default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare c laukur_push_private.config%rowtype;
begin
 select * into c from laukur_push_private.config where singleton for update;
 if c.public_key is null and p_public ~ '^[A-Za-z0-9_-]{87}$' and p_private ~ '^[A-Za-z0-9_-]{43}$' then
  update laukur_push_private.config set public_key=p_public,private_key_secret=vault.create_secret(p_private,'laukur_web_push_vapid_private') where singleton returning * into c;
 end if;
 return jsonb_build_object('publicKey',c.public_key,'privateKey',(select decrypted_secret from vault.decrypted_secrets where id=c.private_key_secret),'workerToken',(select decrypted_secret from vault.decrypted_secrets where id=c.worker_secret));
end $$;
revoke all on function laukur_push_private.worker_config(text,text) from public,anon,authenticated;
grant execute on function laukur_push_private.worker_config(text,text) to service_role;
create function public.laukur_push_worker_config(p_public text default null,p_private text default null) returns jsonb language sql set search_path='' as $$select laukur_push_private.worker_config(p_public,p_private)$$;
revoke all on function public.laukur_push_worker_config(text,text) from public,anon,authenticated;
grant execute on function public.laukur_push_worker_config(text,text) to service_role;

create table laukur_push_private.outbox (
 id uuid primary key default gen_random_uuid(),
 device_id uuid not null references public.laukur_push_devices(id) on delete cascade,
 category text not null check(category in ('request','status','message','offers','reminder','arrival','completion','review','test')),
 event_key text not null check(char_length(event_key)<=160),
 variant text not null default '',
 reservation_id uuid,
 created_at timestamptz not null default now(),
 expires_at timestamptz not null,
 next_attempt timestamptz not null default now(),
 lease_until timestamptz,
 attempts integer not null default 0,
 delivered_at timestamptz,
 unique(device_id,event_key)
);
create index laukur_push_outbox_due on laukur_push_private.outbox(next_attempt,expires_at) where delivered_at is null;
alter table laukur_push_private.outbox enable row level security;
revoke all on laukur_push_private.outbox from public,anon,authenticated;
grant select,insert,update,delete on laukur_push_private.outbox to service_role;

create function laukur_push_private.enqueue(p_uid uuid,p_category text,p_key text,p_variant text default '',p_reservation uuid default null,p_ttl interval default interval '10 minutes')
returns void language sql set search_path='' as $$
 insert into laukur_push_private.outbox(device_id,category,event_key,variant,reservation_id,expires_at)
 select d.id,p_category,p_key,p_variant,p_reservation,now()+p_ttl from public.laukur_push_devices d
 where d.user_id=p_uid and d.enabled and p_category=any(d.categories)
 on conflict(device_id,event_key) do nothing;
$$;
revoke all on function laukur_push_private.enqueue(uuid,text,text,text,uuid,interval) from public,anon,authenticated;
create function laukur_push_private.on_event() returns trigger language plpgsql security definer set search_path='' as $$
declare recipient uuid;
begin
 if tg_table_name='reservations' then
  if new.is_demo then return new;end if;
  if tg_op='INSERT' and new.status='pending' then perform laukur_push_private.enqueue(new.seller_id,'request','request:'||new.id,'',new.id,interval '2 minutes');
  elsif tg_op='UPDATE' and new.status is distinct from old.status then
   if new.status in ('confirmed','rejected') then perform laukur_push_private.enqueue(new.buyer_id,'status','status:'||new.id||':'||new.status,new.status,new.id,interval '1 hour');
   elsif new.status='cancelled' then
    if new.cancelled_by is distinct from 'buyer' then perform laukur_push_private.enqueue(new.buyer_id,'status','status:'||new.id||':cancelled','cancelled',new.id,interval '1 hour');end if;
    if new.cancelled_by is distinct from 'seller' then perform laukur_push_private.enqueue(new.seller_id,'status','status:'||new.id||':cancelled','cancelled',new.id,interval '1 hour');end if;
   elsif new.status='received' then perform laukur_push_private.enqueue(new.seller_id,'completion','completion:'||new.id,'',new.id,interval '1 hour'); end if;
  end if;
 elsif tg_table_name='chat_messages' then
  select case when t.buyer_id=new.sender_id then t.seller_id when t.seller_id=new.sender_id then t.buyer_id end into recipient from public.chat_threads t where t.id=new.thread_id;
  if recipient is not null then perform laukur_push_private.enqueue(recipient,'message','message:'||new.id,'',null,interval '1 hour');end if;
 elsif tg_table_name='pickup_arrival_notices' then
  perform laukur_push_private.enqueue(new.seller_id,'arrival','arrival:'||new.id,'',new.reservation_id,interval '2 minutes');
 elsif tg_table_name='transaction_reviews' then
  perform laukur_push_private.enqueue(new.reviewee_id,'review','review:'||new.id,'',null,interval '1 hour');
 elsif tg_table_name='product_watch_notices' then
  if new.delivered_at is not null and (tg_op='INSERT' or old.delivered_at is null) then
   perform laukur_push_private.enqueue(new.user_id,'offers','offers:'||new.id,'',null,interval '1 hour');
  end if;
 end if;
 return new;
exception when others then
 -- Diagnostics must never roll back a real reservation, payment, message or review.
 raise warning 'Laukur push event enqueue failed (retry by inbox if necessary)';
 return new;
end $$;
revoke all on function laukur_push_private.on_event() from public,anon,authenticated;
create trigger laukur_push_reservation after insert or update of status on public.reservations for each row execute function laukur_push_private.on_event();
create trigger laukur_push_message after insert on public.chat_messages for each row execute function laukur_push_private.on_event();
create trigger laukur_push_arrival after insert on public.pickup_arrival_notices for each row execute function laukur_push_private.on_event();
create trigger laukur_push_review after insert on public.transaction_reviews for each row execute function laukur_push_private.on_event();
create trigger laukur_push_offers after insert or update of delivered_at on public.product_watch_notices for each row execute function laukur_push_private.on_event();

-- Only the service-role worker is allowed to lease pending deliveries.
create function public.laukur_push_claim(p_limit integer default 20)
returns table(delivery_id uuid,device_id uuid,endpoint text,p256dh text,auth_secret text,category text,event_key text,variant text,attempts integer)
language sql set search_path='' as $$
 with picked as (
  select q.id from laukur_push_private.outbox q join public.laukur_push_devices d on d.id=q.device_id
  left join public.reservations r on r.id=q.reservation_id
  where q.delivered_at is null and q.expires_at>now() and q.next_attempt<=now() and (q.lease_until is null or q.lease_until<now()) and q.attempts<4
  and d.enabled and (q.category='test' or q.category=any(d.categories))
  and (q.category not in ('request','arrival','reminder','status','completion') or
       (q.category='request' and r.status='pending') or (q.category in ('arrival','reminder') and r.status='confirmed') or (q.category='status' and r.status=q.variant) or (q.category='completion' and r.status='received'))
  order by case q.category when 'request' then 0 when 'arrival' then 1 else 2 end,q.created_at
  limit least(greatest(p_limit,1),30) for update of q skip locked
 ), leased as (
  update laukur_push_private.outbox q set lease_until=now()+interval '90 seconds',attempts=q.attempts+1 from picked p where q.id=p.id returning q.*
 )
 select q.id,d.id,d.endpoint,d.p256dh,d.auth_secret,q.category,q.event_key,q.variant,q.attempts from leased q join public.laukur_push_devices d on d.id=q.device_id;
$$;
revoke all on function public.laukur_push_claim(integer) from public,anon,authenticated;
grant execute on function public.laukur_push_claim(integer) to service_role;
create function public.laukur_push_result(p_id uuid,p_result text)
returns void language plpgsql set search_path='' as $$
begin
 if p_result='gone' then
  delete from public.laukur_push_devices where id=(select q.device_id from laukur_push_private.outbox q where q.id=p_id);
 elsif p_result='sent' or p_result='discard' then
  update laukur_push_private.outbox set delivered_at=now(),lease_until=null where id=p_id;
 elsif p_result='retry' then
  update laukur_push_private.outbox set lease_until=null,next_attempt=now()+make_interval(secs=>least(attempts*30,120)) where id=p_id;
 end if;
end $$;
revoke all on function public.laukur_push_result(uuid,text) from public,anon,authenticated;
grant execute on function public.laukur_push_result(uuid,text) to service_role;
create function public.laukur_push_queue_test(p_uid uuid,p_device uuid) returns boolean language plpgsql set search_path='' as $$
declare changed integer;
begin
 insert into laukur_push_private.outbox(device_id,category,event_key,expires_at)
 select d.id,'test','test:'||floor(extract(epoch from now())/60)::text,now()+interval '2 minutes'
 from public.laukur_push_devices d where d.id=p_device and d.user_id=p_uid and d.enabled
 on conflict(device_id,event_key) do nothing;
 get diagnostics changed=row_count;return changed=1;
end $$;
revoke all on function public.laukur_push_queue_test(uuid,uuid) from public,anon,authenticated;
grant execute on function public.laukur_push_queue_test(uuid,uuid) to service_role;

-- Cron only requests the worker when there are eligible notifications, limiting unnecessary Edge invocations.
create function laukur_push_private.tick() returns void language plpgsql security definer set search_path='' as $$
declare token text;
begin
 insert into laukur_push_private.outbox(device_id,category,event_key,reservation_id,expires_at)
 select d.id,'reminder','reminder:'||r.id||':'||extract(epoch from r.pickup_eta)::bigint,r.id,r.pickup_eta
 from public.reservations r join public.laukur_push_devices d on d.user_id=r.buyer_id
 where r.status='confirmed' and not r.is_demo and r.pickup_eta>now() and r.pickup_eta<=now()+interval '30 minutes' and d.enabled and 'reminder'=any(d.categories)
 on conflict(device_id,event_key) do nothing;
 -- Reuse the same product watch delivery table as the in-app inbox, even when the recipient is not online.
 update public.product_watch_notices n set delivered_at=now() from public.products p
 where n.delivered_at is null and n.product_id=p.id and p.is_active and p.quantity>0 and (p.available_until is null or p.available_until>now())
 and exists(select 1 from public.laukur_push_devices d where d.user_id=n.user_id and d.enabled and 'offers'=any(d.categories))
 and public.watch_seller_available_now(p.seller_id)
 and ((n.match_seller and exists(select 1 from public.seller_follows f where f.user_id=n.user_id and f.seller_id=p.seller_id and f.alerts and f.created_at<=n.created_at))
 or (n.match_product and exists(select 1 from public.product_watches w where w.user_id=n.user_id and w.created_at<=n.created_at and strpos(lower(p.name),w.keyword)>0)));
 update laukur_push_private.outbox q set delivered_at=now() where q.delivered_at is null and q.category in ('request','arrival','reminder','status','completion') and not exists(select 1 from public.reservations r where r.id=q.reservation_id and ((q.category='request' and r.status='pending') or (q.category in ('arrival','reminder') and r.status='confirmed') or (q.category='status' and r.status=q.variant) or (q.category='completion' and r.status='received')));
 -- Keep reminder deduplication records until after the pickup; other events expire quickly.
 delete from laukur_push_private.outbox where expires_at<now()-interval '2 days';
 if exists(select 1 from laukur_push_private.outbox q join public.laukur_push_devices d on d.id=q.device_id where d.enabled and (q.category='test' or q.category=any(d.categories)) and q.delivered_at is null and q.expires_at>now() and q.next_attempt<=now() and (q.lease_until is null or q.lease_until<now()) and q.attempts<4) then
  select v.decrypted_secret into token from laukur_push_private.config c join vault.decrypted_secrets v on v.id=c.worker_secret where c.public_key is not null;
  if token is not null then perform net.http_post(url:='https://gpfcdvpzhcdqcrnmveno.supabase.co/functions/v1/laukur-web-push',headers:=jsonb_build_object('Content-Type','application/json','x-laukur-worker',token),body:='{"action":"dispatch"}'::jsonb,timeout_milliseconds:=30000);end if;
 end if;
end $$;
revoke all on function laukur_push_private.tick() from public,anon,authenticated;
-- Job activated separately after the edge function and frontend have been verified.
