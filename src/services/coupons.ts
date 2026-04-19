import { getSupabaseClient } from "@/lib/supabase";
import type { Coupon } from "@/lib/coupons";
import type { Database } from "@/types/supabase";
import { translations } from "@/lib/translations";

type Lang = "en" | "ar";
type CouponRow = Database["public"]["Tables"]["coupons"]["Row"];

function cartMsg(lang: Lang, key: string, vars?: Record<string, string>): string {
  const bag = translations[lang].cart as Record<string, string>;
  let s = bag[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      s = s.split(`{${k}}`).join(v);
    }
  }
  return s;
}

function mapRowToCoupon(row: CouponRow): Coupon {
  return {
    code: row.code,
    discount: Number(row.discount),
    type: row.discount_type,
    descEn: row.desc_en,
    descAr: row.desc_ar,
    minSubtotal: row.min_subtotal != null ? Number(row.min_subtotal) : null,
    maxDiscountAmount:
      row.max_discount_amount != null ? Number(row.max_discount_amount) : null,
  };
}

async function countUserUses(userId: string, code: string): Promise<number> {
  const supabase = getSupabaseClient();
  const { count, error } = await supabase
    .from("orders")
    .select("*", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("coupon_code", code);
  if (error) throw error;
  return count ?? 0;
}

export type CouponValidateResult =
  | { valid: true; coupon: Coupon }
  | { valid: false; error: string };

export async function validateCouponForCart(
  code: string,
  opts: { userId: string | null; subtotal: number; lang: Lang },
): Promise<CouponValidateResult> {
  const normalized = code.trim().toUpperCase();
  if (!normalized) {
    return { valid: false, error: cartMsg(opts.lang, "couponInvalid") };
  }

  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("coupons")
    .select("*")
    .eq("code", normalized)
    .maybeSingle();

  if (error) {
    console.error(error);
    return { valid: false, error: cartMsg(opts.lang, "couponInvalid") };
  }
  if (!data) {
    return { valid: false, error: cartMsg(opts.lang, "couponInvalid") };
  }

  const row = data as CouponRow;

  const min = row.min_subtotal != null ? Number(row.min_subtotal) : null;
  if (min != null && opts.subtotal < min) {
    return {
      valid: false,
      error: cartMsg(opts.lang, "couponMinSubtotal", { min: min.toFixed(0) }),
    };
  }

  if (row.max_uses != null && row.uses_count >= row.max_uses) {
    return { valid: false, error: cartMsg(opts.lang, "couponMaxUses") };
  }

  if (row.audience === "user" && !opts.userId) {
    return { valid: false, error: cartMsg(opts.lang, "couponLoginRequired") };
  }

  if (
    row.audience === "user" &&
    opts.userId &&
    row.allowed_user_id &&
    row.allowed_user_id !== opts.userId
  ) {
    return { valid: false, error: cartMsg(opts.lang, "couponWrongUser") };
  }

  if (row.max_uses_per_user != null && opts.userId) {
    const used = await countUserUses(opts.userId, normalized);
    if (used >= row.max_uses_per_user) {
      return { valid: false, error: cartMsg(opts.lang, "couponMaxUsesUser") };
    }
  }

  return { valid: true, coupon: mapRowToCoupon(row) };
}
