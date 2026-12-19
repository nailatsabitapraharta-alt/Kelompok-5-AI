# RadarKuliah — Satu Platform untuk 10 Masalah Mahasiswa

**Kontributor:** Austin
**Repositori:** Kelompok 5 AI
**Jenis proyek:** Website interaktif (HTML, CSS, JavaScript murni, tanpa server)

👉 **Buka aplikasi:** [index.html](index.html)

---

## Ide proyek

Anggota tim lain merancang beberapa aplikasi, masing-masing untuk satu atau dua masalah. RadarKuliah mengambil pendekatan berbeda: **satu platform terpadu untuk kesepuluh masalah mahasiswa** yang dipetakan dalam riset kelompok.

Alasannya, kesepuluh masalah ini saling terkait. Uang yang menipis membuat jam makan berantakan. Tugas kelompok yang timpang menambah beban waktu. Beban yang menumpuk menekan kesehatan mental. Karena itu RadarKuliah tidak langsung menyodorkan alat. Pengguna lebih dulu **memetakan kondisinya** di sepuluh area, lalu diarahkan ke alat yang paling mendesak bagi dirinya.

## Alur penggunaan

1. **Cek Kondisi.** Pengguna menilai seberapa berat setiap masalah (skala 0–10). Hasilnya tampil sebagai grafik radar dan urutan prioritas: Mendesak (≥7), Perlu perhatian (4–6), Aman (≤3). Hasil ini disajikan sebagai bahan pertimbangan, bukan diagnosis.
2. **Buka alat.** Dari daftar prioritas, pengguna langsung masuk ke alat yang sesuai.
3. **Kelola.** Setiap alat menyimpan isian di perangkat pengguna, sehingga bisa dilanjutkan kapan saja.

## Pemetaan masalah dan alat

| # | Masalah | Alat di RadarKuliah |
|---|---|---|
| 1 | Kesehatan mental & stres akademik | Check-in suasana hati harian, riwayat 14 hari, latihan napas 4–4–4, rujukan Healing119 (119 ekstensi 8) |
| 2 | Bimbingan skripsi macet | 10 tonggak skripsi dengan progres, log bimbingan dengan peringatan jeda ≥14 hari, penyusun pesan ke dosen pembimbing |
| 3 | Krisis finansial & pinjaman online | Anggaran bulanan (sisa & jatah harian), kalkulator biaya pinjaman lengkap dengan langkah perhitungan dan biaya setara per tahun |
| 4 | Skill mismatch & pengangguran sarjana | Peta kesenjangan kemampuan untuk 5 bidang kerja dan tiga prioritas belajar |
| 5 | Free rider tugas kelompok | Pencatat tugas berbobot dan grafik kontribusi; menandai anggota dengan kontribusi di bawah separuh bagian adil |
| 6 | Pola makan buruk & gastritis | Pelacak keteraturan makan 7 hari dan hitung mundur jam makan berikutnya (fokus keteraturan, bukan kalori) |
| 7 | Kesepian mahasiswa rantau | Rencana terhubung mingguan dengan bank ide kegiatan |
| 8 | Manajemen waktu & overcommitment | Kalkulator kapasitas jam per minggu dan matriks prioritas (mendesak × penting) |
| 9 | Akomodasi kos & konflik tagihan | Pembagi tagihan bersama (rata atau sesuai hari tinggal) dan daftar cek kos sebelum membayar |
| 10 | Literasi sitasi ilmiah | Penyusun daftar pustaka APA 7 (jurnal, buku, web), sitasi dalam teks, dan daftar pustaka tersimpan |

Pemetaan sepuluh masalah mengikuti laporan riset tim di folder `Davina/`, `kayla/`, dan `naila/`.

## Prinsip desain

- **Melatih berpikir, bukan sekadar memberi jawaban.** Angka hasil hitungan ditampilkan bersama cara menghitungnya, dan hasil pemetaan dibingkai sebagai bahan refleksi.
- **Privasi.** Tidak ada akun, server, atau pengiriman data. Semua data disimpan di `localStorage` browser dan bisa dihapus dari menu *Tentang*.
- **Aman untuk topik sensitif.** Modul kesehatan mental tidak mendiagnosis. Jika pengguna menilai beban emosionalnya sangat berat, atau mencatat suasana hati buruk tiga hari berturut-turut, aplikasi menampilkan rujukan bantuan.

## Menjalankan

Cukup buka `index.html` di browser. Tidak perlu instalasi.

Agar bisa diakses daring lewat GitHub Pages: buka **Settings → Pages** di repositori, pilih branch `main` folder `/ (root)`, lalu buka `https://<username>.github.io/Kelompok-5-AI/Austin/`.
