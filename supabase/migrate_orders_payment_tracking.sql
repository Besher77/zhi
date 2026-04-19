-- تتبع دفع Moyasar: معرّف العملية + حالة الدفع (paid / pending / failed)

alter table public.orders add column if not exists moyasar_payment_id text;
alter table public.orders add column if not exists payment_status text not null default 'pending';

alter table public.orders drop constraint if exists orders_payment_status_ck;
alter table public.orders add constraint orders_payment_status_ck check (
  payment_status in ('pending', 'paid', 'failed')
);

create index if not exists orders_moyasar_payment_id_idx
  on public.orders (moyasar_payment_id)
  where moyasar_payment_id is not null;
