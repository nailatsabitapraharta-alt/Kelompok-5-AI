const fs = require('fs');
const path = require('path');
const { SlideDeckPdf } = require('./slide_deck_pdf');

const pdf = new SlideDeckPdf(960, 540);

// Palette definition
const C = {
  darkBg: [0.059, 0.090, 0.165],     // #0F172A Slate 900
  darkSurface: [0.118, 0.161, 0.231], // #1E293B Slate 800
  lightBg: [0.969, 0.976, 0.988],    // #F8FAFC Slate 50
  white: [1, 1, 1],
  primary: [0.145, 0.388, 0.922],    // #2563EB Blue 600
  primaryLight: [0.925, 0.953, 0.996],// Blue 50
  teal: [0.051, 0.580, 0.533],       // #0D9488 Teal 600
  tealLight: [0.941, 0.980, 0.976],   // Teal 50
  amber: [0.851, 0.467, 0.024],      // #D97706 Amber 600
  amberLight: [0.996, 0.976, 0.922], // Amber 50
  red: [0.863, 0.149, 0.149],        // #DC2626 Red 600
  redLight: [0.996, 0.949, 0.949],   // Red 50
  green: [0.086, 0.639, 0.290],      // #16A34A Green 600
  greenLight: [0.941, 0.988, 0.949], // Green 50
  textDark: [0.059, 0.090, 0.165],
  textBody: [0.200, 0.250, 0.330],
  textMuted: [0.450, 0.520, 0.600],
  textLight: [0.940, 0.960, 0.980],
  border: [0.886, 0.910, 0.941],
  borderDark: [0.20, 0.26, 0.35]
};

// ==========================================
// SLIDE 1: COVER
// ==========================================
{
  const s = pdf.addSlide();
  // Dark Background
  s.rect(0, 0, 960, 540, C.darkBg, null);

  // Decorative top accent strips
  s.rect(0, 532, 480, 8, C.primary, null);
  s.rect(480, 532, 480, 8, C.teal, null);

  // Background glow cards
  s.rect(600, 100, 300, 340, [0.08, 0.12, 0.20], null);
  s.rect(605, 105, 290, 330, null, [0.18, 0.24, 0.36], 1);

  // Category Tag
  s.badge('MARKET RESEARCH & FEASIBILITY REPORT', 55, 455, {
    bg: [0.15, 0.25, 0.45],
    color: [0.6, 0.8, 1],
    size: 10
  });

  // Main Title
  s.text('LAPORAN RISET PASAR:', 55, 400, {
    font: 'F2',
    size: 32,
    color: C.white
  });
  s.text('10 PROBLEMATIKA MAHASISWA', 55, 360, {
    font: 'F2',
    size: 32,
    color: [0.38, 0.65, 0.98]
  });
  s.text('& FORMULASI SOLUSI SAAS KOMERSIAL', 55, 320, {
    font: 'F2',
    size: 26,
    color: C.white
  });

  // Subtitle / Description
  s.wrappedText(
    'Studi komprehensif berbasis data empiris jurnal & investigasi media untuk memvalidasi peluang bisnis Micro-SaaS pendidikan tinggi berkelanjutan di Indonesia.',
    55, 275, 480, 18, {
      font: 'F1',
      size: 12,
      color: [0.75, 0.82, 0.90]
    }
  );

  // Feature Highlights Box inside Dark Surface (Right side)
  s.text('RINGKASAN METRIK PASAR', 625, 395, { font: 'F2', size: 12, color: [0.38, 0.65, 0.98] });

  // Metric 1
  s.rect(625, 305, 250, 70, [0.12, 0.18, 0.28], [0.22, 0.30, 0.45], 1);
  s.text('9,3 JUTA+', 640, 345, { font: 'F2', size: 22, color: C.white });
  s.text('Mahasiswa Aktif Nasional (PDDikti)', 640, 320, { font: 'F1', size: 9, color: [0.7, 0.78, 0.88] });

  // Metric 2
  s.rect(625, 220, 250, 70, [0.12, 0.18, 0.28], [0.22, 0.30, 0.45], 1);
  s.text('91% KAMPUS', 640, 260, { font: 'F2', size: 22, color: [0.95, 0.4, 0.4] });
  s.text('Terpapar Praktik Joki (Survei KPK SPI)', 640, 235, { font: 'F1', size: 9, color: [0.7, 0.78, 0.88] });

  // Metric 3
  s.rect(625, 135, 250, 70, [0.12, 0.18, 0.28], [0.22, 0.30, 0.45], 1);
  s.text('Rp 3,3 TRILIUN', 640, 175, { font: 'F2', size: 22, color: [0.2, 0.85, 0.6] });
  s.text('Estimasi Pengeluaran Riset & Karir / Thn', 640, 150, { font: 'F1', size: 9, color: [0.7, 0.78, 0.88] });

  // Metadata Footer
  s.rect(55, 80, 480, 1, [0.25, 0.32, 0.45], null);
  s.text('Target Solusi: "Akademia AI (SkripsiMate)" - Micro-SaaS B2C & B2B Dashboard', 55, 60, { font: 'F2', size: 10, color: C.white });
  s.text('Edisi Riset Strategis 2026 | Dokumen Validasi Bisnis Startup EdTech', 55, 42, { font: 'F1', size: 9, color: C.textMuted });
}

