// SkripsiMate — Edge Function: create-midtrans-transaction (Tahap 4)
// Membuat transaksi Snap Sandbox Rp 99.000. Server key Midtrans hanya ada di Secret server.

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

  // 1) Verifikasi user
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
    .select("is_pro, email, display_name")
    .eq("id", user.id)
    .maybeSingle();

  if (profil?.is_pro) {
    return json({ error: "ALREADY_PRO", message: "Akunmu sudah Pro." }, 400);
  }

  // 2) Secret Midtrans
  const serverKey = Deno.env.get("MIDTRANS_SERVER_KEY");
  const clientKey = Deno.env.get("MIDTRANS_CLIENT_KEY");
  if (!serverKey || !clientKey) {
    return json(
      {
        error: "SERVER_NOT_CONFIGURED",
        message: "Midtrans belum dikonfigurasi. Mode simulasi: tidak ada transaksi nyata yang dibuat.",
      },
      500,
    );
  }

  // 3) Order ID unik
  const orderId =
    "SM-" +
    user.id.replace(/-/g, "").slice(0, 8) +
    "-" +
    Date.now().toString(36).toUpperCase();

  // 4) Panggil Snap API Sandbox
  const basic = btoa(serverKey + ":");
  let snapData: any;
  try {
    const snapRes = await fetch("https://api.sandbox.midtrans.com/snap/v1/transactions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: "Basic " + basic,
      },
      body: JSON.stringify({
        transaction_details: { order_id: orderId, gross_amount: HARGA },
        item_details: [
          { id: "skripsimate-pro", price: HARGA, quantity: 1, name: "SkripsiMate Pro (sekali bayar)" },
        ],
        customer_details: {
          first_name: String(profil?.display_name || "Mahasiswa").slice(0, 50),
          email: String(profil?.email || user.email || "").slice(0, 100),
        },
      }),
    });

    const teks = await snapRes.text();
    try {
      snapData = JSON.parse(teks);
    } catch (_) {
      snapData = {};
    }
    if (!snapRes.ok) {
      const detail = String(snapData?.error_messages?.[0] || snapData?.error?.message || "");
      return json(
        { error: "MIDTRANS_ERROR", message: detail || "Gagal membuat transaksi Midtrans. Periksa Server Key Sandbox." },
        502,
      );
    }
  } catch (_) {
    return json({ error: "NETWORK", message: "Gagal menghubungi Midtrans. Coba lagi nanti." }, 502);
  }

  const snapToken = String(snapData?.token || "");
  if (!snapToken) {
    return json({ error: "MIDTRANS_ERROR", message: "Midtrans tidak mengembalikan Snap token." }, 502);
  }

  // 5) Simpan transaksi pending. Status Pro hanya diubah webhook.
  const { error: simpanError } = await admin.from("transactions").insert({
    user_id: user.id,
    order_id: orderId,
    amount: HARGA,
    status: "pending",
    snap_token: snapToken,
  });
  if (simpanError) {
    return json({ error: "DB_ERROR", message: "Gagal menyimpan transaksi: " + simpanError.message }, 500);
  }

  return json({
    ok: true,
    orderId,
    amount: HARGA,
    snapToken,
    clientKey,
    mode: "sandbox",
  });
});
