-- Only one payment attempt per reservation during the isolated sandbox pilot.
create unique index if not exists reservation_payment_tests_one_reservation on public.reservation_payment_tests(reservation_id);
create or replace function public.laukur_stripe_sandbox_begin(p_reservation_id uuid,p_buyer_id uuid)
returns public.reservation_payment_tests language plpgsql security invoker set search_path='' as $$
declare r public.reservations%rowtype; a numeric; p public.reservation_payment_tests%rowtype;
begin
 if current_user<>'service_role' then raise exception 'not permitted' using errcode='42501';end if;
 select * into r from public.reservations where id=p_reservation_id and buyer_id=p_buyer_id for update;
 if not found or r.status<>'pending' or r.buyer_id=r.seller_id then raise exception 'reservation unavailable';end if;
 if not exists(select 1 from public.stripe_sandbox_testers where user_id=r.buyer_id) or not exists(select 1 from public.stripe_sandbox_testers where user_id=r.seller_id) then raise exception 'tester access required';end if;
 a:=r.quantity*r.price_cents;
 if a<>trunc(a) or a<50 or a>99999999 then raise exception 'invalid amount';end if;
 select * into p from public.reservation_payment_tests where reservation_id=r.id;
 if found then return p;end if;
 insert into public.reservation_payment_tests(reservation_id,amount_cents) values(r.id,a::integer) returning * into p;
 return p;
end $$;
revoke all on function public.laukur_stripe_sandbox_begin(uuid,uuid) from public,anon,authenticated;
grant execute on function public.laukur_stripe_sandbox_begin(uuid,uuid) to service_role;
-- Protect only reservations explicitly enrolled in the sandbox payment pilot.
create or replace function laukur_private.guard_sandbox_payment_transition()
returns trigger language plpgsql security definer set search_path='' as $$
declare p public.reservation_payment_tests%rowtype;
begin
 if old.status=new.status then return new;end if;
 select * into p from public.reservation_payment_tests where reservation_id=old.id;
 if not found then return new;end if;
 if new.status='confirmed' and (p.status<>'authorized' or p.capture_before is null or p.capture_before<=now()) then
   raise exception 'sandbox payment authorization required';
 elsif new.status in ('cancelled','rejected') and p.status not in ('cancelled','expired','refunded') then
   raise exception 'release sandbox payment first';
 elsif new.status='received' and p.status<>'captured' then
   raise exception 'sandbox capture not enabled';
 end if;
 return new;
end $$;
revoke all on function laukur_private.guard_sandbox_payment_transition() from public,anon,authenticated;
create trigger reservation_sandbox_payment_guard before update of status on public.reservations for each row execute function laukur_private.guard_sandbox_payment_transition();