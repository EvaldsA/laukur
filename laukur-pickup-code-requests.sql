-- A buyer requests display of a pickup code, not the code itself or a receipt.
create table public.pickup_code_requests(
 id uuid primary key default gen_random_uuid(),
 reservation_id uuid not null references public.reservations(id) on delete cascade,
 seller_id uuid not null, buyer_id uuid not null,
 created_at timestamptz not null default now(),
 expires_at timestamptz not null default now()+interval '2 minutes',
 read_at timestamptz,
 check(seller_id<>buyer_id)
);
alter table public.pickup_code_requests enable row level security;
revoke all on public.pickup_code_requests from public,anon,authenticated;
grant select on public.pickup_code_requests to authenticated;
grant update(read_at) on public.pickup_code_requests to authenticated;
create policy pickup_code_seller_read on public.pickup_code_requests for select to authenticated using ((select auth.uid())=seller_id);
create policy pickup_code_seller_mark on public.pickup_code_requests for update to authenticated using ((select auth.uid())=seller_id) with check ((select auth.uid())=seller_id);
create index pickup_code_seller_created_idx on public.pickup_code_requests(seller_id,created_at desc);
create index pickup_code_reservation_created_idx on public.pickup_code_requests(reservation_id,created_at desc);
create schema laukur_receipt_private;
revoke all on schema laukur_receipt_private from public,anon,authenticated;
grant usage on schema laukur_receipt_private to authenticated;
create function laukur_receipt_private.request_pickup_code(p_reservation_id uuid) returns jsonb
language plpgsql volatile security definer set search_path='' as $$
declare o public.reservations%rowtype; latest public.pickup_code_requests%rowtype; item public.pickup_code_requests%rowtype;
begin
 if (select auth.uid()) is null then raise exception 'not permitted' using errcode='42501';end if;
 select * into o from public.reservations where id=p_reservation_id and buyer_id=(select auth.uid()) for update;
 if not found or o.status<>'confirmed' or o.is_demo or o.seller_id=o.buyer_id then raise exception 'request not permitted' using errcode='42501';end if;
 select * into latest from public.pickup_code_requests where reservation_id=o.id order by created_at desc limit 1;
 if found and latest.created_at>now()-interval '1 minute' then return jsonb_build_object('ok',true,'already_sent',true);end if;
 if (select count(*) from public.pickup_code_requests where reservation_id=o.id and created_at>now()-interval '10 minutes')>=5 then return jsonb_build_object('ok',false,'message','Pārāk daudz pieprasījumu. Palūdz kodu pārdevējam klātienē.');end if;
 insert into public.pickup_code_requests(reservation_id,seller_id,buyer_id) values(o.id,o.seller_id,o.buyer_id) returning * into item;
 begin
  perform laukur_push_private.enqueue(o.seller_id,'arrival','pickup-code:'||item.id,'pickup_code',o.id,interval '2 minutes');
 exception when others then raise warning 'Laukur pickup code request push enqueue failed';end;
 return jsonb_build_object('ok',true,'already_sent',false);
end $$;
revoke all on function laukur_receipt_private.request_pickup_code(uuid) from public,anon,authenticated;
grant execute on function laukur_receipt_private.request_pickup_code(uuid) to authenticated;
create function public.laukur_request_pickup_code(p_reservation_id uuid) returns jsonb
language sql volatile security invoker set search_path='' as $$select laukur_receipt_private.request_pickup_code(p_reservation_id)$$;
revoke all on function public.laukur_request_pickup_code(uuid) from public,anon,authenticated;
grant execute on function public.laukur_request_pickup_code(uuid) to authenticated;
