// SkripsiMate — Edge Function: simulate-payment (Tahap 4, alur QRIS)
// Tidak memakai Midtrans. Membuat order Rp 99.000 + token verifikasi.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const HARGA = 99000;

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

  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: profil } = await admin
    .from("profiles")
    .select("is_pro")
    .eq("id", user.id)
    .maybeSingle();
  if (profil?.is_pro) return json({ error: "ALREADY_PRO", message: "Akunmu sudah Pro." }, 400);

  const orderId = "SIM-" + user.id.replace(/-/g, "").slice(0, 8) + "-" + Date.now().toString(36).toUpperCase();
  const verifikasiToken = crypto.randomUUID();

  const { error: simpanError } = await admin.from("transactions").insert({
    user_id: user.id,
    order_id: orderId,
    amount: HARGA,
    status: "pending",
    snap_token: verifikasiToken,
  });
  if (simpanError) {
    return json({ error: "DB_ERROR", message: "Gagal membuat order pembayaran: " + simpanError.message }, 500);
  }

  return json({
    ok: true,
    orderId,
    amount: HARGA,
    verificationToken: verifikasiToken,
    mode: "qris",
  });
});
