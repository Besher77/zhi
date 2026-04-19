-- تشغيل هذا الملف مرة واحدة بعد: وجود جدول categories + بيانات/فئات بالـ slug الصحيح.
-- إذا ظهر خطأ أن category_id غير موجود، نفّذ أولاً: fix_products_category_id.sql

alter table public.products
  add column if not exists category_id bigint references public.categories (id) on delete restrict;

update public.products p
set category_id = c.id
from public.categories c
where p.category_id is null
  and exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'products' and column_name = 'category'
  )
  and c.slug = trim(both from p.category::text);

do $$
begin
  if not exists (select 1 from public.products where category_id is null limit 1) then
    alter table public.products alter column category_id set not null;
  end if;
end $$;

alter table public.products
  drop column if exists category;

drop type if exists public.product_category;
