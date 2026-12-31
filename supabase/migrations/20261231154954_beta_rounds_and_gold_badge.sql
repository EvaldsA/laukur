-- Independent test rounds and lifetime approved reports.
alter table public.laukur_beta_tasks add column test_round integer not null default 1 check(test_round>0), add column round_started_at timestamptz not null default now();
alter table public.laukur_beta_reports add column test_round integer not null default 1 check(test_round>0), add column quality_decision text not null default 'pending' check(quality_decision in ('pending','approved','rejected')), add column quality_score smallint check(quality_score between 0 and 100), add column quality_parts jsonb, add column quality_reviewed_at timestamptz;
alter table public.laukur_beta_reports add constraint beta_quality_consistent check ((quality_decision='pending' and quality_score is null and quality_parts is null and quality_reviewed_at is null) or (quality_decision<>'pending' and quality_score is not null and quality_parts is not null and quality_reviewed_at is not null));
create unique index beta_report_one_per_round on public.laukur_beta_reports(tester_id,task_id,test_round) where task_id<>'X01';
create index beta_report_round_stats on public.laukur_beta_reports(task_id,test_round,quality_decision,result);
grant insert (test_round) on public.laukur_beta_reports to authenticated;
create or replace function laukur_beta_private.guard_report() returns trigger language plpgsql security definer set search_path='' as $$
declare t public.laukur_beta_tasks%rowtype;
begin
 if auth.uid() is null or new.tester_id is distinct from auth.uid() or not laukur_beta_private.join_test() then raise exception 'beta reporting paused or access closed' using errcode='42501';end if;
 select * into t from public.laukur_beta_tasks where id=new.task_id for share;
 if not found or not t.active or new.test_round<>t.test_round then raise exception 'test round changed' using errcode='40001';end if;
 if char_length(btrim(new.note))<3 then raise exception 'report explanation required' using errcode='22023';end if;
 if new.task_id='X01' then
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('beta-other:'||new.tester_id::text,0));
  if exists(select 1 from public.laukur_beta_reports r where r.tester_id=new.tester_id and r.task_id='X01' and lower(btrim(r.note))=lower(btrim(new.note))) then raise exception 'duplicate report' using errcode='23505';end if;
 end if;
 return new;
end $$;
create or replace function public.laukur_beta_my_latest() returns table(id uuid,task_id text,result text,rating smallint,created_at timestamptz,client_version text) language sql stable set search_path='' as $$
 select distinct on (r.task_id) r.id,r.task_id,r.result,r.rating,r.created_at,r.client_version from public.laukur_beta_reports r join public.laukur_beta_tasks t on t.id=r.task_id and t.test_round=r.test_round where r.tester_id=(select auth.uid()) order by r.task_id,r.created_at desc,r.id desc;
$$;
create or replace function public.laukur_beta_summary() returns table(task_id text,reports bigint,passed bigint,issues bigint,blocked bigint) language sql stable set search_path='' as $$
 select r.task_id,count(*),count(*) filter(where r.result='pass'),count(*) filter(where r.result in ('partial','fail')),count(*) filter(where r.result='blocked') from public.laukur_beta_reports r join public.laukur_beta_tasks t on t.id=r.task_id and t.test_round=r.test_round where (select public.laukur_admin_access()) group by r.task_id;
$$;
create function public.laukur_beta_current_reports() returns table(id uuid,task_id text,result text,rating smallint,created_at timestamptz,client_version text,test_round integer,quality_decision text,quality_score smallint) language sql stable security invoker set search_path='' as $$
 select distinct on(r.task_id) r.id,r.task_id,r.result,r.rating,r.created_at,r.client_version,r.test_round,r.quality_decision,r.quality_score from public.laukur_beta_reports r join public.laukur_beta_tasks t on t.id=r.task_id and t.test_round=r.test_round where r.tester_id=(select auth.uid()) order by r.task_id,r.created_at desc,r.id desc;
$$;
create function public.laukur_beta_my_progress() returns jsonb language sql stable security invoker set search_path='' as $$
 select jsonb_build_object('approved',count(*) filter(where quality_decision='approved'),'pending',count(*) filter(where quality_decision='pending'),'quality',round(avg(quality_score) filter(where quality_decision<>'pending')),'gold',count(*) filter(where quality_decision='approved')>=100) from public.laukur_beta_reports where tester_id=(select auth.uid());
