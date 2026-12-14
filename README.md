# Kelompok 5 — MahasiswaTools

**5 aplikasi web untuk 10 masalah mahasiswa** — dikembangkan berdasarkan laporan riset
“10 Masalah Krusial Mahasiswa & Desain Solusi SaaS”. Semua aplikasi statis (HTML/CSS/JS),
tanpa backend, tanpa akun, dan data tersimpan di perangkat pengguna (`localStorage`).

## Daftar aplikasi

| Aplikasi | Masalah yang dijawab | Fitur inti |
|---|---|---|
| [SkripsiFlow](skripsiflow/index.html) | Bimbingan skripsi macet (02), literasi sitasi (10), manajemen waktu (08) | Roadmap 40 micro-task, Berita Acara bimbingan siap print, generator sitasi APA/IEEE/Harvard, perangkum paper ekstraktif |
| [PeerFair](peerfair/index.html) | Free rider tugas kelompok (05), overcommitment (08) | Alokasi tugas berbobot 100%, check-in bukti kerja, blind peer review, deteksi free rider, laporan kontribusi + CSV |
| [AnakKos OS](anakkos/index.html) | Krisis finansial & pinjol (03), pola makan/gastritis (06), konflik tagihan kos (09) | Daily survival runway, pencatatan pengeluaran, patungan tagihan, meal planner rice cooker 7 hari + tips anti-maag |
| [GradPath AI](gradpath/index.html) | Skill mismatch & sarjana menganggur (04) | Coursework → studi kasus STAR, ATS keyword matcher, audit CV, bank pertanyaan HR |
| [CampusMind](campusmind/index.html) | Kesehatan mental (01), loneliness rantau (07) | Mood tracker 14 hari, jurnal CBT 4 langkah, napas 4-7-8, skrining mandiri + jalur bantuan |

Hub: [index.html](index.html) — memetakan cakupan 10 masalah ke 5 aplikasi.

## Menjalankan lokal

```bash
cd Kelompok-5-AI
python3 -m http.server 8080
# buka http://localhost:8080
```

Tidak butuh Node.js, npm, atau instalasi apa pun. Cukup browser modern.

## Struktur

```
index.html            # hub / landing page
assets/style.css      # design system bersama
assets/app.js         # helper bersama (storage, toast, format)
skripsiflow/index.html
peerfair/index.html
anakkos/index.html
gradpath/index.html
campusmind/index.html
tools/gh-sync.py      # sinkronisasi folder → GitHub (tanpa git CLI)
```

## Catatan privasi & etika

- Semua data (progres skripsi, keuangan, jurnal refleksi) hanya di perangkat pengguna.
- CampusMind **bukan alat diagnosis**; skrining bersifat indikatif dan menyertakan jalur bantuan.
- GradPath AI memakai pencocokan kata kunci lokal, bukan layanan ATS komersial.

## Tim

- (isi nama anggota)

---
Dibuat untuk tugas proyek AI Kelompok 5.
