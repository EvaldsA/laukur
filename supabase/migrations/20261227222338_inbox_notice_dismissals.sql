create table public.inbox_notice_dismissals (
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 notice_key text not null check (notice_key ~ '^(reservation:[0-9a-f-]{36}:(pending|confirmed|received|cancelled|rejected)|(chat|watch|problem):[0-9a-f-]{36})$'),
 dismissed_at timestamptz not null default now(),
 primary key (user_id, notice_key)
);
alter table public.inbox_notice_dismissals enable row level security;
revoke all on public.inbox_notice_dismissals from public, anon, authenticated;
grant select on public.inbox_notice_dismissals to authenticated;
grant insert (user_id,notice_key) on public.inbox_notice_dismissals to authenticated;
create policy inbox_notice_dismissals_select on public.inbox_notice_dismissals for select to authenticated using ((select auth.uid())=user_id);
create policy inbox_notice_dismissals_insert on public.inbox_notice_dismissals for insert to authenticated with check ((select auth.uid())=user_id);