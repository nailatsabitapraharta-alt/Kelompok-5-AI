// SkripsiMate — Edge Function: simulate-webhook (alur QRIS)
// Memverifikasi token order sebelum mengaktifkan Pro. Bukan pembayaran nyata.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return json({ ok: true }, 200);
  if (req.method !== "POST") return json({ error: "METHOD", message: "Gunakan POST." }, 405);

  const authHeader = req.headers.get("Authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  if (!token) return json({ error: "NO_SESSION", message: "Sesi tidak ditemukan. Masuk lagi ya." }, 401);

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!supabaseUrl || !anonKey || !serviceKey) {
    return json({ error: "SERVER_NOT_CONFIGURED", message: "Konfigurasi Supabase server belum lengkap." }, 500);
  }

  const authClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: authData, error: authError } = await authClient.auth.getUser(token);
  if (authError || !authData?.user) {
    return json({ error: "NO_SESSION", message: "Sesi tidak valid. Masuk lagi ya." }, 401);
  }
  const user = authData.user;

  let body: any;
  try {
    body = await req.json();
  } catch (_) {
    return json({ error: "BAD_REQUEST", message: "Data konfirmasi tidak valid." }, 400);
  }

  const orderId = String(body.orderId || "");
  const verificationToken = String(body.verificationToken || "");
  if (!orderId || !verificationToken) {
    return json({ error: "BAD_REQUEST", message: "Order/token belum lengkap." }, 400);
  }

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: trx, error: trxError } = await admin
    .from("transactions")
    .select("id, user_id, amount, status, snap_token")
    .eq("order_id", orderId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (trxError || !trx) {
    return json({ error: "NOT_FOUND", message: "Order pembayaran tidak ditemukan." }, 404);
  }
  if (trx.status === "paid") {
    return json({ ok: true, message: "Order sudah lunas.", alreadyPaid: true });
  }
  if (trx.snap_token !== verificationToken || Number(trx.amount) !== 99000) {
    return json({ error: "INVALID_TOKEN", message: "Token konfirmasi tidak cocok." }, 403);
  }

  const { error: updTrx } = await admin
    .from("transactions")
    .update({ status: "paid", paid_at: new Date().toISOString() })
    .eq("id", trx.id);
  if (updTrx) return json({ error: "DB_ERROR", message: "Gagal memperbarui transaksi: " + updTrx.message }, 500);

  // Hanya service_role yang boleh mengubah is_pro (trigger guard_pro_status).
  const { error: updPro } = await admin
    .from("profiles")
    .update({ is_pro: true })
    .eq("id", user.id);
  if (updPro) return json({ error: "DB_ERROR", message: "Gagal mengaktifkan Pro: " + updPro.message }, 500);

  return json({ ok: true, message: "Pembayaran berhasil. Pro aktif.", mode: "qris" });
});
