create table public.stripe_sandbox_buyers (
 user_id uuid primary key references auth.users(id) on delete restrict,
 stripe_customer_id text unique check(stripe_customer_id is null or stripe_customer_id like 'cus_%'),
 create_request_id uuid not null unique default gen_random_uuid(),
 create_started_at timestamptz,
 default_payment_method_id text check(default_payment_method_id is null or default_payment_method_id like 'pm_%'),
 test_mode boolean not null default true check(test_mode),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.stripe_sandbox_buyers enable row level security;
revoke all on public.stripe_sandbox_buyers from public,anon,authenticated;
grant select,insert,update on public.stripe_sandbox_buyers to service_role;
comment on table public.stripe_sandbox_buyers is 'Server-only sandbox buyer mapping. No card numbers, security codes or client secrets stored.';