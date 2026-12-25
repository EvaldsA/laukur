create schema laukur_payment_private;
revoke all on schema laukur_payment_private from public,anon,authenticated;
grant usage on schema laukur_payment_private to authenticated;
alter function laukur_private.payment_correction_action(uuid,text,integer,integer) set schema laukur_payment_private;
create or replace function public.laukur_payment_correction(p_reservation uuid,p_action text,p_amount integer,p_revision integer) returns jsonb language sql security invoker set search_path='' as $$
 select laukur_payment_private.payment_correction_action(p_reservation,p_action,p_amount,p_revision)
$$;