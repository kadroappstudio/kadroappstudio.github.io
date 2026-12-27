-- Kadro Studio: акаунти, розбори, рейтинг, коди доступу, ліміт ШІ-розборів.
-- Запустити один раз у Supabase: SQL Editor -> New query -> Run.

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  nick text check (nick is null or char_length(btrim(nick)) between 1 and 40),
  in_rating boolean not null default false,   -- у спільний рейтинг лише за згодою
  full_access boolean not null default false, -- змінює лише сервер (код доступу або оплата)
  pro boolean not null default false,         -- найвищий рівень: «Пост для X»; змінює лише сервер
  created_at timestamptz not null default now()
);
create table public.breakdowns (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (char_length(name) <= 200),
  shots int not null check (shots between 1 and 2000),
  dur real not null check (dur > 0 and dur <= 200),
  first_len real not null check (first_len >= 0 and first_len <= 200),
  list jsonb not null check (jsonb_typeof(list) = 'array' and pg_column_size(list) < 60000),
  created_at timestamptz not null default now()
);
create index on public.breakdowns (user_id, created_at desc);
create table public.access_codes (hash text primary key check (hash ~ '^[0-9a-f]{64}$'), max_uses int not null default 1 check (max_uses > 0));
create table public.code_uses (hash text not null references public.access_codes on delete cascade, user_id uuid not null references auth.users on delete cascade, used_at timestamptz not null default now(), primary key (hash, user_id));
create table public.code_attempts (user_id uuid not null references auth.users on delete cascade, at timestamptz not null default now());
create table public.ai_runs (id bigint generated always as identity primary key, user_id uuid not null references auth.users on delete cascade, kind text not null check (kind in ('hook', 'post', 'ideas')), at timestamptz not null default now());
create index on public.code_attempts (user_id, at);
create index on public.ai_runs (user_id, at);

alter table public.profiles enable row level security;
alter table public.breakdowns enable row level security;
alter table public.access_codes enable row level security;  -- без правил: з браузера не читається
alter table public.code_uses enable row level security;
alter table public.code_attempts enable row level security;
alter table public.ai_runs enable row level security;

revoke all on public.profiles, public.breakdowns, public.access_codes, public.code_uses, public.code_attempts, public.ai_runs from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (nick, in_rating) on public.profiles to authenticated; -- full_access змінити звідси не можна
grant select, delete on public.breakdowns to authenticated;
grant insert (name, shots, dur, first_len, list) on public.breakdowns to authenticated;

create policy "own profile read" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "own profile edit" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy "own breakdowns read" on public.breakdowns for select to authenticated using (user_id = (select auth.uid()));
create policy "own breakdowns add" on public.breakdowns for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own breakdowns delete" on public.breakdowns for delete to authenticated using (user_id = (select auth.uid()));

create function public.on_new_user() returns trigger language plpgsql security definer set search_path = '' as $$
begin insert into public.profiles (id) values (new.id); return new; end $$;
create trigger on_new_user after insert on auth.users for each row execute function public.on_new_user();

-- журнал для ліміту й рейтингу: видалення розбору не повертає спробу
create table public.breakdown_log (user_id uuid not null references auth.users on delete cascade, at timestamptz not null default now());
create index on public.breakdown_log (user_id, at);
alter table public.breakdown_log enable row level security;
revoke all on public.breakdown_log from anon, authenticated;

-- 3 розбори на місяць безкоштовно, з повним доступом до 30 на день
create function public.check_breakdown() returns trigger language plpgsql security definer set search_path = '' as $$
declare is_full boolean;
begin
  perform pg_advisory_xact_lock(hashtextextended(new.user_id::text, 1));
  select full_access or pro into is_full from public.profiles where id = new.user_id;
  if coalesce(is_full, false) then
    if (select count(*) from public.breakdown_log where user_id = new.user_id and at > now() - interval '1 day') >= 30 then raise exception 'daily_limit' using errcode = 'P0001'; end if;
  elsif (select count(*) from public.breakdown_log where user_id = new.user_id and at >= date_trunc('month', now())) >= 3 then raise exception 'monthly_limit' using errcode = 'P0001'; end if;
  insert into public.breakdown_log (user_id) values (new.user_id);
  return new;
