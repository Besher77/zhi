import { getSupabaseClient } from "@/lib/supabase";
import type { HeroBanner, HeroBannerInput, HeroMediaType } from "@/types/hero-banner";

function mapRow(r: {
  id: string;
  sort_order: number;
  is_active: boolean;
  media_type: string;
  media_url: string;
  title_en: string;
  title_ar: string;
  description_en: string;
  description_ar: string;
  link_url: string;
  cta_label_en: string;
  cta_label_ar: string;
  video_loop: boolean;
}): HeroBanner {
  return {
    id: r.id,
    sortOrder: r.sort_order,
    isActive: r.is_active,
    mediaType: r.media_type as HeroMediaType,
    mediaUrl: r.media_url,
    titleEn: r.title_en,
    titleAr: r.title_ar,
    descriptionEn: r.description_en,
    descriptionAr: r.description_ar,
    linkUrl: r.link_url,
    ctaLabelEn: r.cta_label_en,
    ctaLabelAr: r.cta_label_ar,
    videoLoop: r.video_loop,
  };
}

export async function fetchActiveHeroBanners(): Promise<HeroBanner[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("hero_banners")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapRow);
}

export async function fetchAllHeroBannersAdmin(): Promise<HeroBanner[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("hero_banners")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapRow);
}

export async function createHeroBanner(
  body: HeroBannerInput,
): Promise<HeroBanner> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("hero_banners")
    .insert(body)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapRow(data);
}

export async function updateHeroBanner(
  id: string,
  body: Partial<HeroBannerInput>,
): Promise<HeroBanner> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("hero_banners")
    .update(body)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapRow(data);
}

export async function deleteHeroBanner(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from("hero_banners").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

const TMP_SORT = 9_000_000;

export async function swapHeroBannerSort(
  aId: string,
  aOrder: number,
  bId: string,
  bOrder: number,
): Promise<void> {
  const supabase = getSupabaseClient();
  const { error: e1 } = await supabase
    .from("hero_banners")
    .update({ sort_order: TMP_SORT })
    .eq("id", aId);
  if (e1) throw new Error(e1.message);
  const { error: e2 } = await supabase
    .from("hero_banners")
    .update({ sort_order: aOrder })
    .eq("id", bId);
  if (e2) throw new Error(e2.message);
  const { error: e3 } = await supabase
    .from("hero_banners")
    .update({ sort_order: bOrder })
    .eq("id", aId);
  if (e3) throw new Error(e3.message);
}
