-- تشغيل مرة واحدة على قاعدة قائمة لإضافة سلة المستخدم + سياسة قراءة المنتجات داخل السلة

create table if not exists public.cart_items (
  user_id uuid not null references auth.users on delete cascade,
  product_id bigint not null references public.products on delete cascade,
  quantity int not null check (quantity > 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, product_id)
);

create index if not exists cart_items_user_id_idx on public.cart_items (user_id);

drop trigger if exists cart_items_set_updated_at on public.cart_items;
create trigger cart_items_set_updated_at
  before update on public.cart_items
  for each row execute function public.set_updated_at();

alter table public.cart_items enable row level security;

drop policy if exists "cart_items_select_own" on public.cart_items;
create policy "cart_items_select_own"
  on public.cart_items for select
  using (auth.uid() = user_id);

drop policy if exists "cart_items_insert_own" on public.cart_items;
create policy "cart_items_insert_own"
  on public.cart_items for insert
  with check (auth.uid() = user_id);

drop policy if exists "cart_items_update_own" on public.cart_items;
create policy "cart_items_update_own"
  on public.cart_items for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "cart_items_delete_own" on public.cart_items;
create policy "cart_items_delete_own"
  on public.cart_items for delete
  using (auth.uid() = user_id);

drop policy if exists "products_select_in_own_cart" on public.products;
create policy "products_select_in_own_cart"
  on public.products for select
  using (
    exists (
      select 1 from public.cart_items c
      where c.product_id = products.id and c.user_id = auth.uid()
    )
  );
