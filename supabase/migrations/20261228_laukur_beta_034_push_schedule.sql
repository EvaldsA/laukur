-- Fast dispatch checks the small outbox only; offers/reminders are evaluated once a minute.
create function laukur_push_private.dispatch_due() returns void language plpgsql security definer set search_path='' as $$
declare token text;
begin
 if exists(select 1 from laukur_push_private.outbox q join public.laukur_push_devices d on d.id=q.device_id
 left join public.reservations r on r.id=q.reservation_id
 where d.enabled and (q.category='test' or q.category=any(d.categories)) and q.delivered_at is null and q.expires_at>now() and q.next_attempt<=now() and (q.lease_until is null or q.lease_until<now()) and q.attempts<4
 and (q.category not in ('request','arrival','reminder','status','completion') or (q.category='request' and r.status='pending') or (q.category in ('arrival','reminder') and r.status='confirmed') or (q.category='status' and r.status=q.variant) or (q.category='completion' and r.status='received'))) then
  select v.decrypted_secret into token from laukur_push_private.config c join vault.decrypted_secrets v on v.id=c.worker_secret where c.public_key is not null;
  if token is not null then perform net.http_post(url:='https://gpfcdvpzhcdqcrnmveno.supabase.co/functions/v1/laukur-web-push',headers:=jsonb_build_object('Content-Type','application/json','x-laukur-worker',token),body:='{"action":"dispatch"}'::jsonb,timeout_milliseconds:=30000);end if;
 end if;
end $$;
revoke all on function laukur_push_private.dispatch_due() from public,anon,authenticated;
select cron.schedule('laukur-push-dispatch-034','10 seconds','select laukur_push_private.dispatch_due()');
select cron.schedule('laukur-push-reminders-034','* * * * *','select laukur_push_private.tick()');
