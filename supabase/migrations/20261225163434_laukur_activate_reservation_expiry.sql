-- Restrict transient pg_net request data to trusted server roles.
revoke all on net.http_request_queue from public,anon,authenticated;
revoke all on net._http_response from public,anon,authenticated;
revoke usage on schema net from public,anon,authenticated;
-- The existing expiry policy starts at its original installation time; prior orders are untouched.
select cron.schedule('laukur-reservation-expiry','*/5 * * * *','select laukur_private.expiry_tick();');