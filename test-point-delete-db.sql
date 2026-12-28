begin;
do $$
declare uid uuid; other uuid; a public.laukur_sale_points%rowtype; tmp uuid:=gen_random_uuid(); tmp2 uuid:=gen_random_uuid(); p public.products%rowtype; l public.laukur_point_products%rowtype; result jsonb; n int; old_qty numeric;
begin
 select q.* into a from public.laukur_sale_points q join public.laukur_point_products x on x.point_id=q.id join public.products pr on pr.id=x.product_id where not pr.is_demo and not exists(select 1 from public.reservations r where r.seller_id=q.seller_id and not r.is_demo and r.status in ('pending','confirmed')) limit 1;
 uid:=a.seller_id;if uid is null then raise exception 'test data unavailable';end if;
 select * into l from public.laukur_point_products where point_id=a.id limit 1;
 select * into p from public.products where id=l.product_id;
 old_qty:=p.quantity;
 select id into other from auth.users where id<>uid limit 1;
 insert into public.laukur_sale_points(id,seller_id,name,area,anchor_lat,anchor_lng,latitude,longitude) values
 (tmp,uid,'Rollback deletion test','Rollback deletion test',a.latitude,a.longitude,a.latitude,a.longitude),
 (tmp2,uid,'Rollback attach test','Rollback attach test',a.latitude,a.longitude,a.latitude,a.longitude);
 perform set_config('request.jwt.claim.sub',uid::text,true);
 set local role authenticated;
 if public.laukur_point_clone(a.id,tmp,p.id)<>1 then raise exception 'clone test failure';end if;
 perform set_config('request.jwt.claim.sub',other::text,true);
 begin perform public.laukur_point_delete(tmp);raise exception 'foreign point delete permitted';exception when insufficient_privilege then null;end;
 begin perform public.laukur_point_attach(tmp2,p.id);raise exception 'foreign attach permitted';exception when insufficient_privilege then null;end;
 perform set_config('request.jwt.claim.sub',uid::text,true);
 result:=public.laukur_point_delete(tmp);
 if result->>'ok'<>'true' or result->>'unassigned'<>'0' then raise exception 'shared deletion failure';end if;
 if not exists(select 1 from public.laukur_point_products where point_id=a.id and product_id=p.id) or (select quantity from public.products where id=p.id)<>old_qty then raise exception 'shared products changed';end if;
 reset role;
 -- Make a single-point fixture for the retained-product test; rollback restores original links.
 delete from public.laukur_point_products where product_id=p.id and point_id<>a.id;
 update public.laukur_point_products set price_cents=price_cents+2,available_until=now()+interval '20 days' where product_id=p.id and point_id=a.id returning * into l;
 set local role authenticated;
 result:=public.laukur_point_delete(a.id);
 if result->>'ok'<>'true' or (result->>'unassigned')::int<1 then raise exception 'unassigned count failure';end if;
 if exists(select 1 from public.laukur_sale_points where id=a.id) or exists(select 1 from public.laukur_point_products where product_id=p.id) then raise exception 'point remains';end if;
 if not exists(select 1 from public.products where id=p.id and quantity=old_qty and price_cents=l.price_cents and available_until=l.available_until and not is_active) then raise exception 'retained metadata or stock failure';end if;
 if not public.laukur_point_attach(tmp2,p.id) or not public.laukur_point_attach(tmp2,p.id) then raise exception 'attach idempotency failure';end if;
 if not exists(select 1 from public.laukur_point_products where point_id=tmp2 and product_id=p.id and price_cents=l.price_cents and available_until=l.available_until) then raise exception 'attach lost metadata';end if;
 if (select quantity from public.products where id=p.id)<>old_qty then raise exception 'attach duplicated stock';end if;
 reset role;
end $$;
rollback; select 'PASS: owner isolation, deleting shared point, preserving products/stock/price/expiry, inactive orphan, reattach and idempotency' as result;
