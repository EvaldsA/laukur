-- Beta 0.35: one physical stock row per product, one selected point per seller.
-- A point has a registered address anchor and a seller-confirmed public pin within 1 km.
create table public.laukur_sale_points (
 id uuid primary key default gen_random_uuid(),
 seller_id uuid not null references auth.users(id) on delete cascade,
 name text not null check(length(btrim(name)) between 1 and 200),
 area text not null check(length(btrim(area)) between 1 and 200),
 anchor_lat double precision not null check(anchor_lat between -90 and 90),
 anchor_lng double precision not null check(anchor_lng between -180 and 180),
 latitude double precision not null check(latitude between -90 and 90),
 longitude double precision not null check(longitude between -180 and 180),
 selected boolean not null default false,
 presence_until timestamptz,
 created_at timestamptz not null default now(),
 unique(seller_id,area,anchor_lat,anchor_lng),
 unique(id,seller_id),
 check(selected or presence_until is null)
);
create unique index laukur_one_selected_point on public.laukur_sale_points(seller_id) where selected;
create table public.laukur_point_products (
 point_id uuid not null references public.laukur_sale_points(id) on delete cascade,
 product_id uuid not null references public.products(id) on delete cascade,
 seller_id uuid not null references auth.users(id) on delete cascade,
 price_cents integer not null check(price_cents>0),
 available_until timestamptz,
 enabled boolean not null default true,
 updated_at timestamptz not null default now(),
 primary key(point_id,product_id),
 foreign key(point_id,seller_id) references public.laukur_sale_points(id,seller_id) on delete cascade
);
create index laukur_point_products_product on public.laukur_point_products(product_id);
create index laukur_point_products_seller on public.laukur_point_products(seller_id);
alter table public.laukur_sale_points enable row level security;
alter table public.laukur_point_products enable row level security;
revoke all on public.laukur_sale_points,public.laukur_point_products from public,anon,authenticated;
grant select on public.laukur_sale_points,public.laukur_point_products to authenticated;
grant all on public.laukur_sale_points,public.laukur_point_products to service_role;
create policy laukur_point_read_own on public.laukur_sale_points for select to authenticated using(seller_id=(select auth.uid()));
create policy laukur_point_product_read_own on public.laukur_point_products for select to authenticated using(seller_id=(select auth.uid()));

create function laukur_private.point_distance(a double precision,b double precision,c double precision,d double precision) returns double precision language sql immutable set search_path='' as $$
 select 6371000*2*asin(sqrt(least(1::double precision,greatest(0::double precision,power(sin(radians(c-a)/2),2)+cos(radians(a))*cos(radians(c))*power(sin(radians(d-b)/2),2)))))
$$;
revoke all on function laukur_private.point_distance(double precision,double precision,double precision,double precision) from public,anon,authenticated;
create function laukur_private.point_schedule_now(p_seller uuid) returns boolean language sql stable set search_path='' as $$
 select not exists(select 1 from public.seller_availability a cross join lateral (select extract(dow from now() at time zone 'Europe/Riga')::smallint as day_num,(now() at time zone 'Europe/Riga')::time as clock)t
 where a.seller_id=p_seller and not coalesce(case when a.mode='active' then true when a.mode='inactive' then false when a.mode='timed' then now()<a.active_until
 when a.mode='schedule' and a.opens_at<a.closes_at then t.day_num=any(a.days) and t.clock>=a.opens_at and t.clock<a.closes_at
 when a.mode='schedule' and a.opens_at>a.closes_at then (t.day_num=any(a.days) and t.clock>=a.opens_at) or (((t.day_num+6)%7)::smallint=any(a.days) and t.clock<a.closes_at) else false end,false))
$$;
revoke all on function laukur_private.point_schedule_now(uuid) from public,anon,authenticated;
create function laukur_private.point_lock(p_seller uuid) returns void language sql set search_path='' as $$
 select pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_seller::text,35035))
