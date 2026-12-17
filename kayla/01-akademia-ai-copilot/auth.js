/* SkripsiMate — Auth (Tahap 2: Supabase Auth)
   - Daftar, masuk, keluar (logout ada di dashboard), lupa password
*/
(function () {
  'use strict';

  const tabs = Array.from(document.querySelectorAll('[data-auth-tab]'));
  const panels = Array.from(document.querySelectorAll('.auth-panel'));

  function showPanel(panelId) {
    panels.forEach(function (panel) {
      const active = panel.id === panelId;
      panel.classList.toggle('active', active);
      panel.hidden = !active;
    });
    tabs.forEach(function (tab) {
      const active = tab.dataset.authTab === panelId;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.setAttribute('tabindex', active ? '0' : '-1');
    });
    document.querySelectorAll('.auth-panel .form-message:not(#authSetupNote)').forEach(function (el) {
      el.className = 'form-message';
      el.textContent = '';
    });
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () { showPanel(tab.dataset.authTab); });
  });
  document.querySelectorAll('[data-switch-auth]').forEach(function (btn) {
    btn.addEventListener('click', function () { showPanel(btn.getAttribute('data-switch-auth')); });
  });
  const forgotBtn = document.getElementById('showForgotBtn');
  if (forgotBtn) forgotBtn.addEventListener('click', function () { showPanel('panel-lupa'); });

  function showMsg(id, text, type) {
    const el = document.getElementById(id);
    if (!el) return;
    el.className = 'form-message show ' + (type || 'info');
    el.textContent = text;
  }
  function isEmail(value) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); }

  function getConfig() {
    const cfg = window.SKRIPSIMATE_CONFIG || {};
    const url = (cfg.SUPABASE_URL || '').trim();
    const key = (cfg.SUPABASE_ANON_KEY || '').trim();
    const ready = url && key && !url.includes('PASTE_') && !key.includes('PASTE_');
    return { url: url, key: key, ready: ready };
  }

  function setLoading(btn, loading, label) {
    if (!btn) return;
    btn.disabled = loading;
    btn.textContent = loading ? 'Memproses...' : label;
  }

  const cfg = getConfig();
  const setupNote = document.getElementById('authSetupNote');

  if (!cfg.ready) {
    if (setupNote) {
      setupNote.className = 'form-message info show mt-16';
      setupNote.innerHTML = '<strong>Setup belum selesai:</strong> Buka file <code>config.js</code>, lalu isi <code>SUPABASE_URL</code> dan <code>SUPABASE_ANON_KEY</code> dari Supabase Dashboard. Setelah itu refresh halaman ini.';
    }
    // Still wire forms to show helpful message
    const warn = function (e) {
      e.preventDefault();
      const msgId = e.target.id === 'loginForm' ? 'loginMessage' : e.target.id === 'registerForm' ? 'registerMessage' : 'forgotMessage';
      showMsg(msgId, 'Supabase belum dikonfigurasi. Isi config.js dulu (lihat langkah setup yang diberikan).', 'error');
    };
    ['loginForm', 'registerForm', 'forgotForm'].forEach(function (id) {
      const f = document.getElementById(id);
      if (f) f.addEventListener('submit', warn);
    });
    return;
  }

  if (setupNote) {
    setupNote.className = 'form-message success show mt-16';
    setupNote.innerHTML = '<strong>Konfigurasi terbaca.</strong> Kamu bisa daftar atau masuk menggunakan akun Supabase project-mu.';
  }

  const sb = window.supabase.createClient(cfg.url, cfg.key);

  function getRedirectUrl() {
    // For local file:// or static hosting, redirect back to auth.html
    try {
      const loc = window.location;
      if (loc.protocol === 'file:') {
        // file:// redirect won't work for email links; use current href without hash
        return loc.href.split('#')[0].split('?')[0];
      }
      return loc.origin + loc.pathname;
    } catch (e) {
      return window.location.href;
    }
  }

  // Handle recovery tokens in URL hash BEFORE auto-redirect.
  // Supabase puts access_token + type=recovery in the hash after user clicks reset link.
  const isRecovery = (window.location.hash || '').includes('type=recovery');

  if (isRecovery) {
    showPanel('panel-reset');
    showMsg('resetMessage', 'Tautan reset terdeteksi. Silakan buat kata sandi baru di bawah.', 'info');
  } else {
    // If already logged in, go to dashboard
    sb.auth.getSession().then(function (res) {
      const session = res.data && res.data.session;
      if (session) {
        window.location.href = './dashboard.html';
      }
    }).catch(function () { /* ignore */ });
  }

  // LOGIN
  const loginForm = document.getElementById('loginForm');
  loginForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    clearMsg('loginMessage');
    const email = document.getElementById('loginEmail').value.trim();
    const pass = document.getElementById('loginPassword').value;
    if (!email) return showMsg('loginMessage', 'Email belum diisi.', 'error');
    if (!isEmail(email)) return showMsg('loginMessage', 'Format email belum tepat. Contoh: nama@email.com', 'error');
    if (!pass) return showMsg('loginMessage', 'Kata sandi belum diisi.', 'error');

    const btn = loginForm.querySelector('button[type="submit"]');
    setLoading(btn, true, 'Masuk');
    try {
      const { data, error } = await sb.auth.signInWithPassword({ email: email, password: pass });
      if (error) {
        const msg = (error.message || '').toLowerCase();
        if (msg.includes('invalid login credentials')) {
          showMsg('loginMessage', 'Email atau kata sandi salah. Coba lagi.', 'error');
        } else if (msg.includes('email not confirmed')) {
          showMsg('loginMessage', 'Email belum dikonfirmasi. Cek inbox/spam untuk tautan konfirmasi dari Supabase.', 'error');
        } else {
          showMsg('loginMessage', 'Gagal masuk: ' + error.message, 'error');
        }
        return;
      }
      showMsg('loginMessage', 'Berhasil masuk. Mengarahkan ke dashboard...', 'success');
      window.location.href = './dashboard.html';
    } catch (err) {
      showMsg('loginMessage', 'Terjadi masalah jaringan. Coba lagi.', 'error');
    } finally {
      setLoading(btn, false, 'Masuk');
    }
  });

  // REGISTER
  const registerForm = document.getElementById('registerForm');
  registerForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    clearMsg('registerMessage');
    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const pass = document.getElementById('registerPassword').value;
    if (!email) return showMsg('registerMessage', 'Email belum diisi.', 'error');
    if (!isEmail(email)) return showMsg('registerMessage', 'Format email belum tepat. Contoh: nama@email.com', 'error');
    if (!pass) return showMsg('registerMessage', 'Kata sandi belum diisi.', 'error');
    if (pass.length < 8) return showMsg('registerMessage', 'Kata sandi minimal 8 karakter.', 'error');

    const btn = registerForm.querySelector('button[type="submit"]');
    setLoading(btn, true, 'Daftar');
    try {
      const { data, error } = await sb.auth.signUp({
        email: email,
        password: pass,
        options: {
          data: { display_name: name || '' },
          emailRedirectTo: getRedirectUrl()
        }
      });
      if (error) {
        const msg = (error.message || '').toLowerCase();
        if (msg.includes('already registered') || msg.includes('already exists')) {
          showMsg('registerMessage', 'Email ini sudah terdaftar. Coba masuk, atau gunakan "Lupa kata sandi".', 'error');
        } else {
          showMsg('registerMessage', 'Gagal daftar: ' + error.message, 'error');
        }
        return;
      }

      // If email confirmation is ON, session may be null
      const session = data && data.session;
      const user = data && data.user;
      if (session) {
        showMsg('registerMessage', 'Akun berhasil dibuat. Mengarahkan ke dashboard...', 'success');
        window.location.href = './dashboard.html';
      } else if (user) {
        showMsg('registerMessage', 'Akun dibuat. Cek email kamu untuk konfirmasi, lalu masuk. (Kalau email konfirmasi dimatikan di Supabase, kamu bisa langsung masuk.)', 'success');
      } else {
        showMsg('registerMessage', 'Pendaftaran diproses. Cek email kamu untuk langkah berikutnya.', 'success');
      }
    } catch (err) {
      showMsg('registerMessage', 'Terjadi masalah jaringan. Coba lagi.', 'error');
    } finally {
      setLoading(btn, false, 'Daftar');
    }
  });

  // FORGOT PASSWORD
  const forgotForm = document.getElementById('forgotForm');
  forgotForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    clearMsg('forgotMessage');
    const email = document.getElementById('forgotEmail').value.trim();
    if (!email) return showMsg('forgotMessage', 'Email belum diisi.', 'error');
    if (!isEmail(email)) return showMsg('forgotMessage', 'Format email belum tepat. Contoh: nama@email.com', 'error');

    const btn = forgotForm.querySelector('button[type="submit"]');
    setLoading(btn, true, 'Kirim tautan reset');
    try {
      const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: getRedirectUrl() });
      if (error) {
        const m = (error.message || '').toLowerCase();
        if (m.includes('rate limit') || m.includes('too many') || m.includes('email limit')) {
          showMsg('forgotMessage', 'Supabase sedang membatasi pengiriman email (rate limit). Tunggu sekitar 1 jam lalu coba lagi, atau naikkan batas di Supabase → Authentication → Rate Limits.', 'error');
        } else {
          showMsg('forgotMessage', 'Gagal mengirim tautan reset: ' + error.message, 'error');
        }
        return;
      }
      showMsg('forgotMessage', 'Jika email terdaftar, tautan reset kata sandi akan dikirim. Cek inbox/spam.', 'success');
    } catch (err) {
      showMsg('forgotMessage', 'Terjadi masalah jaringan. Coba lagi.', 'error');
    } finally {
      setLoading(btn, false, 'Kirim tautan reset');
    }
  });

  // RESET PASSWORD (dari tautan email Supabase)
  const resetForm = document.getElementById('resetForm');
  if (resetForm) {
    resetForm.addEventListener('submit', async function (e) {
      e.preventDefault();
      clearMsg('resetMessage');
      const pass = document.getElementById('resetPassword').value;
      const confirm = document.getElementById('resetConfirm').value;
      if (!pass) return showMsg('resetMessage', 'Kata sandi baru belum diisi.', 'error');
      if (pass.length < 8) return showMsg('resetMessage', 'Kata sandi minimal 8 karakter.', 'error');
      if (pass !== confirm) return showMsg('resetMessage', 'Kata sandi dan konfirmasi tidak sama.', 'error');

      const btn = resetForm.querySelector('button[type="submit"]');
      setLoading(btn, true, 'Menyimpan');
      try {
        const { error } = await sb.auth.updateUser({ password: pass });
        if (error) {
          showMsg('resetMessage', 'Gagal menyimpan kata sandi: ' + error.message, 'error');
          return;
        }
        showMsg('resetMessage', 'Kata sandi berhasil diperbarui. Mengarahkan ke halaman masuk...', 'success');
        await sb.auth.signOut();
        window.location.replace('./auth.html');
      } catch (err) {
        showMsg('resetMessage', 'Terjadi masalah jaringan. Coba lagi.', 'error');
      } finally {
        setLoading(btn, false, 'Simpan kata sandi baru');
      }
    });
  }

  function clearMsg(id) {
    const el = document.getElementById(id);
    if (!el) return;
    el.className = 'form-message';
    el.textContent = '';
  }
})();
