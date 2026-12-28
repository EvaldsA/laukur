-- Remove an individual point listing, retain shared stock and immutable reservation snapshots.
-- An unassigned product is removed from the seller catalog by archival, not physical deletion.
alter table public.products add column archived_at timestamptz;
alter policy products_delete_own on public.products using ((select auth.uid())=seller_id and is_demo);

create function laukur_private.point_archive_guard() returns trigger
language plpgsql set search_path='' as $$
begin
 if current_user not in ('postgres','service_role') and
  (case when tg_op='INSERT' then new.archived_at is not null else new.archived_at is distinct from old.archived_at end)
 then raise exception 'use product archive function' using errcode='42501';end if;
 if new.archived_at is not null and new.is_active then raise exception 'archived product cannot be active' using errcode='23514';end if;
 return new;
end $$;
revoke all on function laukur_private.point_archive_guard() from public,anon,authenticated;
create trigger laukur_point_archive_guard before insert or update on public.products for each row execute function laukur_private.point_archive_guard();

-- Keep authorization and the same seller advisory lock used by all point writes.
create function public.laukur_point_detach(p_point uuid,p_product uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); q public.laukur_sale_points%rowtype; l public.laukur_point_products%rowtype; p public.products%rowtype; orphan boolean;
begin
 if uid is null or p_point is null or p_product is null then raise exception 'not permitted' using errcode='42501';end if;
 perform laukur_private.point_lock(uid);
 select * into q from public.laukur_sale_points where id=p_point and seller_id=uid for update;
 if not found then raise exception 'not permitted' using errcode='42501';end if;
 select * into p from public.products where id=p_product and seller_id=uid and not is_demo and archived_at is null for update;
 if not found then raise exception 'not permitted' using errcode='42501';end if;
 select * into l from public.laukur_point_products where point_id=q.id and product_id=p.id and seller_id=uid for update;
 if not found then raise exception 'listing changed' using errcode='23514';end if;
 if exists(select 1 from public.reservations r where r.seller_id=uid and r.product_id=p.id and r.status in ('pending','confirmed') and not r.is_demo)
 then raise exception 'product open_orders' using errcode='23514';end if;
 delete from public.laukur_point_products where point_id=q.id and product_id=p.id and seller_id=uid;
 orphan:=not exists(select 1 from public.laukur_point_products where product_id=p.id);
 if orphan then
  update public.products set price_cents=l.price_cents,available_until=l.available_until,area=q.area,latitude=q.latitude,longitude=q.longitude,is_active=false where id=p.id;
 end if;
 perform laukur_private.point_apply(uid);
 return jsonb_build_object('ok',true,'unassigned',orphan);
end $$;
revoke all on function public.laukur_point_detach(uuid,uuid) from public,anon,authenticated;
grant execute on function public.laukur_point_detach(uuid,uuid) to authenticated;

create function public.laukur_point_archive_orphan(p_product uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); p public.products%rowtype;
begin
 if uid is null or p_product is null then raise exception 'not permitted' using errcode='42501';end if;
 perform laukur_private.point_lock(uid);
 select * into p from public.products where id=p_product and seller_id=uid and not is_demo for update;
 if not found then raise exception 'not permitted' using errcode='42501';end if;
 if p.archived_at is not null then return true;end if;
 if exists(select 1 from public.laukur_point_products where product_id=p.id) then raise exception 'product assignment changed' using errcode='23514';end if;
 if exists(select 1 from public.reservations r where r.product_id=p.id and r.seller_id=uid and r.status in ('pending','confirmed') and not r.is_demo) then raise exception 'product open_orders' using errcode='23514';end if;
 update public.products set is_active=false,archived_at=now() where id=p.id;
 return true;
end $$;
revoke all on function public.laukur_point_archive_orphan(uuid) from public,anon,authenticated;
grant execute on function public.laukur_point_archive_orphan(uuid) to authenticated;

-- An archived product cannot be attached again, including by an older client.
create or replace function public.laukur_point_attach(p_point uuid,p_product uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); p public.products%rowtype;
begin
 if uid is null or p_point is null or p_product is null then raise exception 'not permitted' using errcode='42501';end if;
 perform laukur_private.point_lock(uid);
 if not exists(select 1 from public.laukur_sale_points where id=p_point and seller_id=uid) then
 raise exception 'not permitted' using errcode='42501';end if;
 select * into p from public.products where id=p_product and seller_id=uid and not is_demo and archived_at is null for update;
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
