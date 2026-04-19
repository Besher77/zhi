import { getSupabaseClient } from "@/lib/supabase";
import type { Database } from "@/types/supabase";

export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

export async function fetchProfileByUserId(
  userId: string,
): Promise<ProfileRow | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    console.warn("[supabase:profiles]", error.message);
    return null;
  }
  return data;
}

export async function updateProfileFullName(
  userId: string,
  fullName: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const supabase = getSupabaseClient();
  const trimmed = fullName.trim();
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: trimmed.length ? trimmed : null })
    .eq("id", userId);
  if (error) return { ok: false, message: error.message };
  return { ok: true };
}