// ==========================================
// SLIDE 2: EXECUTIVE SUMMARY
// ==========================================
{
  const s = pdf.addSlide();
  s.rect(0, 0, 960, 540, C.lightBg, null);
  s.header('EXECUTIVE SUMMARY & LANDASAN STRATEGIS', 'RINGKASAN EKSEKUTIF', 2, 14);

  // 3 Pillar Cards
  const colW = 270;
  const colY = 90;
  const colH = 340;

  // Pillar 1: Problem
  s.card(45, colY, colW, colH, { fill: C.white, accentTop: C.red });
  s.badge('PROBLEMATIKA', 65, 395, { bg: C.redLight, color: C.red });
  s.text('Krisis Sistemik Mahasiswa', 65, 370, { font: 'F2', size: 14, color: C.textDark });
  s.wrappedText(
    'Riset terhadap 10 literatur dan data investigasi mengungkap 3 simpul masalah terbesar: (1) Skripsi macet akibat kendala responden & analisis data statistik, (2) Tekanan mental & godaan joki akibat keterbatasan bimbingan dosen, serta (3) Kesenjangan kompetensi kerja (1 juta sarjana menganggur).',
    65, 345, 230, 15, { font: 'F1', size: 9.5, color: C.textBody }
  );
  s.rect(65, 175, 230, 1, C.border, null);
  s.text('Fakta Lapangan Kunci:', 65, 155, { font: 'F2', size: 9.5, color: C.textDark });
  s.wrappedText(' Lebih dari 70% mahasiswa kesulitan mencari responden valid.\n 91% kampus terindikasi ada praktik transaksi joki ilegal.\n 1 dari 3 mahasiswa mengalami gangguan kecemasan akademik.', 65, 138, 230, 14, { font: 'F1', size: 8.5, color: C.textMuted });

  // Pillar 2: Opportunity
  s.card(345, colY, colW, colH, { fill: C.white, accentTop: C.amber });
  s.badge('PELUANG BISNIS', 365, 395, { bg: C.amberLight, color: C.amber });
  s.text('Willingness to Pay Tinggi', 365, 370, { font: 'F2', size: 14, color: C.textDark });
  s.wrappedText(
    'Fenomena maraknya joki tugas akhir dan bimbingan privat berbiaya ratusan ribu hingga jutaan rupiah membuktikan adanya daya beli riil yang besar di kalangan mahasiswa untuk solusi percepatan kelulusan yang terjamin.',
    365, 345, 230, 15, { font: 'F1', size: 9.5, color: C.textBody }
  );
  s.rect(365, 220, 230, 1, C.border, null);
  s.text('Potensi Pasar Komersial:', 365, 200, { font: 'F2', size: 9.5, color: C.textDark });
  s.wrappedText(' 3,2 Juta mahasiswa aktif di semester 5-8 (fase skripsi/magang).\n Pengeluaran darurat untuk joki mencapai Rp 1,5jt - Rp 4jt.\n Peluang disrupsi: Mengganti joki ilegal dengan SaaS legal & etis seharga Rp 39rb - Rp 99rb.', 365, 183, 230, 14, { font: 'F1', size: 8.5, color: C.textMuted });

  // Pillar 3: Proposed Solution
  s.card(645, colY, colW, colH, { fill: C.white, accentTop: C.green });
  s.badge('REKOMENDASI SAAS', 665, 395, { bg: C.greenLight, color: C.green });
  s.text('Akademia AI (SkripsiMate)', 665, 370, { font: 'F2', size: 14, color: C.textDark });
  s.wrappedText(
    'Platform SaaS All-in-One asisten riset skripsi etis berbasis AI yang dilengkapi kolam responden survei terverifikasi (SurveyPool), AI statistical explainer, dan simulasi sidang pendadaran interaktif.',
    665, 345, 230, 15, { font: 'F1', size: 9.5, color: C.textBody }
  );
  s.rect(665, 220, 230, 1, C.border, null);
  s.text('Keunggulan Model Bisnis:', 665, 200, { font: 'F2', size: 9.5, color: C.textDark });
  s.wrappedText(' Freemium Subscription (Rp 39k/bln & Rp 99k/semester).\n Pay-As-You-Go Credits untuk responden survei valid.\n Sisi "Earn": Mahasiswa dapat uang saku dari mengisi survei teman.', 665, 183, 230, 14, { font: 'F1', size: 8.5, color: C.textMuted });

  s.footer(2, 14);
}

// ==========================================
// SLIDE 3: 10 ARTIKEL - PART 1
// ==========================================
{
  const s = pdf.addSlide();
  s.rect(0, 0, 960, 540, C.lightBg, null);
  s.header('TINJAUAN 10 ARTIKEL RISET: PROBLEMATIKA MAHASISWA (1/2)', 'RISET LITERATUR & TEMUAN DATA', 3, 14);

  // Table header
  s.rect(45, 410, 870, 26, [0.15, 0.22, 0.35], null);
  s.text('NO & TOPIK', 55, 420, { font: 'F2', size: 9, color: C.white });
  s.text('SUMBER & METODOLOGI', 200, 420, { font: 'F2', size: 9, color: C.white });
  s.text('TEMUAN KUNCI / DATA FAKTA', 410, 420, { font: 'F2', size: 9, color: C.white });
  s.text('AKAR MASALAH (PAIN POINT)', 710, 420, { font: 'F2', size: 9, color: C.white });

  const articlesPart1 = [
    {
      no: '1. Riset & Survei Skripsi',
      source: 'Jawa Pos & Riset Populix (2024)',
      finding: '70%+ mahasiswa macet di Bab 3 & 4. Kesulitan target responden kuesioner valid, buta software SPSS/SmartPLS, timbul manipulasi data.',
      pain: 'Writer block metodologi, responden fiktif, biaya survei mandiri membengkak.'
    },
    {
      no: '2. Joki Skripsi & Integritas',
      source: 'KPK SPI Pendidikan & Kompas/Tirto',
      finding: '91% perguruan tinggi terindikasi praktik joki tugas akhir. 43% sivitas akademika mengakui keterlibatan jasa joki berbayar jutaan rupiah.',
      pain: 'Frustrasi bimbingan dosen, takut DO/telat lulus, komersialisasi joki terbuka di medsos.'
    },
    {
      no: '3. Stres & Mental Health',
      source: 'I-NAMHS & Chegg Global Student Survey',
      finding: '1 dari 3 mahasiswa mengalami gangguan kecemasan/depresi. 60% kurang tidur kronis, 56% alami academic burnout parah.',
      pain: 'Beban SKS padat, ekspektasi IPK tinggi, ketiadaan konseling sebaya yang privat.'
    },
    {
      no: '4. Finansial & Pinjol UKT',
      source: 'Investigasi CNN Indonesia & UMY/IPB',
      finding: 'Ratusan mahasiswa terjerat pinjol akibat desakan UKT dan gaya hidup konsumtif. KPPU soroti pinjaman berbunga tinggi di kampus.',
      pain: 'Gali lubang tutup lubang, debt collector teror, minim literasi keuangan anak rantau.'
    },
    {
      no: '5. Kesenjangan Skill Kerja',
      source: 'Kemnaker, BPS & Antara News (2024)',
      finding: '1 juta sarjana menganggur. Lebih dari 50% industri menyatakan lulusan tidak memiliki skill praktis siap pakai (skill mismatch).',
      pain: 'Kurikulum teoritis, ketiadaan portofolio nyata, gagal lolos screening CV ATS.'
    }
  ];

  let rowY = 345;
  articlesPart1.forEach((art, idx) => {
    const isEven = idx % 2 === 0;
    s.rect(45, rowY - 10, 870, 65, isEven ? C.white : [0.94, 0.96, 0.98], C.border, 1);
    s.badge(`ARTIKEL 0${idx + 1}`, 55, rowY + 32, { bg: C.primaryLight, color: C.primary, size: 8 });
    s.text(art.no, 55, rowY + 16, { font: 'F2', size: 10, color: C.textDark });
    s.text(art.source, 200, rowY + 20, { font: 'F2', size: 9, color: C.primary });
    s.wrappedText(art.finding, 410, rowY + 34, 280, 13, { font: 'F1', size: 8.5, color: C.textBody, maxLines: 4 });
    s.wrappedText(art.pain, 710, rowY + 34, 195, 13, { font: 'F1', size: 8.5, color: [0.75, 0.2, 0.2], maxLines: 4 });
    rowY -= 70;
  });

  s.footer(3, 14);
}

