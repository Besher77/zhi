import type { OrderStatus } from "@/types/admin";

/** Parsed from `orders.notes` JSON at checkout (see CheckoutModal). */
export type FulfillmentMode = "pickup" | "delivery";

type NotesPayload = {
  type?: string;
  address?: {
    city?: string;
    district?: string;
    street?: string;
    building?: string;
    notes?: string;
  };
};

export function parseOrderFulfillmentMode(notes: string | null): FulfillmentMode {
  if (!notes?.trim()) return "delivery";
  try {
    const p = JSON.parse(notes) as NotesPayload;
    if (p.type === "pickup") return "pickup";
  } catch {
    /* non-JSON legacy notes */
  }
  return "delivery";
}

/** One-line summary for delivery orders; null otherwise or if unreadable. */
export function parseDeliveryAddressSummary(notes: string | null): string | null {
  if (!notes?.trim()) return null;
  try {
    const p = JSON.parse(notes) as NotesPayload;
    if (p.type !== "delivery" || !p.address) return null;
    const a = p.address;
    const parts = [a.city, a.district, a.street, a.building].filter(
      (x) => typeof x === "string" && x.trim().length > 0,
    ) as string[];
    return parts.length ? parts.join(" · ") : null;
  } catch {
    return null;
  }
}

/** Visible fulfillment pipeline (excludes cancelled). */
export const FULFILLMENT_STEPS: OrderStatus[] = [
  "pending",
  "processing",
  "shipped",
  "delivered",
];

export function normalizeFulfillmentStatus(raw: string): OrderStatus {
  const allowed: OrderStatus[] = [
    "pending",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
  ];
  return (allowed.includes(raw as OrderStatus) ? raw : "pending") as OrderStatus;
}

/** Index 0..3 in pipeline, or -1 if cancelled / unknown branch. */
export function fulfillmentStepIndex(status: OrderStatus): number {
  if (status === "cancelled") return -1;
  const i = FULFILLMENT_STEPS.indexOf(status);
  return i >= 0 ? i : 0;
}
