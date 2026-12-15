# Riset Pasar: 10 Problematika Mahasiswa & Formulasi Solusi SaaS Komersial
**Kontributor:** Kayla Shafa (kaylashfsay@gmail.com)  
**Kelompok:** Kelompok 5 - AI  
**Kategori:** Market Research, Business Feasibility & Micro-SaaS Product Strategy  
**Tanggal:** November 2026  

---

## 📌 Ringkasan Eksekutif
Folder ini memuat dokumentasi riset pasar komprehensif berbasis data empiris terhadap **10 artikel riset, investigasi media, dan survei nasional** (KPK SPI Pendidikan, Kemnaker, UGM I-NAMHS, Populix, Jawa Pos, CNN Indonesia, dan Kompas) terkait persoalan krusial mahasiswa di Indonesia. 

Dari hasil sintesis masalah tersebut, dirumuskan ide produk Micro-SaaS komersial bernama **"Akademia AI (SkripsiMate)"**—platform *All-in-One AI Academic Co-Pilot, Verified Survey Respondent Pool, & Mock Defense Simulator* yang dirancang untuk menggantikan kebutuhan jasa joki ilegal melalui solusi yang 100% etis, legal, dan terjangkau bagi mahasiswa.

---

## 📂 Daftar Berkas dalam Folder `kayla/`
1. **`Laporan_Riset_Pasar_SaaS_Mahasiswa.pdf`**  
   Slide presentasi laporan riset pasar profesional (**14 halaman, rasio 16:9 widescreen**) dalam format PDF siap presentasi, mencakup:
   - *Slide 1–2:* Cover Deck & Executive Summary.
   - *Slide 3–4:* Matriks Komparatif 10 Artikel Riset & Fakta Empiris.
   - *Slide 5:* Analisis Kuadran Urgensi vs *Willingness to Pay* (The Sweet Spot).
   - *Slide 6–7:* Arsitektur Produk Akademia AI & Pemetaan Solusi ke 10 Masalah.
   - *Slide 8:* Market Sizing Indonesia (TAM: Rp 3,3 Triliun, SAM: Rp 768 Miliar, SOM: Rp 25,8 Miliar ARR).
   - *Slide 9:* Model Bisnis & Strategi Penetapan Harga (Freemium, Pay-as-you-go, B2B Kampus).
   - *Slide 10:* Analisis Kompetisi vs Joki Skripsi & Parit Bisnis (*Competitive Moats*).
   - *Slide 11:* Strategi Go-To-Market (GTM) Organik TikTok, Referral Loop & Duta Kampus.
   - *Slide 12:* Proyeksi Finansial 3 Tahun & Unit Economics ($LTV : CAC = 14,8\text{x}$, Gross Margin 86%).
   - *Slide 13:* Roadmap Peluncuran MVP 8 Minggu & Rekomendasi Tech Stack Modern.
   - *Slide 14:* Kesimpulan & Rencana Aksi Segera.

2. **`laporan_riset_pasar_saas_mahasiswa.md`**  
   Naskah lengkap laporan riset pasar komprehensif dalam format Markdown.

3. **`generate_deck.js` & `slide_deck_pdf.js`**  
   Script Node.js generator murni untuk merender slide presentasi PDF secara presisi tanpa ketergantungan library eksternal.

4. **Portal & 5 Website SaaS Mahasiswa (`index.html` + 5 subfolder):**
   - **`index.html`** — Portal hub yang menghubungkan seluruh 5 website.
   - **`01-akademia-ai-copilot/index.html`** — *Akademia AI (SkripsiMate)*: Generator Research Gap & Judul, Ethical Paraphraser + Sitasi APA/IEEE, Log Revisi & Chat Dosen.
   - **`02-surveypool-hub/index.html`** — *SurveyPool Hub*: Kalkulator sampel Slovin, order paket responden terverifikasi KTM, dan mode Earn isi survei dapat saldo.
   - **`03-statnaratif-bab4/index.html`** — *StatNaratif*: Interpreter output SPSS/SmartPLS menjadi narasi Bab 4 otomatis + kalkulator statistik deskriptif.
   - **`04-sidangsiap-simulator/index.html`** — *SidangSiap*: Simulator sidang skripsi suara/teks (AI Mock Defense), pemecah target anti-begadang, & latihan napas 4-7-8.
   - **`05-teamguard-careerbridge/index.html`** — *TeamGuard & CareerBridge*: Audit kontribusi tim anti *free-rider*, konverter proyek kuliah ke CV ATS, & kalkulator cashflow anak kos.