// ==========================================
// SLIDE 4: 10 ARTIKEL - PART 2
// ==========================================
{
  const s = pdf.addSlide();
  s.rect(0, 0, 960, 540, C.lightBg, null);
  s.header('TINJAUAN 10 ARTIKEL RISET: PROBLEMATIKA MAHASISWA (2/2)', 'RISET LITERATUR & TEMUAN DATA', 4, 14);

  // Table header
  s.rect(45, 410, 870, 26, [0.15, 0.22, 0.35], null);
  s.text('NO & TOPIK', 55, 420, { font: 'F2', size: 9, color: C.white });
  s.text('SUMBER & METODOLOGI', 200, 420, { font: 'F2', size: 9, color: C.white });
  s.text('TEMUAN KUNCI / DATA FAKTA', 410, 420, { font: 'F2', size: 9, color: C.white });
  s.text('AKAR MASALAH (PAIN POINT)', 710, 420, { font: 'F2', size: 9, color: C.white });

  const articlesPart2 = [
    {
      no: '6. Free-Rider Tugas Tim',
      source: 'Jurnal Psikologi Pendidikan & USD (2024)',
      finding: 'Social loafing (numpang nama) merajalela dalam tugas kelompok. Mahasiswa aktif memikul 80% beban pengerjaan tugas tanpa apresiasi adil.',
      pain: 'Prokrastinasi menular, tidak ada audit jejak kontribusi, nilai digeneralisir dosen.'
    },
    {
      no: '7. Adaptasi Anak Rantau',
      source: 'GoodStats & Jurnal Sosiohumaniora (2024)',
      finding: '68% mahasiswa rantau mengalami homesickness dan kesulitan alokasi uang saku bulanan. Pola konsumsi dan gizi memburuk di akhir bulan.',
      pain: 'Gagal kelola cashflow, tidak punya support network, isolasi sosial anak kos.'
    },
    {
      no: '8. AI Dilemma & Turnitin',
      source: 'The Conversation & Kompas Tekno (2024)',
      finding: 'Tingginya false-positive detektor AI Turnitin. Mahasiswa takut dituduh plagiat padahal hanya menggunakan AI untuk asistensi bahasa/parafrase.',
      pain: 'Kebingungan etika AI, ketakutan gagal uji similiaritas, sitasi manual berantakan.'
    },
    {
      no: '9. Minim Side-Hustle Aman',
      source: 'IDN Times & Survei Katadata (2024)',
      finding: '74% mahasiswa membutuhkan penghasilan tambahan fleksibel, namun 40%+ pernah menemui penipuan loker freelance atau bayaran tidak layak.',
      pain: 'Jadwal kuliah bentrok dengan kerja part-time, risiko penipuan kerja lepas.'
    },
    {
      no: '10. Bimbingan & Dosen Killer',
      source: 'Media Indonesia & BEM Seluruh Indonesia',
      finding: 'Mahasiswa mengeluhkan ghosting dosen, revisi tanpa kejelasan feedback, dan birokrasi bimbingan yang memakan waktu hingga berbulan-bulan.',
      pain: 'Ketakutan komunikasi dosen, jadwal bimbingan tidak pasti, timeline wisuda molor.'
    }
  ];

  let rowY = 345;
  articlesPart2.forEach((art, idx) => {
    const isEven = idx % 2 === 0;
    s.rect(45, rowY - 10, 870, 65, isEven ? C.white : [0.94, 0.96, 0.98], C.border, 1);
    s.badge(`ARTIKEL 0${idx + 6}`, 55, rowY + 32, { bg: C.tealLight, color: C.teal, size: 8 });
    s.text(art.no, 55, rowY + 16, { font: 'F2', size: 10, color: C.textDark });
    s.text(art.source, 200, rowY + 20, { font: 'F2', size: 9, color: C.teal });
    s.wrappedText(art.finding, 410, rowY + 34, 280, 13, { font: 'F1', size: 8.5, color: C.textBody, maxLines: 4 });
    s.wrappedText(art.pain, 710, rowY + 34, 195, 13, { font: 'F1', size: 8.5, color: [0.75, 0.2, 0.2], maxLines: 4 });
    rowY -= 70;
  });

  s.footer(4, 14);
}

// ==========================================
// SLIDE 5: SINTESIS & SWEET SPOT ANALISIS
// ==========================================
{
  const s = pdf.addSlide();
  s.rect(0, 0, 960, 540, C.lightBg, null);
  s.header('SINTESIS RISET: PEMETAAN PELUANG & WILLINGNESS TO PAY', 'ANALISIS CELAH PASAR', 5, 14);

  // Left Matrix Box (400 width)
  s.card(45, 80, 420, 360, { fill: C.white, accentTop: C.primary });
  s.text('MATRIX URGENSI VS WILLINGNESS TO PAY', 65, 415, { font: 'F2', size: 13, color: C.textDark });
  s.text('Memetakan 10 Masalah Mahasiswa ke Ranah Komersialisasi', 65, 398, { font: 'F1', size: 9, color: C.textMuted });

  // 2x2 Quadrant Visual
  s.rect(65, 150, 380, 230, [0.97, 0.98, 1], C.border, 1);
  s.rect(255, 150, 1, 230, C.border, null);
  s.rect(65, 265, 380, 1, C.border, null);

  // Top Right: HIGH Urgency, HIGH WTP (The Golden Sweet Spot)
  s.rect(256, 266, 188, 113, [0.88, 0.98, 0.92], null);
  s.badge('SWEET SPOT UTAMA', 270, 355, { bg: C.green, color: C.white, size: 8 });
  s.text('Skripsi, Riset & Responden', 270, 335, { font: 'F2', size: 10, color: C.green });
  s.wrappedText('Tuntutan lulus tepat waktu, ancaman bayar UKT ekstra Rp 3-15jt. Mahasiswa terbukti membayar joki Rp 1-4jt.', 270, 318, 165, 11, { font: 'F1', size: 7.5, color: C.textBody });

  // Top Left: HIGH Urgency, LOW WTP
  s.badge('URGENT BUT PRICE SENSITIVE', 80, 355, { bg: C.amberLight, color: C.amber, size: 7.5 });
  s.text('Mental Health & Pinjol', 80, 335, { font: 'F2', size: 10, color: C.amber });
  s.wrappedText('Butuh solusi gratis/subsidi. Sulit dimonetisasi langsung secara mahal.', 80, 318, 160, 11, { font: 'F1', size: 7.5, color: C.textMuted });

  // Bottom Right: LOW Urgency, HIGH WTP
  s.badge('SECONDARY VALUE', 270, 240, { bg: C.primaryLight, color: C.primary, size: 7.5 });
  s.text('Magang & CV ATS Ready', 270, 220, { font: 'F2', size: 10, color: C.primary });
  s.wrappedText('Bersedia membayar workshop / sertifikasi saat mendekati semester akhir.', 270, 203, 165, 11, { font: 'F1', size: 7.5, color: C.textMuted });

  // Bottom Left: LOW Urgency, LOW WTP
  s.badge('LOW PRIORITY', 80, 240, { bg: [0.92, 0.92, 0.94], color: C.textMuted, size: 7.5 });
  s.text('Free-rider & Adaptasi Kos', 80, 220, { font: 'F2', size: 10, color: C.textDark });
  s.wrappedText('Keluhan sosial harian, belum jadi pemicu transaksi komersial mandiri.', 80, 203, 160, 11, { font: 'F1', size: 7.5, color: C.textMuted });

  s.text('Sumbu Y: Urgensi Kebutuhan | Sumbu X: Kesediaan Membayar (WTP)', 65, 120, { font: 'F3', size: 8, color: C.textMuted });

  // Right Side: Strategic Deductions (430 width)
  s.card(490, 80, 425, 360, { fill: C.white, accentTop: C.green });
  s.text('3 KESIMPULAN STRATEGIS UNTUK SAAS', 510, 415, { font: 'F2', size: 13, color: C.textDark });

  const insights = [
    {
      num: '01',
      title: 'Problem Skripsi Memiliki Daya Beli Tertinggi',
      desc: 'Mahasiswa rela mengeluarkan uang jutaan rupiah untuk joki atau bimbingan privat karena risikonya fatal: tertunda wisuda dan harus membayar UKT semester berikutnya. Solusi SaaS di ranah ini memiliki Product-Market Fit alami.'
    },
    {
      num: '02',
      title: 'Kebutuhan Responden Survei Valid adalah Bottleneck',
      desc: 'Riset membuktikan 70%+ mahasiswa macet di pengumpulan data. Membangun fitur crowdsourcing responden terverifikasi adalah fitur magnet yang langsung menghasilkan transaksi berulang (pay-per-response).'
    },
    {
      num: '03',
      title: 'SaaS Harus Bersifat Etis & Anti-Joki (Compliance)',
      desc: 'Bukan menggantikan penulisan (ghostwriting/joki) yang berisiko di-banned kampus, melainkan memberdayakan mahasiswa dengan Co-Pilot Metodologi, Olah Data Statistik, dan Simulasi Sidang AI yang diakui kampus.'
    }
  ];

  let inY = 370;
  insights.forEach(item => {
    s.rect(510, inY - 50, 385, 65, [0.97, 0.98, 1], C.border, 1);
    s.badge(item.num, 520, inY - 10, { bg: C.primary, color: C.white, size: 9 });
    s.text(item.title, 555, inY - 6, { font: 'F2', size: 11, color: C.textDark });
    s.wrappedText(item.desc, 520, inY - 22, 365, 13, { font: 'F1', size: 8.5, color: C.textBody });
    inY -= 80;
  });

  s.footer(5, 14);
}

