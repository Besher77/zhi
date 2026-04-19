/**
 * Moyasar webhook — POST JSON body includes secret_token (matches dashboard "Secret Token").
 * Deploy: `supabase secrets set MOYASAR_WEBHOOK_SECRET=your_shared_secret`
 * URL: https://<project-ref>.supabase.co/functions/v1/moyasar-webhook
 * Register that URL in Moyasar Dashboard → Settings → Webhooks (HTTPS).
 */
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

type WebhookPayload = {
  id?: string;
  type?: string;
  created_at?: string;
  secret_token?: string;
  account_name?: string;
  live?: boolean;
  data?: Record<string, unknown>;
};

function timingSafeEqualString(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) {
    out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return out === 0;
}

async function syncOrderPayment(
  moyasarPaymentId: string,
  patch: { payment_status: "paid" | "failed"; status?: "processing" },
): Promise<void> {
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !key) {
    console.error("moyasar-webhook: missing Supabase env");
    return;
  }
  const supabase = createClient(url, key);
  const row: Record<string, unknown> = {
    payment_status: patch.payment_status,
  };
  if (patch.status) row.status = patch.status;
  const { error } = await supabase
    .from("orders")
    .update(row)
    .eq("moyasar_payment_id", moyasarPaymentId);
  if (error) console.error("moyasar-webhook: orders update", error);
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method !== "POST" && req.method !== "OPTIONS") {
    return new Response("Method Not Allowed", { status: 405 });
  }

  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers":
          "Content-Type, Authorization, x-moyasar-signature",
      },
    });
  }

  const expectedSecret = Deno.env.get("MOYASAR_WEBHOOK_SECRET");
  if (!expectedSecret) {
    console.error("moyasar-webhook: MOYASAR_WEBHOOK_SECRET not set");
    return new Response("Misconfigured", { status: 500 });
  }

  let payload: WebhookPayload;
  try {
    payload = (await req.json()) as WebhookPayload;
  } catch {
    return new Response("Invalid JSON", { status: 400 });
  }

  const token = payload.secret_token ?? "";
  if (!token || !timingSafeEqualString(token, expectedSecret)) {
    return new Response("Unauthorized", { status: 401 });
  }

  const eventType = payload.type ?? "";
  const data = payload.data;

  // Return 2xx quickly; keep processing minimal (Moyasar retries on non-2xx).
  switch (eventType) {
    case "payment_paid": {
      const pid = data?.id != null ? String(data.id) : "";
      console.log(
        JSON.stringify({
          hook: "moyasar",
          event: eventType,
          event_id: payload.id,
          payment_id: pid,
          amount: data?.amount,
          currency: data?.currency,
          live: payload.live,
      }),
      );
      if (pid) {
        await syncOrderPayment(pid, {
          payment_status: "paid",
          status: "processing",
        });
      }
      break;
    }
    case "payment_failed":
    case "payment_faild": {
      const pid = data?.id != null ? String(data.id) : "";
      console.log(
        JSON.stringify({
          hook: "moyasar",
          event: eventType,
          event_id: payload.id,
          payment_id: pid,
        }),
      );
      if (pid) {
        await syncOrderPayment(pid, { payment_status: "failed" });
      }
      break;
    }
    default:
      console.log(
        JSON.stringify({
          hook: "moyasar",
          event: eventType,
          event_id: payload.id,
        }),
      );
  }

  return new Response(JSON.stringify({ ok: true, received: eventType }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
    },
  });
});
