export type CouponDiscountType = "percent" | "fixed";

export interface Coupon {
  code: string;
  discount: number;
  type: CouponDiscountType;
  descEn: string;
  descAr: string;
  minSubtotal: number | null;
  maxDiscountAmount: number | null;
}

export function computeDiscountAmount(subtotal: number, coupon: Coupon): number {
  let off = 0;
  if (coupon.type === "percent") {
    off = subtotal * (coupon.discount / 100);
    if (coupon.maxDiscountAmount != null && coupon.maxDiscountAmount > 0) {
      off = Math.min(off, coupon.maxDiscountAmount);
    }
  } else {
    off = coupon.discount;
  }
  if (off > subtotal) off = subtotal;
  if (off < 0) off = 0;
  return off;
}

export function applyDiscount(total: number, coupon: Coupon): number {
  return Math.max(0, total - computeDiscountAmount(total, coupon));
}
