-- Місячні ліміти ШІ-дій: безкоштовно 3, повний доступ 60, Max 200. ai_limit у профілі має перевагу (для власника).
-- app_limits.ai_day_cap: загальна стеля дій на добу для всього сайту, щоб витрати не вийшли з-під контролю.
alter table public.profiles add column ai_limit int check (ai_limit is null or ai_limit >= 0);
create table public.app_limits (one boolean primary key default true check (one), ai_day_cap int not null default 200 check (ai_day_cap >= 0));
insert into public.app_limits default values;
alter table public.app_limits enable row level security;
revoke all on public.app_limits from anon, authenticated;
create index on public.ai_runs (at);

create function public.ai_quota(p_user uuid) returns int language sql stable security definer set search_path = '' as $$
  select coalesce(ai_limit, case when pro then 200 when full_access then 60 else 3 end) from public.profiles where id = p_user $$;

create or replace function public.take_ai_run(p_user uuid, p_kind text, p_ip text default null) returns bigint language plpgsql security definer set search_path = '' as $$
declare p public.profiles; rid bigint; n text := public.net_of(p_ip); m timestamptz := date_trunc('month', now());
begin
  perform pg_advisory_xact_lock(hashtextextended(p_user::text, 3));
  select * into p from public.profiles where id = p_user;
  if p.id is null then return null; end if;
  if (p_kind = 'post' and not p.pro) or (p_kind in ('ideas', 'compare') and not (p.full_access or p.pro)) then return -1; end if; -- тариф не дозволяє
  if (select count(*) from public.ai_runs where user_id = p_user and at >= m) >= public.ai_quota(p_user) then return null; end if;
  if (select count(*) from public.ai_runs where at > now() - interval '1 day') >= (select ai_day_cap from public.app_limits) then raise exception 'day_cap'; end if;
  if not (p.full_access or p.pro) then -- безкоштовні спроби ділить уся мережа
    perform pg_advisory_xact_lock(hashtextextended(n, 4));
    if (select count(*) from public.net_use where net = n and kind = 'hook' and at >= m) >= 3 then return null; end if;
    insert into public.net_use (net, kind, signed, user_id) values (n, 'hook', true, p_user);
  end if;
  insert into public.ai_runs (user_id, kind) values (p_user, p_kind) returning id into rid; return rid;
end $$;

create or replace function public.my_status() returns json language sql stable security definer set search_path = '' as $$
  select json_build_object('nick', p.nick, 'in_rating', p.in_rating, 'full', p.full_access or p.pro, 'pro', p.pro,
    'used', (select count(*) from public.breakdown_log l where l.user_id = p.id and l.at >= date_trunc('month', now())),
    'ai_used', (select count(*) from public.ai_runs r where r.user_id = p.id and r.at >= date_trunc('month', now())), 'ai_limit', public.ai_quota(p.id))
  from public.profiles p where p.id = auth.uid() $$;
revoke execute on function public.ai_quota(uuid) from public, anon, authenticated;
