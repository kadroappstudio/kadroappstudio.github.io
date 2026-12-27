-- Відбитки мереж старші за 30 днів видаляються щоночі, навіть якщо сайтом ніхто не користується.
create extension if not exists pg_cron;
select cron.schedule('net-use-cleanup', '17 3 * * *', $$delete from public.net_use where at < now() - interval '30 days'$$);
