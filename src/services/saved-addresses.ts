import { getSupabaseClient } from "@/lib/supabase";
import type { Database } from "@/types/supabase";
import type { SavedAddress, SavedAddressInput } from "@/types/saved-prefs";

type AddrUpdate = Database["public"]["Tables"]["saved_addresses"]["Update"];

function mapRow(r: {
  id: string;
  user_id: string;
  label: string | null;
  city: string;
  district: string;
  street: string;
  building: string;
  notes: string;
  lat: number | null;
  lng: number | null;
  is_default: boolean;
  created_at: string;
}): SavedAddress {
  return {
    id: r.id,
    userId: r.user_id,
    label: r.label,
    city: r.city,
    district: r.district,
    street: r.street,
    building: r.building,
    notes: r.notes,
    lat: r.lat,
    lng: r.lng,
    isDefault: r.is_default,
    createdAt: r.created_at,
  };
}

export async function fetchSavedAddresses(userId: string): Promise<SavedAddress[]> {
  const supa = getSupabaseClient();
  const { data, error } = await supa
    .from("saved_addresses")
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
    .from("saved_addresses")
    .update({ is_default: false })
    .eq("user_id", userId);
  if (error) throw new Error(error.message);
}

export async function createSavedAddress(
  userId: string,
  input: SavedAddressInput,
): Promise<SavedAddress> {
  const supa = getSupabaseClient();
  const isDef = input.isDefault === true;
  if (isDef) await clearDefaultFlags(userId);
  const { data, error } = await supa
    .from("saved_addresses")
    .insert({
      user_id: userId,
      label: input.label?.trim() || null,
      city: input.city.trim(),
      district: (input.district ?? "").trim(),
      street: input.street.trim(),
      building: (input.building ?? "").trim(),
      notes: (input.notes ?? "").trim(),
      lat: input.lat ?? null,
      lng: input.lng ?? null,
      is_default: isDef,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapRow(data);
}

export async function updateSavedAddress(
  userId: string,
  id: string,
  input: Partial<SavedAddressInput>,
): Promise<SavedAddress> {
  const supa = getSupabaseClient();
  if (input.isDefault === true) await clearDefaultFlags(userId);
  const patch: AddrUpdate = {};
  if (input.label !== undefined) patch.label = input.label?.trim() || null;
  if (input.city !== undefined) patch.city = input.city.trim();
  if (input.district !== undefined) patch.district = input.district.trim();
  if (input.street !== undefined) patch.street = input.street.trim();
  if (input.building !== undefined) patch.building = input.building.trim();
  if (input.notes !== undefined) patch.notes = input.notes.trim();
  if (input.lat !== undefined) patch.lat = input.lat;
  if (input.lng !== undefined) patch.lng = input.lng;
  if (input.isDefault !== undefined) patch.is_default = input.isDefault;
  const { data, error } = await supa
    .from("saved_addresses")
    .update(patch)
    .eq("id", id)
    .eq("user_id", userId)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapRow(data);
}

export async function deleteSavedAddress(userId: string, id: string): Promise<void> {
  const supa = getSupabaseClient();
  const { error } = await supa
    .from("saved_addresses")
    .delete()
    .eq("id", id)
    .eq("user_id", userId);
  if (error) throw new Error(error.message);
}
