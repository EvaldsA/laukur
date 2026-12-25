CREATE OR REPLACE FUNCTION laukur_admin_private.participant_stats(p_user uuid, p_role text)
 RETURNS jsonb
 LANGUAGE sql
 STABLE
 SET search_path TO ''
AS $function$
 select jsonb_build_object(
 'participant_id',p_user,'total',a.total,'completed',a.completed,'rating',b.rating,'review_count',b.review_count,
 'complaint_count',a.complaint_count,'complaint_open',a.complaint_open,
 'complaint_recent',a.complaint_recent,
 'complaint_completed',a.complaint_completed,
 'complaint_rate',case when a.completed>0 then round(100.0*a.complaint_completed/a.completed,1) else null end
 )
 from (
  select count(*) as total,
  count(*) filter(where r.status='received') as completed,
  count(p.id) as complaint_count,
  count(p.id) filter(where p.status in ('open','reviewing')) as complaint_open,
  count(p.id) filter(where p.created_at>=now()-interval '30 days') as complaint_recent,
  count(p.id) filter(where r.status='received') as complaint_completed
  from public.reservations r left join public.reservation_problem_reports p on p.reservation_id=r.id
  where (p_role='buyer' and r.buyer_id=p_user) or (p_role='seller' and r.seller_id=p_user)
 ) a,
 (select round(avg(rating),1) as rating,count(*) as review_count from public.transaction_reviews where reviewee_id=p_user and reviewee_role=p_role) b;
$function$;

create function laukur_admin_private.problem_reports_filtered(p_search text,p_offset integer,p_filter text,p_user uuid,p_role text) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if auth.uid() is null or not laukur_admin_private.is_admin() then raise exception 'Administrator access required' using errcode='42501';end if;
 if p_filter is null or p_filter not in ('all','active','archive','open','reviewing','resolved','closed') then raise exception 'Invalid filter' using errcode='22023';end if;
 if (p_user is null and p_role is not null) or (p_user is not null and (p_role is null or p_role not in ('buyer','seller'))) then raise exception 'Invalid participant filter' using errcode='22023';end if;
 with matched as (
 select p.id,p.reservation_id,p.description,p.contact_attempted,p.status,p.resolution_note,p.created_at,p.updated_at,p.resolved_at,
 r.buyer_id,r.seller_id,r.product_name,r.buyer_name,r.seller_name,r.quantity,r.unit,r.price_cents
 from public.reservation_problem_reports p join public.reservations r on r.id=p.reservation_id
 where (p_user is null or (p_role='buyer' and r.buyer_id=p_user) or (p_role='seller' and r.seller_id=p_user))
 and strpos(lower(concat_ws(' ',r.product_name,r.buyer_name,r.seller_name,p.description,p.reservation_id::text)),lower(left(btrim(coalesce(p_search,'')),100)))>0
 ), filtered as (
 select * from matched where p_filter='all' or status=p_filter or (p_filter='active' and status in ('open','reviewing')) or (p_filter='archive' and status in ('resolved','closed'))
 ), page_rows as (
 select * from filtered order by case when status='open' then 0 when status='reviewing' then 1 else 2 end,created_at desc,id limit 30 offset greatest(coalesce(p_offset,0),0)
 )
 select jsonb_build_object(
 'total',(select count(*) from filtered),
 'active_total',(select count(*) from matched where status in ('open','reviewing')),
 'archive_total',(select count(*) from matched where status in ('resolved','closed')),
 'all_total',(select count(*) from matched),
 'rows',coalesce((select jsonb_agg((to_jsonb(page_rows)-'buyer_id'-'seller_id')||jsonb_build_object('buyer_stats',laukur_admin_private.participant_stats(page_rows.buyer_id,'buyer'),'seller_stats',laukur_admin_private.participant_stats(page_rows.seller_id,'seller')) order by case when page_rows.status='open' then 0 when page_rows.status='reviewing' then 1 else 2 end,page_rows.created_at desc,page_rows.id) from page_rows),'[]'::jsonb)
 ) into result;
 return result;
end $$;
create function public.laukur_admin_problem_reports_filtered(p_search text default '',p_offset integer default 0,p_filter text default 'active',p_user uuid default null,p_role text default null)
returns jsonb language sql stable security invoker set search_path='' as $$ select laukur_admin_private.problem_reports_filtered(p_search,p_offset,p_filter,p_user,p_role); $$;
revoke all on function laukur_admin_private.problem_reports_filtered(text,integer,text,uuid,text),public.laukur_admin_problem_reports_filtered(text,integer,text,uuid,text) from public,anon,authenticated;
grant execute on function laukur_admin_private.problem_reports_filtered(text,integer,text,uuid,text),public.laukur_admin_problem_reports_filtered(text,integer,text,uuid,text) to authenticated;
revoke all on function laukur_admin_private.participant_stats(uuid,text) from public,anon,authenticated;