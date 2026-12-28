-- Delete only the selling point and its links. Products, stock and order history survive.
create function public.laukur_point_delete(p_point uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); q public.laukur_sale_points%rowtype; orphan_count integer:=0;
begin
 if uid is null or p_point is null then raise exception 'not permitted' using errcode='42501';end if;
 perform laukur_private.point_lock(uid);
 select * into q from public.laukur_sale_points where id=p_point and seller_id=uid for update;
 if not found then raise exception 'not permitted' using errcode='42501';end if;
 -- Serialize with the reservation guard's product lock before checking orders.
 perform p.id from public.products p join public.laukur_point_products l on l.product_id=p.id
 where l.point_id=q.id and l.seller_id=uid and p.seller_id=uid order by p.id for update of p;
 if exists(select 1 from public.reservations r where r.seller_id=uid and not r.is_demo
 and r.status in ('pending','confirmed') and
 (exists(select 1 from public.laukur_point_products l where l.point_id=q.id and l.product_id=r.product_id)
 or (r.area,r.latitude,r.longitude) is not distinct from (q.area,q.latitude,q.longitude))) then
 raise exception 'sale point open_orders' using errcode='23514';end if;
 -- Preserve the last point's price, expiry and location on otherwise unassigned products.
 update public.products p set price_cents=l.price_cents,available_until=l.available_until,
 area=q.area,latitude=q.latitude,longitude=q.longitude,is_active=false
 from public.laukur_point_products l where l.point_id=q.id and l.seller_id=uid and l.product_id=p.id
 and p.seller_id=uid and not p.is_demo and not exists(
 select 1 from public.laukur_point_products other where other.product_id=p.id and other.point_id<>q.id);
 get diagnostics orphan_count=row_count;
 delete from public.laukur_sale_points where id=q.id and seller_id=uid;
 perform laukur_private.point_apply(uid);
 return jsonb_build_object('ok',true,'unassigned',orphan_count);
end $$;
revoke all on function public.laukur_point_delete(uuid) from public,anon,authenticated;
grant execute on function public.laukur_point_delete(uuid) to authenticated;

-- Add a retained, unassigned product to an owned point without recreating stock.
create function public.laukur_point_attach(p_point uuid,p_product uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); p public.products%rowtype;
begin
 if uid is null or p_point is null or p_product is null then raise exception 'not permitted' using errcode='42501';end if;
 perform laukur_private.point_lock(uid);
 if not exists(select 1 from public.laukur_sale_points where id=p_point and seller_id=uid) then
 raise exception 'not permitted' using errcode='42501';end if;
 select * into p from public.products where id=p_product and seller_id=uid and not is_demo for update;
 if not found then raise exception 'not permitted' using errcode='42501';end if;
 if exists(select 1 from public.laukur_point_products where point_id=p_point and product_id=p.id and seller_id=uid) then return true;end if;
 if exists(select 1 from public.laukur_point_products where product_id=p.id) then raise exception 'product assignment changed' using errcode='23514';end if;
 insert into public.laukur_point_products(point_id,product_id,seller_id,price_cents,available_until,enabled)
 values(p_point,p.id,uid,p.price_cents,p.available_until,true);
 perform laukur_private.point_apply(uid);
 return true;
end $$;
revoke all on function public.laukur_point_attach(uuid,uuid) from public,anon,authenticated;
grant execute on function public.laukur_point_attach(uuid,uuid) to authenticated;
