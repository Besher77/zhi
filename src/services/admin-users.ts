import { getSupabaseClient } from "@/lib/supabase";
import type { AdminUser } from "@/types/admin";

type RpcRow = {
  id: string;
  email: string;
  full_name: string | null;
  role: "admin" | "user";
  is_blocked: boolean;
  orders_count: number;
  created_at: string;
};

function mapUser(r: RpcRow): AdminUser {
  const name =
    r.full_name?.trim() ||
    (r.email?.includes("@") ? r.email.split("@")[0] : r.email) ||
    "User";
  return {
    id: r.id,
    name,
    email: r.email || "",
    role: r.role,
    isBlocked: r.is_blocked,
    ordersCount: r.orders_count,
    createdAt: r.created_at,
  };
}

export async function fetchAdminUsers(): Promise<AdminUser[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.rpc("admin_list_users");
  if (error) throw new Error(error.message);
  const rows = (data ?? []) as RpcRow[];
  return rows.map(mapUser);
}

export async function updateAdminUserRole(
  userId: string,
  role: "admin" | "user",
): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.rpc("admin_update_user_role", {
    target_id: userId,
    new_role: role,
  });
  if (error) throw new Error(error.message);
}

export async function deleteAdminUser(userId: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.rpc("admin_delete_user", {
    target_id: userId,
  });
  if (error) throw new Error(error.message);
}

export async function setAdminUserBlocked(
  userId: string,
  blocked: boolean,
): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.rpc("admin_set_user_blocked", {
    target_id: userId,
    blocked,
  });
  if (error) throw new Error(error.message);
}

export async function updateAdminUserProfile(
  userId: string,
  fullName: string,
): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.rpc("admin_update_user_profile", {
    target_id: userId,
    new_full_name: fullName,
  });
  if (error) throw new Error(error.message);
}
