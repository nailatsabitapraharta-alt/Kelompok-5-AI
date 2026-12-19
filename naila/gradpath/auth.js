/* ============================================================
   GradPath AI — Modul autentikasi client-side (demo)
   Password di-hash SHA-256 + salt acak per akun.
   Catatan: karena tidak ada server, ini BUKAN keamanan tingkat
   produksi. Gunakan password percobaan, bukan password asli.
   ============================================================ */
const GPAuth = (() => {
  const USERS_KEY = 'gp.users';
  const SESSION_KEY = 'gp.session';
  const enc = new TextEncoder();

  const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const write = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  async function hash(password, salt) {
    const data = enc.encode(salt + ':' + password);
    if (window.crypto && window.crypto.subtle) {
      try {
        const buf = await crypto.subtle.digest('SHA-256', data);
        return 'sha256$' + [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
      } catch (e) { /* jatuh ke fallback */ }
    }
    let h = 5381;
    for (const b of data) h = ((h << 5) + h + b) | 0;
    return 'fallback$' + (h >>> 0).toString(16);
  }

  function randomSalt() {
    if (window.crypto && crypto.getRandomValues) {
      const a = new Uint8Array(16);
      crypto.getRandomValues(a);
      return [...a].map(b => b.toString(16).padStart(2, '0')).join('');
    }
    return Math.random().toString(36).slice(2) + Date.now().toString(36);
  }

  const norm = (s) => String(s || '').trim().toLowerCase();

  function users() { return read(USERS_KEY, []); }

  async function register({ name, email, password }) {
    name = String(name || '').trim();
    email = norm(email);
    const list = users();
    if (!name || name.length < 2) return { ok: false, error: 'Nama minimal 2 karakter.' };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, error: 'Format email tidak valid.' };
    if (String(password || '').length < 8) return { ok: false, error: 'Password minimal 8 karakter.' };
    if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return { ok: false, error: 'Password harus mengandung huruf dan angka.' };
    if (list.some(u => u.email === email)) return { ok: false, error: 'Email sudah terdaftar. Silakan masuk.' };
    const salt = randomSalt();
    const passHash = await hash(password, salt);
    const user = { name, email, salt, passHash, createdAt: Date.now() };
    list.push(user);
    write(USERS_KEY, list);
    setSession(user);
    return { ok: true, user };
  }

  async function login({ email, password }) {
    email = norm(email);
    const user = users().find(u => u.email === email);
    if (!user) return { ok: false, error: 'Email belum terdaftar.' };
    const passHash = await hash(password, user.salt);
    if (passHash !== user.passHash) return { ok: false, error: 'Password salah. Coba lagi.' };
    setSession(user);
    return { ok: true, user };
  }

  function setSession(user) {
    write(SESSION_KEY, { name: user.name, email: user.email, at: Date.now() });
  }

  function session() { return read(SESSION_KEY, null); }

  function logout() {
    localStorage.removeItem(SESSION_KEY);
    location.replace('login.html');
  }

  function guard(redirect = 'login.html') {
    if (!session()) { location.replace(redirect); return false; }
    return true;
  }

  return { register, login, logout, guard, session };
})();
