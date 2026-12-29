-- Sandbox split-payment quote only. No payment, reservation, balance debit, transfer or Stripe call.
create function klaukur_wallet_private.split_quote(p_price_cents integer,p_source text,p_use_wallet boolean) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare uid uuid:=auth.uid(); balance bigint; wallet_part bigint;
begin
 if uid is null or not exists(select 1 from public.stripe_sandbox_testers t where t.user_id=uid) then
  raise exception 'sandbox access required' using errcode='42501';
 end if;
 if p_price_cents is null or p_price_cents<1 or p_price_cents>100000 or p_source is null or p_source not in ('transactions','example') or p_use_wallet is null then
  raise exception 'invalid simulated payment' using errcode='22023';
 end if;
 if p_source='transactions' then
  balance:=(klaukur_wallet_private.transaction_projection()->'summary'->>'available_cents')::bigint;
 else
  select coalesce(sum(j.available_delta_cents),0) into balance from klaukur_wallet_private.sandbox_journal j where j.owner_id=uid;
 end if;
 if balance is null or balance<0 then raise exception 'balance unavailable' using errcode='22023';end if;
 wallet_part:=case when p_use_wallet then least(balance,p_price_cents::bigint) else 0::bigint end;
 return jsonb_build_object('sandbox',true,'quote_only',true,'currency','EUR','source',p_source,
  'price_cents',p_price_cents,'balance_cents',balance,'use_wallet',p_use_wallet,
  'wallet_cents',wallet_part,'card_cents',p_price_cents-wallet_part,'remaining_cents',balance-wallet_part);
end $$;
revoke all on function klaukur_wallet_private.split_quote(integer,text,boolean) from public,anon,authenticated;
grant execute on function klaukur_wallet_private.split_quote(integer,text,boolean) to authenticated;

create function public.klaukur_wallet_split_quote(p_price_cents integer,p_source text,p_use_wallet boolean default true) returns jsonb
language sql stable security invoker set search_path='' as $$ select klaukur_wallet_private.split_quote(p_price_cents,p_source,p_use_wallet) $$;
revoke all on function public.klaukur_wallet_split_quote(integer,text,boolean) from public,anon,authenticated;
grant execute on function public.klaukur_wallet_split_quote(integer,text,boolean) to authenticated;
comment on function public.klaukur_wallet_split_quote(integer,text,boolean) is 'Authenticated tester-only hypothetical split, own selected test source, no funds movement or quote reservation.';
