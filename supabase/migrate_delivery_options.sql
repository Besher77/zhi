-- خيارات التوصيل: الأدمن يحدد المندوب/الوصف والرسوم؛ العميل يختار عند الدفع.

create table if not exists public.delivery_options (
  id uuid primary key default gen_random_uuid(),
  label_en text not null,
  label_ar text not null,
  fee_sar numeric(12, 2) not null check (fee_sar >= 0),
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists delivery_options_active_sort_idx
  on public.delivery_options (is_active, sort_order, id);

drop trigger if exists delivery_options_updated_at on public.delivery_options;
create trigger delivery_options_updated_at
  before update on public.delivery_options
  for each row execute function public.set_updated_at();

alter table public.delivery_options enable row level security;

drop policy if exists "delivery_options_public_read" on public.delivery_options;
create policy "delivery_options_public_read"
  on public.delivery_options for select
  using (is_active = true);

drop policy if exists "delivery_options_admin_all" on public.delivery_options;
create policy "delivery_options_admin_all"
  on public.delivery_options for all
  using (public.is_admin())
  with check (public.is_admin());