$$;
revoke all on function laukur_private.point_lock(uuid) from public,anon,authenticated;
-- Materialize only the selected point onto the existing catalog. Reservations continue
-- using the original product id and stored pickup snapshot; no duplicate inventory.
create function laukur_private.point_apply(p_seller uuid) returns void language plpgsql security definer set search_path='' as $$
declare q public.laukur_sale_points%rowtype; live boolean;
begin
 perform laukur_private.point_lock(p_seller);
 select * into q from public.laukur_sale_points where seller_id=p_seller and selected;
 live:=coalesce(q.presence_until>now(),false) and laukur_private.point_schedule_now(p_seller);
 with desired as (
  select p.id,case when l.product_id is not null then l.price_cents else p.price_cents end price_cents,
   case when l.product_id is not null then l.available_until else p.available_until end available_until,
   case when l.product_id is not null then q.area else p.area end area,
   case when l.product_id is not null then q.latitude else p.latitude end latitude,
   case when l.product_id is not null then q.longitude else p.longitude end longitude,
   (live and coalesce(l.enabled,false)) is_active
  from public.products p left join public.laukur_point_products l on l.product_id=p.id and l.seller_id=p_seller and l.point_id=q.id
  where p.seller_id=p_seller and not p.is_demo
 )
 update public.products p set price_cents=d.price_cents,available_until=d.available_until,area=d.area,latitude=d.latitude,longitude=d.longitude,is_active=d.is_active
 from desired d where p.id=d.id and (p.price_cents,p.available_until,p.area,p.latitude,p.longitude,p.is_active) is distinct from (d.price_cents,d.available_until,d.area,d.latitude,d.longitude,d.is_active);
end $$;
revoke all on function laukur_private.point_apply(uuid) from public,anon,authenticated;
-- Public checks expose only catalog eligibility, not device coordinates or presence history.
create function public.laukur_point_public_offer(p_product uuid,p_seller uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.laukur_sale_points s join public.laukur_point_products l on l.point_id=s.id and l.seller_id=s.seller_id
 where s.seller_id=p_seller and s.selected and s.presence_until>now() and l.product_id=p_product and l.enabled)
 and laukur_private.point_schedule_now(p_seller)
$$;
revoke all on function public.laukur_point_public_offer(uuid,uuid) from public,anon,authenticated;
grant execute on function public.laukur_point_public_offer(uuid,uuid) to anon,authenticated,service_role;

-- Preserve the existing official-address rule, allowing ONLY the trusted materializer's
-- seller-owned point pin. Direct browser coordinate updates still fail.
create or replace function public.require_verified_product_pickup() returns trigger language plpgsql set search_path='' as $$
begin
 if new.is_demo and current_user in ('postgres','service_role') then return new;end if;
 if tg_op='UPDATE' then
  if new.seller_id is not distinct from old.seller_id and new.area is not distinct from old.area and new.latitude is not distinct from old.latitude and new.longitude is not distinct from old.longitude then return new;end if;
  if current_user in ('postgres','service_role') and exists(select 1 from public.laukur_sale_points s join public.laukur_point_products l on l.point_id=s.id and l.seller_id=s.seller_id where l.product_id=new.id and s.seller_id=new.seller_id and s.selected and s.area=new.area and s.latitude=new.latitude and s.longitude=new.longitude) then return new;end if;
 end if;
 if tg_op='INSERT' and current_user in ('postgres','service_role') and exists(select 1 from public.laukur_sale_points s where s.seller_id=new.seller_id and s.area=new.area and s.anchor_lat=new.latitude and s.anchor_lng=new.longitude) then return new;end if;
 if not exists(select 1 from public.verified_pickup_addresses v where v.seller_id=new.seller_id and v.address=new.area and v.latitude=new.latitude and v.longitude=new.longitude) then raise exception 'verified pickup address required' using errcode='23514';end if;
 return new;
end $$;

