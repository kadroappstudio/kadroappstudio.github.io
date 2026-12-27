-- Порівняння з референсом через ШІ: з повним доступом 10 разів на добу, як і ідеї під нішу.
alter table public.ai_runs drop constraint ai_runs_kind_check;
alter table public.ai_runs add constraint ai_runs_kind_check check (kind in ('hook', 'post', 'ideas', 'compare'));
create or replace function public.take_ai_run(p_user uuid, p_kind text, p_ip text default null) returns bigint language plpgsql security definer set search_path = '' as $$
declare lim int; rid bigint; n text := public.net_of(p_ip);
begin
  perform pg_advisory_xact_lock(hashtextextended(p_user::text, 3));
  select case when p_kind = 'post' then (case when pro then 30 else -1 end) when p_kind in ('ideas', 'compare') then (case when full_access or pro then 10 else -1 end) when full_access or pro then 20 else 3 end into lim from public.profiles where id = p_user;
  if lim = -1 then return -1; end if; -- тариф не дозволяє
  if lim is null or (select count(*) from public.ai_runs where user_id = p_user and kind = p_kind and at > now() - interval '1 day') >= lim then return null; end if;
  if lim = 3 then -- безкоштовні спроби ділить уся мережа
    perform pg_advisory_xact_lock(hashtextextended(n, 4));
    if (select count(*) from public.net_use where net = n and kind = 'hook' and at > now() - interval '1 day') >= 3 then return null; end if;
    insert into public.net_use (net, kind, signed, user_id) values (n, 'hook', true, p_user);
  end if;
  insert into public.ai_runs (user_id, kind) values (p_user, p_kind) returning id into rid; return rid;
end $$;
