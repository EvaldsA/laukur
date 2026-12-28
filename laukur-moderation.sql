-- Beta 0.36. Manual moderation; no automated sanctions or payment changes.
create table laukur_admin_private.moderation_actions (
 id uuid primary key, actor_id uuid not null, user_id uuid not null,
 product_id uuid, product_name text, action text not null check(action in ('warn','suspend','resume','hide','restore')),
 reason text not null check(char_length(btrim(reason)) between 5 and 500),
 expires_at timestamptz, created_at timestamptz not null default now()
);
create index moderation_actions_user_time on laukur_admin_private.moderation_actions(user_id,created_at desc);
create index moderation_actions_product_time on laukur_admin_private.moderation_actions(product_id,created_at desc);
create table laukur_admin_private.moderation_users (
 user_id uuid primary key references auth.users(id) on delete cascade, action_id uuid not null references laukur_admin_private.moderation_actions(id), expires_at timestamptz
);
create table laukur_admin_private.moderation_products (
 product_id uuid primary key references public.products(id) on delete cascade, action_id uuid not null references laukur_admin_private.moderation_actions(id)
);
create table laukur_admin_private.moderation_reads (
 action_id uuid primary key references laukur_admin_private.moderation_actions(id) on delete cascade, read_at timestamptz not null default now()
);
alter table laukur_admin_private.moderation_actions enable row level security;
alter table laukur_admin_private.moderation_users enable row level security;
alter table laukur_admin_private.moderation_products enable row level security;
alter table laukur_admin_private.moderation_reads enable row level security;
revoke all on laukur_admin_private.moderation_actions,laukur_admin_private.moderation_users,laukur_admin_private.moderation_products,laukur_admin_private.moderation_reads from public,anon,authenticated;
create function laukur_admin_private.moderation_suspended(p_user uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from laukur_admin_private.moderation_users where user_id=p_user and (expires_at is null or expires_at>now()))
$$;
revoke all on function laukur_admin_private.moderation_suspended(uuid) from public,anon,authenticated;
create function public.laukur_moderation_catalog_allowed(p_product uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.products p where p.id=p_product and not laukur_admin_private.moderation_suspended(p.seller_id) and not exists(select 1 from laukur_admin_private.moderation_products h where h.product_id=p.id))
$$;
revoke all on function public.laukur_moderation_catalog_allowed(uuid) from public,anon,authenticated;
grant execute on function public.laukur_moderation_catalog_allowed(uuid) to anon,authenticated;
create policy laukur_moderation_catalog on public.products as restrictive for select to anon,authenticated using(seller_id=(select auth.uid()) or public.laukur_moderation_catalog_allowed(id));
create function laukur_admin_private.moderation_reservation_guard() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if laukur_admin_private.moderation_suspended(new.buyer_id) or not public.laukur_moderation_catalog_allowed(new.product_id) then
 raise exception 'moderation: new reservation unavailable' using errcode='42501';end if;
 return new;
end $$;
revoke all on function laukur_admin_private.moderation_reservation_guard() from public,anon,authenticated;
create trigger reservation_restriction_guard before insert on public.reservations for each row execute function laukur_admin_private.moderation_reservation_guard();
create function laukur_admin_private.moderation_publication_guard() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if laukur_admin_private.moderation_suspended(new.seller_id) then raise exception 'moderation: new publication unavailable' using errcode='42501';end if;
 return new;
end $$;
revoke all on function laukur_admin_private.moderation_publication_guard() from public,anon,authenticated;
create trigger moderation_publication_guard before insert on public.products for each row execute function laukur_admin_private.moderation_publication_guard();