-- Snapshot legacy products before hiding them. Existing terms, stock, price and reservations are preserved.
insert into public.laukur_sale_points(seller_id,name,area,anchor_lat,anchor_lng,latitude,longitude)
 select distinct seller_id,area,area,latitude,longitude,latitude,longitude from public.products where not is_demo and latitude is not null and longitude is not null
 on conflict(seller_id,area,anchor_lat,anchor_lng) do nothing;
insert into public.laukur_point_products(point_id,product_id,seller_id,price_cents,available_until,enabled)
 select s.id,p.id,p.seller_id,p.price_cents,p.available_until,p.is_active from public.products p join public.laukur_sale_points s on s.seller_id=p.seller_id and s.area=p.area and s.anchor_lat=p.latitude and s.anchor_lng=p.longitude where not p.is_demo
 on conflict(point_id,product_id) do nothing;
-- No GPS verification is assumed for existing sellers.
update public.products set is_active=false where not is_demo and is_active;

create function laukur_private.point_product_guard() returns trigger language plpgsql set search_path='' as $$
begin
 if new.is_demo then return new;end if;
 if tg_op='INSERT' then new.is_active:=false;return new;end if;
 if current_user not in ('postgres','service_role') and
  (new.seller_id,new.area,new.latitude,new.longitude,new.is_active,new.price_cents,new.available_until)
  is distinct from (old.seller_id,old.area,old.latitude,old.longitude,old.is_active,old.price_cents,old.available_until)
 then raise exception 'use sale point settings' using errcode='42501';end if;
 return new;
end $$;
revoke all on function laukur_private.point_product_guard() from public,anon,authenticated;
create trigger laukur_point_product_guard before insert or update on public.products for each row execute function laukur_private.point_product_guard();
create function laukur_private.point_new_product() returns trigger language plpgsql security definer set search_path='' as $$
declare pid uuid;
begin
 if new.is_demo then return new;end if;
 perform laukur_private.point_lock(new.seller_id);
 insert into public.laukur_sale_points(seller_id,name,area,anchor_lat,anchor_lng,latitude,longitude)
 values(new.seller_id,new.area,new.area,new.latitude,new.longitude,new.latitude,new.longitude)
 on conflict(seller_id,area,anchor_lat,anchor_lng) do nothing;
 select id into pid from public.laukur_sale_points where seller_id=new.seller_id and area=new.area and anchor_lat=new.latitude and anchor_lng=new.longitude;
 insert into public.laukur_point_products(point_id,product_id,seller_id,price_cents,available_until,enabled)
 values(pid,new.id,new.seller_id,new.price_cents,new.available_until,true);
 perform laukur_private.point_apply(new.seller_id);
 return new;
end $$;
revoke all on function laukur_private.point_new_product() from public,anon,authenticated;
create trigger laukur_point_new_product after insert on public.products for each row execute function laukur_private.point_new_product();

-- Even between reconciliation ticks, stale presence is not visible or reservable.
create policy laukur_point_catalog_presence on public.products as restrictive for select to anon,authenticated
 using (is_demo or seller_id=(select auth.uid()) or public.laukur_point_public_offer(id,seller_id));

create function laukur_private.point_reservation_guard() returns trigger language plpgsql security definer set search_path='' as $$
declare p public.products%rowtype;
begin
 if new.is_demo then return new;end if;
 if tg_op='UPDATE' then if old.status<>'pending' or new.status<>'confirmed' then return new;end if;end if;
 select * into p from public.products where id=new.product_id for update;
 if not found or p.seller_id<>new.seller_id or not p.is_active or not public.laukur_point_public_offer(p.id,p.seller_id)
 or (p.area,p.latitude,p.longitude) is distinct from (new.area,new.latitude,new.longitude)
 then raise exception 'sale point unavailable or moved' using errcode='23514';end if;
 if tg_op='INSERT' and p.price_cents<>new.price_cents then raise exception 'price changed';end if;
 return new;
end $$;
revoke all on function laukur_private.point_reservation_guard() from public,anon,authenticated;
-- Alphabetically after reservation_prepare, before reservation_transition.
create trigger reservation_sale_point_guard before insert or update of status on public.reservations for each row execute function laukur_private.point_reservation_guard();

