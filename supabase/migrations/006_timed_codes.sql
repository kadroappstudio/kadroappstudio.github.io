-- Коди з тарифом і строком: plan 'full' (як раніше) або 'pro' (Max), days: на скільки днів. Після pro_until акаунт сам стає безкоштовним.
alter table public.access_codes add column plan text not null default 'full' check (plan in ('full', 'pro')), add column days int check (days is null or days between 1 and 400);
alter table public.profiles add column pro_until timestamptz;

create function public.has_pro(p_user uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select pro or pro_until > now() from public.profiles where id = p_user), false) $$;
create function public.has_full(p_user uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select full_access or pro or pro_until > now() from public.profiles where id = p_user), false) $$;
revoke execute on function public.has_pro(uuid), public.has_full(uuid) from public, anon, authenticated;

create or replace function public.ai_quota(p_user uuid) returns int language sql stable security definer set search_path = '' as $$
  select coalesce(ai_limit, case when public.has_pro(id) then 200 when full_access then 100 else 3 end) from public.profiles where id = p_user $$;

create or replace function public.take_free(p_kind text) returns json language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); n text := public.my_net(); mine int := 0; near int;
begin
  if p_kind <> 'niche' then raise exception 'kind'; end if;
  if uid is not null and public.has_full(uid) then return json_build_object('ok', true, 'left', null); end if;
  perform pg_advisory_xact_lock(hashtextextended(n, 4));
  if uid is not null then perform pg_advisory_xact_lock(hashtextextended(uid::text, 5)); end if;
  delete from public.net_use where at < now() - interval '30 days';
  select count(*) into near from public.net_use where net = n and kind = p_kind and signed = (uid is not null);
  if uid is not null then select count(*) into mine from public.net_use where user_id = uid and kind = p_kind and signed; end if;
  if mine >= 3 then return json_build_object('ok', false, 'left', 0, 'why', 'used'); end if;
  if near >= 3 then return json_build_object('ok', false, 'left', 0, 'why', case when uid is null then 'used' else 'network' end); end if;
  insert into public.net_use (net, kind, signed, user_id) values (n, p_kind, uid is not null, uid);
  return json_build_object('ok', true, 'left', 3 - greatest(mine, near) - 1);
end $$;

create or replace function public.check_breakdown() returns trigger language plpgsql security definer set search_path = '' as $$
declare n text := public.my_net();
begin
  perform pg_advisory_xact_lock(hashtextextended(new.user_id::text, 1));
  if public.has_full(new.user_id) then
    if (select count(*) from public.breakdown_log where user_id = new.user_id and at > now() - interval '1 day') >= 30 then raise exception 'daily_limit' using errcode = 'P0001'; end if;
  elsif (select count(*) from public.breakdown_log where user_id = new.user_id and at >= date_trunc('month', now())) >= 3 then raise exception 'monthly_limit' using errcode = 'P0001';
  else
    perform pg_advisory_xact_lock(hashtextextended(n, 4));
    if (select count(*) from public.net_use where net = n and kind = 'breakdown' and at >= date_trunc('month', now())) >= 3 then raise exception 'network_limit' using errcode = 'P0001'; end if;
    insert into public.net_use (net, kind, signed, user_id) values (n, 'breakdown', true, new.user_id);
  end if;
  insert into public.breakdown_log (user_id) values (new.user_id);
  return new;
end $$;

create or replace function public.take_ai_run(p_user uuid, p_kind text, p_ip text default null) returns bigint language plpgsql security definer set search_path = '' as $$
declare is_pro boolean := public.has_pro(p_user); is_full boolean := public.has_full(p_user); rid bigint; n text := public.net_of(p_ip); m timestamptz := date_trunc('month', now());
begin
  perform pg_advisory_xact_lock(hashtextextended(p_user::text, 3));
  if not exists (select 1 from public.profiles where id = p_user) then return null; end if;
  if (p_kind = 'post' and not is_pro) or (p_kind in ('ideas', 'compare') and not is_full) then return -1; end if;
  if (select count(*) from public.ai_runs where user_id = p_user and at >= m) >= public.ai_quota(p_user) then return null; end if;
  if (select count(*) from public.ai_runs where at > now() - interval '1 day') >= (select ai_day_cap from public.app_limits) then raise exception 'day_cap'; end if;
  if not is_full then
    perform pg_advisory_xact_lock(hashtextextended(n, 4));
    if (select count(*) from public.net_use where net = n and kind = 'hook' and at >= m) >= 3 then return null; end if;
    insert into public.net_use (net, kind, signed, user_id) values (n, 'hook', true, p_user);
  end if;
  insert into public.ai_runs (user_id, kind) values (p_user, p_kind) returning id into rid; return rid;
end $$;

create or replace function public.my_status() returns json language sql stable security definer set search_path = '' as $$
  select json_build_object('nick', p.nick, 'in_rating', p.in_rating, 'full', public.has_full(p.id), 'pro', public.has_pro(p.id),
    'pro_until', case when p.pro then null else p.pro_until end,
    'used', (select count(*) from public.breakdown_log l where l.user_id = p.id and l.at >= date_trunc('month', now())),
    'ai_used', (select count(*) from public.ai_runs r where r.user_id = p.id and r.at >= date_trunc('month', now())), 'ai_limit', public.ai_quota(p.id))
  from public.profiles p where p.id = auth.uid() $$;

create or replace function public.redeem_code(code text) returns text language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); h text; c public.access_codes;
begin
  if uid is null then return 'login'; end if;
  perform pg_advisory_xact_lock(hashtextextended(uid::text, 2));
  if (select count(*) from public.code_attempts where user_id = uid and at > now() - interval '1 hour') >= 10 then return 'wait'; end if;
  insert into public.code_attempts (user_id) values (uid);
  h := encode(sha256(convert_to(upper(btrim(code)), 'UTF8')), 'hex');
  select * into c from public.access_codes where hash = h for update; -- блокує код, щоб два входи не взяли останню активацію
  if c.hash is null then return 'wrong'; end if;
  if exists (select 1 from public.code_uses where hash = h and user_id = uid) then return 'ok'; end if;
  if (select count(*) from public.code_uses where hash = h) >= c.max_uses then return 'used'; end if;
  insert into public.code_uses (hash, user_id) values (h, uid);
  if c.plan = 'pro' and c.days is not null then update public.profiles set pro_until = greatest(coalesce(pro_until, now()), now()) + make_interval(days => c.days) where id = uid;
  elsif c.plan = 'pro' then update public.profiles set pro = true where id = uid;
  else update public.profiles set full_access = true where id = uid; end if;
  return 'ok';
end $$;
