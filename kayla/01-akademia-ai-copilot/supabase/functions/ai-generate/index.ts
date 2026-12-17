// SkripsiMate — Edge Function: ai-generate (Tahap 3)
// Jalankan di Supabase Edge Functions. API key Gemini dibaca dari Secret server.
// Website hanya mengirim JWT user + task; tidak pernah menyimpan API key.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const GEMINI_MODEL = "gemini-2.5-flash"; // model free-tier; bisa diganti di Supabase Secret MODEL bila perlu
const FREE_LIMIT = 5;

type Task = "judul" | "parafrase" | "pesan-dosen";

const ATURAN_BERSAMA = `
Kamu adalah alat bantu akademik untuk mahasiswa Indonesia. Ikuti aturan ini ketat:
- Jawab SELALU dalam Bahasa Indonesia yang formal dan mudah dipahami.
- JANGAN mengarang nama penulis, jurnal, tahun, DOI, data, statistik, atau hasil penelitian.
- JANGAN membuat klaim absolut seperti "100% benar", "terjamin bebas plagiat", atau "pasti lolos".
- hasilkannya sebagai draf awal yang WAJIB diverifikasi pengguna terhadap literatur asli dan dosen pembimbing.
- Jangan menyalin kalimat sumber mana pun; tulis ulang dengan bahasamu sendiri.
- Jika informasi pengguna kurang, berikan pertanyaan singkat atau nyatakan asumsi dengan jelas.
- Gunakan EYD (bukan PUEBI). Jangan gunakan singkatan tidak jelas.
`;

const PROMPT: Record<Task, (p: any) => string> = {
  judul: (p) => `${ATURAN_BERSAMA}

Tugas: bantu mahasiswa menyusun ARAH AWAL judul skripsi dan kemungkinan research gap.

Data mahasiswa:
- Program studi / rumpun ilmu: ${p.prodi}
- Metode yang direncanakan: ${p.metode}
- Kata kunci / topik: ${p.topik}

Format jawaban (tepat 3 opsi, gunakan nomor):
1. Calon judul: ...
   Research gap yang perlu diverifikasi: ...
   Arah langkah awal: ...
2. ...
3. ...

Pada research gap, tulis sebagai "perlu dicek apakah ..." atau "diduga belum banyak mengkaji ...", bukan pernyataan faktual. Akhiri dengan satu baris: "Catatan: periksa literatur asli (Google Scholar/Garuda/repository kampus) dan diskusikan dengan dosen pembimbing sebelum memutuskan judul."`,

  parafrase: (p) => `${ATURAN_BERSAMA}

Tugas: rapikan draf kalimat mahasiswa menjadi bahasa akademik yang formal dan sesuai EYD.

Draf asli:
"""
${p.text}
"""

Aturan khusus:
- Pertahankan MAKNA dan seluruh informasi yang ada. Jangan menambah fakta, data, atau contoh baru.
- Perbaiki struktur kalimat, pilihan kata, dan ejaan saja.
- Kembalikan HANYA hasil perapihan (tanpa pembukaan, tanpa penjelasan, tanpa catatan tambahan).`,

  "pesan-dosen": (p) => `${ATURAN_BERSAMA}

Tugas: susun draf pesan singkat, sopan, dan jelas untuk dosen pembimbing.

Data:
- Sapaan/nama dosen: ${p.dosen}
- Identitas mahasiswa: ${p.mhs}
- Tujuan: ${p.tujuan}
- Konteks singkat: ${p.konteks || "(tidak diisi)"}

Aturan khusus:
- Gunakan sapaan yang sopan, tetapi JANGAN mengarang gelar, jabatan, atau nama yang tidak diberikan.
- Jangan mengarang janji, deadline, atau informasi baru.
- Gunakan placeholder [Nama Dosen] / [Nama Mahasiswa] / [NIM] bila data masih berupa tanda kurung.
- Kembalikan HANYA isi pesan (tanpa pembukaan dan tanpa catatan tambahan).`,
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function potong(value: unknown, maksimal: number): string {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, maksimal);
}

