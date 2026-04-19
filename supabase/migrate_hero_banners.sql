-- Hero banners: dynamic slides (image or video), i18n titles, CTA link, video loop flag.

create table if not exists public.hero_banners (
  id uuid primary key default gen_random_uuid(),
  sort_order int not null default 0,
  is_active boolean not null default true,
  media_type text not null check (media_type in ('image', 'video')),
  media_url text not null,
  title_en text not null,
  title_ar text not null,
  description_en text not null default '',
  description_ar text not null default '',
  link_url text not null default '#best-selling',
  cta_label_en text not null default '',
  cta_label_ar text not null default '',
  video_loop boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists hero_banners_active_sort_idx
  on public.hero_banners (is_active, sort_order, id);

drop trigger if exists hero_banners_updated_at on public.hero_banners;
create trigger hero_banners_updated_at
  before update on public.hero_banners
  for each row execute function public.set_updated_at();

alter table public.hero_banners enable row level security;

drop policy if exists "hero_banners_public_read" on public.hero_banners;
create policy "hero_banners_public_read"
  on public.hero_banners for select
  using (is_active = true);

drop policy if exists "hero_banners_admin_all" on public.hero_banners;
create policy "hero_banners_admin_all"
  on public.hero_banners for all
  using (public.is_admin())
  with check (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'hero-media',
  'hero-media',
  true,
  52428800,
  array['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm']::text[]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "hero_media_public_read" on storage.objects;
create policy "hero_media_public_read"
  on storage.objects for select
  using (bucket_id = 'hero-media');

drop policy if exists "hero_media_admin_insert" on storage.objects;
create policy "hero_media_admin_insert"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'hero-media' and public.is_admin());

drop policy if exists "hero_media_admin_update" on storage.objects;
create policy "hero_media_admin_update"
  on storage.objects for update to authenticated
  using (bucket_id = 'hero-media' and public.is_admin())
  with check (bucket_id = 'hero-media' and public.is_admin());

drop policy if exists "hero_media_admin_delete" on storage.objects;
create policy "hero_media_admin_delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'hero-media' and public.is_admin());