create function public.laukur_point_create(p_name text,p_area text,p_lat double precision,p_lng double precision) returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); pid uuid;
begin
 if uid is null then raise exception 'not permitted' using errcode='42501';end if;
 perform laukur_private.point_lock(uid);
 if not exists(select 1 from public.verified_pickup_addresses v where v.seller_id=uid and v.address=p_area and v.latitude=p_lat and v.longitude=p_lng) then raise exception 'verified pickup address required';end if;
 if (select count(*) from public.laukur_sale_points where seller_id=uid)>=50 then raise exception 'point limit';end if;
 insert into public.laukur_sale_points(seller_id,name,area,anchor_lat,anchor_lng,latitude,longitude)
 values(uid,btrim(p_name),p_area,p_lat,p_lng,p_lat,p_lng)
 on conflict(seller_id,area,anchor_lat,anchor_lng) do nothing;
 select id into pid from public.laukur_sale_points where seller_id=uid and area=p_area and anchor_lat=p_lat and anchor_lng=p_lng;
 return pid;
end $$;
revoke all on function public.laukur_point_create(text,text,double precision,double precision) from public,anon,authenticated;
grant execute on function public.laukur_point_create(text,text,double precision,double precision) to authenticated;

create function public.laukur_point_rename(p_point uuid,p_name text) returns boolean language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid();
begin
 if uid is null then raise exception 'not permitted' using errcode='42501';end if;
 update public.laukur_sale_points set name=btrim(p_name) where id=p_point and seller_id=uid;
 if not found then raise exception 'not permitted' using errcode='42501';end if;return true;
end $$;
revoke all on function public.laukur_point_rename(uuid,text) from public,anon,authenticated;
grant execute on function public.laukur_point_rename(uuid,text) to authenticated;

-- Browser GPS is a best-effort location signal, not tamper-proof device attestation.
-- Only verified timestamps are retained; actual device coordinates are used transiently
-- unless the seller intentionally updates the publicly displayed pin.
create function public.laukur_point_gps(p_point uuid,p_action text,p_lat double precision default null,p_lng double precision default null,p_accuracy double precision default null,p_accept_open boolean default false) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); q public.laukur_sale_points%rowtype; dist double precision; was_selected boolean;
begin
 if uid is null then raise exception 'not permitted' using errcode='42501';end if;
 perform laukur_private.point_lock(uid);
 select * into q from public.laukur_sale_points where id=p_point and seller_id=uid for update;
 if not found then raise exception 'not permitted' using errcode='42501';end if;
 if p_action='deactivate' then
  update public.laukur_sale_points set selected=false,presence_until=null where id=q.id;
  perform laukur_private.point_apply(uid);return jsonb_build_object('ok',true,'state','inactive');
 end if;
 if p_action not in ('activate','refresh','move') then raise exception 'invalid action';end if;
 if p_action='refresh' and not q.selected then return jsonb_build_object('ok',false,'state','not_selected');end if;
 if p_lat is null or p_lng is null or p_accuracy is null or not(p_lat between -90 and 90 and p_lng between -180 and 180 and p_accuracy between 0 and 100) or (p_action='move' and p_accuracy>25) then
  return jsonb_build_object('ok',false,'state','accuracy');end if;
 dist:=laukur_private.point_distance(q.latitude,q.longitude,p_lat,p_lng);
 if dist>1000 or (p_action='move' and laukur_private.point_distance(q.anchor_lat,q.anchor_lng,p_lat,p_lng)>1000) then
  if p_action='refresh' and q.selected then update public.laukur_sale_points set presence_until=null where id=q.id;perform laukur_private.point_apply(uid);end if;
  return jsonb_build_object('ok',false,'state','outside','distance',round(dist));
 end if;
 if (p_action='move' and dist>=20 or p_action='activate' and not q.selected) and not p_accept_open
 and exists(select 1 from public.reservations r where r.seller_id=uid and r.status in ('pending','confirmed') and not r.is_demo)
 then return jsonb_build_object('ok',false,'state','open_orders');end if;
 if p_action='activate' then
  update public.laukur_sale_points set selected=false,presence_until=null where seller_id=uid and selected and id<>q.id;
  update public.laukur_sale_points set selected=true,presence_until=now()+interval '3 minutes' where id=q.id;
 elsif p_action='refresh' then
  update public.laukur_sale_points set presence_until=now()+interval '3 minutes' where id=q.id;
 elsif p_action='move' then
  if dist>=20 then update public.laukur_sale_points set latitude=p_lat,longitude=p_lng,presence_until=case when selected then now()+interval '3 minutes' else null end where id=q.id;
  elsif q.selected then update public.laukur_sale_points set presence_until=now()+interval '3 minutes' where id=q.id;end if;
 end if;
 perform laukur_private.point_apply(uid);
 select * into q from public.laukur_sale_points where id=p_point;
 return jsonb_build_object('ok',true,'state',case when q.selected and q.presence_until>now() and laukur_private.point_schedule_now(uid) then 'active' else 'inactive' end,'distance',round(dist),'moved',p_action='move' and dist>=20,'presence_until',q.presence_until);
