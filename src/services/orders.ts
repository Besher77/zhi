import { getSupabaseClient } from "@/lib/supabase";

export interface OrderLineInput {
  productId: number;
  productName: string;
  qty: number;
  unitPrice: number;
}

function randomOrderNumber(): string {
  const t = Date.now().toString(36).toUpperCase();
  const r = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `ZHI-${t}-${r}`;
}

export type OrderFulfillmentStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export async function createOrderWithItems(params: {
  /** Optional; omit or null when not using branches */
  branchId?: string | null;
  lines: OrderLineInput[];
  total: number;
  userId: string | null;
  customerName: string;
  customerEmail: string;
  paymentMethod: string;
  couponCode: string | null;
  notes: string | null;
  /** بعد تأكيد الدفع في Moyasar — جاهز للتجهيز */
  orderStatus?: OrderFulfillmentStatus;
  moyasarPaymentId?: string | null;
  paymentStatus?: "pending" | "paid" | "failed";
}): Promise<{ id: string; orderNumber: string }> {
  const supabase = getSupabaseClient();
  const orderNumber = randomOrderNumber();
  const fulfillment = params.orderStatus ?? "pending";
  const payStatus = params.paymentStatus ?? "pending";

  const { data: order, error: oe } = await supabase
    .from("orders")
    .insert({
      order_number: orderNumber,
      user_id: params.userId,
      customer_name: params.customerName,
      customer_email: params.customerEmail,
      total: params.total,
      status: fulfillment,
      payment_method: params.paymentMethod,
      moyasar_payment_id: params.moyasarPaymentId ?? null,
      payment_status: payStatus,
      branch_id: params.branchId ?? null,
      coupon_code: params.couponCode,
      notes: params.notes,
    })
    .select("id, order_number")
    .single();

  if (oe || !order) throw oe ?? new Error("order insert failed");

  const orderId = order.id as string;
  const num = order.order_number as string;

  const items = params.lines.map((l) => ({
    order_id: orderId,
    product_id: l.productId,
    product_name: l.productName,
    qty: l.qty,
    unit_price: l.unitPrice,
  }));

  const { error: ie } = await supabase.from("order_items").insert(items);
  if (ie) throw ie;

  return { id: orderId, orderNumber: num };
}
