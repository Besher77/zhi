import { getSupabaseClient } from "@/lib/supabase";
import type { DeliveryOption, DeliveryOptionInput } from "@/types/delivery-option";

function mapRow(r: {
  id: string;
  label_en: string;
  label_ar: string;
  fee_sar: string | number;
  sort_order: number;
  is_active: boolean;
}): DeliveryOption {
  const fee = typeof r.fee_sar === "string" ? parseFloat(r.fee_sar) : r.fee_sar;
  return {
    id: r.id,
    labelEn: r.label_en,
    labelAr: r.label_ar,
    feeSar: Number.isFinite(fee) ? fee : 0,
    sortOrder: r.sort_order,
    isActive: r.is_active,
  };
}

/** خيارات التوصيل النشطة للمتجر (عميل) */
export async function fetchActiveDeliveryOptions(): Promise<DeliveryOption[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("delivery_options")
    .select("id, label_en, label_ar, fee_sar, sort_order, is_active")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((r) => mapRow(r as Parameters<typeof mapRow>[0]));
}

/** كل الخيارات للإدارة */
export async function fetchAllDeliveryOptionsAdmin(): Promise<DeliveryOption[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("delivery_options")
    .select("id, label_en, label_ar, fee_sar, sort_order, is_active")
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((r) => mapRow(r as Parameters<typeof mapRow>[0]));
}

export async function createDeliveryOption(
  body: DeliveryOptionInput,
): Promise<DeliveryOption> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("delivery_options")
    .insert({
      label_en: body.label_en.trim(),
      label_ar: body.label_ar.trim(),
      fee_sar: body.fee_sar,
      sort_order: body.sort_order,
      is_active: body.is_active,
    })
    .select("id, label_en, label_ar, fee_sar, sort_order, is_active")
    .single();

  if (error || !data) throw error ?? new Error("create delivery_option failed");
  return mapRow(data as Parameters<typeof mapRow>[0]);
}

export async function updateDeliveryOption(
  id: string,
  body: Partial<DeliveryOptionInput>,
): Promise<void> {
  const supabase = getSupabaseClient();
  const patch: Record<string, unknown> = {};
  if (body.label_en != null) patch.label_en = body.label_en.trim();
  if (body.label_ar != null) patch.label_ar = body.label_ar.trim();
  if (body.fee_sar != null) patch.fee_sar = body.fee_sar;
  if (body.sort_order != null) patch.sort_order = body.sort_order;
  if (body.is_active != null) patch.is_active = body.is_active;

  const { error } = await supabase
    .from("delivery_options")
    .update(patch)
    .eq("id", id);

  if (error) throw error;
}

export async function deleteDeliveryOption(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.from("delivery_options").delete().eq("id", id);
  if (error) throw error;
}
