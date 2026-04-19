import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/supabase";

let browserClient: SupabaseClient<Database> | null = null;

function getPublishableKey(): string {
  const anon = import.meta.env.VITE_SUPABASE_ANON_KEY;
  const publishable = import.meta.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY;
  const key = anon ?? publishable;
  if (!key?.trim()) {
    throw new Error(
      "Set VITE_SUPABASE_ANON_KEY or VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY in .env",
    );
  }
  return key.trim();
}

export function getSupabaseClient(): SupabaseClient<Database> {
  if (browserClient) return browserClient;
  const url = import.meta.env.VITE_SUPABASE_URL?.trim();
  if (!url) {
    throw new Error("Set VITE_SUPABASE_URL in .env");
  }
  browserClient = createClient<Database>(url, getPublishableKey(), {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
  return browserClient;
}
