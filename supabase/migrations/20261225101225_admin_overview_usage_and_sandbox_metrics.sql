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
  with published as (
   select * from public.products where is_active and quantity>0 and (available_until is null or available_until>now())
  ), available as (
   select * from published where public.watch_seller_available_now(seller_id)
  ), completed as (
   select * from public.reservations where status='received'
  ), repeat_buyers as (
   select buyer_id from completed group by buyer_id having count(*)>=2
  ), top_products as (
   select lower(btrim(product_name)) as name,count(*) as requests,count(*) filter(where status='received') as received
   from public.reservations where nullif(btrim(product_name),'') is not null and created_at>=now()-interval '30 days'
   group by lower(btrim(product_name)) order by count(*) desc,name limit 5
  ), payments as (
   select * from public.reservation_payment_tests where test_mode
  )
  select jsonb_build_object(
   'users',(select count(*) from auth.users),
   'new_users_30',(select count(*) from auth.users where created_at>=now()-interval '30 days'),
   'signed_in_30',(select count(*) from auth.users where last_sign_in_at>=now()-interval '30 days'),
   'sellers',(select count(distinct seller_id) from public.products),
   'active_sellers',(select count(distinct seller_id) from available),
   'products',(select count(*) from public.products),
   'published',(select count(*) from published),
   'available',(select count(*) from available),
   'reservations',(select count(*) from public.reservations),
   'reservations_30',(select count(*) from public.reservations where created_at>=now()-interval '30 days'),
   'pending',(select count(*) from public.reservations where status='pending'),
   'confirmed',(select count(*) from public.reservations where status='confirmed'),
   'received',(select count(*) from completed),
   'cancelled',(select count(*) from public.reservations where status='cancelled'),
   'rejected',(select count(*) from public.reservations where status='rejected'),
   'completed_value_cents',(select coalesce(sum(round(quantity*price_cents)),0) from completed),
   'average_reservation_cents',(select coalesce(round(avg(round(quantity*price_cents))),0) from completed),
   'completed_buyers',(select count(distinct buyer_id) from completed),
   'repeat_buyers',(select count(*) from repeat_buyers),
   'payment_authorized',(select count(*) from payments where status='authorized'),
   'payment_captured',(select count(*) from payments where status='captured'),
   'payment_failed',(select count(*) from payments where status='failed'),
   'payment_expired',(select count(*) from payments where status='expired'),
   'payment_refunded',(select count(*) from payments where status='refunded'),
   'payment_cancelled',(select count(*) from payments where status='cancelled'),
   'payment_in_progress',(select count(*) from payments where status in ('created','requires_action','processing')),
   'captured_test_cents',(select coalesce(sum(coalesce(capture_amount_cents,amount_cents)),0) from payments where captured_at is not null),
   'transfer_review',(select count(*) from payments where transfer_status in ('retry','review')),
   'top_products',(select coalesce(jsonb_agg(to_jsonb(top_products) order by requests desc,name),'[]'::jsonb) from top_products)
  ) into result;
  return result;
 elsif p_section='users' then
  with matched as (
   select u.id,coalesce(nullif(btrim(p.display_name),''),'Nav norādīts') as name,coalesce(u.email,'') as email,coalesce(p.farm,'') as farm,u.created_at,(u.email_confirmed_at is not null) as verified,
    exists(select 1 from public.products x where x.seller_id=u.id) as seller,
    exists(select 1 from laukur_admin_private.members m where m.user_id=u.id) as admin
   from auth.users u left join public.profiles p on p.id=u.id
   where strpos(lower(concat_ws(' ',u.email,p.display_name,p.farm)),q)>0 or q=''
  ), filtered as (select * from matched where flt='all' or (flt='seller' and seller) or (flt='buyer' and not seller) or (flt='admin' and admin)),
  page as (select * from filtered order by created_at desc,id limit 30 offset off)
  select jsonb_build_object('total',(select count(*) from filtered),'rows',coalesce((select jsonb_agg(to_jsonb(page)||jsonb_build_object('buyer_stats',laukur_admin_private.participant_stats(page.id,'buyer'),'seller_stats',laukur_admin_private.participant_stats(page.id,'seller'),'buyer_correction_stats',laukur_admin_private.correction_buyer_stats(page.id)) order by created_at desc,id) from page),'[]'::jsonb)) into result;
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
 elsif p_section='corrections' then
  if flt not in ('all','rejected','approved','pending','superseded','withdrawn') then raise exception 'Invalid correction filter' using errcode='22023';end if;
  with matched as (
   select n.id,n.reservation_id,n.revision,n.created_at,n.amount_cents,n.reason,n.note,
     r.buyer_id,r.seller_id,r.buyer_name,r.seller_name,r.product_name,r.status as reservation_status,
     p.amount_cents as original_amount_cents,
     case when dec.kind is not null then dec.kind
          when p.correction_revision=n.revision and p.correction_status='pending' and p.status='authorized' and p.release_requested_at is null and p.capture_before>now() and r.status='confirmed' then 'pending'
          when exists(select 1 from public.payment_correction_notices w where w.reservation_id=n.reservation_id and w.revision=n.revision+1 and w.kind='withdrawn') then 'withdrawn'
          else 'superseded' end as status,
     dec.created_at as decided_at
   from public.payment_correction_notices n
   join public.reservations r on r.id=n.reservation_id
   join public.reservation_payment_tests p on p.reservation_id=r.id and p.test_mode
   left join lateral(select z.kind,z.created_at from public.payment_correction_notices z where z.reservation_id=n.reservation_id and z.revision=n.revision and z.kind in ('approved','rejected') order by z.created_at desc,z.id desc limit 1) dec on true
   where n.kind='proposed' and (q='' or strpos(lower(concat_ws(' ',r.buyer_name,r.seller_name,r.product_name,r.buyer_id::text,r.seller_id::text,r.id::text,n.reason,n.note)),q)>0)
  ), filtered as (select * from matched where flt='all' or status=flt),
  page as (select * from filtered order by created_at desc,id limit 30 offset off)
  select jsonb_build_object('total',(select count(*) from filtered),'rows',
    coalesce((select jsonb_agg(to_jsonb(page)||jsonb_build_object('buyer_correction_stats',laukur_admin_private.correction_buyer_stats(page.buyer_id)) order by created_at desc,id) from page),'[]'::jsonb)) into result;
 else raise exception 'Invalid dashboard section' using errcode='22023';end if;
 return result;
end;
$function$
;