import { getSupabaseClient } from "@/lib/supabase";
import type { Database } from "@/types/supabase";
import type {
  SavedPaymentMethod,
  SavedPaymentMethodInput,
  PaymentMethodType,
} from "@/types/saved-prefs";

type PayUpdate = Database["public"]["Tables"]["saved_payment_methods"]["Update"];

function mapRow(r: {
  id: string;
  user_id: string;
  label: string;
  method_type: string;
  last_four: string | null;
  is_default: boolean;
  created_at: string;
}): SavedPaymentMethod {
  return {
    id: r.id,
    userId: r.user_id,
    label: r.label,
    methodType: r.method_type as PaymentMethodType,
    lastFour: r.last_four,
    isDefault: r.is_default,
    createdAt: r.created_at,
  };
}

export async function fetchSavedPaymentMethods(
  userId: string,
): Promise<SavedPaymentMethod[]> {
  const supa = getSupabaseClient();
  const { data, error } = await supa
    .from("saved_payment_methods")
    .select("*")
    .eq("user_id", userId)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map((r) => mapRow(r));
}

async function clearDefaultFlags(userId: string): Promise<void> {
  const supa = getSupabaseClient();
  const { error } = await supa
    .from("saved_payment_methods")
    .update({ is_default: false })
    .eq("user_id", userId);
  if (error) throw new Error(error.message);
}

function normalizeLastFour(v: string | null | undefined): string | null {
  if (v == null || String(v).trim() === "") return null;
  const d = String(v).replace(/\D/g, "").slice(-4);
  return d.length === 4 ? d : null;
}

export async function createSavedPaymentMethod(
  userId: string,
  input: SavedPaymentMethodInput,
): Promise<SavedPaymentMethod> {
  const supa = getSupabaseClient();
  const isDef = input.isDefault === true;
  if (isDef) await clearDefaultFlags(userId);
  const lastFour = normalizeLastFour(input.lastFour ?? null);
  const { data, error } = await supa
    .from("saved_payment_methods")
    .insert({
      user_id: userId,
      label: input.label.trim(),
      method_type: input.methodType,
      last_four: lastFour,
      is_default: isDef,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapRow(data);
}

export async function updateSavedPaymentMethod(
  userId: string,
  id: string,
  input: Partial<SavedPaymentMethodInput>,
): Promise<SavedPaymentMethod> {
  const supa = getSupabaseClient();
  if (input.isDefault === true) await clearDefaultFlags(userId);
  const patch: PayUpdate = {};
  if (input.label !== undefined) patch.label = input.label.trim();
  if (input.methodType !== undefined) patch.method_type = input.methodType;
  if (input.lastFour !== undefined)
    patch.last_four = normalizeLastFour(input.lastFour);
  if (input.isDefault !== undefined) patch.is_default = input.isDefault;
  const { data, error } = await supa
    .from("saved_payment_methods")
    .update(patch)
    .eq("id", id)
    .eq("user_id", userId)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapRow(data);
}

export async function deleteSavedPaymentMethod(
  userId: string,
  id: string,
): Promise<void> {
  const supa = getSupabaseClient();
  const { error } = await supa
    .from("saved_payment_methods")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);
  if (error) throw new Error(error.message);
}
