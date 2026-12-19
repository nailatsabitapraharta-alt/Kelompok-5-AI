/* ============================================================
   GradPath AI — Modul tema (terang default, gelap opsional)
   Dimuat di <head> tanpa defer agar tema terpasang sebelum paint.
   Pilihan tersimpan di localStorage 'gp.theme' → 'light' | 'dark'.
   Toggle: tombol apa pun dengan atribut [data-theme-toggle].
   ============================================================ */
(function () {
  var KEY = 'gp.theme';
  var root = document.documentElement;

  function read() {
    try { return localStorage.getItem(KEY) === 'dark' ? 'dark' : 'light'; }
    catch (e) { return 'light'; }
  }

  function paint(theme) {
    if (theme === 'dark') root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
    root.style.colorScheme = theme === 'dark' ? 'dark' : 'light';

    var btns = document.querySelectorAll('[data-theme-toggle]');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      var dark = theme === 'dark';
      b.setAttribute('aria-pressed', dark ? 'true' : 'false');
      b.setAttribute('aria-label', dark ? 'Ganti ke tema terang' : 'Ganti ke tema gelap');
      b.setAttribute('title', dark ? 'Ganti ke tema terang' : 'Ganti ke tema gelap');
      var ico = b.querySelector('.theme-ico');
      if (ico) ico.textContent = dark ? '☀️' : '🌙';
      var txt = b.querySelector('.theme-txt');
      if (txt) txt.textContent = dark ? 'Terang' : 'Gelap';
    }
  }

  function set(theme) {
    theme = theme === 'dark' ? 'dark' : 'light';
    try { localStorage.setItem(KEY, theme); } catch (e) { /* mode privat: tetap ganti di sesi ini */ }
    paint(theme);
    return theme;
  }

  function toggle() { return set(read() === 'dark' ? 'light' : 'dark'); }

  window.GPTheme = {
    key: KEY,
    get: read,
    set: set,
    toggle: toggle
  };

  /* Pasang secepatnya (sebelum paint) */
  paint(read());

  function ready() { paint(read()); }

  function onClick(e) {
    var t = e.target;
    var b = t && t.closest ? t.closest('[data-theme-toggle]') : null;
    if (!b) return;
    e.preventDefault();
    toggle();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ready);
  } else {
    ready();
  }
  document.addEventListener('click', onClick);
})();
