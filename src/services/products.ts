import { getSupabaseClient } from "@/lib/supabase";
import {
  mapDbProductToProduct,
  type Product,
  type ProductQueryRow,
} from "@/lib/products";
import type { Database } from "@/types/supabase";

type ProductInsert = Database["public"]["Tables"]["products"]["Insert"];
type ProductUpdate = Database["public"]["Tables"]["products"]["Update"];

const PRODUCT_SELECT = `
  *,
  category:categories (
    id,
    slug,
    name_en,
    name_ar
  )
`;

function normalizeInsert(body: ProductUpsertBody): ProductInsert {
  const imgs = body.images.filter(Boolean);
  const imageUrl = (body.image_url.trim() || imgs[0] || "").trim();
  if (!imageUrl) {
    throw new Error("At least one product image is required.");
  }
  const gallery = imgs.length ? imgs : [imageUrl];
  return {
    name_en: body.name_en.trim(),
    name_ar: body.name_ar.trim(),
    desc_en: body.desc_en.trim(),
    desc_ar: body.desc_ar.trim(),
    price: body.price,
    image_url: imageUrl,
    images: gallery,
    discount_percent:
      body.discount_percent != null && body.discount_percent > 0
        ? body.discount_percent
        : null,
    category_id: body.category_id,
    origin: body.origin?.trim() || null,
    weight: body.weight?.trim() || null,
    roast: body.roast?.trim() || null,
    is_active: body.is_active,
    sort_order: body.sort_order,
  };
}

export interface ProductUpsertBody {
  name_en: string;
  name_ar: string;
  desc_en: string;
  desc_ar: string;
  price: number;
  image_url: string;
  images: string[];
  discount_percent: number | null;
  category_id: number;
  origin?: string;
  weight?: string;
  roast?: string;
  is_active: boolean;
  sort_order: number;
}

export async function fetchProductsByIds(ids: number[]): Promise<Product[]> {
  const uniq = [...new Set(ids)].filter((id) => Number.isFinite(id));
  if (!uniq.length) return [];
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .in("id", uniq);

  if (error) throw error;
  return (data ?? []).map((row) => mapDbProductToProduct(row as ProductQueryRow));
}

/** Storefront catalog for all active products (ordered for display). */
export async function fetchActiveProductsStorefront(): Promise<Product[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) => mapDbProductToProduct(row as ProductQueryRow));
}

export async function fetchAllProductsAdmin(): Promise<Product[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  if (error) throw error;
  return (data ?? []).map(row => mapDbProductToProduct(row as ProductQueryRow));
}

export async function createProduct(body: ProductUpsertBody): Promise<Product> {
  const supabase = getSupabaseClient();
  const row = normalizeInsert(body);
  const { data, error } = await supabase
    .from("products")
    .insert(row)
    .select(PRODUCT_SELECT)
    .single();

  if (error) throw error;
  return mapDbProductToProduct(data as ProductQueryRow);
}

export async function updateProduct(
  id: number,
  body: ProductUpsertBody,
): Promise<Product> {
  const supabase = getSupabaseClient();
  const patch: ProductUpdate = normalizeInsert(body);
  const { data, error } = await supabase
    .from("products")
    .update(patch)
    .eq("id", id)
    .select(PRODUCT_SELECT)
    .single();

  if (error) throw error;
  return mapDbProductToProduct(data as ProductQueryRow);
}

export async function deleteProduct(id: number): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) throw error;
}

export function productToUpsertBody(p: Product): ProductUpsertBody {
  return {
    name_en: p.nameEn,
    name_ar: p.nameAr,
    desc_en: p.descEn,
    desc_ar: p.descAr,
    price: p.price,
    image_url: p.image,
    images: [...p.images],
    discount_percent: p.discount ?? null,
    category_id: p.categoryId,
    origin: p.origin,
    weight: p.weight,
    roast: p.roast,
    is_active: p.isActive,
    sort_order: p.sortOrder,
  };
}
