import { getSupabaseClient } from "@/lib/supabase";
import type { Database } from "@/types/supabase";

export type CategoryRow = Database["public"]["Tables"]["categories"]["Row"];
export type CategoryInsert = Database["public"]["Tables"]["categories"]["Insert"];
export type CategoryUpdate = Database["public"]["Tables"]["categories"]["Update"];

export interface Category {
  id: number;
  slug: string;
  nameEn: string;
  nameAr: string;
  sortOrder: number;
  isActive: boolean;
}

function mapRow(r: CategoryRow): Category {
  return {
    id: r.id,
    slug: r.slug,
    nameEn: r.name_en,
    nameAr: r.name_ar,
    sortOrder: r.sort_order,
    isActive: r.is_active,
  };
}

export async function fetchActiveCategories(): Promise<Category[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  if (error) throw error;
  return (data ?? []).map(mapRow);
}

export async function fetchAllCategoriesAdmin(): Promise<Category[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  if (error) throw error;
  return (data ?? []).map(mapRow);
}

export async function createCategory(body: CategoryInsert): Promise<Category> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("categories")
    .insert({
      slug: body.slug.trim().toLowerCase().replace(/\s+/g, "-"),
      name_en: body.name_en.trim(),
      name_ar: body.name_ar.trim(),
      sort_order: body.sort_order ?? 0,
      is_active: body.is_active ?? true,
    })
    .select("*")
    .single();

  if (error) throw error;
  return mapRow(data);
}

export async function updateCategory(
  id: number,
  patch: CategoryUpdate,
): Promise<Category> {
  const supabase = getSupabaseClient();
  const row: CategoryUpdate = { ...patch };
  if (typeof row.slug === "string") {
    row.slug = row.slug.trim().toLowerCase().replace(/\s+/g, "-");
  }
  if (typeof row.name_en === "string") row.name_en = row.name_en.trim();
  if (typeof row.name_ar === "string") row.name_ar = row.name_ar.trim();

  const { data, error } = await supabase
    .from("categories")
    .update(row)
    .eq("id", id)
    .select("*")
    .single();

  if (error) throw error;
  return mapRow(data);
}

export async function deleteCategory(id: number): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) throw error;
}
