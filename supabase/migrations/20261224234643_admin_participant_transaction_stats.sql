create function laukur_admin_private.participant_stats(p_user uuid,p_role text) returns jsonb
language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('total',a.total,'completed',a.completed,'rating',b.rating,'review_count',b.review_count)
 from (select count(*) as total,count(*) filter(where status='received') as completed from public.reservations where (p_role='buyer' and buyer_id=p_user) or (p_role='seller' and seller_id=p_user)) a,
 (select round(avg(rating),1) as rating,count(*) as review_count from public.transaction_reviews where reviewee_id=p_user and reviewee_role=p_role) b;
$$;
revoke all on function laukur_admin_private.participant_stats(uuid,text) from public,anon,authenticated;

CREATE OR REPLACE FUNCTION laukur_admin_private.dashboard(p_section text, p_search text, p_offset integer, p_filter text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare q text:=lower(left(coalesce(p_search,''),100)); off integer:=greatest(coalesce(p_offset,0),0); flt text:=coalesce(p_filter,'all'); result jsonb;
begin
 if auth.uid() is null or not laukur_admin_private.is_admin() then raise exception 'Administrator access required' using errcode='42501';end if;
 if p_section='overview' then
  return jsonb_build_object(
   'users',(select count(*) from auth.users),
   'sellers',(select count(distinct seller_id) from public.products),
   'products',(select count(*) from public.products),
   'published',(select count(*) from public.products where is_active and quantity>0 and (available_until is null or available_until>now())),
   'reservations',(select count(*) from public.reservations),
   'pending',(select count(*) from public.reservations where status='pending'),
   'confirmed',(select count(*) from public.reservations where status='confirmed'),
   'received',(select count(*) from public.reservations where status='received'),
   'cancelled',(select count(*) from public.reservations where status='cancelled'),
   'rejected',(select count(*) from public.reservations where status='rejected')
  );
 elsif p_section='users' then
  with matched as (
   select u.id,coalesce(nullif(btrim(p.display_name),''),'Nav norādīts') as name,coalesce(u.email,'') as email,coalesce(p.farm,'') as farm,u.created_at,(u.email_confirmed_at is not null) as verified,
    exists(select 1 from public.products x where x.seller_id=u.id) as seller,
    exists(select 1 from laukur_admin_private.members m where m.user_id=u.id) as admin
   from auth.users u left join public.profiles p on p.id=u.id
   where strpos(lower(concat_ws(' ',u.email,p.display_name,p.farm)),q)>0 or q=''
  ), filtered as (select * from matched where flt='all' or (flt='seller' and seller) or (flt='buyer' and not seller) or (flt='admin' and admin)),
  page as (select * from filtered order by created_at desc,id limit 30 offset off)
  select jsonb_build_object('total',(select count(*) from filtered),'rows',coalesce((select jsonb_agg(to_jsonb(page)||jsonb_build_object('buyer_stats',laukur_admin_private.participant_stats(page.id,'buyer'),'seller_stats',laukur_admin_private.participant_stats(page.id,'seller')) order by created_at desc,id) from page),'[]'::jsonb)) into result;
 elsif p_section='products' then
  with matched as (
   select x.id,x.name,x.icon,x.category,x.unit,x.price_cents,x.quantity,x.area,x.created_at,x.available_until,coalesce(nullif(btrim(p.farm),''),nullif(btrim(p.display_name),''),'Pārdevējs') as seller_name,
    case when x.quantity<=0 then 'sold_out' when x.available_until is not null and x.available_until<=now() then 'expired' when not x.is_active then 'inactive' else 'published' end as status
   from public.products x left join public.profiles p on p.id=x.seller_id
   where strpos(lower(concat_ws(' ',x.name,x.category,x.area,p.display_name,p.farm)),q)>0 or q=''
  ), filtered as (select * from matched where flt='all' or status=flt), page as (select * from filtered order by created_at desc,id limit 30 offset off)
  select jsonb_build_object('total',(select count(*) from filtered),'rows',coalesce((select jsonb_agg(to_jsonb(page) order by created_at desc,id) from page),'[]'::jsonb)) into result;
 elsif p_section='reservations' then
  with filtered as (
   select r.id,r.buyer_id,r.seller_id,r.product_name,r.icon,r.quantity,r.unit,r.price_cents,r.buyer_name,r.seller_name,r.status,r.created_at
   from public.reservations r where (flt='all' or r.status=flt) and (q='' or strpos(lower(concat_ws(' ',r.product_name,r.buyer_name,r.seller_name,r.id::text)),q)>0)
  ), page as (select * from filtered order by created_at desc,id limit 30 offset off)
  select jsonb_build_object('total',(select count(*) from filtered),'rows',coalesce((select jsonb_agg((to_jsonb(page)-'buyer_id'-'seller_id')||jsonb_build_object('buyer_stats',laukur_admin_private.participant_stats(page.buyer_id,'buyer'),'seller_stats',laukur_admin_private.participant_stats(page.seller_id,'seller')) order by created_at desc,id) from page),'[]'::jsonb)) into result;
 else raise exception 'Invalid dashboard section' using errcode='22023';end if;
 return result;
end;
$function$;
CREATE OR REPLACE FUNCTION laukur_admin_private.problem_reports_dashboard(p_search text, p_offset integer, p_filter text)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare result jsonb;
begin
 if not laukur_admin_private.is_admin() then raise exception 'Administrator access required' using errcode='42501'; end if;
 if p_filter is null or p_filter not in ('all','open','reviewing','resolved','closed') then raise exception 'Invalid filter' using errcode='22023'; end if;
 with matched as (
 select p.id,p.reservation_id,p.description,p.contact_attempted,p.status,p.resolution_note,p.created_at,p.updated_at,p.resolved_at,
 r.buyer_id,r.seller_id,r.product_name,r.buyer_name,r.seller_name,r.quantity,r.unit,r.price_cents
 from public.reservation_problem_reports p join public.reservations r on r.id=p.reservation_id
 where (p_filter='all' or p.status=p_filter)
 and strpos(lower(concat_ws(' ',r.product_name,r.buyer_name,r.seller_name,p.description,p.reservation_id::text)),lower(left(btrim(coalesce(p_search,'')),100)))>0
 ), page_rows as (select * from matched order by case when status='open' then 0 when status='reviewing' then 1 else 2 end,created_at desc,id limit 30 offset greatest(coalesce(p_offset,0),0))
 select jsonb_build_object('total',(select count(*) from matched),'rows',coalesce((select jsonb_agg((to_jsonb(page_rows)-'buyer_id'-'seller_id')||jsonb_build_object('buyer_stats',laukur_admin_private.participant_stats(page_rows.buyer_id,'buyer'),'seller_stats',laukur_admin_private.participant_stats(page_rows.seller_id,'seller')) order by case when page_rows.status='open' then 0 when page_rows.status='reviewing' then 1 else 2 end,page_rows.created_at desc,page_rows.id) from page_rows),'[]'::jsonb)) into result;
 return result;
end $function$;