create function public.laukur_moderation_target(p_kind text,p_id uuid) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare u uuid; n text; is_admin boolean; restriction jsonb; obligations bigint;
begin
 if not coalesce(public.laukur_admin_access(),false) then raise exception 'admin required' using errcode='42501';end if;
 if p_kind='user' then
 select a.id,coalesce(nullif(p.display_name,''),a.email,'Lietotājs') into u,n from auth.users a left join public.profiles p on p.id=a.id where a.id=p_id;
 select jsonb_build_object('reason',a.reason,'expires_at',s.expires_at) into restriction from laukur_admin_private.moderation_users s join laukur_admin_private.moderation_actions a on a.id=s.action_id where s.user_id=u and (s.expires_at is null or s.expires_at>now());
 elsif p_kind='product' then
 select seller_id,name into u,n from public.products where id=p_id and not is_demo;
 select jsonb_build_object('reason',a.reason) into restriction from laukur_admin_private.moderation_products h join laukur_admin_private.moderation_actions a on a.id=h.action_id where h.product_id=p_id;
 else raise exception 'invalid kind';end if;
 if u is null then raise exception 'target unavailable';end if;
 select exists(select 1 from laukur_admin_private.members where user_id=u) into is_admin;
 select count(*) into obligations from public.reservations where not is_demo and status in ('pending','confirmed') and (case when p_kind='user' then buyer_id=u or seller_id=u else product_id=p_id end);
 return jsonb_build_object('name',n,'protected',is_admin or u=auth.uid(),'restriction',restriction,'open_reservations',obligations);
end $$;
revoke all on function public.laukur_moderation_target(text,uuid) from public,anon,authenticated;
grant execute on function public.laukur_moderation_target(text,uuid) to authenticated;

create function public.laukur_moderation_apply(p_request uuid,p_action text,p_target uuid,p_reason text,p_days integer default null) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid; product uuid; n text; expiry timestamptz; prior laukur_admin_private.moderation_actions%rowtype;
begin
 if not coalesce(public.laukur_admin_access(),false) or auth.uid() is null then raise exception 'admin required' using errcode='42501';end if;
 if p_request is null or p_target is null or p_action is null or p_action not in ('warn','suspend','resume','hide','restore') or p_reason is null or char_length(btrim(p_reason)) not between 5 and 500 or (p_days is not null and (p_action<>'suspend' or p_days not in (1,7,30))) then raise exception 'invalid moderation action';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_request::text,0));
 select * into prior from laukur_admin_private.moderation_actions where id=p_request;
 if found then
 if prior.actor_id<>auth.uid() or prior.action<>p_action or coalesce(prior.product_id,prior.user_id)<>p_target or prior.reason<>btrim(p_reason) then raise exception 'request conflict'; end if;
 return jsonb_build_object('id',p_request,'duplicate',true);
 end if;
 if p_action in ('hide','restore') then
 select seller_id,name,id into u,n,product from public.products where id=p_target and not is_demo;
 else select id into u from auth.users where id=p_target;end if;
 if u is null then raise exception 'target unavailable';end if;
 if p_action in ('warn','suspend') and (u=auth.uid() or exists(select 1 from laukur_admin_private.members where user_id=u)) then raise exception 'protected administrator' using errcode='42501';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_target::text,1));
 if p_days is not null then expiry:=now()+make_interval(days=>p_days);end if;
 insert into laukur_admin_private.moderation_actions(id,actor_id,user_id,product_id,product_name,action,reason,expires_at) values(p_request,auth.uid(),u,product,n,p_action,btrim(p_reason),expiry);
 if p_action='suspend' then
 insert into laukur_admin_private.moderation_users values(u,p_request,expiry) on conflict(user_id) do update set action_id=excluded.action_id,expires_at=excluded.expires_at;
 elsif p_action='resume' then delete from laukur_admin_private.moderation_users where user_id=u;
 elsif p_action='hide' then insert into laukur_admin_private.moderation_products values(product,p_request) on conflict(product_id) do update set action_id=excluded.action_id;
 elsif p_action='restore' then delete from laukur_admin_private.moderation_products where product_id=product;end if;
 return jsonb_build_object('id',p_request);
end $$;
revoke all on function public.laukur_moderation_apply(uuid,text,uuid,text,integer) from public,anon,authenticated;
grant execute on function public.laukur_moderation_apply(uuid,text,uuid,text,integer) to authenticated;

