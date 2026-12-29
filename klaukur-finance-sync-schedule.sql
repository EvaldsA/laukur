-- Activate only after manual reconciliation and access checks succeed.
select cron.schedule('klaukur-finance-sync','17 * * * *','select klaukur_finance.queue_sync();');
