create table public.reservation_problem_reports (
 id uuid primary key default gen_random_uuid(),
 reservation_id uuid not null unique references public.reservations(id) on delete restrict,
 buyer_id uuid not null default auth.uid() references auth.users(id) on delete restrict,
 description text not null check (char_length(btrim(description)) between 10 and 1200),
 contact_attempted boolean not null default false,
 status text not null default 'open' check (status in ('open','reviewing','resolved','closed')),
 resolution_note text not null default '' check (char_length(resolution_note)<=1000),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 resolved_at timestamptz,
 resolved_by uuid references auth.users(id) on delete set null
);
create index reservation_problem_reports_buyer_idx on public.reservation_problem_reports(buyer_id,created_at desc);
create index reservation_problem_reports_status_idx on public.reservation_problem_reports(status,created_at desc);
alter table public.reservation_problem_reports enable row level security;
revoke all on public.reservation_problem_reports from public, anon, authenticated;
grant select (id,reservation_id,description,contact_attempted,status,resolution_note,created_at,updated_at,resolved_at) on public.reservation_problem_reports to authenticated;
grant insert (reservation_id,description,contact_attempted) on public.reservation_problem_reports to authenticated;
create policy problem_reports_buyer_read on public.reservation_problem_reports for select to authenticated using (buyer_id=(select auth.uid()));
create policy problem_reports_buyer_insert on public.reservation_problem_reports for insert to authenticated with check (
 buyer_id=(select auth.uid()) and status='open' and resolution_note='' and resolved_at is null and resolved_by is null
 and exists (select 1 from public.reservations r where r.id=reservation_id and r.buyer_id=(select auth.uid()) and r.status='received')
);
create function laukur_admin_private.problem_reports_dashboard(p_search text,p_offset integer,p_filter text) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if not laukur_admin_private.is_admin() then raise exception 'Administrator access required' using errcode='42501'; end if;
 if p_filter is null or p_filter not in ('all','open','reviewing','resolved','closed') then raise exception 'Invalid filter' using errcode='22023'; end if;
 with matched as (
 select p.id,p.reservation_id,p.description,p.contact_attempted,p.status,p.resolution_note,p.created_at,p.updated_at,p.resolved_at,
 r.product_name,r.buyer_name,r.seller_name,r.quantity,r.unit,r.price_cents
 from public.reservation_problem_reports p join public.reservations r on r.id=p.reservation_id
 where (p_filter='all' or p.status=p_filter)
 and strpos(lower(concat_ws(' ',r.product_name,r.buyer_name,r.seller_name,p.description,p.reservation_id::text)),lower(left(btrim(coalesce(p_search,'')),100)))>0
 ), page_rows as (select * from matched order by case when status='open' then 0 when status='reviewing' then 1 else 2 end,created_at desc,id limit 30 offset greatest(coalesce(p_offset,0),0))
 select jsonb_build_object('total',(select count(*) from matched),'rows',coalesce((select jsonb_agg(to_jsonb(page_rows)) from page_rows),'[]'::jsonb)) into result;
 return result;
end $$;
create function public.laukur_admin_problem_reports(p_search text default '',p_offset integer default 0,p_filter text default 'all') returns jsonb
language sql stable security invoker set search_path='' as $$ select laukur_admin_private.problem_reports_dashboard(p_search,p_offset,p_filter); $$;
create function laukur_admin_private.review_problem_report(p_id uuid,p_status text,p_note text) returns boolean
language plpgsql security definer set search_path='' as $$
declare note text:=btrim(coalesce(p_note,''));
begin
 if not laukur_admin_private.is_admin() then raise exception 'Administrator access required' using errcode='42501'; end if;
 if p_status is null or p_status not in ('open','reviewing','resolved','closed') or char_length(note)>1000 or (p_status in ('resolved','closed') and note='') then raise exception 'Invalid status or response' using errcode='22023'; end if;
 update public.reservation_problem_reports set status=p_status,resolution_note=note,updated_at=now(),
 resolved_at=case when p_status in ('resolved','closed') then now() else null end,
 resolved_by=case when p_status in ('resolved','closed') then auth.uid() else null end
 where id=p_id;
 return found;
end $$;
create function public.laukur_admin_review_problem(p_id uuid,p_status text,p_note text) returns boolean
language sql security invoker set search_path='' as $$ select laukur_admin_private.review_problem_report(p_id,p_status,p_note); $$;
revoke all on function laukur_admin_private.problem_reports_dashboard(text,integer,text),laukur_admin_private.review_problem_report(uuid,text,text),public.laukur_admin_problem_reports(text,integer,text),public.laukur_admin_review_problem(uuid,text,text) from public,anon,authenticated;
grant execute on function laukur_admin_private.problem_reports_dashboard(text,integer,text),laukur_admin_private.review_problem_report(uuid,text,text),public.laukur_admin_problem_reports(text,integer,text),public.laukur_admin_review_problem(uuid,text,text) to authenticated;
