CREATE OR REPLACE FUNCTION public.laukur_world_summary(p_include_demo boolean DEFAULT false)
 RETURNS TABLE(country_code text, region_key text, pickup_count bigint, product_count bigint, south double precision, west double precision, north double precision, east double precision)
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 with clock as (select (now() at time zone 'Europe/Riga') as local_now),
 pickups as (
  select p.seller_id, p.latitude, p.longitude,
   case when p.is_demo then case when p.area like '%, Igaunija' then 'EE' when p.area like '%, Lietuva' then 'LT' else 'LV' end else null end as demo_country,
   count(*) as products
  from public.products p
  left join public.seller_availability a on a.seller_id=p.seller_id
  cross join clock c
  where p.is_active and p.quantity>0 and (p.available_until is null or p.available_until>now())
    and p.latitude between -90 and 90 and p.longitude between -180 and 180
    and (p_include_demo or not p.is_demo)
    and (p.is_demo or a.seller_id is null or a.mode='active'
      or (a.mode='timed' and a.active_until>now())
      or (a.mode='schedule' and (
       (a.opens_at<a.closes_at and extract(dow from c.local_now)::integer=any(a.days) and c.local_now::time>=a.opens_at and c.local_now::time<a.closes_at)
       or (a.opens_at>a.closes_at and ((extract(dow from c.local_now)::integer=any(a.days) and c.local_now::time>=a.opens_at)
        or ((extract(dow from c.local_now)::integer+6)%7=any(a.days) and c.local_now::time<a.closes_at)))
      )))
  group by p.seller_id,p.latitude,p.longitude,demo_country
 ), located as (
  select x.*,coalesce(x.demo_country,b.country_code) as code
  from pickups x
  left join lateral (
    select g.country_code from laukur_map.country_polygons g
    where x.demo_country is null
      and g.outline @> point(x.longitude,x.latitude)
      and not exists(select 1 from unnest(g.holes) h where h @> point(x.longitude,x.latitude))
    order by g.ordinal limit 1
  ) b on true
 ), groups as (
  select *,coalesce(code,'region:'||floor(latitude/3)::text||':'||floor(longitude/3)::text) as k from located
 )
 select code,k,count(distinct (seller_id,latitude,longitude)),sum(products)::bigint,min(latitude),min(longitude),max(latitude),max(longitude)
 from groups group by code,k
 having count(distinct (seller_id,latitude,longitude))>=8
 order by k
$function$
;