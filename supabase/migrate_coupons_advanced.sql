-- ترقية الكوبونات: جمهور (الكل / مستخدم محدد)، حد أدنى للسلة، سقف خصم للنسبة، حد استخدام لكل مستخدم، تحديث RLS، وزيادةعداد الاستخدام عند الطلب

do $$ begin
  create type public.coupon_audience as enum ('all', 'user');
exception when duplicate_object then null; end $$;

alter table public.coupons add column if not exists max_uses_per_user int;
alter table public.coupons add column if not exists audience public.coupon_audience not null default 'all';
alter table public.coupons add column if not exists allowed_user_id uuid references auth.users (id) on delete cascade;
alter table public.coupons add column if not exists min_subtotal numeric(12, 2);
alter table public.coupons add column if not exists max_discount_amount numeric(12, 2);

update public.coupons set allowed_user_id = null where audience = 'all';

alter table public.coupons drop constraint if exists coupons_audience_user_ck;
alter table public.coupons add constraint coupons_audience_user_ck check (
  (audience = 'all' and allowed_user_id is null)
  or (audience = 'user' and allowed_user_id is not null)
);

alter table public.coupons drop constraint if exists coupons_percent_cap_ck;
alter table public.coupons add constraint coupons_percent_cap_ck check (
  discount_type <> 'percent' or discount <= 100
);

alter table public.coupons drop constraint if exists coupons_min_subtotal_ck;
alter table public.coupons add constraint coupons_min_subtotal_ck check (
  min_subtotal is null or min_subtotal >= 0
);

alter table public.coupons drop constraint if exists coupons_max_cap_ck;
alter table public.coupons add constraint coupons_max_cap_ck check (
  max_discount_amount is null or max_discount_amount >= 0
);

drop policy if exists "coupons_public_read" on public.coupons;
create policy "coupons_public_read"
  on public.coupons for select
  using (
    is_active = true
    and (valid_from is null or valid_from <= now())
    and (valid_until is null or valid_until >= now())
    and (
      audience = 'all'
      or (audience = 'user' and allowed_user_id = auth.uid())
    )
  );

create or replace function public.bump_coupon_uses()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.coupon_code is not null and new.coupon_code <> '' then
    update public.coupons
    set uses_count = uses_count + 1
    where code = new.coupon_code;
  end if;
  return new;
end;
$$;

drop trigger if exists orders_bump_coupon_uses on public.orders;
create trigger orders_bump_coupon_uses
  after insert on public.orders
  for each row execute function public.bump_coupon_uses();
