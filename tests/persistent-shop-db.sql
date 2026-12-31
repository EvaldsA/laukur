-- Rollback-only regression test for deployed shop functions.
begin;
do $test$
declare q public.laukur_sale_points%rowtype; pid uuid; uid uuid; result jsonb; lat2 double precision;
begin
 select s.* into q from public.laukur_sale_points s where exists(select 1 from public.laukur_point_products l where l.point_id=s.id and l.enabled) and not exists(select 1 from public.reservations r where r.seller_id=s.seller_id and r.status in ('pending','confirmed') and not r.is_demo) and abs(s.latitude)<89 limit 1;
 if q.id is null then raise exception 'test data required';end if;uid:=q.seller_id;
 select product_id into pid from public.laukur_point_products where point_id=q.id and enabled limit 1;
 update public.seller_availability set mode='active',active_until=null,online_session=null where seller_id=uid;
 perform set_config('request.jwt.claim.sub',uid::text,true);
 set local role authenticated;
 result:=public.laukur_point_gps(q.id,'activate');
 if result->>'state'<>'active' or not public.laukur_point_public_offer(pid,uid) then raise exception 'GPS-free opening failed: %',result;end if;
 if exists(select 1 from public.laukur_sale_points where id=q.id and presence_until is not null) then raise exception 'GPS lease still required';end if;
 lat2:=q.latitude+degrees(600/6371000.0);
 result:=public.laukur_point_gps(q.id,'track',lat2,q.longitude,8);
 if result->>'moved'<>'true' or not public.laukur_point_public_offer(pid,uid) then raise exception 'tracking failed: %',result;end if;
 if not exists(select 1 from public.products where id=pid and latitude=lat2 and area='GPS atrašanās vieta (skatīt kartē)' and is_active) then raise exception 'public location not updated';end if;
 result:=public.laukur_point_gps(q.id,'track',lat2+degrees(3/6371000.0),q.longitude,8);
 if result->>'moved'<>'false' then raise exception 'GPS drift not filtered';end if;
 result:=public.laukur_point_gps(q.id,'move',lat2+degrees(150.1/6371000.0),q.longitude,8);
 if result->>'state'<>'outside' or not public.laukur_point_public_offer(pid,uid) then raise exception 'manual range changed store status';end if;
 result:=public.laukur_point_gps(q.id,'deactivate');
 if public.laukur_point_public_offer(pid,uid) then raise exception 'closing failed';end if;
 reset role;
end $test$;

rollback;
