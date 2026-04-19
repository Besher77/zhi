import type { AppUser } from "@/types/user";

/** Stable placeholder email for DB when user signed up by phone only. */
export function orderCustomerEmail(user: AppUser | null): string {
  if (!user) return "guest@zhi.local";
  const e = user.email?.trim();
  if (e && e.includes("@")) return e;
  const p = user.phone?.replace(/\D/g, "") ?? "";
  if (p.length >= 9) return `${p}@sms.zhi.local`;
  return "guest@zhi.local";
}
