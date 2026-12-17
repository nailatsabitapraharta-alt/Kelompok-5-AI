// SkripsiMate — Edge Function: midtrans-webhook (Tahap 4)
// DIPANGGIL OLEH MIDTRANS, bukan oleh website.
// WAJIB di-deploy dengan Verify JWT = OFF (Midtrans tidak mengirim JWT Supabase).
// Status Pro HANYA diaktifkan di sini, setelah signature terverifikasi.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-signature",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function plain(text: string): Response {
  return new Response(text, {
    status: 200,
    headers: { ...corsHeaders, "Content-Type": "text/plain" },
  });
}

async function sha512(teks: string): Promise<string> {
  const data = new TextEncoder().encode(teks);
  const hash = await crypto.subtle.digest("SHA-512", data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function sama(a: string, b: string): boolean {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let beda = 0;
  for (let i = 0; i < a.length; i++) beda |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return beda === 0;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return plain("OK");
  if (req.method !== "POST") return plain("Method not allowed");

  let body: any;
  try {
    body = await req.json();
  } catch (_) {
    return plain("Invalid body");
  }

  const orderId = String(body?.order_id || "");
  const statusCode = String(body?.status_code || "");
  const grossAmount = String(body?.gross_amount || "");
  const signature = String(req.headers.get("x-signature") || "");
  const transactionStatus = String(body?.transaction_status || "");

  const serverKey = Deno.env.get("MIDTRANS_SERVER_KEY");
  if (!serverKey) return plain("Server key missing");

  // 1) Verifikasi signature Midtrans: sha512(order_id + status_code + gross_amount + server_key)
  const expected = await sha512(orderId + statusCode + grossAmount + serverKey);
  if (!sama(expected, signature)) {
    return new Response("Invalid signature", {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "text/plain" },
    });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !serviceKey) return plain("Supabase config missing");

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  // 2) Cari transaksi yang benar-benar dibuat website kita
  const { data: trx, error: trxError } = await admin
    .from("transactions")
    .select("id, user_id, amount, status")
    .eq("order_id", orderId)
    .maybeSingle();
  if (trxError || !trx) return plain("Transaction not found");

  // 3) Pastikan nominal sesuai Rp 99.000 (mencegah order asing)
  if (Number(grossAmount) !== Number(trx.amount)) return plain("Amount mismatch");

  const lunas =
    statusCode === "200" &&
    ["settlement", "capture", "success"].indexOf(transactionStatus.toLowerCase()) !== -1;

  if (!lunas) {
    const statusBaru =
      transactionStatus === "expire"
        ? "expired"
        : ["cancel", "deny", "failure"].indexOf(transactionStatus.toLowerCase()) !== -1
          ? "failed"
          : "pending";
    await admin.from("transactions").update({ status: statusBaru }).eq("id", trx.id);
    return plain("Not paid yet");
  }

  // 4) Tandai lunas lalu aktifkan Pro. Hanya service_role yang boleh mengubah is_pro.
  const { error: updateTrxError } = await admin
    .from("transactions")
    .update({ status: "paid", paid_at: new Date().toISOString() })
    .eq("id", trx.id);
  if (updateTrxError) return plain("Failed to update transaction");

  const { error: updateProError } = await admin
    .from("profiles")
    .update({ is_pro: true })
    .eq("id", trx.user_id);
  if (updateProError) return plain("Failed to activate Pro");

  return plain("OK");
});
