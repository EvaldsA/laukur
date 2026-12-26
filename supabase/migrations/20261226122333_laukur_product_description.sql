alter table public.products add column description text not null default '';
alter table public.products add constraint products_description_length check (char_length(description) <= 500);
grant select (description) on public.products to anon;
grant select (description), insert (description), update (description) on public.products to authenticated;