create function public.laukur_moderation_my() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if u is null then raise exception 'login required' using errcode='42501';end if;
 return jsonb_build_object('suspended',laukur_admin_private.moderation_suspended(u),
 'hidden',coalesce((select jsonb_agg(jsonb_build_object('product_id',h.product_id,'product_name',p.name,'reason',a.reason)) from laukur_admin_private.moderation_products h join public.products p on p.id=h.product_id join laukur_admin_private.moderation_actions a on a.id=h.action_id where p.seller_id=u),'[]'::jsonb),
 'notices',coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at desc) from (select a.id,a.action,a.product_name,a.reason,a.expires_at,a.created_at,r.read_at from laukur_admin_private.moderation_actions a left join laukur_admin_private.moderation_reads r on r.action_id=a.id where a.user_id=u order by a.created_at desc limit 50)x),'[]'::jsonb));
end $$;
revoke all on function public.laukur_moderation_my() from public,anon,authenticated;
grant execute on function public.laukur_moderation_my() to authenticated;
create function public.laukur_moderation_read(p_ids uuid[]) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null then raise exception 'login required' using errcode='42501';end if;
 insert into laukur_admin_private.moderation_reads(action_id) select id from laukur_admin_private.moderation_actions where user_id=auth.uid() and id=any(p_ids) on conflict do nothing;
end $$;
revoke all on function public.laukur_moderation_read(uuid[]) from public,anon,authenticated;
grant execute on function public.laukur_moderation_read(uuid[]) to authenticated;

create function public.laukur_moderation_dashboard() returns jsonb language plpgsql stable security definer set search_path='' as $$
declare result jsonb;
begin
 if not coalesce(public.laukur_admin_access(),false) then raise exception 'admin required' using errcode='42501';end if;
 with recent as (select * from public.reservations where not is_demo and created_at>=now()-interval '30 days'),
 s as (
 select buyer_id user_id,'buyer_cancel' kind,count(*) filter(where status='cancelled' and cancelled_by='buyer') n,count(*) total from recent group by buyer_id
 union all select seller_id,'seller_cancel',count(*) filter(where status='cancelled' and cancelled_by='seller'),count(*) from recent group by seller_id
 union all select seller_id,'seller_reject',count(*) filter(where status='rejected'),count(*) from recent group by seller_id
 union all select r.seller_id,'complaints',count(distinct p.id),null::bigint from public.reservation_problem_reports p join public.reservations r on r.id=p.reservation_id where not r.is_demo and p.created_at>=now()-interval '30 days' group by r.seller_id
 ), signals as (select s.*,coalesce(nullif(p.display_name,''),'Lietotājs') name from s left join public.profiles p on p.id=s.user_id where n>=3 order by n desc limit 100),
 errors as (select category,action,code,count(*) n from public.laukur_system_errors where created_at>=now()-interval '30 days' group by category,action,code having count(*)>=3 order by count(*) desc limit 100),
 history as (select a.id,a.user_id,a.product_id,a.product_name,a.action,a.reason,a.expires_at,a.created_at,coalesce(nullif(p.display_name,''),'Lietotājs') name from laukur_admin_private.moderation_actions a left join public.profiles p on p.id=a.user_id order by a.created_at desc limit 100),
 active as (select s.user_id,a.reason,s.expires_at,coalesce(nullif(p.display_name,''),'Lietotājs') name from laukur_admin_private.moderation_users s join laukur_admin_private.moderation_actions a on a.id=s.action_id left join public.profiles p on p.id=s.user_id where s.expires_at is null or s.expires_at>now()),
 hidden as (select h.product_id,p.name,a.reason from laukur_admin_private.moderation_products h join public.products p on p.id=h.product_id join laukur_admin_private.moderation_actions a on a.id=h.action_id)
 select jsonb_build_object('signals',coalesce((select jsonb_agg(to_jsonb(signals)) from signals),'[]'::jsonb),'errors',coalesce((select jsonb_agg(to_jsonb(errors)) from errors),'[]'::jsonb),'history',coalesce((select jsonb_agg(to_jsonb(history)) from history),'[]'::jsonb),'active',coalesce((select jsonb_agg(to_jsonb(active)) from active),'[]'::jsonb),'hidden',coalesce((select jsonb_agg(to_jsonb(hidden)) from hidden),'[]'::jsonb)) into result;
 return result;
end $$;
revoke all on function public.laukur_moderation_dashboard() from public,anon,authenticated;
grant execute on function public.laukur_moderation_dashboard() to authenticated;
