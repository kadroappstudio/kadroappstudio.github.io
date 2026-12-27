-- Basic: 100 ШІ-дій на місяць замість 60.
create or replace function public.ai_quota(p_user uuid) returns int language sql stable security definer set search_path = '' as $$
  select coalesce(ai_limit, case when pro then 200 when full_access then 100 else 3 end) from public.profiles where id = p_user $$;