end $$;
revoke all on function public.laukur_point_gps(uuid,text,double precision,double precision,double precision,boolean) from public,anon,authenticated;
grant execute on function public.laukur_point_gps(uuid,text,double precision,double precision,double precision,boolean) to authenticated;

create function public.laukur_point_clone(p_source uuid,p_target uuid,p_product uuid default null) returns integer language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); n integer;
begin
 if uid is null or p_source=p_target then raise exception 'not permitted' using errcode='42501';end if;
 perform laukur_private.point_lock(uid);
 if (select count(*) from public.laukur_sale_points where seller_id=uid and id in(p_source,p_target))<>2 then raise exception 'not permitted' using errcode='42501';end if;
 insert into public.laukur_point_products(point_id,product_id,seller_id,price_cents,available_until,enabled)
 select p_target,l.product_id,uid,l.price_cents,l.available_until,l.enabled from public.laukur_point_products l join public.products p on p.id=l.product_id and p.seller_id=uid and not p.is_demo
 where l.point_id=p_source and l.seller_id=uid and (p_product is null or l.product_id=p_product)
 on conflict(point_id,product_id) do nothing;
 get diagnostics n=row_count;
 perform laukur_private.point_apply(uid);return n;
end $$;
revoke all on function public.laukur_point_clone(uuid,uuid,uuid) from public,anon,authenticated;
grant execute on function public.laukur_point_clone(uuid,uuid,uuid) to authenticated;

create function public.laukur_point_edit(p_point uuid,p_product uuid,p_price integer,p_quantity numeric,p_expiry timestamptz,p_enabled boolean,p_expected_quantity numeric,p_expected_updated timestamptz) returns boolean language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); l public.laukur_point_products%rowtype; p public.products%rowtype;
begin
 if uid is null then raise exception 'not permitted' using errcode='42501';end if;
 perform laukur_private.point_lock(uid);
 select * into l from public.laukur_point_products where point_id=p_point and product_id=p_product and seller_id=uid for update;
 if not found then raise exception 'not permitted' using errcode='42501';end if;
 select * into p from public.products where id=p_product and seller_id=uid and not is_demo for update;
 if not found then raise exception 'not permitted' using errcode='42501';end if;
 if p.quantity is distinct from p_expected_quantity or l.updated_at is distinct from p_expected_updated then raise exception 'stock or listing changed';end if;
 if p_price is null or p_price<1 or p_quantity is null or not(p_quantity between 0 and 999999999) or p_enabled is null then raise exception 'invalid price or quantity';end if;
 if p_expiry is distinct from l.available_until and p_expiry is not null and p_expiry<=now() then raise exception 'expiry in past';end if;
 update public.products set quantity=p_quantity where id=p.id and quantity is distinct from p_quantity;
 update public.laukur_point_products set price_cents=p_price,available_until=p_expiry,enabled=p_enabled,updated_at=now() where point_id=p_point and product_id=p_product;
 perform laukur_private.point_apply(uid);return true;