// ==========================================
// SLIDE 6: SOLUSI PRODUK SAAS
// ==========================================
{
  const s = pdf.addSlide();
  s.rect(0, 0, 960, 540, C.lightBg, null);
  s.header('FORMULASI PRODUK: "AKADEMIA AI (SKRIPSIMATE)"', 'PRODUK & VALUE PROPOSITION', 6, 14);

  // Hero Card Top (Full Width)
  s.card(45, 330, 870, 110, { fill: C.darkBg, shadow: true });
  s.badge('VALUE PROPOSITION RESMI', 65, 415, { bg: C.primary, color: C.white, size: 9 });
  s.text('Akademia AI: All-in-One AI Academic Co-Pilot & Verified Survey Hub', 65, 390, { font: 'F2', size: 18, color: C.white });
  s.wrappedText(
    '"Membantu mahasiswa menyelesaikan skripsi dan tugas akhir 3x lebih cepat, 100% etis bebas plagiarisme, dan mendapatkan ratusan responden survei valid tanpa harus menyewa joki ilegal."',
    65, 362, 830, 16, { font: 'F3', size: 11.5, color: [0.85, 0.92, 1] }
  );

  // 4 Core Architecture Modules
  const modW = 205;
  const modY = 80;
  const modH = 230;

  const modules = [
    {
      code: 'MODUL 01',
      title: 'AI Research Assistant',
      accent: C.primary,
      desc: 'Pencari Research Gap otomatis dari 10.000+ jurnal terindeks Sinta & Scopus. Merekomendasikan rumusan masalah, novelty riset, dan teori pendukung Bab 1-2.'
    },
    {
      code: 'MODUL 02',
      title: 'SurveyPool Crowdsource',
      accent: C.teal,
      desc: 'Ekosistem crowdsourcing responden kuesioner terverifikasi KTM/NIM aktif. Target demografi presisi (prodi, angkatan, domisili) tuntas dalam hitungan hari.'
    },
    {
      code: 'MODUL 03',
      title: 'Data & Stats Explainer',
      accent: C.amber,
      desc: 'Menerjemahkan output uji statistik SPSS, SmartPLS, & SEM menjadi narasi Bab 4 akademis otomatis yang siap dibaca dosen pembimbing.'
    },
    {
      code: 'MODUL 04',
      title: 'AI Mock Defense',
      accent: C.green,
      desc: 'Simulator sidang skripsi berbasis suara interaktif. Menguji mahasiswa dengan 50+ prediksi pertanyaan kritis penguji berdasarkan naskah tugas akhir.'
    }
  ];

  modules.forEach((m, idx) => {
    const mX = 45 + (idx * 222);
    s.card(mX, modY, modW, modH, { fill: C.white, accentTop: m.accent });
    s.badge(m.code, mX + 15, modY + 195, { bg: [0.93, 0.95, 0.98], color: m.accent, size: 8 });
    s.text(m.title, mX + 15, modY + 172, { font: 'F2', size: 12, color: C.textDark });
    s.wrappedText(m.desc, mX + 15, modY + 148, 175, 14, { font: 'F1', size: 8.5, color: C.textBody });

    s.rect(mX + 15, modY + 50, 175, 1, C.border, null);
    s.text('Status: Fitur Berbayar (Pro)', mX + 15, modY + 30, { font: 'F2', size: 8, color: m.accent });
  });

  s.footer(6, 14);
}

// ==========================================
// SLIDE 7: PEMETAAN FITUR KE 10 MASALAH
// ==========================================
{
  const s = pdf.addSlide();
  s.rect(0, 0, 960, 540, C.lightBg, null);
  s.header('SOLUSI SISTEMATIS: PEMETAAN FITUR KE 10 MASALAH ARTIKEL', 'ARSITEKTUR FITUR PRODUK', 7, 14);

  // 2-column layout mapping 10 issues
  const colW = 420;
  const colY = 80;
  const colH = 360;

  // Left Column: Academic & Research Issues (1-5)
  s.card(45, colY, colW, colH, { fill: C.white, accentTop: C.primary });
  s.text('SOLUSI MASALAH AKADEMIK & RISET (ARTIKEL 1 - 5)', 65, 415, { font: 'F2', size: 11, color: C.primary });

  const mapLeft = [
    { prob: 'Art 1 (Kendala Responden & Olah Data)', sol: 'Fitur SurveyPool: 100-500 responden valid + Stats Explainer Bab 4' },
    { prob: 'Art 2 (Industri Joki Skripsi Ilegal)', sol: 'Legal AI Co-Pilot: Bimbingan metode terstruktur seharga 1/20 biaya joki' },
    { prob: 'Art 3 (Kesehatan Mental & Burnout)', sol: 'Step-by-Step Milestone Tracker: Memecah skripsi jadi tugas harian rileks' },
    { prob: 'Art 4 (Jeratan Pinjol & Beban UKT)', sol: 'Mekanisme Earn: Mahasiswa dapat komisi uang saku dari mengisi survei' },
    { prob: 'Art 5 (Kesenjangan Skill Kerja)', sol: 'Portofolio Project Builder: Konversi tugas kuliah jadi portofolio siap kerja' }
  ];

  let lY = 385;
  mapLeft.forEach(item => {
    s.rect(65, lY - 45, 380, 50, [0.97, 0.98, 1], C.border, 1);
    s.text(item.prob, 75, lY - 10, { font: 'F2', size: 9, color: [0.75, 0.2, 0.2] });
    s.text('Solusi:', 75, lY - 26, { font: 'F2', size: 8.5, color: C.green });
    s.wrappedText(item.sol, 115, lY - 26, 315, 12, { font: 'F1', size: 8.5, color: C.textDark });
    lY -= 58;
  });

  // Right Column: Social, Collaboration & Ethics (6-10)
  s.card(495, colY, colW, colH, { fill: C.white, accentTop: C.teal });
  s.text('SOLUSI KOLABORASI, ETIKA & SOSIAL (ARTIKEL 6 - 10)', 515, 415, { font: 'F2', size: 11, color: C.teal });

  const mapRight = [
    { prob: 'Art 6 (Free-Rider Tugas Kelompok)', sol: 'Team Contribution Audit Trail: Pelacak porsi kerja per anggota kelompok' },
    { prob: 'Art 7 (Homesickness & Biaya Kos)', sol: 'Student Community Forum: Saling bertukar referensi & sharing info hemat' },
    { prob: 'Art 8 (Dilema AI & False Turnitin)', sol: 'Ethical Paraphraser & Citations: Format APA/IEEE aman uji plagiasi' },
    { prob: 'Art 9 (Ketiadaan Side-Hustle Aman)', sol: 'Peer-to-Peer Review Gig: Mahasiswa senior dibayar mereview draft junior' },
    { prob: 'Art 10 (Ghosting & Bimbingan Dosen)', sol: 'Supervisor Sync Log: Rekam jejak revisi ekspor PDF resmi tanda tangan' }
  ];

  let rY = 385;
  mapRight.forEach(item => {
    s.rect(515, rY - 45, 380, 50, [0.95, 0.99, 0.98], C.border, 1);
    s.text(item.prob, 525, rY - 10, { font: 'F2', size: 9, color: [0.75, 0.2, 0.2] });
    s.text('Solusi:', 525, rY - 26, { font: 'F2', size: 8.5, color: C.teal });
    s.wrappedText(item.sol, 565, rY - 26, 315, 12, { font: 'F1', size: 8.5, color: C.textDark });
    rY -= 58;
  });

  s.footer(7, 14);
}

