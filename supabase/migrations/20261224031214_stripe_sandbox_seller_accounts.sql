create table public.stripe_sandbox_testers (
 user_id uuid primary key references auth.users(id) on delete cascade,
 added_at timestamptz not null default now()
);
alter table public.stripe_sandbox_testers enable row level security;
revoke all on public.stripe_sandbox_testers from public,anon,authenticated;
grant select(user_id) on public.stripe_sandbox_testers to authenticated;
grant select on public.stripe_sandbox_testers to service_role;
create policy stripe_testers_own on public.stripe_sandbox_testers for select to authenticated using(user_id=(select auth.uid()));
insert into public.stripe_sandbox_testers(user_id) select user_id from laukur_admin_private.members on conflict do nothing;
create table public.stripe_sandbox_sellers (
 user_id uuid primary key references auth.users(id) on delete restrict,
 stripe_account_id text unique check(stripe_account_id is null or stripe_account_id like 'acct_%'),
 create_request_id uuid not null unique default gen_random_uuid(),
 create_started_at timestamptz,
 country text not null default 'LV' check(country='LV'),
 test_mode boolean not null default true check(test_mode),
 transfer_status text not null default 'not_started',
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.stripe_sandbox_sellers enable row level security;
revoke all on public.stripe_sandbox_sellers from public,anon,authenticated;
grant select(user_id,country,test_mode,transfer_status,created_at,updated_at) on public.stripe_sandbox_sellers to authenticated;
grant select,insert,update on public.stripe_sandbox_sellers to service_role;
create policy stripe_sellers_own on public.stripe_sandbox_sellers for select to authenticated using(user_id=(select auth.uid()));
comment on table public.stripe_sandbox_sellers is 'Sandbox recipient accounts only. No account IDs or state mutations are exposed to browser clients.';