---

## 🔍 Tinjauan 10 Artikel Problematika Mahasiswa
1. **Kendala Responden & Olah Data Statistik** (*Jawa Pos & Riset Populix*): >70% mahasiswa macet di Bab 3 & 4 karena ketiadaan responden valid dan minimnya literasi software SPSS/SmartPLS.
2. **Krisis Integritas & Industri Joki Skripsi** (*KPK SPI Pendidikan & Kompas/Tirto*): 91% perguruan tinggi terindikasi praktik joki berbayar jutaan rupiah.
3. **Kesehatan Mental & Stres Akademik** (*Survei I-NAMHS UGM & Chegg*): 1 dari 3 mahasiswa mengalami anxiety/depresi, 60% kurang tidur kronis, dan 56% burnout.
4. **Jeratan Pinjol & Beban UKT** (*Investigasi CNN Indonesia & UMY/IPB*): Desakan biaya kuliah UKT dan gaya hidup mendorong mahasiswa ke pinjaman berbunga tinggi.
5. **Kesenjangan Keterampilan & Sarjana Menganggur** (*Kemnaker RI & BPS*): 1 juta sarjana menganggur akibat gap kurikulum kampus vs kebutuhan industri.
6. **Free-Rider Tugas Kelompok** (*Jurnal Psikologi Pendidikan & USD*): Beban kerja menumpuk pada mahasiswa aktif akibat budaya "numpang nama".
7. **Adaptasi & Biaya Hidup Mahasiswa Rantau** (*GoodStats & Jurnal Sosiohumaniora*): 68% mahasiswa rantau kesulitan kelola cashflow dan gizi akhir bulan.
8. **Dilema AI & Ketakutan False-Positive Turnitin** (*The Conversation & Kompas Tekno*): Mahasiswa cemas dituduh curang padahal hanya menggunakan AI untuk asistensi bahasa.
9. **Kebutuhan Side-Hustle Fleksibel vs Scam** (*IDN Times & Katadata*): Mahasiswa butuh penghasilan tambahan tapi rentan penipuan loker freelance.
10. **Kebuntuan Komunikasi Bimbingan Dosen** (*Media Indonesia & BEM SI*): Fenomena ghosting dosen dan revisi berbulan-bulan tanpa kejelasan feedback.

---

## 💡 Solusi Produk: Akademia AI (SkripsiMate)
- **AI Research & Gap Assistant:** Menemukan celah riset dan sitasi dari 10.000+ jurnal Sinta/Scopus.
- **SurveyPool Crowdsource:** Barter dan pembelian kuota responden kuesioner terverifikasi KTM/NIM mahasiswa aktif.
- **Data & Stats Explainer:** Mengubah output SPSS/SmartPLS menjadi narasi Bab 4 otomatis sesuai kaidah PUEBI.
- **AI Mock Defense Simulator:** Simulasi latihan sidang skripsi suara interaktif dengan prediksi pertanyaan penguji kritis.
- **Mekanisme Earn-while-Learn:** Mahasiswa dapat memperoleh uang saku legal dengan menjadi responden survei teman.

---

## 📈 Model Bisnis & Target Penjualan
- **Pro Subscription:** Rp 39.000 / bulan atau Rp 99.000 / semester.
- **SurveyPool Credits:** Rp 99.000 per 100 responden valid (Margin kotor 40%).
- **Campus Enterprise (B2B):** Rp 25.000.000 s/d Rp 50.000.000 / tahun untuk dashboard monitoring kelulusan prodi.
- **Target SOM (Tahun 3):** 100.000 pengguna aktif berbayar dengan target ARR **Rp 25,8 Miliar**.
