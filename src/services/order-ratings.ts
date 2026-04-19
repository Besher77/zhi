import { getSupabaseClient } from "@/lib/supabase";

export type OrderRatingDetail = {
  id: string;
  overallStars: number;
  comment: string | null;
  createdAt: string;
  byProduct: {
    orderItemId: string;
    productId: number | null;
    stars: number;
  }[];
};

export async function fetchOrderRating(
  orderId: string,
): Promise<OrderRatingDetail | null> {
  const supabase = getSupabaseClient();
  const { data: row, error } = await supabase
    .from("order_ratings")
    .select("id, overall_stars, comment, created_at")
    .eq("order_id", orderId)
    .maybeSingle();

  if (error) throw error;
  if (!row) return null;

  const { data: lines, error: le } = await supabase
    .from("order_rating_items")
    .select("order_item_id, product_id, stars")
    .eq("order_rating_id", row.id);

  if (le) throw le;

  return {
    id: row.id,
    overallStars: row.overall_stars,
    comment: row.comment,
    createdAt: row.created_at,
    byProduct: (lines ?? []).map((l) => ({
      orderItemId: l.order_item_id,
      productId: l.product_id,
      stars: l.stars,
    })),
  };
}

export async function submitOrderRating(params: {
  orderId: string;
  overallStars: number;
  comment: string;
  lines: { orderItemId: string; stars: number }[];
}): Promise<void> {
  const supabase = getSupabaseClient();
  const p_items = params.lines.map((l) => ({
    order_item_id: l.orderItemId,
    stars: l.stars,
  }));

  const { error } = await supabase.rpc("submit_order_rating", {
    p_order_id: params.orderId,
    p_overall_stars: params.overallStars,
    p_comment: params.comment.trim() ? params.comment.trim() : null,
    p_items,
  });

  if (error) throw error;
}

/** Map Supabase / Postgres errors to translation key suffix (ordersPage.rating.error.*). */
export function orderRatingErrorKey(err: unknown): string {
  const msg =
    err && typeof err === "object" && "message" in err
      ? String((err as { message: string }).message)
      : String(err);
  if (msg.includes("already_rated")) return "alreadyRated";
  if (msg.includes("order_not_ratable")) return "notRatable";
  if (msg.includes("not_authenticated")) return "notAuthenticated";
  if (msg.includes("line_count_mismatch") || msg.includes("duplicate_or_missing"))
    return "badLines";
  return "generic";
}
