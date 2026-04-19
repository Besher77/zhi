-- تقييمات عامة للعرض في المتجر (بدون كشف بيانات المستخدم)
-- نفّذ بعد migrate_order_ratings.sql

create or replace function public.get_products_rating_stats(p_ids bigint[])
returns table (
  product_id bigint,
  avg_stars numeric,
  rating_count bigint
)
language sql
stable
security definer
set search_path = public
as $$
  select
    ori.product_id,
    round(avg(ori.stars)::numeric, 2) as avg_stars,
    count(*)::bigint as rating_count
  from public.order_rating_items ori
  where ori.product_id is not null
    and ori.product_id = any(p_ids)
  group by ori.product_id;
$$;

create or replace function public.get_product_rating_recent(
  p_product_id bigint,
  p_limit int default 15
)
returns table (
  stars smallint,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = public
as $$
  select ori.stars, r.created_at
  from public.order_rating_items ori
  inner join public.order_ratings r on r.id = ori.order_rating_id
  where ori.product_id = p_product_id
  order by r.created_at desc
  limit least(greatest(coalesce(p_limit, 15), 1), 50);
$$;

revoke all on function public.get_products_rating_stats(bigint[]) from public;
revoke all on function public.get_product_rating_recent(bigint, int) from public;
grant execute on function public.get_products_rating_stats(bigint[]) to anon, authenticated;
grant execute on function public.get_product_rating_recent(bigint, int) to anon, authenticated;
