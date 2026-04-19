-- Admin-only RPCs: list users (with email from auth), update role, delete auth user.

create or replace function public.admin_list_users()
returns table (
  id uuid,
  email text,
  full_name text,
  role public.user_role,
  orders_count int,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden';
  end if;
  return query
  select
    p.id,
    coalesce(au.email::text, '') as email,
    p.full_name,
    p.role,
    coalesce(p.orders_count, 0)::int,
    p.created_at
  from public.profiles p
  join auth.users au on au.id = p.id
  order by p.created_at desc;
end;
$$;

grant execute on function public.admin_list_users() to authenticated;

create or replace function public.admin_update_user_role(
  target_id uuid,
  new_role public.user_role
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden';
  end if;
  if target_id = auth.uid() then
    raise exception 'cannot change own role';
  end if;
  update public.profiles
  set role = new_role
  where id = target_id;
  if not found then
    raise exception 'user not found';
  end if;
end;
$$;

grant execute on function public.admin_update_user_role(uuid, public.user_role) to authenticated;

create or replace function public.admin_delete_user(target_id uuid)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public.is_admin() then
    raise exception 'forbidden';
  end if;
  if target_id = auth.uid() then
    raise exception 'cannot delete self';
  end if;
  if exists (select 1 from public.profiles where id = target_id and role = 'admin') then
    raise exception 'cannot delete admin user';
  end if;
  delete from auth.users where id = target_id;
end;
$$;

grant execute on function public.admin_delete_user(uuid) to authenticated;
