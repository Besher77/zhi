-- تقييم لمرة واحدة لكل طلب مُسلَّم: مرتبط بالطلب وبكل بند (منتج)
-- نفّذ بعد schema.sql. الإدراج للعميل عبر الدالة submit_order_rating فقط.

create table if not exists public.order_ratings (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  overall_stars smallint not null check (overall_stars between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  constraint order_ratings_order_unique unique (order_id)
);

create index if not exists order_ratings_user_id_idx on public.order_ratings (user_id);

create table if not exists public.order_rating_items (
  order_rating_id uuid not null references public.order_ratings (id) on delete cascade,
  order_item_id uuid not null references public.order_items (id) on delete cascade,
  product_id bigint references public.products (id) on delete set null,
  stars smallint not null check (stars between 1 and 5),
  primary key (order_rating_id, order_item_id)
);

create index if not exists order_rating_items_product_id_idx
  on public.order_rating_items (product_id)
  where product_id is not null;

alter table public.order_ratings enable row level security;
alter table public.order_rating_items enable row level security;

drop policy if exists "order_ratings_select_owner_or_admin" on public.order_ratings;
create policy "order_ratings_select_owner_or_admin"
  on public.order_ratings for select
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "order_rating_items_select_owner_or_admin" on public.order_rating_items;
create policy "order_rating_items_select_owner_or_admin"
  on public.order_rating_items for select
  using (
    exists (
      select 1 from public.order_ratings r
      where r.id = order_rating_items.order_rating_id
        and (r.user_id = auth.uid() or public.is_admin())
    )
  );

-- لا نسمح بالإدراج المباشر من العميل؛ الدالة security definer أدناه فقط.

create or replace function public.submit_order_rating(
  p_order_id uuid,
  p_overall_stars smallint,
  p_comment text,
  p_items jsonb
) returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_rating_id uuid;
  v_line_count int;
  v_json_len int;
  v_inserted int;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = 'P0001';
  end if;
  if p_overall_stars is null or p_overall_stars < 1 or p_overall_stars > 5 then
    raise exception 'invalid_overall_stars' using errcode = 'P0001';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' then
    raise exception 'invalid_items' using errcode = 'P0001';
  end if;

  if not exists (
    select 1 from public.orders o
    where o.id = p_order_id
      and o.user_id = v_uid
      and o.status = 'delivered'::public.order_status
  ) then
    raise exception 'order_not_ratable' using errcode = 'P0001';
  end if;

  if exists (select 1 from public.order_ratings where order_id = p_order_id) then
    raise exception 'already_rated' using errcode = 'P0001';
  end if;

  select count(*)::int into v_line_count from public.order_items where order_id = p_order_id;
  select coalesce(jsonb_array_length(p_items), 0) into v_json_len;

  if v_line_count < 1 or v_json_len <> v_line_count then
    raise exception 'line_count_mismatch' using errcode = 'P0001';
  end if;

  if (
    select count(distinct x.order_item_id)
    from jsonb_to_recordset(p_items) as x(order_item_id uuid, stars smallint)
  ) <> v_line_count then
    raise exception 'duplicate_or_missing_lines' using errcode = 'P0001';
  end if;

  insert into public.order_ratings (order_id, user_id, overall_stars, comment)
  values (
    p_order_id,
    v_uid,
    p_overall_stars,
    nullif(trim(coalesce(p_comment, '')), '')
  )
  returning id into v_rating_id;

  insert into public.order_rating_items (
    order_rating_id,
    order_item_id,
    product_id,
    stars
  )
  select
    v_rating_id,
    oi.id,
    oi.product_id,
    x.stars
  from jsonb_to_recordset(p_items) as x(order_item_id uuid, stars smallint)
  inner join public.order_items oi
    on oi.id = x.order_item_id
    and oi.order_id = p_order_id
  where x.stars between 1 and 5;

  get diagnostics v_inserted = row_count;

  if v_inserted <> v_line_count then
    delete from public.order_ratings where id = v_rating_id;
    raise exception 'rating_lines_failed' using errcode = 'P0001';
  end if;

  return v_rating_id;
end;
$$;

revoke all on function public.submit_order_rating(uuid, smallint, text, jsonb) from public;
grant execute on function public.submit_order_rating(uuid, smallint, text, jsonb) to authenticated;
