-- ربط المنتجات بالفروع (قائمة بيضاء): دوال ومخزون فقط عبر branch_products

create table if not exists public.branch_products (
  branch_id text not null references public.branches (id) on delete cascade,
  product_id bigint not null references public.products (id) on delete cascade,
  is_available boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  primary key (branch_id, product_id)
);

create index if not exists branch_products_branch_available_idx
  on public.branch_products (branch_id)
  where is_available = true;

create index if not exists branch_products_product_idx
  on public.branch_products (product_id);

alter table public.branch_products enable row level security;

drop policy if exists "branch_products_select" on public.branch_products;
create policy "branch_products_select"
  on public.branch_products for select
  using (
    public.is_admin()
    or (
      is_available = true
      and exists (
        select 1 from public.branches b
        where b.id = branch_products.branch_id and b.is_active = true
      )
    )
  );

drop policy if exists "branch_products_write_admin" on public.branch_products;
create policy "branch_products_write_admin"
  on public.branch_products for all
  using (public.is_admin())
  with check (public.is_admin());

-- بيانات أولية: كل المنتجات النشطة × كل الفروع النشطة
insert into public.branch_products (branch_id, product_id, is_available, sort_order)
select b.id, p.id, true, p.sort_order
from public.branches b
cross join public.products p
where b.is_active = true and p.is_active = true
on conflict (branch_id, product_id) do nothing;

-- منتج جديد: يضاف تلقائياً لجميع الفروع النشطة
create or replace function public.seed_branch_products_for_new_product()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.is_active then
    insert into public.branch_products (branch_id, product_id, is_available, sort_order)
    select b.id, new.id, true, new.sort_order
    from public.branches b
    where b.is_active = true
    on conflict (branch_id, product_id) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists products_seed_branch_products on public.products;
create trigger products_seed_branch_products
  after insert on public.products
  for each row execute function public.seed_branch_products_for_new_product();

-- فرع جديد: يستورد كل المنتجات النشطة
create or replace function public.seed_branch_products_for_new_branch()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.is_active then
    insert into public.branch_products (branch_id, product_id, is_available, sort_order)
    select new.id, p.id, true, p.sort_order
    from public.products p
    where p.is_active = true
    on conflict (branch_id, product_id) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists branches_seed_branch_products on public.branches;
create trigger branches_seed_branch_products
  after insert on public.branches
  for each row execute function public.seed_branch_products_for_new_branch();
