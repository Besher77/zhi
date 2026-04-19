import { getSupabaseClient } from "@/lib/supabase";

export type AdminRatingListItem = {
  id: string;
  orderId: string;
  overallStars: number;
  comment: string | null;
  createdAt: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  lines: { stars: number; productId: number | null; productName: string }[];
};

export async function fetchAdminRatings(): Promise<AdminRatingListItem[]> {
  const supabase = getSupabaseClient();
  const { data: ratings, error } = await supabase
    .from("order_ratings")
    .select("id, order_id, overall_stars, comment, created_at")
    .order("created_at", { ascending: false });

  if (error) throw error;
  if (!ratings?.length) return [];

  const orderIds = [...new Set(ratings.map((r) => r.order_id))];
  const { data: orows, error: oe } = await supabase
    .from("orders")
    .select("id, order_number, customer_name, customer_email")
    .in("id", orderIds);
  if (oe) throw oe;
  const orderMap = new Map((orows ?? []).map((o) => [o.id, o]));

  const ratingIds = ratings.map((r) => r.id);
  const { data: irows, error: ie } = await supabase
    .from("order_rating_items")
    .select("order_rating_id, order_item_id, product_id, stars")
    .in("order_rating_id", ratingIds);
  if (ie) throw ie;

  const itemIds = [...new Set((irows ?? []).map((x) => x.order_item_id))];
  const nameByItem = new Map<string, string>();
  if (itemIds.length > 0) {
    const { data: oirows, error: oie } = await supabase
      .from("order_items")
      .select("id, product_name")
      .in("id", itemIds);
    if (oie) throw oie;
    for (const r of oirows ?? []) nameByItem.set(r.id, r.product_name);
  }

  const linesByRating = new Map<
    string,
    { stars: number; productId: number | null; productName: string }[]
  >();
  for (const row of irows ?? []) {
    const list = linesByRating.get(row.order_rating_id) ?? [];
    list.push({
      stars: row.stars,
      productId: row.product_id,
      productName: nameByItem.get(row.order_item_id) ?? "—",
    });
    linesByRating.set(row.order_rating_id, list);
  }

  return ratings.map((r) => {
    const o = orderMap.get(r.order_id);
    return {
      id: r.id,
      orderId: r.order_id,
      overallStars: r.overall_stars,
      comment: r.comment,
      createdAt: r.created_at,
      orderNumber: o?.order_number ?? "—",
      customerName: o?.customer_name ?? "—",
      customerEmail: o?.customer_email ?? "—",
      lines: linesByRating.get(r.id) ?? [],
    };
  });
}
