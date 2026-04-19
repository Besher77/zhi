import { getSupabaseClient } from "@/lib/supabase";
import type { Database } from "@/types/supabase";

export type CouponRow = Database["public"]["Tables"]["coupons"]["Row"];
export type CouponInsert = Database["public"]["Tables"]["coupons"]["Insert"];
export type CouponUpdate = Database["public"]["Tables"]["coupons"]["Update"];

export interface AdminCoupon {
  code: string;
  discount: number;
  discountType: "percent" | "fixed";
  descEn: string;
  descAr: string;
  isActive: boolean;
  maxUses: number | null;
  usesCount: number;
  maxUsesPerUser: number | null;
  validFrom: string | null;
  validUntil: string | null;
  audience: "all" | "user";
  allowedUserId: string | null;
  minSubtotal: number | null;
  maxDiscountAmount: number | null;
  createdAt: string;
}

function mapRow(r: CouponRow): AdminCoupon {
  return {
    code: r.code,
    discount: Number(r.discount),
    discountType: r.discount_type,
    descEn: r.desc_en,
    descAr: r.desc_ar,
    isActive: r.is_active,
    maxUses: r.max_uses,
    usesCount: r.uses_count,
    maxUsesPerUser: r.max_uses_per_user,
    validFrom: r.valid_from,
    validUntil: r.valid_until,
    audience: r.audience,
    allowedUserId: r.allowed_user_id,
    minSubtotal: r.min_subtotal != null ? Number(r.min_subtotal) : null,
    maxDiscountAmount:
      r.max_discount_amount != null ? Number(r.max_discount_amount) : null,
    createdAt: r.created_at,
  };
}

export async function fetchAllCouponsAdmin(): Promise<AdminCoupon[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("coupons")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((row) => mapRow(row as CouponRow));
}

export interface CouponUpsertBody {
  code: string;
  discount: number;
  discountType: "percent" | "fixed";
  descEn: string;
  descAr: string;
  isActive: boolean;
  maxUses: number | null;
  maxUsesPerUser: number | null;
  validFrom: string | null;
  validUntil: string | null;
  audience: "all" | "user";
  allowedUserId: string | null;
  minSubtotal: number | null;
  maxDiscountAmount: number | null;
}

function toInsertRow(body: CouponUpsertBody): CouponInsert {
  const aud = body.audience;
  return {
    code: body.code.trim().toUpperCase(),
    discount: body.discount,
    discount_type: body.discountType,
    desc_en: body.descEn.trim(),
    desc_ar: body.descAr.trim(),
    is_active: body.isActive,
    max_uses: body.maxUses,
    max_uses_per_user: body.maxUsesPerUser,
    valid_from: body.validFrom?.trim() || null,
    valid_until: body.validUntil?.trim() || null,
    audience: aud,
    allowed_user_id: aud === "user" ? body.allowedUserId?.trim() || null : null,
    min_subtotal: body.minSubtotal,
    max_discount_amount: body.maxDiscountAmount,
  };
}

export async function createCouponAdmin(body: CouponUpsertBody): Promise<AdminCoupon> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("coupons")
    .insert(toInsertRow(body))
    .select("*")
    .single();
  if (error) throw error;
  return mapRow(data as CouponRow);
}

export async function updateCouponAdmin(
  code: string,
  body: CouponUpsertBody,
): Promise<AdminCoupon> {
  const supabase = getSupabaseClient();
  const aud = body.audience;
  const patch: CouponUpdate = {
    discount: body.discount,
    discount_type: body.discountType,
    desc_en: body.descEn.trim(),
    desc_ar: body.descAr.trim(),
    is_active: body.isActive,
    max_uses: body.maxUses,
    max_uses_per_user: body.maxUsesPerUser,
    valid_from: body.validFrom?.trim() || null,
    valid_until: body.validUntil?.trim() || null,
    audience: aud,
    allowed_user_id: aud === "user" ? body.allowedUserId?.trim() || null : null,
    min_subtotal: body.minSubtotal,
    max_discount_amount: body.maxDiscountAmount,
  };
  const { data, error } = await supabase
    .from("coupons")
    .update(patch)
    .eq("code", code)
    .select("*")
    .single();
  if (error) throw error;
  return mapRow(data as CouponRow);
}

export async function deleteCouponAdmin(code: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from("coupons").delete().eq("code", code);
  if (error) throw error;
}
