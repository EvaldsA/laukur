-- One 500 m radius from the current stored pin; manual GPS precision has no minimum displacement.
create or replace function public.laukur_point_gps(p_point uuid,p_action text,p_lat double precision default null,p_lng double precision default null,p_accuracy double precision default null,p_accept_open boolean default false) returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); q public.laukur_sale_points%rowtype; dist double precision; radius_m constant double precision := 500; moved boolean := false;
begin
 if uid is null then raise exception 'not permitted' using errcode='42501';end if;
 perform laukur_private.point_lock(uid);
 select * into q from public.laukur_sale_points where id=p_point and seller_id=uid for update;
 if not found then raise exception 'not permitted' using errcode='42501';end if;
 if p_action='deactivate' then
  update public.laukur_sale_points set selected=false,presence_until=null where id=q.id;
  perform laukur_private.point_apply(uid);return jsonb_build_object('ok',true,'state','inactive');
 end if;
 if p_action is null or p_action not in ('activate','refresh','move') then raise exception 'invalid action';end if;
 if p_action='refresh' and not q.selected then return jsonb_build_object('ok',false,'state','not_selected');end if;
 if p_lat is null or p_lng is null or p_accuracy is null or not(p_lat between -90 and 90 and p_lng between -180 and 180 and p_accuracy between 0 and 100) then
  return jsonb_build_object('ok',false,'state','accuracy');end if;
 dist:=laukur_private.point_distance(q.latitude,q.longitude,p_lat,p_lng);
 if dist>radius_m then
  if q.selected then update public.laukur_sale_points set presence_until=null where id=q.id;perform laukur_private.point_apply(uid);end if;
  return jsonb_build_object('ok',false,'state','outside','distance',round(dist));
 end if;
 moved:=p_action='move' and (q.latitude,q.longitude) is distinct from (p_lat,p_lng);
 if (moved or p_action='activate' and not q.selected) and not coalesce(p_accept_open,false)
 and exists(select 1 from public.reservations r where r.seller_id=uid and r.status in ('pending','confirmed') and not r.is_demo)
 then return jsonb_build_object('ok',false,'state','open_orders');end if;
 if p_action='activate' then
  update public.laukur_sale_points set selected=false,presence_until=null where seller_id=uid and selected and id<>q.id;
  update public.laukur_sale_points set selected=true,presence_until=now()+interval '3 minutes' where id=q.id;
 elsif p_action='refresh' then
  update public.laukur_sale_points set presence_until=now()+interval '3 minutes' where id=q.id;
 elsif p_action='move' then
  if moved then update public.laukur_sale_points set latitude=p_lat,longitude=p_lng,presence_until=case when selected then now()+interval '3 minutes' else null end where id=q.id;
  elsif q.selected then update public.laukur_sale_points set presence_until=now()+interval '3 minutes' where id=q.id;end if;
 end if;
 perform laukur_private.point_apply(uid);
 select * into q from public.laukur_sale_points where id=p_point;
 return jsonb_build_object('ok',true,'state',case when q.selected and q.presence_until>now() and laukur_private.point_schedule_now(uid) then 'active' else 'inactive' end,'distance',round(dist),'moved',moved,'presence_until',q.presence_until);
end $$;
