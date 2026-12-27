-- Append a buyer-approved replacement without changing existing orders or payments.
alter table public.buyer_trips add column revision integer not null default 0 check (revision>=0);
grant update(plan,revision) on public.buyer_trips to authenticated;
create policy buyer_trips_update on public.buyer_trips for update to authenticated
 using ((select auth.uid())=buyer_id) with check ((select auth.uid())=buyer_id);
alter table public.buyer_trip_reservations add column replaces_reservation_id uuid references public.reservations(id) on delete set null;
create unique index buyer_trip_replaces_once_idx on public.buyer_trip_reservations(replaces_reservation_id) where replaces_reservation_id is not null;

-- Invoker trigger protects the extra column even for direct Data API inserts.
create function laukur_private.guard_buyer_trip_replacement() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if new.replaces_reservation_id is null then return new; end if;
 if new.reservation_id=new.replaces_reservation_id or new.buyer_id is distinct from auth.uid() or not exists(
  select 1 from public.buyer_trip_reservations l join public.reservations old_r on old_r.id=l.reservation_id
   join public.reservations new_r on new_r.id=new.reservation_id
  where l.trip_id=new.trip_id and l.buyer_id=new.buyer_id and l.reservation_id=new.replaces_reservation_id
   and old_r.buyer_id=new.buyer_id and new_r.buyer_id=new.buyer_id
   and (old_r.status='rejected' or (old_r.status='cancelled' and old_r.cancelled_by='seller'))
   and new_r.status='pending' and old_r.seller_id<>new_r.seller_id
   and lower(btrim(old_r.product_name))=lower(btrim(new_r.product_name))
   and old_r.unit=new_r.unit and old_r.quantity=new_r.quantity
   and old_r.is_demo=new_r.is_demo
 ) then raise exception 'invalid replacement link' using errcode='23514'; end if;
 return new;
end $$;
revoke all on function laukur_private.guard_buyer_trip_replacement() from public,anon,authenticated;
create trigger buyer_trip_replacement_guard before insert on public.buyer_trip_reservations for each row execute function laukur_private.guard_buyer_trip_replacement();

create function public.laukur_replace_buyer_trip_order(
 p_trip_id uuid,p_original_id uuid,p_new_id uuid,p_product_id uuid,p_expected_price integer,p_pickup_eta timestamptz,p_revision integer,p_plan jsonb
) returns setof public.reservations language plpgsql security invoker set search_path='' as $$
declare
 v_uid uuid:=auth.uid();
 v_trip public.buyer_trips%rowtype;
 v_old public.reservations%rowtype;
 v_product public.products%rowtype;
 v_prior uuid;
 v_existing uuid[];
 v_plan_ids uuid[];
 v_count integer;
begin
 if v_uid is null or p_trip_id is null or p_original_id is null or p_new_id is null or p_new_id=p_original_id or p_product_id is null then raise exception 'invalid replacement' using errcode='22023'; end if;
 select * into v_trip from public.buyer_trips t where t.id=p_trip_id and t.buyer_id=v_uid for update;
 if not found then raise exception 'trip unavailable' using errcode='42501'; end if;
 select l.reservation_id into v_prior from public.buyer_trip_reservations l where l.trip_id=p_trip_id and l.buyer_id=v_uid and l.replaces_reservation_id=p_original_id;
 if found then
  if v_prior<>p_new_id or not exists(select 1 from public.reservations r where r.id=v_prior and r.buyer_id=v_uid and r.product_id=p_product_id) then raise exception 'replacement already sent' using errcode='23505'; end if;
  return query select r.* from public.reservations r where r.id=v_prior and r.buyer_id=v_uid;
  return;
 end if;
 if v_trip.revision is distinct from p_revision then raise exception 'trip changed' using errcode='40001'; end if;
 select r.* into v_old from public.reservations r join public.buyer_trip_reservations l on l.reservation_id=r.id
 where r.id=p_original_id and r.buyer_id=v_uid and l.trip_id=p_trip_id and l.buyer_id=v_uid;
 if not found or not (v_old.status='rejected' or (v_old.status='cancelled' and v_old.cancelled_by='seller')) then raise exception 'original reservation not rejected' using errcode='22023'; end if;
 select * into v_product from public.products p where p.id=p_product_id and p.is_active and p.quantity>=v_old.quantity and (p.available_until is null or p.available_until>now());
 if not found or v_product.seller_id in(v_uid,v_old.seller_id) or lower(btrim(v_product.name))<>lower(btrim(v_old.product_name)) or v_product.unit<>v_old.unit or v_product.is_demo<>v_old.is_demo then raise exception 'replacement unavailable' using errcode='22023'; end if;
 if v_product.price_cents is distinct from p_expected_price then raise exception 'price changed' using errcode='22023'; end if;
 if p_pickup_eta is null or p_pickup_eta<=now() or p_pickup_eta>now()+interval '5 days' then raise exception 'invalid pickup time' using errcode='22023'; end if;
 if exists(select 1 from public.reservations r where r.buyer_id=v_uid and r.product_id=p_product_id and r.status in ('pending','confirmed')) then raise exception 'product already reserved' using errcode='23505'; end if;
 if p_plan is null or jsonb_typeof(p_plan)<>'object' or octet_length(p_plan::text)>1000000 or jsonb_typeof(p_plan->'stops') is distinct from 'array' or jsonb_typeof(p_plan->'line') is distinct from 'array' or jsonb_array_length(p_plan->'line')<2 then raise exception 'invalid trip plan' using errcode='22023'; end if;
 select coalesce(array_agg(l.reservation_id),'{}') into v_existing from public.buyer_trip_reservations l where l.trip_id=p_trip_id and l.buyer_id=v_uid;
 select array_agg(x.id::uuid),count(distinct x.id::uuid) into v_plan_ids,v_count
 from jsonb_array_elements(p_plan->'stops') s cross join lateral jsonb_array_elements_text(s->'reservation_ids') x(id);
 if cardinality(v_existing)>=100 or v_count is distinct from cardinality(v_existing)+1 or cardinality(v_plan_ids) is distinct from v_count
 or not (v_existing <@ v_plan_ids) or not (p_new_id=any(v_plan_ids)) then raise exception 'invalid trip links' using errcode='22023'; end if;
 if not exists(select 1 from jsonb_array_elements(p_plan->'stops') s where s->'reservation_ids' ? p_new_id::text and (s->'point'->>0)::numeric=v_product.latitude and (s->'point'->>1)::numeric=v_product.longitude) then raise exception 'replacement pickup mismatch' using errcode='22023'; end if;
 insert into public.reservations(id,product_id,quantity,price_cents,pickup_eta) values(p_new_id,p_product_id,v_old.quantity,p_expected_price,p_pickup_eta);
 insert into public.buyer_trip_reservations(trip_id,reservation_id,buyer_id,replaces_reservation_id) values(p_trip_id,p_new_id,v_uid,p_original_id);
 update public.buyer_trips set plan=p_plan,revision=revision+1 where id=p_trip_id and buyer_id=v_uid;
 return query select r.* from public.reservations r where r.id=p_new_id and r.buyer_id=v_uid;
end $$;
revoke all on function public.laukur_replace_buyer_trip_order(uuid,uuid,uuid,uuid,integer,timestamptz,integer,jsonb) from public,anon,authenticated;
grant execute on function public.laukur_replace_buyer_trip_order(uuid,uuid,uuid,uuid,integer,timestamptz,integer,jsonb) to authenticated;
