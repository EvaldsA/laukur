-- Testētāja noteikumu versija: 2026-12-31-v1.
-- Existing membership/history stays intact; it does not imply consent to the new rules.
alter table laukur_beta_private.members add column accepted_rules_version text, add column accepted_rules_at timestamptz;
alter table laukur_beta_private.members add constraint beta_member_rules_pair check ((accepted_rules_version is null) = (accepted_rules_at is null));
create or replace function laukur_beta_private.join_test() returns boolean language sql stable security definer set search_path='' as $$
 select laukur_beta_private.can_report() and exists(select 1 from laukur_beta_private.members where user_id=(select auth.uid()) and accepted_rules_version='2026-12-31-v1' and accepted_rules_at is not null);
$$;
create function laukur_beta_private.accept_rules(p_version text,p_agreed boolean) returns boolean language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or p_agreed is distinct from true or p_version is distinct from '2026-12-31-v1' or not laukur_beta_private.can_report() then return false; end if;
 insert into laukur_beta_private.members(user_id,accepted_rules_version,accepted_rules_at)
 values(auth.uid(),p_version,now())
 on conflict(user_id) do update set accepted_rules_version=excluded.accepted_rules_version,accepted_rules_at=excluded.accepted_rules_at
 where laukur_beta_private.members.accepted_rules_version is distinct from excluded.accepted_rules_version or laukur_beta_private.members.accepted_rules_at is null;
 return true;
end $$;
revoke all on function laukur_beta_private.accept_rules(text,boolean) from public,anon,authenticated;
grant execute on function laukur_beta_private.accept_rules(text,boolean) to authenticated;
create function public.klaukur_beta_accept_rules(p_version text,p_agreed boolean) returns boolean language sql security invoker set search_path='' as $$
 select laukur_beta_private.accept_rules(p_version,p_agreed);
$$;
revoke all on function public.klaukur_beta_accept_rules(text,boolean) from public,anon,authenticated;
grant execute on function public.klaukur_beta_accept_rules(text,boolean) to authenticated;
-- The existing report trigger calls join_test(); it now rejects submissions without consent.
