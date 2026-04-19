-- Blocked users + admin profile edit.
-- Run after: migrate_admin_users_rpc.sql (and ideally migrate_saved_user_prefs.sql for address/payment RLS).
-- Edge function: deploy admin-user-create (see supabase/functions/admin-user-create) and set verify_jwt in dashboard if needed.
-- Blocks checkout/cart/orders (not public product browse). Admins are never blocked via RPC.

alter table public.profiles
  add column if not exists is_blocked boolean not null default false;

create or replace function public.current_profile_is_blocked()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select p.is_blocked from public.profiles p where p.id = auth.uid()),
    false
  );
$$;

-- Profiles: blocked users cannot update their own row
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update
  using (auth.uid() = id and not is_blocked);

-- Cart
drop policy if exists "cart_items_select_own" on public.cart_items;
create policy "cart_items_select_own"
  on public.cart_items for select
  using (
    auth.uid() = user_id
    and not public.current_profile_is_blocked()
  );

drop policy if exists "cart_items_insert_own" on public.cart_items;
create policy "cart_items_insert_own"
  on public.cart_items for insert
  with check (
    auth.uid() = user_id
    and not public.current_profile_is_blocked()
  );

drop policy if exists "cart_items_update_own" on public.cart_items;
create policy "cart_items_update_own"
  on public.cart_items for update
  using (
    auth.uid() = user_id
    and not public.current_profile_is_blocked()
  )
  with check (
    auth.uid() = user_id
    and not public.current_profile_is_blocked()
  );

drop policy if exists "cart_items_delete_own" on public.cart_items;
create policy "cart_items_delete_own"
  on public.cart_items for delete
  using (
    auth.uid() = user_id
    and not public.current_profile_is_blocked()
  );

drop policy if exists "products_select_in_own_cart" on public.products;
create policy "products_select_in_own_cart"
  on public.products for select
  using (
    exists (
      select 1 from public.cart_items c
      where c.product_id = products.id
        and c.user_id = auth.uid()
        and not public.current_profile_is_blocked()
    )
  );

-- Coupons (user-targeted)
drop policy if exists "coupons_public_read" on public.coupons;
create policy "coupons_public_read"
  on public.coupons for select
  using (
    is_active = true
    and (valid_from is null or valid_from <= now())
    and (valid_until is null or valid_until >= now())
    and (
      audience = 'all'
      or (
        audience = 'user'
        and allowed_user_id = auth.uid()
        and not public.current_profile_is_blocked()
      )
    )
  );

-- Orders
drop policy if exists "orders_select_own_or_admin" on public.orders;
create policy "orders_select_own_or_admin"
  on public.orders for select
  using (
    public.is_admin()
    or (
      user_id = auth.uid()
      and not public.current_profile_is_blocked()
    )
  );

drop policy if exists "orders_insert_authenticated" on public.orders;
create policy "orders_insert_authenticated"
  on public.orders for insert to authenticated
  with check (
    not public.current_profile_is_blocked()
    and (user_id = auth.uid() or user_id is null)
  );

drop policy if exists "order_items_insert" on public.order_items;
create policy "order_items_insert"
  on public.order_items for insert
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_items.order_id
        and (
          public.is_admin()
          or (
            o.user_id = auth.uid()
            and not public.current_profile_is_blocked()
          )
          or o.user_id is null
        )
    )
  );

-- Saved addresses / payment methods (only if those migrations ran)
do $pol$
begin
  if to_regclass('public.saved_addresses') is not null then
    execute $sa$
      drop policy if exists "saved_addresses_own_select" on public.saved_addresses;
      create policy "saved_addresses_own_select"
        on public.saved_addresses for select
        using (auth.uid() = user_id and not public.current_profile_is_blocked());
      drop policy if exists "saved_addresses_own_insert" on public.saved_addresses;
      create policy "saved_addresses_own_insert"
        on public.saved_addresses for insert
        with check (auth.uid() = user_id and not public.current_profile_is_blocked());
      drop policy if exists "saved_addresses_own_update" on public.saved_addresses;
      create policy "saved_addresses_own_update"
        on public.saved_addresses for update
        using (auth.uid() = user_id and not public.current_profile_is_blocked());
      drop policy if exists "saved_addresses_own_delete" on public.saved_addresses;
      create policy "saved_addresses_own_delete"
        on public.saved_addresses for delete
        using (auth.uid() = user_id and not public.current_profile_is_blocked());
    $sa$;
  end if;
  if to_regclass('public.saved_payment_methods') is not null then
    execute $sp$
      drop policy if exists "saved_payment_methods_own_select" on public.saved_payment_methods;
      create policy "saved_payment_methods_own_select"
        on public.saved_payment_methods for select
        using (auth.uid() = user_id and not public.current_profile_is_blocked());
      drop policy if exists "saved_payment_methods_own_insert" on public.saved_payment_methods;
      create policy "saved_payment_methods_own_insert"
        on public.saved_payment_methods for insert
        with check (auth.uid() = user_id and not public.current_profile_is_blocked());
      drop policy if exists "saved_payment_methods_own_update" on public.saved_payment_methods;
      create policy "saved_payment_methods_own_update"
        on public.saved_payment_methods for update
        using (auth.uid() = user_id and not public.current_profile_is_blocked());
      drop policy if exists "saved_payment_methods_own_delete" on public.saved_payment_methods;
      create policy "saved_payment_methods_own_delete"
        on public.saved_payment_methods for delete
        using (auth.uid() = user_id and not public.current_profile_is_blocked());
    $sp$;
  end if;
end
$pol$;

-- Admin list users (add is_blocked). Return type changed — must drop first (42P13).
drop function if exists public.admin_list_users();

create function public.admin_list_users()
returns table (
  id uuid,
  email text,
  full_name text,
  role public.user_role,
  is_blocked boolean,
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
    p.is_blocked,
    coalesce(p.orders_count, 0)::int,
    p.created_at
  from public.profiles p
  join auth.users au on au.id = p.id
  order by p.created_at desc;
end;
$$;

grant execute on function public.admin_list_users() to authenticated;

create or replace function public.admin_set_user_blocked(
  target_id uuid,
  blocked boolean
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
    raise exception 'cannot change own block status';
  end if;
  if exists (select 1 from public.profiles where id = target_id and role = 'admin') then
    raise exception 'cannot block admin user';
  end if;
  update public.profiles
  set is_blocked = blocked
  where id = target_id;
  if not found then
    raise exception 'user not found';
  end if;
end;
$$;

grant execute on function public.admin_set_user_blocked(uuid, boolean) to authenticated;

create or replace function public.admin_update_user_profile(
  target_id uuid,
  new_full_name text
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v text;
begin
  if not public.is_admin() then
    raise exception 'forbidden';
  end if;
  v := nullif(trim(coalesce(new_full_name, '')), '');
  update public.profiles
  set full_name = v
  where id = target_id;
  if not found then
    raise exception 'user not found';
  end if;
end;
$$;

grant execute on function public.admin_update_user_profile(uuid, text) to authenticated;
