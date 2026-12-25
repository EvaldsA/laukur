-- Read-only public API projection of non-sensitive deadline configuration.
-- The private table remains protected by RLS; no client can edit the rules.
grant select on laukur_private.expiry_policy to authenticated;
create policy expiry_policy_read_authenticated on laukur_private.expiry_policy for select to authenticated using ((select auth.uid()) is not null);
create view public.laukur_reservation_expiry_rules with (security_invoker=true) as
 select enabled_from,pending_hours,grace_hours,max_days,statement_timestamp() as server_now from laukur_private.expiry_policy where singleton;
revoke all on public.laukur_reservation_expiry_rules from public,anon,authenticated;
grant select on public.laukur_reservation_expiry_rules to authenticated;