end $$;
create trigger check_breakdown before insert on public.breakdowns for each row execute function public.check_breakdown();

create function public.my_status() returns json language sql stable security definer set search_path = '' as $$
  select json_build_object('nick', p.nick, 'in_rating', p.in_rating, 'full', p.full_access or p.pro, 'pro', p.pro,
    'used', (select count(*) from public.breakdown_log l where l.user_id = p.id and l.at >= date_trunc('month', now())))
  from public.profiles p where p.id = auth.uid() $$;

-- рейтинг місяця: лише нік і кількість, лише ті, хто погодився
create function public.rating() returns table (place bigint, nick text, total bigint, me boolean) language sql stable security definer set search_path = '' as $$
  select rank() over (order by count(*) desc), p.nick, count(*), p.id = auth.uid()
  from public.breakdown_log l join public.profiles p on p.id = l.user_id
  where p.in_rating and p.nick is not null and l.at >= date_trunc('month', now())
  group by p.id, p.nick order by count(*) desc, min(l.at) limit 50 $$;

create function public.redeem_code(code text) returns text language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); h text; m int;
begin
  if uid is null then return 'login'; end if;
  perform pg_advisory_xact_lock(hashtextextended(uid::text, 2));
  if (select count(*) from public.code_attempts where user_id = uid and at > now() - interval '1 hour') >= 10 then return 'wait'; end if;
  insert into public.code_attempts (user_id) values (uid);
  h := encode(sha256(convert_to(upper(btrim(code)), 'UTF8')), 'hex');
  select max_uses into m from public.access_codes where hash = h for update; -- блокує код, щоб два входи не взяли останню активацію
  if m is null then return 'wrong'; end if;
  if not exists (select 1 from public.code_uses where hash = h and user_id = uid) then
    if (select count(*) from public.code_uses where hash = h) >= m then return 'used'; end if;
    insert into public.code_uses (hash, user_id) values (h, uid);
  end if;
  update public.profiles set full_access = true where id = uid;
  return 'ok';
end $$;

-- ШІ за добу. Розбір хука: 3, з повним доступом 20. Пост для X: лише pro, 30. Ідеї під нішу: з повним доступом, 10. Викликає тільки серверна функція.
create function public.take_ai_run(p_user uuid, p_kind text) returns bigint language plpgsql security definer set search_path = '' as $$
declare lim int; rid bigint;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_user::text, 3));
  select case when p_kind = 'post' then (case when pro then 30 else -1 end) when p_kind = 'ideas' then (case when full_access or pro then 10 else -1 end) when full_access or pro then 20 else 3 end into lim from public.profiles where id = p_user;
  if lim = -1 then return -1; end if; -- тариф не дозволяє
  if lim is null or (select count(*) from public.ai_runs where user_id = p_user and kind = p_kind and at > now() - interval '1 day') >= lim then return null; end if;
  insert into public.ai_runs (user_id, kind) values (p_user, p_kind) returning id into rid; return rid;
end $$;
create function public.refund_ai_run(p_id bigint) returns void language sql security definer set search_path = '' as $$ delete from public.ai_runs where id = p_id $$;

revoke execute on function public.on_new_user(), public.check_breakdown(), public.my_status(), public.rating(), public.redeem_code(text), public.take_ai_run(uuid, text), public.refund_ai_run(bigint) from public, anon, authenticated;
grant execute on function public.my_status(), public.redeem_code(text) to authenticated;
grant execute on function public.rating() to anon, authenticated;
grant execute on function public.take_ai_run(uuid, text), public.refund_ai_run(bigint) to service_role;
