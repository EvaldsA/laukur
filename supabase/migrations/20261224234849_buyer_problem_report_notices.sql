create table public.problem_report_notices (
 id uuid primary key default gen_random_uuid(),
 report_id uuid not null references public.reservation_problem_reports(id) on delete cascade,
 reservation_id uuid not null references public.reservations(id) on delete cascade,
 buyer_id uuid not null references auth.users(id) on delete cascade,
 status text not null check (status in ('open','reviewing','resolved','closed')),
 status_changed boolean not null,
 response_changed boolean not null,
 created_at timestamptz not null default now(),
 read_at timestamptz,
 check(status_changed or response_changed)
);
create index problem_report_notices_buyer_idx on public.problem_report_notices(buyer_id,created_at desc,id);
create index problem_report_notices_report_idx on public.problem_report_notices(report_id);
create index problem_report_notices_reservation_idx on public.problem_report_notices(reservation_id);
alter table public.problem_report_notices enable row level security;
revoke all on public.problem_report_notices from public,anon,authenticated;
grant select(id,report_id,reservation_id,status,status_changed,response_changed,created_at,read_at) on public.problem_report_notices to authenticated;
grant update(read_at) on public.problem_report_notices to authenticated;
create policy problem_report_notice_buyer_select on public.problem_report_notices for select to authenticated using (buyer_id=(select auth.uid()));
create policy problem_report_notice_buyer_read on public.problem_report_notices for update to authenticated using (buyer_id=(select auth.uid()) and read_at is null) with check (buyer_id=(select auth.uid()) and read_at is not null);
create function laukur_admin_private.emit_problem_report_notice() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
 if new.status is distinct from old.status or new.resolution_note is distinct from old.resolution_note then
  insert into public.problem_report_notices(report_id,reservation_id,buyer_id,status,status_changed,response_changed)
  values(new.id,new.reservation_id,new.buyer_id,new.status,new.status is distinct from old.status,new.resolution_note is distinct from old.resolution_note);
 end if;
 return new;
end $$;
revoke all on function laukur_admin_private.emit_problem_report_notice() from public,anon,authenticated;
create trigger problem_report_notice_after_update after update of status,resolution_note on public.reservation_problem_reports for each row execute function laukur_admin_private.emit_problem_report_notice();