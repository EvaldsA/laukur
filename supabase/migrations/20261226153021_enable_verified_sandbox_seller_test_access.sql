-- Beta-only seller eligibility. No Stripe account is created until onboarding starts.
alter table laukur_payment_private.google_buyer_test_access
 add column if not exists seller_enabled boolean not null default false;
alter table public.stripe_sandbox_testers
 add column if not exists seller_auto_enrolled boolean not null default false;
update laukur_payment_private.google_buyer_test_access set seller_enabled=true where id;

create or replace function laukur_payment_private.enroll_google_buyer_test()
 returns jsonb
 language plpgsql
 security definer
 set search_path = ''
as $function$
declare uid uuid := auth.uid(); only_buyer boolean;
begin
 if uid is null then return jsonb_build_object('buyer',false,'seller',false); end if;
 if exists(select 1 from laukur_payment_private.google_buyer_test_access where id and seller_enabled)
 and exists(select 1 from auth.users u where u.id=uid and u.email_confirmed_at is not null and not u.is_anonymous)
 and exists(select 1 from public.laukur_terms_acceptances t where t.user_id=uid and t.version='beta-0.1-2026-12-25') then
   insert into public.stripe_sandbox_testers(user_id,buyer_only,seller_auto_enrolled)
   values(uid,false,true)
   on conflict(user_id) do update set buyer_only=false,seller_auto_enrolled=true
   where public.stripe_sandbox_testers.buyer_only=true;
 end if;
 select buyer_only into only_buyer from public.stripe_sandbox_testers where user_id=uid;
 if not found and exists(select 1 from laukur_payment_private.google_buyer_test_access where id and enabled)
 and exists(select 1 from auth.users u join auth.identities i on i.user_id=u.id where u.id=uid and u.email_confirmed_at is not null and i.provider='google' and i.identity_data->>'email_verified'='true') then
   insert into public.stripe_sandbox_testers(user_id,buyer_only) values(uid,true) on conflict(user_id) do nothing;
   select buyer_only into only_buyer from public.stripe_sandbox_testers where user_id=uid;
 end if;
 return jsonb_build_object('buyer',only_buyer is not null,'seller',coalesce(not only_buyer,false));
end;
$function$;
revoke all on function laukur_payment_private.enroll_google_buyer_test() from public,anon;
grant execute on function laukur_payment_private.enroll_google_buyer_test() to authenticated;
