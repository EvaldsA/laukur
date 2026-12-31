-- Store availability independent of GPS. Existing ownership, ACLs and reservation guards preserved.
CREATE OR REPLACE FUNCTION public.require_verified_product_pickup()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
begin
 if new.is_demo and current_user in ('postgres','service_role') then return new;end if;
 if tg_op='UPDATE' then
  if new.seller_id is not distinct from old.seller_id and new.area is not distinct from old.area and new.latitude is not distinct from old.latitude and new.longitude is not distinct from old.longitude then return new;end if;
  if current_user in ('postgres','service_role') and exists(select 1 from public.laukur_sale_points s join public.laukur_point_products l on l.point_id=s.id and l.seller_id=s.seller_id where l.product_id=new.id and s.seller_id=new.seller_id and s.selected and (case when laukur_private.point_distance(s.anchor_lat,s.anchor_lng,s.latitude,s.longitude)>150 then 'GPS atrašanās vieta (skatīt kartē)' else s.area end)=new.area and s.latitude=new.latitude and s.longitude=new.longitude) then return new;end if;
 end if;
 if tg_op='INSERT' and current_user in ('postgres','service_role') and exists(select 1 from public.laukur_sale_points s where s.seller_id=new.seller_id and s.area=new.area and s.anchor_lat=new.latitude and s.anchor_lng=new.longitude) then return new;end if;
 if not exists(select 1 from public.verified_pickup_addresses v where v.seller_id=new.seller_id and v.address=new.area and v.latitude=new.latitude and v.longitude=new.longitude) then raise exception 'verified pickup address required' using errcode='23514';end if;
 return new;
end $function$;
CREATE OR REPLACE FUNCTION laukur_private.point_apply(p_seller uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare q public.laukur_sale_points%rowtype; live boolean;
begin
 perform laukur_private.point_lock(p_seller);
 select * into q from public.laukur_sale_points where seller_id=p_seller and selected;
 live:=coalesce(q.selected,false) and laukur_private.point_schedule_now(p_seller);
 with desired as (
  select p.id,case when l.product_id is not null then l.price_cents else p.price_cents end price_cents,
   case when l.product_id is not null then l.available_until else p.available_until end available_until,
   case when l.product_id is not null then case when laukur_private.point_distance(q.anchor_lat,q.anchor_lng,q.latitude,q.longitude)>150 then 'GPS atrašanās vieta (skatīt kartē)' else q.area end else p.area end area,
   case when l.product_id is not null then q.latitude else p.latitude end latitude,
   case when l.product_id is not null then q.longitude else p.longitude end longitude,
   (live and coalesce(l.enabled,false)) is_active
  from public.products p left join public.laukur_point_products l on l.product_id=p.id and l.seller_id=p_seller and l.point_id=q.id
  where p.seller_id=p_seller and not p.is_demo
 )
 update public.products p set price_cents=d.price_cents,available_until=d.available_until,area=d.area,latitude=d.latitude,longitude=d.longitude,is_active=d.is_active
 from desired d where p.id=d.id and (p.price_cents,p.available_until,p.area,p.latitude,p.longitude,p.is_active) is distinct from (d.price_cents,d.available_until,d.area,d.latitude,d.longitude,d.is_active);
end $function$;
CREATE OR REPLACE FUNCTION public.laukur_point_public_offer(p_product uuid, p_seller uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
 select exists(select 1 from public.laukur_sale_points s join public.laukur_point_products l on l.point_id=s.id and l.seller_id=s.seller_id
 where s.seller_id=p_seller and s.selected and l.product_id=p_product and l.enabled)
 and laukur_private.point_schedule_now(p_seller)
$function$;
CREATE OR REPLACE FUNCTION public.laukur_point_gps(p_point uuid, p_action text, p_lat double precision DEFAULT NULL::double precision, p_lng double precision DEFAULT NULL::double precision, p_accuracy double precision DEFAULT NULL::double precision, p_accept_open boolean DEFAULT false)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid:=auth.uid(); q public.laukur_sale_points%rowtype; dist double precision:=0; moved boolean:=false;
begin
 if uid is null then raise exception 'not permitted' using errcode='42501';end if;
 perform laukur_private.point_lock(uid);
 select * into q from public.laukur_sale_points where id=p_point and seller_id=uid for update;
 if not found then raise exception 'not permitted' using errcode='42501';end if;
 if p_action='deactivate' then
  update public.laukur_sale_points set selected=false,presence_until=null where id=q.id;
  perform laukur_private.point_apply(uid);return jsonb_build_object('ok',true,'state','inactive');
 end if;
 if p_action is null or p_action not in ('activate','refresh','move','track') then raise exception 'invalid action';end if;
 if p_action in ('refresh','track') and not q.selected then return jsonb_build_object('ok',false,'state','not_selected');end if;
 if p_action='track' and not laukur_private.point_schedule_now(uid) then return jsonb_build_object('ok',true,'state','inactive','moved',false);end if;
 if p_action in ('move','track') then
  if p_lat is null or p_lng is null or p_accuracy is null or not(p_lat between -90 and 90 and p_lng between -180 and 180 and p_accuracy between 0 and 100) then
   return jsonb_build_object('ok',false,'state','accuracy');end if;
  dist:=laukur_private.point_distance(q.latitude,q.longitude,p_lat,p_lng);
  if p_action='move' and dist>150 then return jsonb_build_object('ok',false,'state','outside','distance',round(dist));end if;
  moved:=case when p_action='track' then dist>=greatest(20,p_accuracy) else (q.latitude,q.longitude) is distinct from (p_lat,p_lng) end;
 end if;
 if moved or (p_action='activate' and not q.selected) then
  -- Same product row lock used by reservation guard; prevent an automatic move racing a reservation insert.
  perform 1 from public.products where seller_id=uid and not is_demo order by id for update;
  if (p_action='track' or not coalesce(p_accept_open,false)) and exists(select 1 from public.reservations r where r.seller_id=uid and r.status in ('pending','confirmed') and not r.is_demo)
  then return jsonb_build_object('ok',false,'state','open_orders');end if;
 end if;
 if p_action='activate' then
  update public.laukur_sale_points set selected=false,presence_until=null where seller_id=uid and selected and id<>q.id;
  update public.laukur_sale_points set selected=true,presence_until=null where id=q.id;
 elsif moved then
  update public.laukur_sale_points set latitude=p_lat,longitude=p_lng,presence_until=null where id=q.id;
 end if;
 if p_action='activate' or moved then perform laukur_private.point_apply(uid);end if;
 select * into q from public.laukur_sale_points where id=p_point;
 return jsonb_build_object('ok',true,'state',case when q.selected and laukur_private.point_schedule_now(uid) then 'active' else 'inactive' end,'distance',round(dist),'moved',moved,'presence_until',q.presence_until);
end $function$;
-- Reconcile selected shops immediately, without changing their selected point or schedule.
do $$ declare s record; begin for s in select distinct seller_id from public.laukur_sale_points where selected loop perform laukur_private.point_apply(s.seller_id); end loop; end $$;
