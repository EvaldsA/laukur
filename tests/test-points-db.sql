begin;
do $$
declare uid uuid; other uuid; a public.laukur_sale_points%rowtype; b uuid:=gen_random_uuid(); l public.laukur_point_products%rowtype; pr public.products%rowtype; response jsonb; n integer; oldqty numeric; stamp timestamptz;
begin
 select * into a from public.laukur_sale_points limit 1;uid:=a.seller_id;
 if uid is null then raise exception 'test data missing';end if;
 select * into l from public.laukur_point_products where point_id=a.id limit 1;
 select * into pr from public.products where id=l.product_id;
 oldqty:=pr.quantity;
 select id into other from auth.users where id<>uid limit 1;
 update public.seller_availability set mode='active',active_until=null,online_session=null where seller_id=uid;
 insert into public.laukur_sale_points(id,seller_id,name,area,anchor_lat,anchor_lng,latitude,longitude) values(b,uid,'rollback test point','rollback test address',a.latitude+0.02,a.longitude,a.latitude+0.02,a.longitude);
 perform set_config('request.jwt.claim.sub',uid::text,true);
 set local role authenticated;
 select public.laukur_point_gps(a.id,'activate',a.latitude,a.longitude,8,false) into response;
 if response->>'state'<>'active' then raise exception 'activation failure %',response->>'state';end if;
 select count(*) into n from public.laukur_sale_points where seller_id=uid and selected;
 if n<>1 then raise exception 'selection failure';end if;
 if not exists(select 1 from public.products where id=pr.id and is_active=l.enabled) then raise exception 'catalog sync failure';end if;
 if public.laukur_point_clone(a.id,b,pr.id)<>1 then raise exception 'clone failure';end if;
 if public.laukur_point_clone(a.id,b,pr.id)<>0 then raise exception 'duplicate idempotency failure';end if;
 if (select quantity from public.products where id=pr.id)<>oldqty then raise exception 'stock copied';end if;
 select updated_at into stamp from public.laukur_point_products where point_id=b and product_id=pr.id;
 if not public.laukur_point_edit(b,pr.id,l.price_cents+2,oldqty+1,l.available_until,true,oldqty,stamp) then raise exception 'edit fail';end if;
 if (select quantity from public.products where id=pr.id)<>oldqty+1 then raise exception 'shared stock edit failure';end if;
 begin
  perform public.laukur_point_edit(b,pr.id,l.price_cents+3,oldqty+3,l.available_until,true,oldqty,stamp);
  raise exception 'optimistic lock missing';
 exception when others then if sqlerrm not like '%stock or listing changed%' then raise;end if;end;
 select public.laukur_point_gps(b,'activate',a.latitude,a.longitude,8,false) into response;
 if response->>'state'<>'outside' then raise exception '500m guard failed';end if;
 select public.laukur_point_gps(b,'activate',a.latitude+0.02,a.longitude,8,false) into response;
 if response->>'state'<>'active' then raise exception 'switch failed';end if;
 select count(*) into n from public.laukur_sale_points where seller_id=uid and selected;
 if n<>1 or not exists(select 1 from public.laukur_sale_points where id=b and selected) then raise exception 'one selected failure';end if;
 if not exists(select 1 from public.products where id=pr.id and is_active and latitude=a.latitude+0.02 and price_cents=l.price_cents+2) then raise exception 'catalog projection failed';end if;
 select public.laukur_point_gps(b,'move',a.latitude+0.0203,a.longitude,8,false) into response;
 if response->>'moved'<>'true' then raise exception 'move failed';end if;
 if not exists(select 1 from public.products where id=pr.id and latitude=a.latitude+0.0203) then raise exception 'coordinates not changed';end if;
 select public.laukur_point_gps(b,'move',a.latitude+0.02031,a.longitude,8,false) into response;
 if response->>'moved'<>'true' then raise exception 'small GPS correction failed';end if;
 if not exists(select 1 from public.products where id=pr.id and latitude=a.latitude+0.02031) then raise exception 'small correction did not update catalog';end if;
 begin
  update public.products set is_active=false where id=pr.id;
  raise exception 'direct activation modification permitted';
 exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claim.sub',other::text,true);
 select count(*) into n from public.laukur_sale_points where seller_id=uid;if n<>0 then raise exception 'RLS failed';end if;
 begin
  perform public.laukur_point_gps(a.id,'activate',a.latitude,a.longitude,8,false);
  raise exception 'cross-account activation permitted';
 exception when insufficient_privilege then null;end;
 reset role;
 update public.laukur_sale_points set presence_until=now()-interval '1 second' where id=b;
 set local role anon;
 select count(*) into n from public.products where id=pr.id;if n<>0 then raise exception 'stale presence catalog visibility';end if;
 reset role;
end $$;
rollback;select 'PASS: owner isolation, 500m, single active point, small GPS correction, shared stock, duplication, optimistic lock, catalog projection, expired presence' as result;
