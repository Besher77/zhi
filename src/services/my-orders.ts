import { getSupabaseClient } from "@/lib/supabase";
import {
  parseOrderFulfillmentMode,
  type FulfillmentMode,
} from "@/lib/order-progress";

export interface MyOrderListItem {
  id: string;
  orderNumber: string;
  total: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
  branchId: string | null;
  fulfillmentMode: FulfillmentMode;
}

export interface MyOrderLine {
  id: string;
  productName: string;
  productId: number | null;
  qty: number;
  unitPrice: number;
  lineTotal: number;
}

export interface MyOrderDetail extends MyOrderListItem {
  customerName: string;
  customerEmail: string;
  couponCode: string | null;
  notes: string | null;
  lines: MyOrderLine[];
}

export async function fetchMyOrders(userId: string): Promise<MyOrderListItem[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, order_number, total, status, payment_status, created_at, branch_id, notes",
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return (data ?? []).map((r) => ({
    id: r.id,
    orderNumber: r.order_number,
    total: Number(r.total),
    status: r.status,
    paymentStatus: r.payment_status ?? "pending",
    createdAt: r.created_at,
    branchId: r.branch_id,
    fulfillmentMode: parseOrderFulfillmentMode(r.notes as string | null),
  }));
}

export async function fetchMyOrderDetail(
  orderId: string,
  userId: string,
): Promise<MyOrderDetail | null> {
  const supabase = getSupabaseClient();
  const { data: order, error: oe } = await supabase
    .from("orders")
    .select(
      "id, order_number, total, status, payment_status, created_at, branch_id, customer_name, customer_email, coupon_code, notes, user_id",
    )
    .eq("id", orderId)
    .maybeSingle();

  if (oe) throw oe;
  if (!order || order.user_id !== userId) return null;

  const { data: lines, error: le } = await supabase
    .from("order_items")
    .select("id, product_id, product_name, qty, unit_price, line_total")
    .eq("order_id", orderId);

  if (le) throw le;

  return {
    id: order.id,
    orderNumber: order.order_number,
    total: Number(order.total),
    status: order.status,
    paymentStatus: order.payment_status ?? "pending",
    createdAt: order.created_at,
    branchId: order.branch_id,
    fulfillmentMode: parseOrderFulfillmentMode(order.notes as string | null),
    customerName: order.customer_name,
    customerEmail: order.customer_email,
    couponCode: order.coupon_code,
    notes: order.notes,
    lines: (lines ?? []).map((li) => ({
      id: li.id,
      productName: li.product_name,
      productId: li.product_id != null ? Number(li.product_id) : null,
      qty: li.qty,
      unitPrice: Number(li.unit_price),
      lineTotal: Number(li.line_total),
    })),
  };
}
