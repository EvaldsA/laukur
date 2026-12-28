-- Rollback-only: validate the new radius and sub-20m movement without changing live points.
begin;
do $$
declare q public.laukur_sale_points%rowtype; uid uuid; response jsonb; new_lat double precision; inside_lat double precision; outside_lat double precision;
begin
 select * into q from public.laukur_sale_points where latitude between -89 and 89 limit 1;uid:=q.seller_id;
 if uid is null then raise exception 'test data missing';end if;
 perform set_config('request.jwt.claim.sub',uid::text,true);
 set local role authenticated;
 inside_lat:=q.latitude+degrees(499.9/6371000.0);
 outside_lat:=q.latitude+degrees(500.1/6371000.0);
 response:=public.laukur_point_gps(q.id,'activate',inside_lat,q.longitude,8,true);
 if response->>'ok'<>'true' then raise exception 'activation at 499.9m failed';end if;
 response:=public.laukur_point_gps(q.id,'refresh',outside_lat,q.longitude,8,true);
 if response->>'state'<>'outside' then raise exception 'refresh at 500.1m not rejected';end if;
 if exists(select 1 from public.laukur_sale_points where id=q.id and presence_until is not null) then raise exception 'outside point not deactivated';end if;
 new_lat:=q.latitude+degrees(3.0/6371000.0);
 response:=public.laukur_point_gps(q.id,'move',new_lat,q.longitude,35,true);
 if response->>'moved'<>'true' then raise exception 'sub-20m move not saved';end if;
 if not exists(select 1 from public.laukur_sale_points where id=q.id and latitude=new_lat) then raise exception 'pin not updated';end if;
 response:=public.laukur_point_gps(q.id,'move',new_lat,q.longitude,35,true);
 if response->>'moved'<>'false' then raise exception 'unchanged pin reported as changed';end if;
 response:=public.laukur_point_gps(q.id,'move',new_lat+degrees(499.9/6371000.0),q.longitude,35,true);
 if response->>'moved'<>'true' then raise exception 'move inside radius not saved';end if;
 response:=public.laukur_point_gps(q.id,'move',new_lat+degrees((499.9+500.1)/6371000.0),q.longitude,35,true);
 if response->>'state'<>'outside' then raise exception 'move outside radius not rejected';end if;
 -- Current saved coordinate, not the original address anchor, is the one radius.
 response:=public.laukur_point_gps(q.id,'move',new_lat+degrees((499.9+499.9)/6371000.0),q.longitude,35,true);
 if response->>'moved'<>'true' then raise exception 'unexpected second anchor limit';end if;
 reset role;
end $$;
rollback;select 'PASS: 499.9m accepted, 500.1m rejected, presence revoked, 3m correction saved, one current-point radius' as result;
