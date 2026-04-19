import { getSupabaseClient } from "@/lib/supabase";

export async function updateAuthFullName(
  fullName: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const supabase = getSupabaseClient();
  const trimmed = fullName.trim();
  const { error } = await supabase.auth.updateUser({
    data: { full_name: trimmed.length ? trimmed : undefined },
  });
  if (error) return { ok: false, message: error.message };
  return { ok: true };
}

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, message: error.message };
  return { ok: true };
}

export async function signUpWithEmail(
  name: string,
  email: string,
  password: string,
): Promise<
  | { ok: true; needsEmailConfirmation: boolean }
  | { ok: false; message: string }
> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: name.trim() } },
  });
  if (error) return { ok: false, message: error.message };
  const needsEmailConfirmation = Boolean(data.user && !data.session);
  return { ok: true, needsEmailConfirmation };
}

export async function signOutClient(): Promise<
  { ok: true } | { ok: false; message: string }
> {
  const supabase = getSupabaseClient();
  const { error } = await supabase.auth.signOut();
  if (error) return { ok: false, message: error.message };
  return { ok: true };
}

export async function sendPhoneOtp(
  phoneE164: string,
  options?: { fullName?: string },
): Promise<{ ok: true } | { ok: false; message: string }> {
  const supabase = getSupabaseClient();
  const name = options?.fullName?.trim();
  const { error } = await supabase.auth.signInWithOtp({
    phone: phoneE164,
    options: {
      data: name ? { full_name: name } : undefined,
    },
  });
  if (error) return { ok: false, message: error.message };
  return { ok: true };
}

export async function verifyPhoneOtp(
  phoneE164: string,
  token: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase.auth.verifyOtp({
    phone: phoneE164,
    token: token.replace(/\D/g, ""),
    type: "sms",
  });
  if (error) return { ok: false, message: error.message };
  if (!data.session) return { ok: false, message: "No session after verify" };
  return { ok: true };
}
