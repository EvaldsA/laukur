create table public.laukur_pulse_posts (
 id uuid primary key default gen_random_uuid(),
 kind text not null check (kind in ('fact','tip','insight','statistic')),
 title text not null check (char_length(btrim(title)) between 1 and 100),
 body text not null check (char_length(btrim(body)) between 1 and 1000),
 status text not null default 'draft' check (status in ('draft','published','archived')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 published_at timestamptz,
 check (status <> 'published' or published_at is not null)
);
create index laukur_pulse_posts_latest on public.laukur_pulse_posts (published_at desc, id desc) where status='published';
alter table public.laukur_pulse_posts enable row level security;
revoke all on public.laukur_pulse_posts from public, anon, authenticated;
grant select on public.laukur_pulse_posts to anon, authenticated;
grant insert (kind,title,body), update (kind,title,body,status) on public.laukur_pulse_posts to authenticated;
create policy pulse_public_read on public.laukur_pulse_posts for select to anon,authenticated using (status='published' and published_at<=now());
create policy pulse_admin_read on public.laukur_pulse_posts for select to authenticated using ((select public.laukur_admin_access()));
create policy pulse_admin_insert on public.laukur_pulse_posts for insert to authenticated with check ((select public.laukur_admin_access()) and status='draft');
create policy pulse_admin_update on public.laukur_pulse_posts for update to authenticated using ((select public.laukur_admin_access()) and status<>'archived') with check ((select public.laukur_admin_access()));
create function laukur_private.pulse_post_transition() returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if tg_op='INSERT' then
  if new.status<>'draft' then raise exception 'Start with a draft'; end if;
  new.created_at:=now(); new.updated_at:=now(); new.published_at:=null;
 else
  if old.status='archived' then raise exception 'Archived post is immutable'; end if;
  if old.status='published' and (new.status<>'archived' or (new.kind,new.title,new.body) is distinct from (old.kind,old.title,old.body)) then raise exception 'Published post can only be archived'; end if;
  new.created_at:=old.created_at; new.updated_at:=now();
  new.published_at:=case when old.status='draft' and new.status='published' then now() else old.published_at end;
 end if;
 return new;
end $$;
revoke all on function laukur_private.pulse_post_transition() from public,anon,authenticated;
create trigger pulse_post_transition before insert or update on public.laukur_pulse_posts for each row execute function laukur_private.pulse_post_transition();
create table public.laukur_pulse_reads (
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 post_id uuid not null references public.laukur_pulse_posts(id) on delete cascade,
 read_at timestamptz not null default now(),
 primary key (user_id,post_id)
);
create index laukur_pulse_reads_post on public.laukur_pulse_reads(post_id);
alter table public.laukur_pulse_reads enable row level security;
revoke all on public.laukur_pulse_reads from public,anon,authenticated;
grant select on public.laukur_pulse_reads to authenticated;
grant insert(post_id) on public.laukur_pulse_reads to authenticated;
create policy pulse_own_reads on public.laukur_pulse_reads for select to authenticated using (user_id=(select auth.uid()));
create policy pulse_own_read_insert on public.laukur_pulse_reads for insert to authenticated with check (user_id=(select auth.uid()) and exists(select 1 from public.laukur_pulse_posts p where p.id=post_id and p.status='published' and p.published_at<=now()));
