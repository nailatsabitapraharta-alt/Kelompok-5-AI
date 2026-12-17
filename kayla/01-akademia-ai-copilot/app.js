/* SkripsiMate — landing interactions */
(function () {
  // Mobile nav
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navMenu');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      const open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
    });

    // Close menu when a nav link is clicked (mobile)
    menu.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function () {
        menu.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Buka menu');
      });
    });
  }

  // Feature preview tabs (landing)
  const tabButtons = Array.from(document.querySelectorAll('.feature-tab[data-tab]'));
  const tabPanels = Array.from(document.querySelectorAll('.feature-tab-panel'));

  function activateTab(tabId, focusBtn) {
    tabButtons.forEach(function (btn) {
      const isActive = btn.dataset.tab === tabId;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', String(isActive));
      btn.setAttribute('tabindex', isActive ? '0' : '-1');
      if (isActive && focusBtn) btn.focus();
    });
    tabPanels.forEach(function (panel) {
      const isActive = panel.id === tabId;
      panel.classList.toggle('active', isActive);
      panel.hidden = !isActive;
    });
  }

  tabButtons.forEach(function (btn, index) {
    btn.addEventListener('click', function () {
      activateTab(btn.dataset.tab, false);
    });

    btn.addEventListener('keydown', function (e) {
      let nextIndex = null;
      if (e.key === 'ArrowRight') nextIndex = (index + 1) % tabButtons.length;
      if (e.key === 'ArrowLeft') nextIndex = (index - 1 + tabButtons.length) % tabButtons.length;
      if (nextIndex === null) return;
      e.preventDefault();
      activateTab(tabButtons[nextIndex].dataset.tab, true);
    });
  });
})();
