import type { Database } from "@/types/supabase";

export interface ProductCategoryInfo {
  id: number;
  slug: string;
  nameEn: string;
  nameAr: string;
}

export interface Product {
  id: number;
  nameEn: string;
  nameAr: string;
  descEn: string;
  descAr: string;
  price: number;
  image: string;
  images: string[];
  discount?: number;
  category: ProductCategoryInfo;
  categoryId: number;
  origin?: string;
  weight?: string;
  roast?: string;
  isActive: boolean;
  sortOrder: number;
}

type ProductRow = Database["public"]["Tables"]["products"]["Row"];

type CategoryEmbed = {
  id: number;
  slug: string;
  name_en: string;
  name_ar: string;
};

export type ProductQueryRow = ProductRow & {
  category?: CategoryEmbed | CategoryEmbed[] | null;
};

function parseImages(raw: ProductRow["images"]): string[] {
  if (!raw || !Array.isArray(raw)) return [];
  return raw.filter((u): u is string => typeof u === "string" && u.length > 0);
}

function toNum(v: string | number | null | undefined): number {
  if (v == null) return 0;
  return typeof v === "number" ? v : parseFloat(v);
}

function pickCategory(row: ProductQueryRow): ProductCategoryInfo {
  const raw = row.category;
  const c = Array.isArray(raw) ? raw[0] : raw;
  if (!c) {
    return {
      id: row.category_id,
      slug: "",
      nameEn: "",
      nameAr: "",
    };
  }
  return {
    id: c.id,
    slug: c.slug,
    nameEn: c.name_en,
    nameAr: c.name_ar,
  };
}

export function mapDbProductToProduct(row: ProductQueryRow): Product {
  const gallery = parseImages(row.images);
  const main = row.image_url?.trim() || gallery[0] || "";
  const imgs = gallery.length ? gallery : main ? [main] : [];

  const disc = row.discount_percent != null ? toNum(row.discount_percent) : undefined;
  const cat = pickCategory(row);

  return {
    id: Number(row.id),
    nameEn: row.name_en,
    nameAr: row.name_ar,
    descEn: row.desc_en ?? "",
    descAr: row.desc_ar ?? "",
    price: toNum(row.price),
    image: main,
    images: imgs,
    discount: disc != null && disc > 0 ? disc : undefined,
    category: cat,
    categoryId: row.category_id,
    origin: row.origin ?? undefined,
    weight: row.weight ?? undefined,
    roast: row.roast ?? undefined,
    isActive: row.is_active,
    sortOrder: row.sort_order,
  };
}
