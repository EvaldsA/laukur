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
 'complaint_resolved',a.complaint_resolved,'complaint_closed',a.complaint_closed,
 'complaint_completed',a.complaint_completed,
 'complaint_rate',case when a.completed>0 then round(100.0*a.complaint_completed/a.completed,1) else null end
 )
 from (
  select count(*) as total,
  count(*) filter(where r.status='received') as completed,
  count(p.id) as complaint_count,
  count(p.id) filter(where p.status in ('open','reviewing')) as complaint_open,
  count(p.id) filter(where p.status='resolved') as complaint_resolved,
  count(p.id) filter(where p.status='closed') as complaint_closed,
  count(p.id) filter(where p.created_at>=now()-interval '30 days') as complaint_recent,
  count(p.id) filter(where r.status='received') as complaint_completed
  from public.reservations r left join public.reservation_problem_reports p on p.reservation_id=r.id
  where (p_role='buyer' and r.buyer_id=p_user) or (p_role='seller' and r.seller_id=p_user)
 ) a,
 (select round(avg(rating),1) as rating,count(*) as review_count from public.transaction_reviews where reviewee_id=p_user and reviewee_role=p_role) b;
$function$;
revoke all on function laukur_admin_private.participant_stats(uuid,text) from public,anon,authenticated;