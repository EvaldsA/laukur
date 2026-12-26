create table public.verified_pickup_addresses (
  seller_id uuid not null references auth.users(id) on delete cascade,
  address_code text not null check (address_code ~ '^[0-9]{1,15}$'),
  address text not null check (length(address) between 1 and 200),
  latitude double precision not null check (latitude between 55.6 and 58.2),
  longitude double precision not null check (longitude between 20.7 and 28.5),
  primary key (seller_id,address_code)
);
alter table public.verified_pickup_addresses enable row level security;
revoke all on public.verified_pickup_addresses from public,anon,authenticated;
grant select on public.verified_pickup_addresses to authenticated;
grant select,insert,update on public.verified_pickup_addresses to service_role;
create policy pickup_read_own on public.verified_pickup_addresses for select to authenticated using ((select auth.uid())=seller_id);
create index verified_pickup_address_coordinates_idx on public.verified_pickup_addresses(seller_id,latitude,longitude);
create function public.require_verified_product_pickup() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    if new.seller_id is not distinct from old.seller_id and new.area is not distinct from old.area and new.latitude is not distinct from old.latitude and new.longitude is not distinct from old.longitude then
      return new;
    end if;
  end if;
  if not exists (
    select 1 from public.verified_pickup_addresses v
    where v.seller_id=new.seller_id and v.address=new.area
    and v.latitude=new.latitude and v.longitude=new.longitude
  ) then
    raise exception 'verified pickup address required' using errcode='23514';
  end if;
  return new;
end;
$$;
revoke all on function public.require_verified_product_pickup() from public,anon,authenticated;
create trigger require_verified_product_pickup before insert or update of seller_id,area,latitude,longitude on public.products for each row execute function public.require_verified_product_pickup();