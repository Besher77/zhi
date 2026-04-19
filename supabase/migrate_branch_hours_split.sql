-- Split branch opening hours: in-store vs online order acceptance (website/app).
-- Run after main schema. Keeps legacy `hours` in sync from `hours_branch` on write (app).

alter table public.branches
  add column if not exists hours_branch text;

alter table public.branches
  add column if not exists hours_orders text;

update public.branches
set
  hours_branch = case
    when hours_branch is null or btrim(hours_branch) = '' then hours
    else hours_branch
  end,
  hours_orders = case
    when hours_orders is null or btrim(hours_orders) = '' then hours
    else hours_orders
  end;

alter table public.branches alter column hours_branch set default '';
alter table public.branches alter column hours_orders set default '';

alter table public.branches
  alter column hours_branch set not null;

alter table public.branches
  alter column hours_orders set not null;
