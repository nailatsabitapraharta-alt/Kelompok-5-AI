/* SkripsiMate — dashboard logic (Tahap 3: Supabase Auth + DB + Gemini via Edge Function)
   - Tab switching
   - Generator judul (Gemini, fallback prototype lokal)
   - Parafrase (Gemini, fallback perapihan lokal, tidak menambah data)
   - Sitasi APA 7th / IEEE (alat bantu lokal)
   - Log revisi (Supabase per user) + progress
   - Template pesan dosen (Gemini, fallback template lokal)
   - Kuota AI 5x/hari untuk Gratis + peringatan verifikasi
   - Copy helpers
*/
(async function () {
  'use strict';

  // ---------- Utilities ----------
  function $(id) { return document.getElementById(id); }
  function showMsg(id, text, type) {
    const el = $(id);
    if (!el) return;
    el.className = 'form-message show ' + (type || 'info');
    el.textContent = text;
  }
  function clearMsg(id) {
    const el = $(id);
    if (!el) return;
    el.className = 'form-message';
    el.textContent = '';
  }
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function normalizeSpaces(str) {
    return String(str).replace(/\s+/g, ' ').trim();
  }

  async function copyText(text, btn) {
    const label = btn ? btn.querySelector('span') : null;
    const original = label ? label.textContent : null;
    try {
      await navigator.clipboard.writeText(text);
      if (btn && label) {
        btn.classList.add('copied');
        label.textContent = 'Tersalin';
        setTimeout(function () {
          btn.classList.remove('copied');
          label.textContent = original;
        }, 1600);
      }
      return true;
    } catch (e) {
      // Fallback
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        if (btn && label) {
          btn.classList.add('copied');
          label.textContent = 'Tersalin';
          setTimeout(function () {
            btn.classList.remove('copied');
            label.textContent = original;
          }, 1600);
        }
        document.body.removeChild(ta);
        return true;
      } catch (err) {
        document.body.removeChild(ta);
        return false;
      }
    }
  }


  // ---------- Supabase + Auth Gate ----------
  function getConfig() {
    const cfg = window.SKRIPSIMATE_CONFIG || {};
    const url = (cfg.SUPABASE_URL || '').trim();
    const key = (cfg.SUPABASE_ANON_KEY || '').trim();
    const ready = url && key && !url.includes('PASTE_') && !key.includes('PASTE_');
    return { url: url, key: key, ready: ready };
  }

  const cfg = getConfig();
  if (!cfg.ready) {
    document.body.innerHTML = '<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;font-family:Source Sans 3,sans-serif;background:#F3F6F4;color:#17211B;"><div style="max-width:560px;background:#fff;border:1px solid #D7E2DA;border-radius:14px;padding:28px;"><h1 style="font-family:Bricolage Grotesque,sans-serif;margin:0 0 10px;font-size:28px;">Setup Supabase belum selesai</h1><p style="margin:0 0 14px;line-height:1.7;color:#4D5A54;">Buka file <code>config.js</code> di folder project, lalu isi <code>SUPABASE_URL</code> dan <code>SUPABASE_ANON_KEY</code> dari Supabase Dashboard.</p><a href="./auth.html" style="color:#14532D;font-weight:700;">Kembali ke halaman masuk</a></div></div>';
    return;
  }

  const sb = window.supabase.createClient(cfg.url, cfg.key);
  const { data: sessionData, error: sessionError } = await sb.auth.getSession();
  const session = sessionData && sessionData.session;
  if (sessionError || !session) {
    window.location.href = './auth.html';
    return;
  }

  const currentUser = session.user;
  const userEmail = currentUser.email || '';

  // Show user info
  const accountStatus = $('accountStatus');
  if (accountStatus) accountStatus.textContent = 'Masuk sebagai ' + userEmail;
  const emailDisplay = $('userEmailDisplay');
  if (emailDisplay) emailDisplay.textContent = userEmail;
  const navAuthLink = $('navAuthLink');
  if (navAuthLink) { navAuthLink.textContent = 'Dashboard'; navAuthLink.href = './dashboard.html'; }

  // Logout
  const btnLogout = $('btnLogout');
  if (btnLogout) {
    btnLogout.addEventListener('click', async function () {
      btnLogout.disabled = true;
      btnLogout.textContent = 'Keluar...';
      await sb.auth.signOut();
      window.location.href = './auth.html';
    });
  }

  // Load profile (plan/is_pro)
  async function loadProfile() {
    try {
      const { data, error } = await sb.from('profiles').select('display_name,is_pro,email').eq('id', currentUser.id).single();
      if (error) return null;
      return data;
    } catch (e) { return null; }
  }
  const profile = await loadProfile();
  const isPro = !!(profile && profile.is_pro);
  if (isPro) {
    const pill = $('planPill');
    if (pill) { pill.textContent = 'Pro'; pill.classList.add('pro'); }
    const quota = $('quotaText');
    if (quota) quota.textContent = 'Akun Pro aktif.';
  }

  // ---------- Gemini via Supabase Edge Function (Tahap 3) ----------
  // API key Gemini TIDAK ada di website. Website hanya kirim JWT user ke Edge Function.
  const aiFunctionUrl = cfg.url.replace(/\/+$/, '') + '/functions/v1/ai-generate';
  const FREE_AI_LIMIT = 5;
  let aiUsage = { used: 0, limit: FREE_AI_LIMIT, isPro: isPro };

  function todayUTC() { return new Date().toISOString().slice(0, 10); }

  function updateQuotaUI() {
    const quotaText = $('quotaText');
    const quotaFill = $('quotaFill');
    if (!quotaText) return;
    if (isPro) {
      quotaText.textContent = 'Akun Pro aktif. Batas harian tidak berlaku.';
      if (quotaFill) quotaFill.style.width = '100%';
      return;
    }
    const used = aiUsage.used || 0;
    const limit = aiUsage.limit || FREE_AI_LIMIT;
    const sisa = Math.max(0, limit - used);
    quotaText.textContent = 'AI Gratis: ' + used + '/' + limit + ' dipakai hari ini • sisa ' + sisa + 'x.';
    if (quotaFill) quotaFill.style.width = Math.min(100, Math.round((used / limit) * 100)) + '%';
  }

  async function loadUsage() {
    if (isPro) { updateQuotaUI(); return; }
    try {
      const { data, error } = await sb.from('usage_daily')
        .select('ai_count')
        .eq('user_id', currentUser.id)
        .eq('usage_date', todayUTC())
        .maybeSingle();
      if (error) throw error;
      aiUsage.used = (data && data.ai_count) || 0;
    } catch (e) {
      aiUsage.used = aiUsage.used || 0;
    }
    updateQuotaUI();
  }

  function aiErrorText(err) {
    const e = err || {};
    if (e.code === 'QUOTA') return 'Batas AI Gratis 5x/hari sudah habis. Coba lagi besok, atau pakai alat bantu tanpa AI yang tersedia.';
    if (e.code === 'SERVER_NOT_CONFIGURED') return 'Gemini belum dikonfigurasi di server Supabase (secret belum diisi).';
    if (e.code === 'GEMINI_QUOTA') return 'Kuota API Gemini sedang penuh. Tunggu sebentar lalu coba lagi.';
    if (e.code === 'GEMINI_ERROR') return 'Gemini menolak permintaan: ' + (e.message || 'coba lagi nanti.');
    if (e.code === 'NOT_FOUND') return 'Edge Function belum di-deploy.';
    if (e.code === 'NO_SESSION') return 'Sesi berakhir. Silakan masuk lagi.';
    if (e.code === 'NETWORK') return 'Tidak tersambung ke server AI. Cek koneksi internetmu.';
    return e.message || 'Gagal meminta hasil AI. Coba lagi.';
  }

  function formatAIText(text) {
    return '<div class="paraphrase-output">' +
      '<span class="output-label">Hasil Gemini • alat bantu</span>' +
      '<p class="output-text">' + escapeHtml(text).replace(/\n/g, '<br>') + '</p>' +
      '<p class="output-note"><strong>Wajib verifikasi:</strong> Periksa kembali isi, sumber, dan kesesuaian dengan aturan kampus/dosenmu sebelum dipakai. AI bisa keliru.</p>' +
      '</div>';
  }

  async function callAI(task, payload) {
    const token = await ambilToken();

    let res;
    try {
      const response = await fetch(aiFunctionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + token,
          'apikey': cfg.key
        },
        body: JSON.stringify({ task: task, payload: payload })
      });
      const raw = await response.text();
      try { res = JSON.parse(raw); } catch (e) { res = {}; }
      if (!response.ok && !res.code) {
        if (response.status === 404) res.code = 'NOT_FOUND';
        else if (response.status === 401 || response.status === 403) res.code = 'NO_SESSION';
        else res.code = 'SERVER_ERROR';
      }
    } catch (e) {
      throw { code: 'NETWORK', message: 'Tidak tersambung ke server AI. Cek koneksi internetmu.' };
    }

    if (res.ok && res.text) {
      if (res.usage && typeof res.usage.used === 'number') {
        aiUsage.used = res.usage.used;
      }
      updateQuotaUI();
      return res;
    }
    throw res;
  }

  function bisaFallback(err) {
    return !!err && ['NOT_FOUND', 'NETWORK', 'SERVER_NOT_CONFIGURED', 'SERVER_ERROR'].indexOf(err.code) !== -1;
  }

  // Ambil token terbaru saat tombol diklik (token lama bisa kedaluwarsa saat halaman dibuka).
  async function ambilToken() {
    const { data } = await sb.auth.getSession();
    const t = data && data.session && data.session.access_token;
    if (!t) throw { code: 'NO_SESSION', message: 'Sesi berakhir. Masuk lagi ya.' };
    return t;
  }

  // ---------- Pembayaran QRIS (Tahap 4) ----------
  // Alur demo. Order & status Pro tetap tersimpan di Supabase.
  const simulateFunctionUrl = cfg.url.replace(/\/+$/, '') + '/functions/v1/simulate-payment';
  const simulateWebhookUrl = cfg.url.replace(/\/+$/, '') + '/functions/v1/simulate-webhook';
  const btnUpgrade = $('btnUpgrade');
  const paymentNote = $('paymentNote');
  const simPanel = $('simPanel');
  const simDetail = $('simDetail');
  const btnSimConfirm = $('btnSimConfirm');
  const btnSimCancel = $('btnSimCancel');
  let simOrderId = '';
  let simToken = '';

  function setPaymentNote(text, type) {
    if (!paymentNote) return;
    paymentNote.textContent = text;
    paymentNote.style.color = type === 'error' ? '#B4232E' : type === 'success' ? '#14532D' : '';
  }
  function setUpgradeVisible(visible) {
    if (!btnUpgrade) return;
    btnUpgrade.style.display = visible ? '' : 'none';
  }
  function tampilkanPanelBayar(visible) {
    if (simPanel) simPanel.style.display = visible ? '' : 'none';
  }
  if (isPro) {
    setUpgradeVisible(false);
    setPaymentNote('Pro aktif. Terima kasih sudah mendukung SkripsiMate.', 'success');
  }

  async function mulaiUpgrade() {
    if (!btnUpgrade) return;
    setPaymentNote('Menyiapkan QRIS...', 'info');
    btnUpgrade.disabled = true;
    btnUpgrade.textContent = 'Menyiapkan...';

    try {
      const token = session && session.access_token;
      if (!token) throw { code: 'NO_SESSION', message: 'Sesi berakhir. Masuk lagi ya.' };

      const response = await fetch(simulateFunctionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + token,
          'apikey': cfg.key
        },
        body: JSON.stringify({})
      });
      const raw = await response.text();
      let res = {};
      try { res = JSON.parse(raw); } catch (e) { /* biarkan kosong */ }
      if (!response.ok && !res.code) res.code = response.status === 404 ? 'NOT_FOUND' : 'SERVER_ERROR';

      if (!res.ok) {
        if (res.code === 'ALREADY_PRO') {
          setPaymentNote('Akunmu sudah Pro.', 'success');
          setUpgradeVisible(false);
          return;
        }
        if (res.code === 'NOT_FOUND' || res.code === 'SERVER_NOT_CONFIGURED') {
          setPaymentNote('Server pembayaran belum siap. Coba lagi nanti.', 'error');
          return;
        }
        setPaymentNote('DEBUG SERVER: ' + JSON.stringify(res), 'error');
        return;
      }

      simOrderId = res.orderId;
      simToken = res.verificationToken;
      if (simDetail) {
        simDetail.textContent = 'Order: ' + res.orderId + ' • Nominal: Rp 99.000';
      }
      tampilkanPanelBayar(true);
      setPaymentNote('QRIS siap. Scan lalu klik konfirmasi pembayaran.', 'info');
    } catch (err) {
      const e = err || {};
      setPaymentNote(e.message || 'Gagal menyiapkan pembayaran. Coba lagi.', 'error');
    } finally {
      btnUpgrade.disabled = false;
      btnUpgrade.textContent = 'Upgrade Pro • Rp 99.000';
    }
  }

  async function konfirmasiPembayaran() {
    if (!simOrderId || !simToken) return;
    if (btnSimConfirm) {
      btnSimConfirm.disabled = true;
      btnSimConfirm.textContent = 'Memverifikasi...';
    }
    try {
      const token = session && session.access_token;
      if (!token) throw { code: 'NO_SESSION', message: 'Sesi berakhir. Masuk lagi ya.' };

      const response = await fetch(simulateWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + token,
          'apikey': cfg.key
        },
        body: JSON.stringify({ orderId: simOrderId, verificationToken: simToken })
      });
      const raw = await response.text();
      let res = {};
      try { res = JSON.parse(raw); } catch (e) { /* biarkan kosong */ }
      if (!response.ok && !res.code) res.code = response.status === 404 ? 'NOT_FOUND' : 'SERVER_ERROR';

      if (!res.ok) {
        if (res.code === 'NOT_FOUND') {
          setPaymentNote('Server pembayaran belum siap. Coba lagi nanti.', 'error');
          return;
        }
        setPaymentNote(res.message || 'Gagal mengonfirmasi pembayaran. Coba lagi.', 'error');
        return;
      }

      setPaymentNote('Pembayaran berhasil. Pro aktif!', 'success');
      tampilkanPanelBayar(false);
      setUpgradeVisible(false);
      setTimeout(function () { window.location.reload(); }, 1200);
    } catch (err) {
      const e = err || {};
      setPaymentNote(e.message || 'Gagal menghubungi server pembayaran. Coba lagi.', 'error');
    } finally {
      if (btnSimConfirm) {
        btnSimConfirm.disabled = false;
        btnSimConfirm.textContent = 'Saya sudah bayar';
      }
    }
  }

  if (btnUpgrade) btnUpgrade.addEventListener('click', mulaiUpgrade);
  if (btnSimConfirm) btnSimConfirm.addEventListener('click', konfirmasiPembayaran);
  if (btnSimCancel) btnSimCancel.addEventListener('click', function () {
    tampilkanPanelBayar(false);
    setPaymentNote('Dibatalkan. Status Pro belum berubah.', 'info');
  });

  // ---------- Workspace tabs ----------
  const tabs = Array.from(document.querySelectorAll('.workspace-tab[data-panel]'));
  const panels = Array.from(document.querySelectorAll('.workspace-panel'));

  function activatePanel(panelId, focusBtn) {
    tabs.forEach(function (btn) {
      const active = btn.dataset.panel === panelId;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-selected', String(active));
      btn.setAttribute('tabindex', active ? '0' : '-1');
      if (active && focusBtn) btn.focus();
    });
    panels.forEach(function (panel) {
      const active = panel.id === panelId;
      panel.classList.toggle('active', active);
      panel.hidden = !active;
    });
  }

  tabs.forEach(function (btn, index) {
    btn.addEventListener('click', function () { activatePanel(btn.dataset.panel, false); });
    btn.addEventListener('keydown', function (e) {
      let next = null;
      if (e.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (e.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      if (next === null) return;
      e.preventDefault();
      activatePanel(tabs[next].dataset.panel, true);
    });
  });

  // URL param ?tool=judul|parafrase|sitasi|bimbingan
  const params = new URLSearchParams(window.location.search);
  const toolParam = params.get('tool');
  const toolMap = { judul: 'panel-judul', parafrase: 'panel-parafrase', sitasi: 'panel-sitasi', bimbingan: 'panel-bimbingan' };
  if (toolParam && toolMap[toolParam]) {
    activatePanel(toolMap[toolParam], false);
  }
  if (params.get('upgrade') === '1') {
    setPaymentNote('Klik tombol "Upgrade Pro • Rp 99.000" untuk membuka QRIS.', 'info');
  }

  // ---------- Judul Generator (prototype) ----------
  const judulBank = {
    informatika: {
      Kuantitatif: [
        { t: 'Pengaruh {topik} terhadap Produktivitas Belajar Mahasiswa {prodi}', gap: 'Studi sebelumnya lebih banyak membahas adopsi teknologi secara umum, belum spesifik pada konteks {topik} di kalangan mahasiswa {prodi}.', arah: 'Tentukan variabel bebas/terikat, susun instrumen, dan uji hubungan secara statistik.' },
        { t: 'Analisis Faktor-Faktor yang Memengaruhi Minat Mahasiswa dalam Menggunakan {topik}', gap: 'Masih terbatas bukti empiris lokal tentang faktor penerimaan {topik} pada mahasiswa tingkat akhir.', arah: 'Gunakan model penerimaan teknologi yang relevan, lalu validasi dengan data survei.' }
      ],
      Kualitatif: [
        { t: 'Pengalaman Mahasiswa {prodi} dalam Menghadapi {topik} selama Penyusunan Tugas Akhir', gap: 'Kajian terdahulu cenderung kuantitatif dan belum menggali pengalaman pengguna secara mendalam.', arah: 'Wawancara semi-terstruktur, koding tematik, dan jelaskan konteks partisipan.' },
        { t: 'Studi Kasus Pemanfaatan {topik} pada Proses Belajar Mahasiswa {prodi}', gap: 'Belum banyak studi kasus yang menjelaskan praktik nyata penggunaan {topik} di lingkungan kampus.', arah: 'Pilih kasus spesifik, kumpulkan observasi/wawancara, dan tarik pola temuan.' }
      ],
      'Mixed Methods': [
        { t: 'Evaluasi Penggunaan {topik} oleh Mahasiswa {prodi}: Pendekatan Mixed Methods', gap: 'Data kuantitatif sering ada, tetapi belum dilengkapi penjelasan kualitatif tentang alasan di balik pola penggunaan.', arah: 'Gabungkan survei dan wawancara untuk menjelaskan hasil angka secara lebih utuh.' }
      ],
      'R&D': [
        { t: 'Pengembangan Media Pendukung Berbasis {topik} untuk Mahasiswa {prodi}', gap: 'Belum banyak solusi terancang yang diuji langsung pada kebutuhan mahasiswa terkait {topik}.', arah: 'Definisikan kebutuhan, rancang prototipe, uji coba, dan evaluasi hasilnya.' }
      ]
    },
    manajemen: {
      Kuantitatif: [
        { t: 'Pengaruh {topik} terhadap Keputusan Mahasiswa pada Konteks {prodi}', gap: 'Penelitian sebelumnya belum banyak menguji {topik} pada populasi mahasiswa dengan variabel perilaku yang spesifik.', arah: 'Tetapkan variabel, hipotesis, dan uji menggunakan regresi/SEM sesuai kebutuhan.' },
        { t: 'Analisis Pengaruh Persepsi Manfaat dan Kemudahan {topik} terhadap Minat Penggunaan Mahasiswa', gap: 'Masih perlu bukti lokal mengenai faktor yang paling berpengaruh terhadap minat penggunaan {topik}.', arah: 'Susun kuesioner, uji validitas/reliabilitas, lalu analisis pengaruh antarvariabel.' }
      ],
      Kualitatif: [
        { t: 'Strategi Mahasiswa {prodi} dalam Mengelola {topik}: Studi Kualitatif', gap: 'Belum banyak studi yang mengeksplorasi alasan dan strategi personal mahasiswa terkait {topik}.', arah: 'Gunakan wawancara mendalam untuk memetakan motif, hambatan, dan strategi.' }
      ],
      'Mixed Methods': [
        { t: 'Analisis {topik} pada Mahasiswa {prodi} dengan Pendekatan Mixed Methods', gap: 'Temuan perilaku belum banyak dipadukan dengan penjelasan konteks dari pengalaman mahasiswa.', arah: 'Mulai dari survei, lalu perdalam temuan utama lewat wawancara.' }
      ],
      'R&D': [
        { t: 'Pengembangan Model Pendampingan {topik} untuk Mahasiswa {prodi}', gap: 'Belum ada model intervensi sederhana yang dirancang khusus untuk konteks {topik} di kampus.', arah: 'Rancang model, uji kelayakan, dan ukur respons pengguna.' }
      ]
    },
    psikologi: {
      Kuantitatif: [
        { t: 'Hubungan antara {topik} dan Stres Akademik pada Mahasiswa Tingkat Akhir', gap: 'Studi terdahulu belum konsisten dalam menjelaskan hubungan {topik} dengan kondisi akademik mahasiswa.', arah: 'Gunakan instrumen baku yang relevan, pastikan sampling jelas, dan uji hubungan.' },
        { t: 'Peran {topik} terhadap Kesejahteraan Psikologis Mahasiswa {prodi}', gap: 'Masih sedikit bukti lokal yang menguji peran {topik} pada populasi mahasiswa {prodi}.', arah: 'Tentukan konstruk psikologis yang diukur dan uji dengan analisis yang sesuai.' }
      ],
      Kualitatif: [
        { t: 'Dinamika Pengalaman Mahasiswa dalam Menghadapi {topik}', gap: 'Pendekatan angka belum menangkap makna subjektif pengalaman mahasiswa terkait {topik}.', arah: 'Pakai wawancara mendalam dan analisis tematik dengan menjaga etika penelitian.' }
      ],
      'Mixed Methods': [
        { t: 'Gambaran dan Pengalaman {topik} pada Mahasiswa {prodi}: Pendekatan Mixed Methods', gap: 'Perlu gabungan data ukuran dan narasi agar gambaran {topik} lebih lengkap.', arah: 'Ukur gejala/pola secara kuantitatif lalu jelaskan konteksnya lewat wawancara.' }
      ],
      'R&D': [
        { t: 'Pengembangan Program Intervensi Ringan untuk Membantu Mahasiswa Mengelola {topik}', gap: 'Belum banyak rancangan intervensi praktis yang diuji pada konteks mahasiswa terkait {topik}.', arah: 'Rancang modul/intervensi, validasi ahli, dan uji coba terbatas.' }
      ]
    },
    komunikasi: {
      Kuantitatif: [
        { t: 'Pengaruh Paparan Konten {topik} terhadap Sikap Mahasiswa {prodi}', gap: 'Penelitian sebelumnya belum banyak mengukur pengaruh paparan {topik} pada audiens mahasiswa secara spesifik.', arah: 'Definisikan variabel paparan/sikap, susun skala, dan uji pengaruh.' }
      ],
      Kualitatif: [
        { t: 'Konstruksi Makna {topik} di Kalangan Mahasiswa {prodi}', gap: 'Belum banyak kajian yang melihat bagaimana mahasiswa memaknai {topik} dalam konteks sehari-hari.', arah: 'Gunakan pendekatan kualitatif (fenomenologi/analisis wacana/studi kasus) sesuai tujuan.' },
        { t: 'Strategi Komunikasi Terkait {topik} pada Komunitas Mahasiswa', gap: 'Masih minim studi yang memetakan praktik komunikasi nyata terkait {topik}.', arah: 'Kumpulkan data observasi/wawancara dan analisis pola strategi komunikasi.' }
      ],
      'Mixed Methods': [
        { t: 'Persepsi dan Praktik Komunikasi Mahasiswa terkait {topik}: Pendekatan Mixed Methods', gap: 'Data survei persepsi belum banyak dipadukan dengan praktik komunikasi yang sebenarnya.', arah: 'Kombinasikan survei dan wawancara/analisis konten.' }
      ],
      'R&D': [
        { t: 'Pengembangan Materi Edukasi Komunikasi tentang {topik} untuk Mahasiswa', gap: 'Belum ada materi teruji yang dirancang khusus untuk kebutuhan komunikasi terkait {topik}.', arah: 'Rancang materi, uji keterbacaan/efektivitas, lalu perbaiki.' }
      ]
    },
    kesehatan: {
      Kuantitatif: [
        { t: 'Hubungan {topik} dengan Perilaku Kesehatan Mahasiswa {prodi}', gap: 'Bukti lokal mengenai hubungan {topik} dengan perilaku kesehatan mahasiswa masih terbatas.', arah: 'Tentukan variabel dan instrumen yang valid, lalu uji hubungan.' }
      ],
      Kualitatif: [
        { t: 'Pengalaman Mahasiswa {prodi} dalam Menghadapi {topik}', gap: 'Aspek pengalaman dan hambatan personal terkait {topik} belum banyak dieksplorasi.', arah: 'Wawancara mendalam dengan memperhatikan etika dan kerahasiaan partisipan.' }
      ],
      'Mixed Methods': [
        { t: 'Analisis {topik} pada Mahasiswa {prodi}: Pendekatan Mixed Methods', gap: 'Perlu gabungan data kuantitatif dan narasi untuk memahami {topik} secara lebih menyeluruh.', arah: 'Gunakan survei awal lalu perdalam dengan wawancara.' }
      ],
      'R&D': [
        { t: 'Pengembangan Media Edukasi {topik} untuk Mahasiswa {prodi}', gap: 'Belum banyak media edukasi yang dirancang dan diuji untuk konteks {topik}.', arah: 'Rancang media, validasi ahli, dan uji pemahaman pengguna.' }
      ]
    },
    hukum: {
      Kuantitatif: [
        { t: 'Persepsi Mahasiswa {prodi} terhadap {topik} dan Implikasinya pada Sikap Hukum', gap: 'Masih terbatas data survei tentang persepsi mahasiswa terkait {topik}.', arah: 'Ukur persepsi/sikap dengan instrumen jelas dan analisis deskriptif/inferensial.' }
      ],
      Kualitatif: [
        { t: 'Analisis Pemahaman Mahasiswa {prodi} terhadap {topik}: Studi Kualitatif', gap: 'Kajian normatif ada, tetapi pemahaman praktis mahasiswa terhadap {topik} belum banyak diteliti.', arah: 'Gunakan wawancara/studi dokumen untuk memetakan pemahaman dan kesenjangan.' }
      ],
      'Mixed Methods': [
        { t: 'Pemahaman dan Sikap Mahasiswa {prodi} terhadap {topik}: Pendekatan Mixed Methods', gap: 'Belum banyak studi yang menggabungkan pemetaan sikap dan alasan di baliknya.', arah: 'Gabungkan survei persepsi dengan wawancara mendalam.' }
      ],
      'R&D': [
        { t: 'Pengembangan Modul Edukasi {topik} untuk Mahasiswa {prodi}', gap: 'Belum ada modul edukasi kontekstual yang diuji efektivitasnya pada mahasiswa.', arah: 'Rancang modul, validasi, dan uji coba terbatas.' }
      ]
    }
  };

  function getIdeas(prodi, metode, topik) {
    const byProdi = judulBank[prodi] || judulBank.informatika;
    const list = byProdi[metode] || byProdi.Kuantitatif || Object.values(byProdi)[0];
    const prodiLabel = {
      informatika: 'Informatika/Sistem Informasi',
      manajemen: 'Manajemen/Bisnis',
      psikologi: 'Psikologi/Pendidikan',
      komunikasi: 'Ilmu Komunikasi/Sosial',
      kesehatan: 'Kesehatan',
      hukum: 'Hukum'
    }[prodi] || 'bidang terkait';

    return list.slice(0, 3).map(function (item) {
      return {
        title: item.t.replace(/\{topik\}/g, topik).replace(/\{prodi\}/g, prodiLabel),
        gap: item.gap.replace(/\{topik\}/g, topik).replace(/\{prodi\}/g, prodiLabel),
        arah: item.arah.replace(/\{topik\}/g, topik).replace(/\{prodi\}/g, prodiLabel)
      };
    });
  }

  let lastJudulText = '';

  function renderJudul() {
    clearMsg('judulMsg');
    const prodi = $('prodi').value;
    const metode = $('metode').value;
    const topikRaw = $('topik').value;
    const topik = normalizeSpaces(topikRaw);

    if (!topik) {
      showMsg('judulMsg', 'Kata kunci/topik belum diisi. Tulis topik yang ingin kamu teliti dulu ya.', 'error');
      $('topik').focus();
      return;
    }
    if (topik.length < 3) {
      showMsg('judulMsg', 'Topiknya terlalu pendek. Tambahkan sedikit detail agar hasilnya lebih terarah.', 'error');
      $('topik').focus();
      return;
    }

    const ideas = getIdeas(prodi, metode, topik);
    const prodiLabel = $('prodi').options[$('prodi').selectedIndex].text;
    const metodeLabel = $('metode').options[$('metode').selectedIndex].text;

    const html = ideas.map(function (idea, i) {
      return '<article class="result-card">' +
        '<span class="tag">Opsi ' + (i + 1) + ' • ' + escapeHtml(metode) + '</span>' +
        '<h4>' + escapeHtml(idea.title) + '</h4>' +
        '<p><strong>Research gap (awal):</strong> ' + escapeHtml(idea.gap) + '</p>' +
        '<p><strong>Arah langkah awal:</strong> ' + escapeHtml(idea.arah) + '</p>' +
      '</article>';
    }).join('');

    $('judulOutput').innerHTML = html;
    $('judulMeta').textContent = ideas.length + ' opsi • ' + prodiLabel + ' • ' + metode;

    lastJudulText = 'ARAH JUDUL SKRIPSIMATE (PROTOTYPE)\n' +
      'Topik: ' + topik + '\n' +
      'Program studi: ' + prodiLabel + '\n' +
      'Metode: ' + metodeLabel + '\n\n' +
      ideas.map(function (idea, i) {
        return 'Opsi ' + (i + 1) + ': ' + idea.title + '\n' +
          'Research gap (awal): ' + idea.gap + '\n' +
          'Arah langkah awal: ' + idea.arah;
      }).join('\n\n') +
      '\n\nCatatan: Research gap ini perlu diverifikasi ke jurnal asli dan didiskusikan dengan dosen pembimbing.';
  }

  async function generateJudulAI() {
    clearMsg('judulMsg');
    const prodi = normalizeSpaces($('prodi').value);
    const metode = normalizeSpaces($('metode').value);
    const topik = normalizeSpaces($('topik').value);
    if (!topik) {
      showMsg('judulMsg', 'Kata kunci/topik belum diisi. Tulis topik yang ingin kamu teliti dulu ya.', 'error');
      $('topik').focus();
      return;
    }
    if (topik.length < 3) {
      showMsg('judulMsg', 'Topiknya terlalu pendek. Tambahkan sedikit detail agar hasilnya lebih terarah.', 'error');
      $('topik').focus();
      return;
    }

    const prodiLabel = $('prodi').options[$('prodi').selectedIndex].text;
    const metodeLabel = $('metode').options[$('metode').selectedIndex].text;
    const btn = $('btnGenerateJudul');
    btn.disabled = true;
    btn.textContent = 'Meminta saran AI...';
    showMsg('judulMsg', 'Gemini sedang menyusun arah judul dan research gap...', 'info');

    try {
      const res = await callAI('judul', { prodi: prodiLabel, metode: metodeLabel, topik: topik });
      $('judulOutput').innerHTML = formatAIText(res.text);
      $('judulMeta').textContent = 'Dibuat Gemini • ' + prodiLabel + ' • ' + metodeLabel;
      lastJudulText = 'ARAH JUDUL SKRIPSIMATE (GEMINI)\nTopik: ' + topik +
        '\nProgram studi: ' + prodiLabel + '\nMetode: ' + metodeLabel + '\n\n' + res.text +
        '\n\nCatatan: perlu diverifikasi ke literatur asli dan dosen pembimbing.';
      showMsg('judulMsg', 'Selesai. Baca ulang dan verifikasi sebelum dipakai.', 'success');
      loadUsage().catch(function () {});
    } catch (err) {
      if (bisaFallback(err)) {
        renderJudul();
        showMsg('judulMsg', aiErrorText(err) + ' Contoh lokal ditampilkan sementara.', 'info');
      } else {
        showMsg('judulMsg', aiErrorText(err), 'error');
      }
    } finally {
      btn.disabled = false;
      btn.textContent = 'Buat arah judul';
    }
  }
  $('btnGenerateJudul').addEventListener('click', generateJudulAI);
  $('btnResetJudul').addEventListener('click', function () {
    $('topik').value = '';
    $('judulOutput').innerHTML = '<div class="empty-state">Hasil arah judul akan muncul di sini. Isi form lalu klik <strong>Buat arah judul</strong>.</div>';
    $('judulMeta').textContent = 'Belum ada hasil.';
    lastJudulText = '';
    clearMsg('judulMsg');
    $('topik').focus();
  });
  $('copyJudulBtn').addEventListener('click', function () {
    if (!lastJudulText) { showMsg('judulMsg', 'Belum ada hasil yang bisa disalin. Buat arah judul dulu ya.', 'error'); return; }
    copyText(lastJudulText, $('copyJudulBtn'));
  });
  // ---------- Paraphrase (prototype lokal, ringan & aman) ----------
  // Catatan: ini perapihan ringan lokal (mode tanpa AI / fallback bila Edge Function belum aktif).
  // Aturan: tidak menambah fakta/data, tidak mengubah maksud.
  const safeReplacements = [
    [/\bnggak\b/gi, 'tidak'],
    [/\bgak\b/gi, 'tidak'],
    [/\bga\b/gi, 'tidak'],
    [/\bngga\b/gi, 'tidak'],
    [/\baku\b/gi, 'penulis'],
    [/\bgue\b/gi, 'penulis'],
    [/\bgw\b/gi, 'penulis'],
    [/\bbanget\b/gi, 'sangat'],
    [/\bbikin\b/gi, 'membuat'],
    [/\bkayak\b/gi, 'seperti'],
    [/\budah\b/gi, 'sudah'],
    [/\bbelum\b/gi, 'belum'],
    [/\btau\b/gi, 'tahu'],
    [/\bkarna\b/gi, 'karena'],
    [/\bsoalnya\b/gi, 'karena'],
    [/\bbutuh\b/gi, 'memerlukan'],
    [/\bngebantu\b/gi, 'membantu'],
    [/\bngerjain\b/gi, 'mengerjakan'],
    [/\bkesusahan\b/gi, 'kesulitan'],
    [/\bsusah\b/gi, 'sulit']
  ];

  function lightParaphrase(input) {
    let t = normalizeSpaces(input);
    if (!t) return '';

    // Safe word replacements (meaning-preserving, common informal -> formal)
    safeReplacements.forEach(function (pair) {
      t = t.replace(pair[0], pair[1]);
    });

    // Normalize whitespace around punctuation
    t = t.replace(/\s+([,.;:!?])/g, '$1').replace(/([,.;:!?])([^\s\d"')\]])/g, '$1 $2');
    t = normalizeSpaces(t);

    // Split into sentences (simple)
    const parts = t.split(/(?<=[.!?])\s+/).filter(Boolean);
    const sentences = parts.length ? parts : [t];

    const cleaned = sentences.map(function (s) {
      let x = s.trim();
      if (!x) return '';
      // Capitalize first letter
      x = x.charAt(0).toUpperCase() + x.slice(1);
      // Ensure ending punctuation
      if (!/[.!?]$/.test(x)) x += '.';
      return x;
    }).filter(Boolean);

    return cleaned.join(' ');
  }

  let lastParaText = '';

  function renderParaphrase() {
    clearMsg('paraMsg');
    const raw = $('draftText').value;
    const input = normalizeSpaces(raw);
    if (!input) {
      showMsg('paraMsg', 'Draf belum diisi. Tempel kalimat yang ingin dirapikan dulu ya.', 'error');
      $('draftText').focus();
      return;
    }
    if (input.length < 15) {
      showMsg('paraMsg', 'Drafnya terlalu singkat. Tulis 1–2 kalimat agar hasil perapihan lebih berguna.', 'error');
      $('draftText').focus();
      return;
    }

    const result = lightParaphrase(input);
    lastParaText = result;
    $('paraOutput').innerHTML =
      '<div class="paraphrase-output">' +
        '<span class="output-label">Draf yang dirapikan (prototype)</span>' +
        '<p class="output-text">' + escapeHtml(result) + '</p>' +
        '<p class="output-note"><strong>Catatan:</strong> Ini perapihan ringan berbasis aturan lokal (mode tanpa AI). Makna tidak diubah dan tidak ada data baru yang ditambahkan. Tetap baca ulang sebelum dipakai.</p>' +
      '</div>';
    $('paraMeta').textContent = input.split(/\s+/).filter(Boolean).length + ' kata diproses';
  }

  async function paraphraseAI() {
    clearMsg('paraMsg');
    const input = normalizeSpaces($('draftText').value);
    if (!input) {
      showMsg('paraMsg', 'Draf belum diisi. Tempel kalimat yang ingin dirapikan dulu ya.', 'error');
      $('draftText').focus();
      return;
    }
    if (input.length < 15) {
      showMsg('paraMsg', 'Drafnya terlalu singkat. Tulis 1–2 kalimat agar hasil perapihan lebih berguna.', 'error');
      $('draftText').focus();
      return;
    }

    const btn = $('btnParaphrase');
    btn.disabled = true;
    btn.textContent = 'Meminta perapihan AI...';
    showMsg('paraMsg', 'Gemini sedang merapikan kalimatmu...', 'info');

    try {
      const res = await callAI('parafrase', { text: input });
      $('paraOutput').innerHTML = formatAIText(res.text);
      $('paraMeta').textContent = 'Diperapikan Gemini • ' + input.split(/\s+/).filter(Boolean).length + ' kata';
      lastParaText = res.text;
      showMsg('paraMsg', 'Selesai. Pastikan makna tetap sama sebelum dipakai.', 'success');
      loadUsage().catch(function () {});
    } catch (err) {
      if (bisaFallback(err)) {
        renderParaphrase();
        showMsg('paraMsg', aiErrorText(err) + ' Perapihan lokal ditampilkan sementara.', 'info');
      } else {
        showMsg('paraMsg', aiErrorText(err), 'error');
      }
    } finally {
      btn.disabled = false;
      btn.textContent = 'Rapikan kalimat';
    }
  }
  $('btnParaphrase').addEventListener('click', paraphraseAI);
  $('btnSampleDraft').addEventListener('click', function () {
    $('draftText').value = 'aku ngerasa susah banget nyari judul skripsi karena topiknya terlalu luas dan aku belum tau cara mempersempit masalah penelitian.';
    renderParaphrase();
  });
  $('copyParaBtn').addEventListener('click', function () {
    if (!lastParaText) { showMsg('paraMsg', 'Belum ada hasil yang bisa disalin. Rapikan kalimat dulu ya.', 'error'); return; }
    copyText(lastParaText, $('copyParaBtn'));
  });

  // ---------- Citation (APA 7th & IEEE) ----------
  let lastCitText = '';

  function cleanDoi(doi) {
    const d = normalizeSpaces(doi);
    if (!d) return '';
    if (/^https?:\/\//i.test(d)) return d;
    if (/^doi\.org\//i.test(d)) return 'https://' + d;
    if (/^10\.\S+/.test(d)) return 'https://doi.org/' + d;
    return d;
  }

  function buildCitation() {
    clearMsg('citMsg');
    const author = normalizeSpaces($('citAuthor').value);
    const year = normalizeSpaces($('citYear').value);
    const title = normalizeSpaces($('citTitle').value);
    const source = normalizeSpaces($('citSource').value);
    const volume = normalizeSpaces($('citVolume').value);
    const doi = cleanDoi($('citDoi').value);

    const missing = [];
    if (!author) missing.push('penulis');
    if (!year) missing.push('tahun');
    if (!title) missing.push('judul artikel');
    if (!source) missing.push('nama jurnal/sumber');
    if (missing.length) {
      showMsg('citMsg', 'Lengkapi dulu: ' + missing.join(', ') + '.', 'error');
      return;
    }
    if (!/^\d{4}[a-z]?$/.test(year) && !/^n\.d\.?$/i.test(year)) {
      showMsg('citMsg', 'Format tahun belum tepat. Gunakan 4 digit (contoh: 2024) atau n.d. bila tanpa tahun.', 'error');
      return;
    }

    // APA 7th: Author. (Year). Title. Source, volume(issue), pages. DOI
    const apaParts = [];
    apaParts.push(escapeHtml(author) + ' (' + escapeHtml(year) + ').');
    apaParts.push(escapeHtml(title) + '.');
    let sourcePart = '<em>' + escapeHtml(source) + '</em>';
    if (volume) sourcePart += ', ' + escapeHtml(volume);
    sourcePart += '.';
    if (doi) sourcePart += ' ' + escapeHtml(doi);
    apaParts.push(sourcePart);
    const apa = apaParts.join(' ');

    // IEEE: [1] A. Author, "Title," Source, vol/pp, year. doi
    let ieee = '[1] ' + escapeHtml(author) + ', "' + escapeHtml(title) + '," <em>' + escapeHtml(source) + '</em>';
    if (volume) ieee += ', ' + escapeHtml(volume);
    ieee += ', ' + escapeHtml(year) + '.';
    if (doi) ieee += ' ' + escapeHtml(doi);

    const apaPlain = author + ' (' + year + '). ' + title + '. ' + source + (volume ? ', ' + volume : '') + '.' + (doi ? ' ' + doi : '');
    const ieeePlain = '[1] ' + author + ', "' + title + '," ' + source + (volume ? ', ' + volume : '') + ', ' + year + '.' + (doi ? ' ' + doi : '');
    lastCitText = 'APA 7th:\n' + apaPlain + '\n\nIEEE:\n' + ieeePlain;

    $('citOutput').innerHTML =
      '<div class="citation-block">' +
        '<div class="citation-row">' +
          '<div style="flex:1;min-width:0;">' +
            '<span class="citation-type">APA 7th Edition</span>' +
            '<p class="citation-text" id="apaText">' + apa + '</p>' +
          '</div>' +
          '<button class="copy-btn" id="copyApaBtn" type="button" aria-label="Salin APA">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>' +
            '<span>Salin</span>' +
          '</button>' +
        '</div>' +
      '</div>' +
      '<div class="citation-block">' +
        '<div class="citation-row">' +
          '<div style="flex:1;min-width:0;">' +
            '<span class="citation-type">IEEE</span>' +
            '<p class="citation-text" id="ieeeText">' + ieee + '</p>' +
          '</div>' +
          '<button class="copy-btn" id="copyIeeeBtn" type="button" aria-label="Salin IEEE">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>' +
            '<span>Salin</span>' +
          '</button>' +
        '</div>' +
      '</div>';

    $('citMeta').textContent = 'APA 7th dan IEEE siap disalin.';

    $('copyApaBtn').addEventListener('click', function () { copyText(apaPlain, $('copyApaBtn')); });
    $('copyIeeeBtn').addEventListener('click', function () { copyText(ieeePlain, $('copyIeeeBtn')); });
  }

  $('btnBuildCitation').addEventListener('click', buildCitation);
  $('btnResetCitation').addEventListener('click', function () {
    ['citAuthor','citYear','citTitle','citSource','citVolume','citDoi'].forEach(function (id) { $(id).value = ''; });
    $('citOutput').innerHTML = '<div class="empty-state">Hasil format APA 7th dan IEEE akan muncul di sini.</div>';
    $('citMeta').textContent = 'Belum ada hasil.';
    lastCitText = '';
    clearMsg('citMsg');
  });
  $('copyCitAllBtn').addEventListener('click', function () {
    if (!lastCitText) { showMsg('citMsg', 'Belum ada sitasi yang bisa disalin. Buat sitasi dulu ya.', 'error'); return; }
    copyText(lastCitText, $('copyCitAllBtn'));
  });
  // ---------- Revision Log (Supabase, per user) ----------
  const REV_TABLE = 'revision_logs';
  let revisions = [];
  let editingRevId = null;

  function mapRevRow(row) {
    return {
      id: row.id,
      bab: row.bab || 'Lainnya',
      note: row.note || '',
      done: !!row.is_done,
      createdAt: row.created_at ? new Date(row.created_at).getTime() : Date.now()
    };
  }

  async function loadRevisions() {
    const { data, error } = await sb
      .from(REV_TABLE)
      .select('id,bab,note,is_done,created_at')
      .order('created_at', { ascending: false });
    if (error) {
      console.error('Load revisions error:', error);
      showMsg('revMsg', 'Gagal memuat log revisi: ' + error.message, 'error');
      revisions = [];
      return;
    }
    revisions = (data || []).map(mapRevRow);
  }

  function updateProgress() {
    const total = revisions.length;
    const done = revisions.filter(function (r) { return r.done; }).length;
    const pct = total === 0 ? 0 : Math.round((done / total) * 100);
    $('revProgressText').textContent = done + ' dari ' + total + ' selesai';
    $('revProgressFill').style.width = pct + '%';
    const bar = $('revProgressBar');
    bar.setAttribute('aria-valuenow', String(pct));
    bar.setAttribute('aria-valuetext', done + ' dari ' + total + ' selesai (' + pct + '%)');
  }

  function renderRevisions() {
    const list = $('revList');
    if (!revisions.length) {
      list.innerHTML = '<div class="empty-state">Belum ada catatan revisi. Tambahkan catatan pertama dari dosen pembimbingmu.</div>';
      updateProgress();
      return;
    }

    list.innerHTML = revisions.map(function (r) {
      return '<div class="revision-item ' + (r.done ? 'is-done' : '') + '" data-id="' + escapeHtml(r.id) + '">' +
        '<input class="revision-check" type="checkbox" ' + (r.done ? 'checked' : '') + ' data-action="toggle" data-id="' + escapeHtml(r.id) + '" aria-label="Tandai selesai: ' + escapeHtml(r.note) + '">' +
        '<div class="revision-body">' +
          '<span class="revision-bab">' + escapeHtml(r.bab) + '</span>' +
          '<p class="revision-note">' + escapeHtml(r.note) + '</p>' +
        '</div>' +
        '<div class="revision-actions">' +
          '<span class="status-badge ' + (r.done ? 'done' : 'todo') + '">' + (r.done ? 'Selesai' : 'Belum') + '</span>' +
          '<button class="icon-btn" type="button" data-action="edit" data-id="' + escapeHtml(r.id) + '" aria-label="Edit catatan">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>' +
          '</button>' +
          '<button class="icon-btn danger" type="button" data-action="delete" data-id="' + escapeHtml(r.id) + '" aria-label="Hapus catatan">' +
            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>' +
          '</button>' +
        '</div>' +
      '</div>';
    }).join('');

    updateProgress();
  }

  function resetRevForm() {
    editingRevId = null;
    $('revNote').value = '';
    $('revBab').selectedIndex = 0;
    $('btnAddRev').textContent = 'Tambah catatan';
    $('btnAddRev').disabled = false;
    $('btnCancelEditRev').style.display = 'none';
  }

  async function addOrUpdateRevision() {
    clearMsg('revMsg');
    const bab = $('revBab').value;
    const note = normalizeSpaces($('revNote').value);
    if (!note) {
      showMsg('revMsg', 'Catatan revisi belum diisi. Tulis dulu masukan dosen yang ingin dicatat.', 'error');
      $('revNote').focus();
      return;
    }

    const btn = $('btnAddRev');
    btn.disabled = true;
    btn.textContent = 'Menyimpan...';

    try {
      if (editingRevId) {
        const { error } = await sb.from(REV_TABLE).update({ bab: bab, note: note }).eq('id', editingRevId).eq('user_id', currentUser.id);
        if (error) throw error;
        const item = revisions.find(function (r) { return r.id === editingRevId; });
        if (item) { item.bab = bab; item.note = note; }
        resetRevForm();
        renderRevisions();
        showMsg('revMsg', 'Catatan revisi diperbarui.', 'success');
        return;
      }

      const { data, error } = await sb.from(REV_TABLE)
        .insert({ user_id: currentUser.id, bab: bab, note: note, is_done: false })
        .select('id,bab,note,is_done,created_at')
        .single();
      if (error) throw error;
      revisions.unshift(mapRevRow(data));
      resetRevForm();
      renderRevisions();
      showMsg('revMsg', 'Catatan revisi ditambahkan.', 'success');
    } catch (err) {
      console.error(err);
      showMsg('revMsg', 'Gagal menyimpan: ' + (err.message || 'coba lagi.'), 'error');
    } finally {
      btn.disabled = false;
      btn.textContent = editingRevId ? 'Simpan perubahan' : 'Tambah catatan';
    }
  }

  function startEditRevision(id) {
    const item = revisions.find(function (r) { return r.id === id; });
    if (!item) return;
    editingRevId = id;
    $('revBab').value = item.bab;
    if ($('revBab').value !== item.bab) {
      const opt = document.createElement('option');
      opt.value = item.bab;
      opt.textContent = item.bab;
      $('revBab').appendChild(opt);
      $('revBab').value = item.bab;
    }
    $('revNote').value = item.note;
    $('btnAddRev').textContent = 'Simpan perubahan';
    $('btnCancelEditRev').style.display = 'inline-flex';
    $('revNote').focus();
    clearMsg('revMsg');
  }

  async function deleteRevision(id) {
    const item = revisions.find(function (r) { return r.id === id; });
    if (!item) return;
    const ok = window.confirm('Hapus catatan revisi ini?\n\n"' + item.note + '"');
    if (!ok) return;
    try {
      const { error } = await sb.from(REV_TABLE).delete().eq('id', id).eq('user_id', currentUser.id);
      if (error) throw error;
      revisions = revisions.filter(function (r) { return r.id !== id; });
      if (editingRevId === id) resetRevForm();
      renderRevisions();
      showMsg('revMsg', 'Catatan revisi dihapus.', 'info');
    } catch (err) {
      console.error(err);
      showMsg('revMsg', 'Gagal menghapus: ' + (err.message || 'coba lagi.'), 'error');
    }
  }

  async function toggleRevision(id) {
    const item = revisions.find(function (r) { return r.id === id; });
    if (!item) return;
    const next = !item.done;
    try {
      const { error } = await sb.from(REV_TABLE).update({ is_done: next }).eq('id', id).eq('user_id', currentUser.id);
      if (error) throw error;
      item.done = next;
      renderRevisions();
    } catch (err) {
      console.error(err);
      showMsg('revMsg', 'Gagal mengubah status: ' + (err.message || 'coba lagi.'), 'error');
    }
  }

  $('btnAddRev').addEventListener('click', addOrUpdateRevision);
  $('btnCancelEditRev').addEventListener('click', function () { resetRevForm(); clearMsg('revMsg'); });

  $('revList').addEventListener('click', function (e) {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const id = btn.getAttribute('data-id');
    const action = btn.getAttribute('data-action');
    if (action === 'edit') startEditRevision(id);
    if (action === 'delete') deleteRevision(id);
    if (action === 'toggle') toggleRevision(id);
  });
  $('revList').addEventListener('change', function (e) {
    const cb = e.target.closest('input[data-action="toggle"]');
    if (!cb) return;
    toggleRevision(cb.getAttribute('data-id'));
  });

  // ---------- Init ----------
  await loadRevisions();
  renderRevisions();
  loadUsage().catch(function () {});

  // refresh when tab becomes visible (in case of changes elsewhere)
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) {
      loadRevisions().then(renderRevisions).catch(function(){});
    }
  });

  // ---------- WA Template ----------
  let lastWaText = '';

  function generateWa() {
    clearMsg('waMsg');
    const dosen = normalizeSpaces($('waDosen').value);
    const mhs = normalizeSpaces($('waMhs').value);
    const tujuan = $('waTujuan').value;
    const konteks = normalizeSpaces($('waKonteks').value);

    if (!dosen) { showMsg('waMsg', 'Nama/sapaan dosen belum diisi.', 'error'); $('waDosen').focus(); return; }
    if (!mhs) { showMsg('waMsg', 'Nama dan identitasmu belum diisi.', 'error'); $('waMhs').focus(); return; }

    const konteksKalimat = konteks ? ' terkait ' + konteks : '';
    let msg = '';

    if (tujuan === 'submit') {
      msg = 'Assalamu\'alaikum wr. wb. Selamat pagi/siang, ' + dosen + '.\n\n' +
        'Mohon maaf mengganggu waktu Bapak/Ibu. Perkenalkan, saya ' + mhs + '. ' +
        'Saya bermaksud mengirimkan draf/revisi terbaru' + konteksKalimat + '. ' +
        'Apabila Bapak/Ibu berkenan, saya sangat menghargai bila berkenan memberikan masukan ketika ada waktu luang.\n\n' +
        'Terima kasih banyak atas bimbingan dan waktunya, Bapak/Ibu.\n\n' +
        'Wassalamu\'alaikum wr. wb.';
    } else if (tujuan === 'jadwal') {
      msg = 'Assalamu\'alaikum wr. wb. Selamat pagi/siang, ' + dosen + '.\n\n' +
        'Mohon maaf mengganggu waktu Bapak/Ibu. Perkenalkan, saya ' + mhs + '. ' +
        'Saya bermaksud memohon arahan terkait jadwal bimbingan' + konteksKalimat + '. ' +
        'Apabila Bapak/Ibu berkenan, bolehkah saya mengetahui waktu yang sesuai untuk bimbingan?\n\n' +
        'Terima kasih banyak atas perhatian dan waktunya, Bapak/Ibu.\n\n' +
        'Wassalamu\'alaikum wr. wb.';
    } else {
      msg = 'Assalamu\'alaikum wr. wb. Selamat pagi/siang, ' + dosen + '.\n\n' +
        'Mohon maaf mengganggu waktu Bapak/Ibu. Saya ' + mhs + '. ' +
        'Saya bermaksud menindaklanjuti pesan sebelumnya' + konteksKalimat + '. ' +
        'Saya memahami apabila Bapak/Ibu sedang memiliki kesibukan. Apabila berkenan, saya menunggu arahan dari Bapak/Ibu.\n\n' +
        'Terima kasih banyak atas waktu dan bimbingannya, Bapak/Ibu.\n\n' +
        'Wassalamu\'alaikum wr. wb.';
    }

    lastWaText = msg;
    $('waOutput').innerHTML =
      '<div class="paraphrase-output">' +
        '<span class="output-label">Template pesan (siap disesuaikan)</span>' +
        '<p class="output-text" id="waText">' + escapeHtml(msg) + '</p>' +
        '<p class="output-note"><strong>Catatan:</strong> Sesuaikan sapaan, waktu, dan isi pesan dengan gaya komunikasi dosenmu.</p>' +
      '</div>';
    $('waMeta').textContent = 'Template siap disalin dan disesuaikan.';
  }

  async function generateWaAI() {
    clearMsg('waMsg');
    const dosen = normalizeSpaces($('waDosen').value);
    const mhs = normalizeSpaces($('waMhs').value);
    const tujuan = normalizeSpaces($('waTujuan').value);
    const tujuanLabel = $('waTujuan').options[$('waTujuan').selectedIndex].text;
    const konteks = normalizeSpaces($('waKonteks').value);

    if (!dosen) { showMsg('waMsg', 'Nama/sapaan dosen belum diisi.', 'error'); $('waDosen').focus(); return; }
    if (!mhs) { showMsg('waMsg', 'Nama dan identitasmu belum diisi.', 'error'); $('waMhs').focus(); return; }

    const btn = $('btnGenerateWa');
    btn.disabled = true;
    btn.textContent = 'Meminta draf AI...';
    showMsg('waMsg', 'Gemini sedang menyusun draf pesan yang sopan...', 'info');

    try {
      const res = await callAI('pesan-dosen', { dosen: dosen, mhs: mhs, tujuan: tujuanLabel, konteks: konteks });
      $('waOutput').innerHTML = formatAIText(res.text);
      $('waMeta').textContent = 'Dibuat Gemini • siap disesuaikan';
      lastWaText = res.text;
      showMsg('waMsg', 'Selesai. Sesuaikan sapaan dan isi sebelum dikirim.', 'success');
      loadUsage().catch(function () {});
    } catch (err) {
      if (bisaFallback(err)) {
        generateWa();
        showMsg('waMsg', aiErrorText(err) + ' Template lokal ditampilkan sementara.', 'info');
      } else {
        showMsg('waMsg', aiErrorText(err), 'error');
      }
    } finally {
      btn.disabled = false;
      btn.textContent = 'Buat template pesan';
    }
  }
  $('btnGenerateWa').addEventListener('click', generateWaAI);
  $('copyWaBtn').addEventListener('click', function () {
    if (!lastWaText) { showMsg('waMsg', 'Belum ada template pesan yang bisa disalin. Buat template dulu ya.', 'error'); return; }
    copyText(lastWaText, $('copyWaBtn'));
  });

})();