// ==========================================
// SLIDE 8: MARKET SIZING (TAM SAM SOM)
// ==========================================
{
  const s = pdf.addSlide();
  s.rect(0, 0, 960, 540, C.lightBg, null);
  s.header('UKURAN PASAR & POTENSI PENDAPATAN (TAM, SAM, SOM)', 'MARKET SIZING DI INDONESIA', 8, 14);

  // 3 Funnel Cards
  const cards = [
    {
      type: 'TAM (TOTAL ADDRESSABLE MARKET)',
      num: '9,3 JUTA',
      sub: 'Total Mahasiswa Aktif di Indonesia',
      val: 'Rp 3,3 Triliun / Tahun',
      desc: 'Berdasarkan data resmi PDDikti Kemendikbudristek 2024 di 4.500+ perguruan tinggi negeri dan swasta dengan rata-rata belanja alat edukasi Rp 350.000/thn.',
      accent: C.primary,
      bg: C.primaryLight
    },
    {
      type: 'SAM (SERVICEABLE AVAILABLE MARKET)',
      num: '3,2 JUTA',
      sub: 'Mahasiswa Semester 5 - 8 (Tingkat Akhir)',
      val: 'Rp 768 Miliar / Tahun',
      desc: 'Kelompok mahasiswa aktif yang sedang wajib menyusun proposal, tugas akhir/skripsi, magang industri, dan membutuhkan responden riset segera.',
      accent: C.teal,
      bg: C.tealLight
    },
    {
      type: 'SOM (SERVICEABLE OBTAINABLE MARKET)',
      num: '100.000',
      sub: 'Target Pengguna Berbayar (3 Tahun)',
      val: 'Rp 25,8 Miliar ARR',
      desc: 'Penetrasi realistis 3,1% dari SAM mahasiswa Indonesia dengan rata-rata belanja Rp 258.000 per user (kombinasi langganan semester + kuota responden).',
      accent: C.green,
      bg: C.greenLight
    }
  ];

  cards.forEach((c, idx) => {
    const cX = 45 + (idx * 295);
    s.card(cX, 140, 280, 290, { fill: C.white, accentTop: c.accent });
    s.badge(c.type, cX + 15, 400, { bg: c.bg, color: c.accent, size: 8 });
    s.text(c.num, cX + 15, 360, { font: 'F2', size: 28, color: c.accent });
    s.text(c.sub, cX + 15, 335, { font: 'F2', size: 10, color: C.textDark });
    s.rect(cX + 15, 315, 250, 1, C.border, null);
    s.text('Estimasi Valuasi:', cX + 15, 295, { font: 'F1', size: 8.5, color: C.textMuted });
    s.text(c.val, cX + 15, 275, { font: 'F2', size: 14, color: C.green });
    s.wrappedText(c.desc, cX + 15, 245, 250, 14, { font: 'F1', size: 8.5, color: C.textBody });
  });

  // Market Drivers Banner
  s.card(45, 60, 870, 65, { fill: C.white });
  s.text('FAKTOR PENDORONG PASAR (GROWTH DRIVERS):', 65, 105, { font: 'F2', size: 10, color: C.textDark });
  s.wrappedText(
    ' 98% Mahasiswa menggunakan smartphone & mobile internet untuk kuliah harian.\n Adopsi AI (ChatGPT/Gemini) yang masif namun tanpa panduan etis kampus.\n Kenaikan biaya UKT membuat mahasiswa tidak boleh menunda semester kelulusan.',
    65, 88, 830, 13, { font: 'F1', size: 8.5, color: C.textBody }
  );

  s.footer(8, 14);
}

// ==========================================
// SLIDE 9: MODEL BISNIS & MONETISASI
// ==========================================
{
  const s = pdf.addSlide();
  s.rect(0, 0, 960, 540, C.lightBg, null);
  s.header('MODEL BISNIS & STRATEGI PRICING YANG DAPAT DIJUAL', 'MONETISASI SAAS', 9, 14);

  // 3 Pricing Tiers
  const tiers = [
    {
      name: 'FREE TIER',
      price: 'Rp 0',
      period: 'Gratis Selamanya',
      target: 'Lead Acquisition & Viralitas',
      accent: C.textMuted,
      bg: [0.93, 0.94, 0.96],
      features: [
        'Akses 3x Prompt Pencarian Judul & Gap/Hari',
        'Template Penulisan Proposal & Bab 1-5',
        'Kalkulator Sampel Slovin & Lemeshow',
        'Akses Komunitas Mahasiswa Peneliti',
        'Mendapatkan Poin dari Mengisi Survei Teman'
      ]
    },
    {
      name: 'PRO STUDENT',
      price: 'Rp 39.000 / bln',
      period: 'atau Rp 99.000 / Semester (Best Value)',
      target: 'Core Subscription Revenue',
      accent: C.primary,
      bg: C.primaryLight,
      features: [
        'Unlimited AI Research Gap & Citations',
        'AI Statistical Explainer (SPSS / SmartPLS)',
        'Unlimited AI Mock Defense (Simulasi Sidang)',
        'Ethical Paraphraser & Anti-Plagiasi Check',
        'Ekspor Catatan Bimbingan PDF Resmi Dosen'
      ]
    },
    {
      name: 'SURVEYPOOL CREDITS',
      price: 'Rp 99.000 / pack',
      period: 'Pay-As-You-Go (100 Responden Valid)',
      target: 'High-Margin Transactional Revenue',
      accent: C.green,
      bg: C.greenLight,
      features: [
        '100 Responden Mahasiswa Terverifikasi KTM',
        'Filter Kriteria Presisi (Prodi/Angkatan/Kota)',
        'Jaminan Kuesioner Valid & Bebas Bot/Spam',
        'Otomatis Export ke Excel & SPSS .SAV',
        'Opsi Tambahan: Rp 249.000 untuk 300 Responden'
      ]
    }
  ];

  tiers.forEach((t, idx) => {
    const tX = 45 + (idx * 295);
    s.card(tX, 130, 280, 310, { fill: C.white, accentTop: t.accent });
    s.badge(t.name, tX + 15, 415, { bg: t.bg, color: t.accent, size: 9 });
    s.text(t.price, tX + 15, 380, { font: 'F2', size: 20, color: C.textDark });
    s.text(t.period, tX + 15, 360, { font: 'F1', size: 8.5, color: C.textMuted });
    s.rect(tX + 15, 345, 250, 1, C.border, null);
    s.text('FITUR UTAMA:', tX + 15, 330, { font: 'F2', size: 8.5, color: C.textDark });

    let featY = 310;
    t.features.forEach(f => {
      s.text('[+]', tX + 15, featY, { font: 'F2', size: 8, color: t.accent });
      s.wrappedText(f, tX + 32, featY, 230, 12, { font: 'F1', size: 8, color: C.textBody });
      featY -= 20;
    });
  });

  // B2B Enterprise Bar at Bottom
  s.card(45, 55, 870, 65, { fill: C.darkSurface });
  s.badge('B2B INSTITUSI', 65, 95, { bg: [0.2, 0.3, 0.45], color: C.white, size: 8 });
  s.text('CAMPUS ENTERPRISE (FAKULTAS & PRODI): Rp 25.000.000 - Rp 50.000.000 / Tahun', 165, 100, { font: 'F2', size: 10, color: C.white });
  s.wrappedText(
    'Dashboard monitoring prodi untuk melacak kemajuan skripsi seluruh mahasiswa angkatan secara real-time, deteksi potensi drop-out dini, dan repositori riset digital fakultas.',
    165, 82, 730, 13, { font: 'F1', size: 8.5, color: [0.8, 0.88, 0.95] }
  );

  s.footer(9, 14);
}

