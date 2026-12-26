create table public.laukur_terms_acceptances (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  version text not null,
  accepted_at timestamptz not null default clock_timestamp(),
  primary key (user_id, version)
);
alter table public.laukur_terms_acceptances enable row level security;
revoke all on public.laukur_terms_acceptances from public, anon, authenticated;
grant select on public.laukur_terms_acceptances to authenticated;
grant insert (version) on public.laukur_terms_acceptances to authenticated;
create policy laukur_terms_read_own on public.laukur_terms_acceptances
  for select to authenticated using ((select auth.uid()) = user_id);
create policy laukur_terms_accept_current on public.laukur_terms_acceptances
  for insert to authenticated with check (
    (select auth.uid()) = user_id and version = 'beta-0.1-2026-12-25'
  );
comment on table public.laukur_terms_acceptances is 'Explicit beta terms acknowledgments; insert-only for users; version and server timestamp preserved.';
