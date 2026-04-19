import type { User as SupabaseUser } from "@supabase/supabase-js";
import type { AppUser } from "@/types/user";
import type { ProfileRow } from "@/services/profile";

function metadataRole(user: SupabaseUser): "admin" | "user" | undefined {
  const raw = user.user_metadata as Record<string, unknown> | undefined;
  const r = raw?.role;
  return r === "admin" || r === "user" ? r : undefined;
}

export function buildAppUser(
  authUser: SupabaseUser,
  profile: ProfileRow | null,
): AppUser {
  const metaName =
    (authUser.user_metadata as { full_name?: string } | undefined)
      ?.full_name ?? null;
  const phone = authUser.phone ?? null;
  const name =
    profile?.full_name?.trim() ||
    metaName?.trim() ||
    authUser.email?.split("@")[0] ||
    (phone ? phone.replace(/^\+966/, "0") : null) ||
    "User";

  const role: "admin" | "user" =
    profile?.role === "admin" || metadataRole(authUser) === "admin"
      ? "admin"
      : "user";

  return {
    id: authUser.id,
    name,
    email: authUser.email ?? "",
    phone,
    role,
    createdAt: profile?.created_at ?? authUser.created_at ?? "",
    ordersCount: profile?.orders_count ?? 0,
  };
}