// ==========================================
// SLIDE 10: ANALISIS KOMPETISI & MOAT
// ==========================================
{
  const s = pdf.addSlide();
  s.rect(0, 0, 960, 540, C.lightBg, null);
  s.header('ANALISIS KOMPETISI & KEUNGGULAN KOMPETITIF (MOAT)', 'LANDSKAP PERSAINGAN', 10, 14);

  // Comparison Matrix Table
  s.rect(45, 395, 870, 24, [0.15, 0.22, 0.35], null);
  s.text('PARAMETER / KRITERIA', 55, 403, { font: 'F2', size: 9, color: C.white });
  s.text('JASA JOKI SKRIPSI', 240, 403, { font: 'F2', size: 9, color: C.white });
  s.text('CHATGPT / AI GENERIK', 440, 403, { font: 'F2', size: 9, color: C.white });
  s.text('AKADEMIA AI (PROPOSED SAAS)', 680, 403, { font: 'F2', size: 9, color: [0.4, 0.9, 0.6] });

  const rows = [
    {
      param: 'Legalitas & Etika Kampus',
      joki: 'Ilegal / Ancaman DO',
      chatgpt: 'Abu-abu (Deteksi AI)',
      akademia: '100% Legal & Etis (Co-pilot Metodologi)'
    },
    {
      param: 'Biaya / Harga Layanan',
      joki: 'Sangat Mahal (Rp 1,5 - 4 Juta)',
      chatgpt: 'Gratis s/d $20/bln (Rp 320k)',
      akademia: 'Sangat Terjangkau (Rp 39k/bln - Rp 99k)'
    },
    {
      param: 'Akses Responden Survei Riil',
      joki: 'Sering Responden Palsu/Bot',
      chatgpt: 'Tidak Tersedia',
      akademia: 'Terverifikasi KTM Mahasiswa Aktif'
    },
    {
      param: 'Konteks Format Skripsi Lokal',
      joki: 'Tergantung Oknum Joki',
      chatgpt: 'Format Barat / Tidak Paham PUEBI',
      akademia: 'Standar Format Bab 1-5 Kampus Indonesia'
    },
    {
      param: 'Simulasi Sidang & Persiapan Mental',
      joki: 'Mahasiswa Bingung Saat Diuji',
      chatgpt: 'Hanya Teks Pasif',
      akademia: 'AI Mock Defense Tanya-Jawab Interaktif'
    }
  ];

  let compY = 345;
  rows.forEach((r, idx) => {
    const isEven = idx % 2 === 0;
    s.rect(45, compY - 8, 870, 42, isEven ? C.white : [0.94, 0.96, 0.98], C.border, 1);
    s.text(r.param, 55, compY + 14, { font: 'F2', size: 9.5, color: C.textDark });
    s.text(r.joki, 240, compY + 14, { font: 'F1', size: 9, color: [0.8, 0.2, 0.2] });
    s.text(r.chatgpt, 440, compY + 14, { font: 'F1', size: 9, color: C.amber });
    s.text(r.akademia, 680, compY + 14, { font: 'F2', size: 9, color: C.green });
    compY -= 46;
  });

  // Moat Box Below Table
  s.card(45, 60, 870, 95, { fill: C.white, accentLeft: C.green });
  s.text('4 PARIT PERTAHANAN BISNIS UTAMA (COMPETITIVE MOATS):', 65, 130, { font: 'F2', size: 10, color: C.textDark });
  s.wrappedText(
    '1. Network Effect Responden: Semakin banyak mahasiswa bergabung mengisi kuesioner, semakin cepat survei selesai.\n2. Localized Academic Dataset: Prompt engine disesuaikan dengan kurikulum Dikti & gaya penulisan ilmiah Indonesia.\n3. Brand Trust & Compliance: Berposisi sebagai mitra integritas akademik universitas, bukan musuh kampus.',
    65, 110, 830, 14, { font: 'F1', size: 8.5, color: C.textBody }
  );

  s.footer(10, 14);
}

// ==========================================
// SLIDE 11: GO-TO-MARKET STRATEGY
// ==========================================
{
  const s = pdf.addSlide();
  s.rect(0, 0, 960, 540, C.lightBg, null);
  s.header('GO-TO-MARKET (GTM) & STRATEGI AKUISISI PENGGUNA', 'STRATEGI PEMASARAN', 11, 14);

  // 4 Acquisition Funnels
  const funnels = [
    {
      phase: 'FASE 1: VIRAL ORGANIC',
      title: 'Short-Form Content Engine',
      accent: C.primary,
      points: [
        'Konten edukasi relateable di TikTok & Reels: "Cara olah data Bab 4 dalam 5 menit", "POV diuji dosen killer".',
        'Menyajikan simulasi AI Mock Defense yang dramatis dan menghibur namun sangat bermanfaat.',
        'Target: 50.000 Organik Followers & 200.000 Website Visits dalam 3 bulan pertama.'
      ]
    },
    {
      phase: 'FASE 2: PRODUCT-LED GROWTH',
      title: 'Free Engineering-as-Marketing',
      accent: C.teal,
      points: [
        'Merilis free tools tanpa registrasi: "Free Generator Judul Skripsi Berdasarkan Jurusan", "Kalkulator Rumus Slovin".',
        'Viral Loop: "Dapatkan 50 responden survei gratis jika mengundang 3 teman kampusmu mendaftar".',
        'Conversion: 15% pengguna free tools upgrade ke Pro Subscription.'
      ]
    },
    {
      phase: 'FASE 3: COMMUNITY ADVOCACY',
      title: 'Campus Ambassador Network',
      accent: C.amber,
      points: [
        'Merekrut 100 Campus Ambassador di 50 universitas terkemuka (UI, UGM, ITB, Unair, Undip, Brawijaya, dll).',
        'Komisi afiliasi 20% untuk setiap langganan paket Pro yang berhasil dijual di lingkungan prodi/fakultas.',
        'Ambassador menyelenggarakan bedah proposal gratis bersama BEM kampus.'
      ]
    },
    {
      phase: 'FASE 4: INSTITUTIONAL SALES',
      title: 'Partnership BEM & Fakultas',
      accent: C.green,
      points: [
        'Menyelenggarakan webinar berskala nasional: "Tips Tuntas Skripsi Tanpa Stres & Joki".',
        'Menawarkan pilot program gratis dashboard monitoring tugas akhir untuk 5 Fakultas Percontohan.',
        'Membuka gerbang lisensi enterprise B2B tingkat universitas.'
      ]
    }
  ];

  funnels.forEach((f, idx) => {
    const fX = 45 + (idx * 222);
    s.card(fX, 75, 205, 360, { fill: C.white, accentTop: f.accent });
    s.badge(f.phase, fX + 12, 410, { bg: [0.93, 0.95, 0.98], color: f.accent, size: 7.5 });
    s.text(f.title, fX + 12, 385, { font: 'F2', size: 10.5, color: C.textDark });
    s.rect(fX + 12, 365, 180, 1, C.border, null);

    let pY = 345;
    f.points.forEach(pt => {
      s.text('>', fX + 12, pY, { font: 'F2', size: 9, color: f.accent });
      s.wrappedText(pt, fX + 24, pY, 170, 13, { font: 'F1', size: 8, color: C.textBody });
      pY -= 65;
    });
  });

  s.footer(11, 14);
}