end $$;
revoke all on function public.laukur_point_edit(uuid,uuid,integer,numeric,timestamptz,boolean,numeric,timestamptz) from public,anon,authenticated;
grant execute on function public.laukur_point_edit(uuid,uuid,integer,numeric,timestamptz,boolean,numeric,timestamptz) to authenticated;

-- Existing five-step product wizard can publish directly into a saved point.
-- The client cannot provide seller, location, activation or stock identity.
create function public.laukur_point_publish(p_point uuid,p_id uuid,p_data jsonb) returns uuid language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); q public.laukur_sale_points%rowtype; actual uuid; photo text;
begin
 if uid is null or p_id is null then raise exception 'not permitted' using errcode='42501';end if;
 perform laukur_private.point_lock(uid);
 select * into q from public.laukur_sale_points where id=p_point and seller_id=uid;
 if not found then raise exception 'not permitted' using errcode='42501';end if;
 select p.id into actual from public.products p join public.laukur_point_products l on l.product_id=p.id and l.point_id=p_point and l.seller_id=uid where p.id=p_id and p.seller_id=uid and not p.is_demo;
 if found then return actual;end if;
 photo:=p_data->>'photo_path';
 if photo is not null and photo<>uid::text||'/'||p_id::text||'.jpg' then raise exception 'invalid photo';end if;
 if length(btrim(coalesce(p_data->>'name',''))) not between 1 and 200 or length(coalesce(p_data->>'description',''))>500 or (p_data->>'unit') not in ('kg','gab.','litri') or (p_data->>'quantity')::numeric not between 1 and 999999999 or (p_data->>'price_cents')::integer<1 then raise exception 'invalid product';end if;
 if (p_data->>'available_until')::timestamptz<=now() then raise exception 'expiry in past';end if;
 insert into public.products(id,seller_id,name,category,unit,price_cents,quantity,area,is_active,available_until,icon,latitude,longitude,photo_path,description,is_demo)
 values(p_id,uid,btrim(p_data->>'name'),p_data->>'category',p_data->>'unit',(p_data->>'price_cents')::integer,(p_data->>'quantity')::numeric,q.area,false,(p_data->>'available_until')::timestamptz,p_data->>'icon',q.anchor_lat,q.anchor_lng,photo,coalesce(p_data->>'description',''),false);
 return p_id;
end $$;
revoke all on function public.laukur_point_publish(uuid,uuid,jsonb) from public,anon,authenticated;
grant execute on function public.laukur_point_publish(uuid,uuid,jsonb) to authenticated;

-- A schedule change should not require re-entering the seller panel. Expiring GPS
-- leases are rejected immediately by RLS and the order guard; the catalog flag
-- is reconciled every minute for legacy readers and the offer-watch system.
create function laukur_private.point_schedule_changed() returns trigger language plpgsql security definer set search_path='' as $$
begin if tg_op='DELETE' then perform laukur_private.point_apply(old.seller_id);else perform laukur_private.point_apply(new.seller_id);end if;return null;end $$;
revoke all on function laukur_private.point_schedule_changed() from public,anon,authenticated;
create trigger laukur_point_schedule_changed after insert or update or delete on public.seller_availability for each row execute function laukur_private.point_schedule_changed();
create function laukur_private.point_tick() returns void language plpgsql security definer set search_path='' as $$
declare s uuid;
begin
 for s in select seller_id from public.laukur_sale_points where selected loop perform laukur_private.point_apply(s);end loop;
end $$;
revoke all on function laukur_private.point_tick() from public,anon,authenticated;
select cron.schedule('laukur-point-presence-035','* * * * *','select laukur_private.point_tick()');
