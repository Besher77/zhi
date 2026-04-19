import { getSupabaseClient } from "@/lib/supabase";
import type { PostgrestError } from "@supabase/supabase-js";

/** الدالة غير موجودة في المشروع (لم يُنفَّذ الـ migration) أو غير مُعرَّفة في PostgREST */
function isRatingsRpcUnavailable(error: PostgrestError): boolean {
  const code = error.code ?? "";
  const msg = (error.message ?? "").toLowerCase();
  return (
    code === "PGRST202" ||
    code === "42883" ||
    msg.includes("does not exist") ||
    msg.includes("could not find") ||
    msg.includes("404") ||
    msg.includes("could not find the function")
  );
}

export type ProductRatingStat = {
  productId: number;
  avgStars: number;
  ratingCount: number;
};

export type ProductRatingRecentRow = {
  stars: number;
  createdAt: string;
};

export async function fetchProductsRatingStats(
  productIds: number[],
): Promise<Map<number, ProductRatingStat>> {
  const map = new Map<number, ProductRatingStat>();
  const uniq = [...new Set(productIds.filter((id) => Number.isFinite(id)))];
  if (!uniq.length) return map;

  const supabase = getSupabaseClient();
  const { data, error } = await supabase.rpc("get_products_rating_stats", {
    p_ids: uniq,
  });

  if (error) {
    if (isRatingsRpcUnavailable(error)) {
      if (import.meta.env.DEV) {
        console.warn(
          "[ratings] get_products_rating_stats missing — run supabase/migrate_product_public_ratings.sql",
          error.message,
        );
      }
      return map;
    }
    throw error;
  }
  for (const row of data ?? []) {
    const rec = row as {
      product_id: number;
      avg_stars: number;
      rating_count: number;
    };
    map.set(Number(rec.product_id), {
      productId: Number(rec.product_id),
      avgStars: Number(rec.avg_stars),
      ratingCount: Number(rec.rating_count),
    });
  }
  return map;
}

export async function fetchProductRatingRecent(
  productId: number,
  limit = 15,
): Promise<ProductRatingRecentRow[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.rpc("get_product_rating_recent", {
    p_product_id: productId,
    p_limit: limit,
  });

  if (error) {
    if (isRatingsRpcUnavailable(error)) {
      if (import.meta.env.DEV) {
        console.warn(
          "[ratings] get_product_rating_recent missing — run supabase/migrate_product_public_ratings.sql",
          error.message,
        );
      }
      return [];
    }
    throw error;
  }
  return (data ?? []).map((r: { stars: number; created_at: string }) => ({
    stars: Number(r.stars),
    createdAt: r.created_at,
  }));
}
