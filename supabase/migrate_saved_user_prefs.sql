-- Saved delivery addresses & payment method labels (no full card data; payments still via Moyasar).

create table if not exists public.saved_addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  label text,
  city text not null,
  district text not null default '',
  street text not null,
  building text not null default '',
  notes text not null default '',
  lat double precision,
  lng double precision,
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists saved_addresses_user_idx on public.saved_addresses (user_id);

drop trigger if exists saved_addresses_updated_at on public.saved_addresses;
create trigger saved_addresses_updated_at
  before update on public.saved_addresses
  for each row execute function public.set_updated_at();

alter table public.saved_addresses enable row level security;

drop policy if exists "saved_addresses_own_select" on public.saved_addresses;
create policy "saved_addresses_own_select"
  on public.saved_addresses for select
  using (auth.uid() = user_id);

drop policy if exists "saved_addresses_own_insert" on public.saved_addresses;
create policy "saved_addresses_own_insert"
  on public.saved_addresses for insert
  with check (auth.uid() = user_id);

drop policy if exists "saved_addresses_own_update" on public.saved_addresses;
create policy "saved_addresses_own_update"
  on public.saved_addresses for update
  using (auth.uid() = user_id);

drop policy if exists "saved_addresses_own_delete" on public.saved_addresses;
create policy "saved_addresses_own_delete"
  on public.saved_addresses for delete
  using (auth.uid() = user_id);

-- Non-PCI: user-facing label + method kind + optional last four digits they choose to store.
create table if not exists public.saved_payment_methods (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  label text not null,
  method_type text not null
    check (method_type in ('mada','visa_master','apple_pay','stc_pay','tamara','other')),
  last_four text
    check (last_four is null or (char_length(last_four) = 4 and last_four ~ '^[0-9]{4}$')),
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists saved_payment_methods_user_idx on public.saved_payment_methods (user_id);

drop trigger if exists saved_payment_methods_updated_at on public.saved_payment_methods;
create trigger saved_payment_methods_updated_at
  before update on public.saved_payment_methods
  for each row execute function public.set_updated_at();

alter table public.saved_payment_methods enable row level security;

drop policy if exists "saved_payment_methods_own_select" on public.saved_payment_methods;
create policy "saved_payment_methods_own_select"
  on public.saved_payment_methods for select
  using (auth.uid() = user_id);

drop policy if exists "saved_payment_methods_own_insert" on public.saved_payment_methods;
create policy "saved_payment_methods_own_insert"
  on public.saved_payment_methods for insert
  with check (auth.uid() = user_id);

drop policy if exists "saved_payment_methods_own_update" on public.saved_payment_methods;
create policy "saved_payment_methods_own_update"
  on public.saved_payment_methods for update
  using (auth.uid() = user_id);

drop policy if exists "saved_payment_methods_own_delete" on public.saved_payment_methods;
create policy "saved_payment_methods_own_delete"
  on public.saved_payment_methods for delete
  using (auth.uid() = user_id);
