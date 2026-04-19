import { getSupabaseClient } from "@/lib/supabase";
import type { AdminOrder, AdminOrderItem, OrderStatus } from "@/types/admin";

function asStatus(s: string): OrderStatus {
  const allowed: OrderStatus[] = [
    "pending",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
  ];
  return (allowed.includes(s as OrderStatus) ? s : "pending") as OrderStatus;
}

type LineRow = {
  product_name: string;
  qty: number;
  unit_price: string | number;
  line_total: string | number;
};

function mapRow(r: {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  total: string | number;
  status: string;
  payment_method: string;
  payment_status: string | null;
  created_at: string;
  branch_id: string | null;
  branches:
    | { name_en: string; name_ar: string }
    | { name_en: string; name_ar: string }[]
    | null;
  order_items: LineRow[] | LineRow | null;
}): AdminOrder {
  const raw = r.order_items;
  const rawItems = raw == null ? [] : Array.isArray(raw) ? raw : [raw];
  const items: AdminOrderItem[] = rawItems.map((li) => ({
    productName: li.product_name,
    qty: li.qty,
    unitPrice: Number(li.unit_price),
    lineTotal: Number(li.line_total),
  }));

  const br = r.branches;
  const branchRow =
    br == null ? null : Array.isArray(br) ? br[0] ?? null : br;

  return {
    id: r.id,
    orderNumber: r.order_number,
    customerName: r.customer_name,
    email: r.customer_email,
    items,
    total: Number(r.total),
    status: asStatus(r.status),
    createdAt: r.created_at,
    paymentMethod: r.payment_method || "—",
    paymentStatus: r.payment_status ?? "pending",
    branchId: r.branch_id ?? null,
    branchNameEn: branchRow?.name_en ?? null,
    branchNameAr: branchRow?.name_ar ?? null,
  };
}

export async function fetchAdminOrders(): Promise<AdminOrder[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("orders")
    .select(
      `
      id,
      order_number,
      customer_name,
      customer_email,
      total,
      status,
      payment_method,
      payment_status,
      created_at,
      branch_id,
      branches ( name_en, name_ar ),
      order_items ( product_name, qty, unit_price, line_total )
    `,
    )
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => mapRow(row as Parameters<typeof mapRow>[0]));
}

export async function updateAdminOrderStatus(
  orderId: string,
  status: OrderStatus,
): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", orderId);
  if (error) throw new Error(error.message);
}

export async function deleteAdminOrder(orderId: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from("orders").delete().eq("id", orderId);
  if (error) throw new Error(error.message);
}