function tanggalUTC(): string {
  return new Date().toISOString().slice(0, 10);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return json({ ok: true }, 200);
  if (req.method !== "POST") return json({ error: "METHOD", message: "Gunakan POST." }, 405);

  let body: any;
  try {
    body = await req.json();
  } catch (_) {
    return json({ error: "BAD_REQUEST", message: "Isi permintaan tidak valid." }, 400);
  }

  const task = potong(body.task, 30) as Task;
  if (!(task in PROMPT)) {
    return json({ error: "BAD_REQUEST", message: "Jenis tugas tidak dikenal." }, 400);
  }

  // 1) Verifikasi identitas user dari JWT yang dikirim website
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

  // 2) Client service_role HANYA di server. Dipakai untuk profil & kuota.
  const admin = createClient(supabaseUrl, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: profil } = await admin
    .from("profiles")
    .select("is_pro")
    .eq("id", user.id)
    .maybeSingle();
  const isPro = !!profil?.is_pro;

  const usageDate = tanggalUTC();
  let used = 0;

  if (!isPro) {
    const { data: pemakaian, error: usageError } = await admin
      .from("usage_daily")
      .select("ai_count")
      .eq("user_id", user.id)
      .eq("usage_date", usageDate)
      .maybeSingle();
    if (usageError) {
      return json({ error: "DB_ERROR", message: "Gagal memeriksa kuota: " + usageError.message }, 500);
    }
    used = pemakaian?.ai_count ?? 0;
    if (used >= FREE_LIMIT) {
      return json(
        {
          error: "QUOTA",
          message: `Batas AI Gratis ${FREE_LIMIT}x/hari sudah habis. Coba lagi besok.`,
          usage: { used, limit: FREE_LIMIT, isPro: false },
        },
        429,
      );
    }
  }

  // 3) Siapkan prompt sesuai tugas
  const p = body.payload || {};
  let prompt = "";
  if (task === "judul") {
    const prodi = potong(p.prodi, 120);
    const metode = potong(p.metode, 80);
    const topik = potong(p.topik, 200);
    if (!prodi || !metode || !topik || topik.length < 3) {
      return json({ error: "BAD_REQUEST", message: "Lengkapi program studi, metode, dan topik (min. 3 karakter)." }, 400);
    }
    prompt = PROMPT.judul({ prodi, metode, topik });
  } else if (task === "parafrase") {
    const text = String(p.text ?? "").trim().slice(0, 2500);
    if (text.length < 15) {
      return json({ error: "BAD_REQUEST", message: "Draf terlalu singkat. Tulis minimal 15 karakter." }, 400);
    }
    prompt = PROMPT.parafrase({ text });
  } else {
    const dosen = potong(p.dosen, 120);
    const mhs = potong(p.mhs, 120);
    const tujuan = potong(p.tujuan, 60);
    const konteks = potong(p.konteks, 200);
    if (!dosen || !mhs || !tujuan) {
      return json({ error: "BAD_REQUEST", message: "Lengkapi sapaan dosen, identitasmu, dan tujuan pesan." }, 400);
    }
    prompt = PROMPT["pesan-dosen"]({ dosen, mhs, tujuan, konteks });
  }

  // 4) Panggil Gemini. Key hanya ada di Secret server.
  const geminiKey = Deno.env.get("GEMINI_API_KEY");
  const model = Deno.env.get("GEMINI_MODEL") || GEMINI_MODEL;
  if (!geminiKey) {
    return json(
      { error: "SERVER_NOT_CONFIGURED", message: "Secret GEMINI_API_KEY belum diisi di Supabase Edge Functions." },
      500,
    );
  }

  let geminiRes: Response;
  try {
    geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(geminiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 1400 },
        }),
      },
    );
  } catch (e) {
    return json({ error: "NETWORK", message: "Gagal menghubungi layanan AI. Coba lagi nanti." }, 502);
  }

  const geminiBody = await geminiRes.json().catch(() => ({}) as any);
  if (!geminiRes.ok) {
    const detail = String(geminiBody?.error?.message || "");
    if (geminiRes.status === 429 || /quota|rate limit/i.test(detail)) {
      return json({ error: "GEMINI_QUOTA", message: "Kuota API Gemini sedang penuh. Tunggu sebentar lalu coba lagi." }, 429);
    }
    if (/api key|API_KEY_INVALID/i.test(detail)) {
      return json({ error: "SERVER_NOT_CONFIGURED", message: "API key Gemini tidak valid. Periksa Secret GEMINI_API_KEY." }, 500);
    }
    return json({ error: "GEMINI_ERROR", message: detail || "Layanan AI sedang terganggu." }, 502);
  }

  const text = (geminiBody?.candidates?.[0]?.content?.parts || [])
    .map((part: any) => String(part?.text ?? ""))
    .join("")
    .trim();

  if (!text) {
    return json({ error: "EMPTY_RESULT", message: "AI tidak menghasilkan teks. Coba lagi dengan kalimat lain." }, 502);
  }

  // 5) Catat pemakaian hanya jika berhasil (service_role melewati RLS)
  if (!isPro) {
    used = used + 1;
    const { error: simpanError } = await admin.from("usage_daily").upsert(
      {
        user_id: user.id,
        usage_date: usageDate,
        ai_count: used,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id,usage_date" },
    );
    if (simpanError) {
      console.error("Gagal menyimpan usage_daily:", simpanError.message);
    }
  }

  return json({
    ok: true,
    text,
    usage: { used: isPro ? null : used, limit: isPro ? null : FREE_LIMIT, isPro },
  });
});
