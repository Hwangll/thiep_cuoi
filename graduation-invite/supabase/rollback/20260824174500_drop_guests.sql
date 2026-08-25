-- Manual rollback for the matching migration. This destroys all guest data;
-- run it only after taking a backup and confirming the table is no longer used.
drop table if exists public.guests;
