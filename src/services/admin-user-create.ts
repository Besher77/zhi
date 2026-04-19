import { getSupabaseClient } from "@/lib/supabase";

function getKey(): string {
  const anon = import.meta.env.VITE_SUPABASE_ANON_KEY;
  const pub = import.meta.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY;
  const key = anon ?? pub;
  if (!key?.trim()) throw new Error("Missing Supabase publishable key");
  return key.trim();
}

export async function createUserAsAdmin(input: {
  email: string;
  password: string;
  fullName: string;
}): Promise<{ userId: string }> {
  const supabase = getSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session?.access_token) throw new Error("Not signed in");

  const url = import.meta.env.VITE_SUPABASE_URL?.trim();
  if (!url) throw new Error("Missing VITE_SUPABASE_URL");

  const res = await fetch(`${url}/functions/v1/admin-user-create`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${session.access_token}`,
      apikey: getKey(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: input.email.trim(),
      password: input.password,
      fullName: input.fullName.trim(),
    }),
  });

  const body = (await res.json().catch(() => ({}))) as {
    error?: string;
    userId?: string;
  };
  if (!res.ok) throw new Error(body.error || `Request failed (${res.status})`);
  if (!body.userId) throw new Error("No user id returned");
  return { userId: body.userId };
}