// ==========================================
// SLIDE 12: PROYEKSI FINANSIAL & UNIT ECONOMICS
// ==========================================
{
  const s = pdf.addSlide();
  s.rect(0, 0, 960, 540, C.lightBg, null);
  s.header('PROYEKSI FINANSIAL 3 TAHUN & UNIT ECONOMICS', 'ANALISIS KELAYAKAN FINANSIAL', 12, 14);

  // Left Card: Unit Economics (400 width)
  s.card(45, 80, 420, 360, { fill: C.white, accentTop: C.green });
  s.text('UNIT ECONOMICS PER PENGGUNA BERBAYAR', 65, 415, { font: 'F2', size: 13, color: C.textDark });

  const metrics = [
    { label: 'Customer Acquisition Cost (CAC)', val: 'Rp 14.500', note: 'Efisien berkat konten organik TikTok & sistem referral' },
    { label: 'Average Revenue Per User (ARPU)', val: 'Rp 198.000', note: 'Kombinasi langganan Pro semester + paket responden' },
    { label: 'Estimated Lifetime Value (LTV)', val: 'Rp 215.000', note: 'Siklus hidup mahasiswa aktif skripsi (2-3 semester)' },
    { label: 'LTV : CAC Ratio', val: '14,8 x', note: 'Benchmark SaaS ideal > 3x (Sangat Sehat & Menguntungkan)' },
    { label: 'Gross Margin (Langganan Pro)', val: '86%', note: 'Biaya server cloud & LLM API tokens Rp 5.500 / user' },
    { label: 'Payback Period', val: '< 1 Bulan', note: 'Modal akuisisi kembali pada transaksi perdana' }
  ];

  let mY = 380;
  metrics.forEach(m => {
    s.rect(65, mY - 35, 380, 42, [0.97, 0.98, 1], C.border, 1);
    s.text(m.label, 75, mY - 8, { font: 'F2', size: 9, color: C.textDark });
    s.text(m.val, 335, mY - 8, { font: 'F2', size: 12, color: C.green });
    s.text(m.note, 75, mY - 24, { font: 'F1', size: 7.5, color: C.textMuted });
    mY -= 48;
  });

  // Right Card: 3-Year Projections Table (430 width)
  s.card(490, 80, 425, 360, { fill: C.white, accentTop: C.primary });
  s.text('PROYEKSI PENDAPATAN & LABA BERSIH (3 TAHUN)', 510, 415, { font: 'F2', size: 13, color: C.textDark });

  s.rect(510, 365, 385, 24, [0.15, 0.22, 0.35], null);
  s.text('METRIK FINANSIAL', 520, 373, { font: 'F2', size: 8.5, color: C.white });
  s.text('TAHUN 1', 655, 373, { font: 'F2', size: 8.5, color: C.white });
  s.text('TAHUN 2', 735, 373, { font: 'F2', size: 8.5, color: C.white });
  s.text('TAHUN 3', 820, 373, { font: 'F2', size: 8.5, color: C.white });

  const finRows = [
    { name: 'Pengguna Aktif Terdaftar', y1: '80.000', y2: '250.000', y3: '650.000' },
    { name: 'Pengguna Berbayar (Paying)', y1: '12.000', y2: '45.000', y3: '120.000' },
    { name: 'Pendapatan B2C (Langganan)', y1: 'Rp 1,18 M', y2: 'Rp 4,45 M', y3: 'Rp 11,88 M' },
    { name: 'Pendapatan SurveyPool', y1: 'Rp 420 Jt', y2: 'Rp 1,57 M', y3: 'Rp 4,20 M' },
    { name: 'Pendapatan B2B Kampus', y1: 'Rp 50 Jt', y2: 'Rp 350 Jt', y3: 'Rp 1,25 M' },
    { name: 'TOTAL GROSS REVENUE', y1: 'Rp 1,65 M', y2: 'Rp 6,37 M', y3: 'Rp 17,33 M', bold: true },
    { name: 'Beban Operasional & API', y1: 'Rp 980 Jt', y2: 'Rp 2,85 M', y3: 'Rp 6,80 M' },
    { name: 'ESTIMASI LABA BERSIH (NET)', y1: 'Rp 670 Jt', y2: 'Rp 3,52 M', y3: 'Rp 10,53 M', bold: true, green: true }
  ];

  let rY = 330;
  finRows.forEach((fr, idx) => {
    const isEven = idx % 2 === 0;
    s.rect(510, rY - 6, 385, 26, isEven ? C.white : [0.95, 0.97, 0.99], C.border, 1);
    s.text(fr.name, 520, rY + 8, { font: fr.bold ? 'F2' : 'F1', size: 8, color: fr.green ? C.green : (fr.bold ? C.primary : C.textDark) });
    s.text(fr.y1, 655, rY + 8, { font: fr.bold ? 'F2' : 'F1', size: 8, color: fr.green ? C.green : C.textDark });
    s.text(fr.y2, 735, rY + 8, { font: fr.bold ? 'F2' : 'F1', size: 8, color: fr.green ? C.green : C.textDark });
    s.text(fr.y3, 820, rY + 8, { font: fr.bold ? 'F2' : 'F1', size: 8, color: fr.green ? C.green : C.textDark });
    rY -= 30;
  });

  s.footer(12, 14);
}

