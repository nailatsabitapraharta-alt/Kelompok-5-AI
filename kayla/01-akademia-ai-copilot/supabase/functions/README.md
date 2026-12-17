# SkripsiMate — Edge Function (Tahap 3)

## File
- `ai-generate/index.ts` — satu function untuk 3 tugas: `judul`, `parafrase`, `pesan-dosen`.
- `create-midtrans-transaction/index.ts` — membuat Snap token Sandbox Rp 99.000 (opsional, belum dipakai).
- `midtrans-webhook/index.ts` — verifikasi signature Midtrans, lalu mengaktifkan Pro. **Verify JWT harus OFF** (opsional).
- `simulate-payment/index.ts` — **dipakai sekarang**: membuat order simulasi Rp 99.000 + token verifikasi.
- `simulate-webhook/index.ts` — **dipakai sekarang**: memeriksa token order lalu mengaktifkan Pro.

## Secret yang WAJIB diisi di Supabase
- `GEMINI_API_KEY` — dari Google AI Studio (https://aistudio.google.com/apikey)

Secret Midtrans (Tahap 4):
- `MIDTRANS_SERVER_KEY` — Server Key **Sandbox**
- `MIDTRANS_CLIENT_KEY` — Client Key **Sandbox**

Secret opsional:
- `GEMINI_MODEL` — default `gemini-2.5-flash`. Isi hanya kalau model tersebut tidak tersedia.

## Cara pasang (ringkas)
1. Supabase Dashboard → **Edge Functions** → **Secrets** → **Add new secret**
   - Name: `GEMINI_API_KEY`
   - Value: API key Gemini
   - Save
2. Supabase Dashboard → **Edge Functions** → **Create a new function**
   - Name: `ai-generate`
   - Isi editor dengan seluruh isi `ai-generate/index.ts`
   - Deploy
3. Buka `dashboard.html`, klik tombol AI. Endpoint yang dipakai:
   ```
   https://<project-ref>.supabase.co/functions/v1/ai-generate
   ```

## Keamanan
- API key Gemini **hanya** dibaca dari Secret server (`Deno.env.get`).
- Website tidak pernah menyimpan API key.
- Function memverifikasi JWT user Supabase sebelum memanggil Gemini.
- Function memakai `service_role` hanya di server untuk membaca profil dan menulis `usage_daily`.
- Akun Gratis dibatasi 5 pemakaian/hari (UTC). Akun Pro tidak dibatasi.
- Kuota hanya bertambah jika Gemini berhasil menghasilkan teks.

## Tahap 4 — Mode simulasi QRIS (yang dipakai)
1. Jalankan `supabase/sql/003_transactions.sql` di SQL Editor.
2. Deploy `simulate-payment` (Verify JWT **ON** / default).
3. Deploy `simulate-webhook` (Verify JWT **ON** / default).
4. Klik **Upgrade Pro • Rp 99.000** di dashboard → muncul QRIS simulasi → klik **Konfirmasi pembayaran (simulasi)**.

Status Pro diubah oleh `simulate-webhook` setelah token order cocok. Trigger `guard_pro_status` mencegah user mengubah `is_pro` lewat API biasa.

Catatan jujur: ini **bukan pembayaran nyata** dan tidak memakai Midtrans. Kode Midtrans tetap disimpan kalau nanti ingin dipasang.

## Tahap 4 — Midtrans (opsional, belum dipakai)
1. Isi secret `MIDTRANS_SERVER_KEY` dan `MIDTRANS_CLIENT_KEY` (Sandbox).
2. Deploy `create-midtrans-transaction` (Verify JWT ON).
3. Deploy `midtrans-webhook` dengan **Verify JWT = OFF**.
4. Isi **Payment Notification URL** di Midtrans:
   ```
   https://<project-ref>.supabase.co/functions/v1/midtrans-webhook
   ```
5. Ubah `simulateFunctionUrl` di `dashboard.js` ke `create-midtrans-transaction` bila ingin pakai Snap.

## Perilaku saat server belum tersedia
Jika function belum di-deploy / jaringan putus, AI menampilkan contoh lokal, dan tombol Pro menampilkan pesan error yang jelas. Fitur lama tidak hilang.
