-- شغّل هذا الملف مرة واحدة في SQL Editor إذا ظهر:
--   ERROR: column "category_id" does not exist
-- السبب: جدول products أُنشئ من نسخة قديمة من المخطط (بدون عمود category_id).

alter table public.products
  add column if not exists category_id bigint references public.categories (id) on delete restrict;

-- إن وُجد عمود قديم اسمه category (enum أو نص)، اربطه بصف في categories حسب slug
do $$
begin
  if exists (
    select 1 from information_schema.columns
    where table_schema = 'public' and table_name = 'products' and column_name = 'category'
  ) then
    update public.products p
    set category_id = c.id
    from public.categories c
    where p.category_id is null
      and c.slug = trim(both from p.category::text);
  end if;
end $$;

-- اجعل العمود إلزامياً فقط إذا لم يبقَ أي صف بدون تصنيف
do $$
begin
  if not exists (select 1 from public.products where category_id is null limit 1) then
    alter table public.products alter column category_id set not null;
  end if;
end $$;

create index if not exists products_category_id_idx on public.products (category_id);

-- بعد التأكد أن كل المنتجات لها category_id، يمكنك لاحقاً (اختياري):
-- alter table public.products drop column if exists category;
-- drop type if exists public.product_category;