// ==========================================
// SLIDE 13: MVP DEVELOPMENT ROADMAP
// ==========================================
{
  const s = pdf.addSlide();
  s.rect(0, 0, 960, 540, C.lightBg, null);
  s.header('ROADMAP PENGEMBANGAN MVP & ARSITEKTUR TEKNOLOGI', 'EKSEKUSI TEKNOLOGI', 13, 14);

  // Top Tech Stack Bar
  s.card(45, 340, 870, 100, { fill: C.white, accentTop: C.primary });
  s.text('REKOMENDASI MODERN LEAN TECH STACK (COST-EFFICIENT):', 65, 415, { font: 'F2', size: 11, color: C.textDark });

  const stack = [
    { title: 'Frontend & UI', val: 'Next.js 14, Tailwind CSS, Shadcn UI (Vercel Host)' },
    { title: 'Backend & DB', val: 'Supabase (PostgreSQL, Auth, Realtime, Edge Functions)' },
    { title: 'AI & Vector Engine', val: 'Google Gemini Flash / Claude 3.5 Haiku + pgvector' },
    { title: 'Payment Gateway', val: 'Midtrans / Xendit (Support QRIS, ShopeePay, VA Bank)' }
  ];

  stack.forEach((st, idx) => {
    const stX = 65 + (idx * 215);
    s.rect(stX, 355, 205, 50, [0.96, 0.98, 1], C.border, 1);
    s.text(st.title, stX + 10, 390, { font: 'F2', size: 9, color: C.primary });
    s.wrappedText(st.val, stX + 10, 375, 185, 11, { font: 'F1', size: 7.5, color: C.textDark });
  });

  // 4 Sprint Weeks (Roadmap)
  const sprints = [
    {
      week: 'MINGGU 1 - 2',
      phase: 'Sprint 1: Core Engine',
      items: [
        'Desain UI/UX Figma berorientasi mobile-first.',
        'Setup database Supabase, Auth Google/SSO kampus.',
        'Riset prompt engineering khusus Bab 1-5 skripsi.',
        'Membangun integrasi LLM API & memory context.'
      ]
    },
    {
      week: 'MINGGU 3 - 4',
      phase: 'Sprint 2: SurveyPool Hub',
      items: [
        'Membangun modul form kuesioner interaktif.',
        'Sistem verifikasi mahasiswa aktif & pencegahan bot.',
        'Integrasi Payment Gateway QRIS & sistem kredit saldo.',
        'Fitur otomatisasi export data ke format SPSS / Excel.'
      ]
    },
    {
      week: 'MINGGU 5 - 6',
      phase: 'Sprint 3: Mock Defense & Beta',
      items: [
        'Integrasi Web Speech API untuk simulasi sidang suara.',
        'Algoritma prediksi pertanyaan dosen penguji skripsi.',
        'Closed beta testing bersama 150 mahasiswa tingkat akhir.',
        'Feedback iteration & tuning akurasi parafrase.'
      ]
    },
    {
      week: 'MINGGU 7 - 8',
      phase: 'Sprint 4: Public Launch',
      items: [
        'Rilis Free Engineering Tools (Judul Generator).',
        'Peluncuran kampanye media sosial TikTok & Instagram.',
        'Aktivasi 30 Campus Ambassador di universitas utama.',
        'Mulai monetisasi paket Pro & penjualan SurveyPool.'
      ]
    }
  ];

  sprints.forEach((sp, idx) => {
    const spX = 45 + (idx * 222);
    s.card(spX, 75, 205, 245, { fill: C.white, accentTop: C.teal });
    s.badge(sp.week, spX + 12, 295, { bg: C.tealLight, color: C.teal, size: 8 });
    s.text(sp.phase, spX + 12, 275, { font: 'F2', size: 10, color: C.textDark });
    s.rect(spX + 12, 255, 180, 1, C.border, null);

    let spY = 240;
    sp.items.forEach(it => {
      s.text('*', spX + 12, spY, { font: 'F2', size: 9, color: C.teal });
      s.wrappedText(it, spX + 22, spY, 170, 12, { font: 'F1', size: 8, color: C.textBody });
      spY -= 48;
    });
  });

  s.footer(13, 14);
}

// ==========================================
// SLIDE 14: KESIMPULAN & LANGKAH AKSI SEGERA
// ==========================================
{
  const s = pdf.addSlide();
  // Dark Background for strong conclusion
  s.rect(0, 0, 960, 540, C.darkBg, null);
  s.rect(0, 532, 960, 8, C.green, null);

  s.badge('KESIMPULAN & RENCANA AKSI SEGERA', 55, 485, { bg: [0.12, 0.25, 0.2], color: [0.3, 0.9, 0.5], size: 10 });
  s.text('MENGAPA SAAS INI HARUS DIEKSEKUSI SEKARANG?', 55, 450, { font: 'F2', size: 24, color: C.white });

  // 3 Conclusion Cards
  const conc = [
    {
      title: 'Validasi Masalah Terbukti Nyata & Mendesak',
      desc: '10 Artikel kredibel dari KPK, Kemnaker, UGM, hingga media nasional membuktikan bahwa mahasiswa berhadapan langsung dengan hambatan akademik dan karir yang belum terselesaikan.'
    },
    {
      title: 'Willingness to Pay Tinggi Menggantikan Joki',
      desc: 'Pasar joki membuktikan mahasiswa bersedia membayar jutaan rupiah. Akademia AI menawarkan alternatif yang 100% legal, etis, dan 10x lebih murah sehingga mudah diadopsi massal.'
    },
    {
      title: 'Lean Execution dengan Potensi Laba Miliaran',
      desc: 'Dengan biaya awal minimal menggunakan API LLM dan arsitektur serverless, bisnis dapat mencapai break-even dalam waktu kurang dari 3 bulan dan memproyeksikan laba Rp 670jt di tahun pertama.'
    }
  ];

  let cY = 320;
  conc.forEach((item, idx) => {
    s.rect(55, cY, 850, 75, [0.10, 0.15, 0.25], [0.20, 0.28, 0.42], 1);
    s.badge(`POIN 0${idx + 1}`, 70, cY + 48, { bg: C.primary, color: C.white, size: 8.5 });
    s.text(item.title, 140, cY + 52, { font: 'F2', size: 12, color: C.white });
    s.wrappedText(item.desc, 70, cY + 30, 810, 14, { font: 'F1', size: 9.5, color: [0.8, 0.88, 0.95] });
    cY -= 95;
  });

  // Call to action button box
  s.rect(55, 65, 850, 48, [0.08, 0.6, 0.35], null);
  s.text('ACTION PLAN MINGGU INI:', 80, 85, { font: 'F2', size: 12, color: C.white });
  s.text('1. Deploy Landing Page Pre-Launch | 2. Luncurkan Judul Generator | 3. Kumpulkan 1.000 Waitlist Mahasiswa', 260, 85, { font: 'F1', size: 10, color: C.white });

  s.rect(55, 38, 850, 1, [0.2, 0.28, 0.4], null);
  s.text('Dokumen Disiapkan untuk: Founder, Product Manager, & Investor | Akademia AI 2026', 55, 22, { font: 'F1', size: 8.5, color: [0.6, 0.7, 0.8] });
  s.text('Slide 14 dari 14', 850, 22, { font: 'F2', size: 8.5, color: [0.6, 0.7, 0.8] });
}

// Write the PDF file
const pdfBuffer = pdf.buildBuffer();

const outPath1 = path.join('C:\\Users\\LENOVO\\.gemini\\antigravity\\scratch', 'Laporan_Riset_Pasar_SaaS_Mahasiswa.pdf');
const outPath2 = path.join('C:\\Users\\LENOVO\\.gemini\\antigravity\\brain\\72014571-a834-4fb7-86ab-1707295fabaa', 'Laporan_Riset_Pasar_SaaS_Mahasiswa.pdf');

fs.writeFileSync(outPath1, pdfBuffer);
fs.writeFileSync(outPath2, pdfBuffer);

console.log(`PDF successfully generated!`);
console.log(`Scratch path: ${outPath1} (${fs.statSync(outPath1).size} bytes)`);
console.log(`Artifact path: ${outPath2} (${fs.statSync(outPath2).size} bytes)`);