$$;
create function public.laukur_beta_round_summary() returns table(task_id text,reports bigint,passed bigint,issues bigint,blocked bigint,approved_pass bigint,approved_other bigint,pending bigint,rejected bigint) language sql stable security invoker set search_path='' as $$
 select t.id,count(r.id),count(r.id) filter(where r.result='pass'),count(r.id) filter(where r.result in ('partial','fail')),count(r.id) filter(where r.result='blocked'),count(r.id) filter(where r.quality_decision='approved' and r.result='pass'),count(r.id) filter(where r.quality_decision='approved' and r.result<>'pass'),count(r.id) filter(where r.quality_decision='pending'),count(r.id) filter(where r.quality_decision='rejected')
 from public.laukur_beta_tasks t left join public.laukur_beta_reports r on r.task_id=t.id and r.test_round=t.test_round where (select public.laukur_admin_access()) group by t.id;
$$;
create function laukur_beta_private.review_report(p_id uuid,p_decision text,p_execution integer,p_reason integer,p_clarity integer,p_detail integer) returns boolean language plpgsql security definer set search_path='' as $$
declare task text;
begin
 if auth.uid() is null or not laukur_admin_private.is_admin() then raise exception 'not permitted' using errcode='42501';end if;
 if p_decision is null or p_decision not in ('approved','rejected') or p_execution is null or p_execution not between 0 and 40 or p_reason is null or p_reason not between 0 and 30 or p_clarity is null or p_clarity not between 0 and 20 or p_detail is null or p_detail not between 0 and 10 then raise exception 'invalid assessment' using errcode='22023';end if;
 select task_id into task from public.laukur_beta_reports where id=p_id;
 if not found then return false;end if;
 perform 1 from public.laukur_beta_tasks where id=task for share;
 update public.laukur_beta_reports set quality_decision=p_decision,quality_score=p_execution+p_reason+p_clarity+p_detail,quality_parts=jsonb_build_object('execution',p_execution,'reason',p_reason,'clarity',p_clarity,'detail',p_detail),quality_reviewed_at=now(),review_status='resolved' where id=p_id;
 return found;
end $$;
create function public.laukur_beta_review_report(p_id uuid,p_decision text,p_execution integer,p_reason integer,p_clarity integer,p_detail integer) returns boolean language sql security invoker set search_path='' as $$select laukur_beta_private.review_report(p_id,p_decision,p_execution,p_reason,p_clarity,p_detail)$$;
create function laukur_beta_private.change_round(p_task text,p_round integer,p_action text) returns boolean language plpgsql security definer set search_path='' as $$
declare t public.laukur_beta_tasks%rowtype;
begin
 if auth.uid() is null or not laukur_admin_private.is_admin() then raise exception 'not permitted' using errcode='42501';end if;
 if p_task='X01' or p_action is null or p_action not in ('reset','hide','reopen') then raise exception 'invalid action' using errcode='22023';end if;
 select * into t from public.laukur_beta_tasks where id=p_task for update;
 if not found or t.test_round is distinct from p_round then raise exception 'test round changed' using errcode='40001';end if;
 if p_action='hide' then
  if not t.active or (select count(distinct tester_id) from public.laukur_beta_reports where task_id=t.id and test_round=t.test_round and quality_decision='approved' and result='pass')<5 or exists(select 1 from public.laukur_beta_reports where task_id=t.id and test_round=t.test_round and (quality_decision='pending' or (quality_decision='approved' and result<>'pass'))) then raise exception 'five approved passes and no unresolved results required' using errcode='22023';end if;
  update public.laukur_beta_tasks set active=false where id=t.id;
 elsif (p_action='reset' and t.active) or (p_action='reopen' and not t.active) then
  update public.laukur_beta_tasks set active=true,test_round=test_round+1,round_started_at=now() where id=t.id;
 else raise exception 'invalid round state' using errcode='22023';end if;
 return true;
end $$;
create function public.laukur_beta_change_round(p_task text,p_round integer,p_action text) returns boolean language sql security invoker set search_path='' as $$select laukur_beta_private.change_round(p_task,p_round,p_action)$$;
revoke all on function public.laukur_beta_current_reports(),public.laukur_beta_my_progress(),public.laukur_beta_round_summary(),public.laukur_beta_review_report(uuid,text,integer,integer,integer,integer),public.laukur_beta_change_round(text,integer,text),laukur_beta_private.review_report(uuid,text,integer,integer,integer,integer),laukur_beta_private.change_round(text,integer,text) from public,anon,authenticated;
grant execute on function public.laukur_beta_current_reports(),public.laukur_beta_my_progress(),public.laukur_beta_round_summary(),public.laukur_beta_review_report(uuid,text,integer,integer,integer,integer),public.laukur_beta_change_round(text,integer,text),laukur_beta_private.review_report(uuid,text,integer,integer,integer,integer),laukur_beta_private.change_round(text,integer,text) to authenticated;
