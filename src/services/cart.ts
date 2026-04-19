import { getSupabaseClient } from "@/lib/supabase";
import type { CartItem } from "@/types/cart";
import { fetchProductsByIds } from "@/services/products";

export async function fetchCartRowsForUser(userId: string) {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("cart_items")
    .select("product_id, quantity")
    .eq("user_id", userId);

  if (error) throw error;
  return (data ?? []) as { product_id: number; quantity: number }[];
}

export async function hydrateCartItems(userId: string): Promise<CartItem[]> {
  const rows = await fetchCartRowsForUser(userId);
  if (!rows.length) return [];
  const products = await fetchProductsByIds(rows.map((r) => r.product_id));
  const pmap = new Map(products.map((p) => [p.id, p]));
  const items: CartItem[] = [];
  for (const r of rows) {
    const p = pmap.get(r.product_id);
    if (p) items.push({ product: p, quantity: r.quantity });
  }
  return items;
}

export async function replaceRemoteCart(
  userId: string,
  items: CartItem[],
): Promise<void> {
  const supabase = getSupabaseClient();
  const { error: delErr } = await supabase
    .from("cart_items")
    .delete()
    .eq("user_id", userId);
  if (delErr) throw delErr;
  if (!items.length) return;
  const { error: insErr } = await supabase.from("cart_items").insert(
    items.map((it) => ({
      user_id: userId,
      product_id: it.product.id,
      quantity: it.quantity,
    })),
  );
  if (insErr) throw insErr;
}
