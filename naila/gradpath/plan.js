/* ============================================================
   GradPath AI — Modul paket, langganan & lisensi (DEMO)
   Semua status disimpan di localStorage per akun.
   Tidak ada uang sungguhan yang ditagih — ini simulasi.
   Kunci: gp.plan.*, gp.tx.*, gp.lic.*, gp.trial.*
   ============================================================ */
const GPPlan = (() => {
  const K = { plan: 'gp.plan.', tx: 'gp.tx.', lic: 'gp.lic.', trial: 'gp.trial.' };
  const DAY = 86400000;

  /* ---------------- Katalog paket ---------------- */
  const PLANS = {
    free:      { id: 'free',      name: 'Free',                   price: 0,      days: 0,  unit: 'Gratis selamanya', short: 'Gratis' },
    monthly:   { id: 'monthly',   name: 'Career Pass Bulanan',    price: 49000,  days: 30, unit: 'per bulan',         short: '30 hari' },
    quarterly: { id: 'quarterly', name: 'Career Pass 3 Bulan',    price: 119000, days: 90, unit: 'per 3 bulan',       short: '90 hari' }
  };

  /* ---------------- Batas paket Free ---------------- */
  const LIMITS = {
    free: { ats: 1, star: 1, interview: 3 },
    pro:  { ats: Infinity, star: Infinity, interview: Infinity }
  };

  /* ---------------- Kupon (demo) ---------------- */
  const COUPONS = {
    CAREER20: { code: 'CAREER20', pct: 20, label: 'Diskon 20% — kupon demo' },
    KAMPUS10: { code: 'KAMPUS10', pct: 10, label: 'Diskon 10% — kupon kampus' }
  };

  /* ---------------- Kode lisensi (demo) ---------------- */
  const CODES = {
    'GRADPATH-DEMO':      { days: 7,  label: 'Career Pass 7 hari (demo)' },
    'GRADPATH-PASS-1BLN': { days: 30, label: 'Career Pass 1 bulan' },
    'CDC-KAMPUS-2026':    { days: 90, label: 'Career Pass 3 bulan (B2B kampus)' }
  };

  /* ---------------- Util ---------------- */
  const read = (k, d) => {
    try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); }
    catch { return d; }
  };
  const write = (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; }
    catch { return false; }
  };

  function email() {
    const s = read('gp.session', null);
    return (s && s.email) ? String(s.email).toLowerCase() : 'guest';
  }

  const newOrderId = () => {
    const d = new Date();
    const ymd = d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    return 'GP-' + ymd + '-' + Math.random().toString(36).slice(2, 6).toUpperCase();
  };

  /* ---------------- Status paket ---------------- */
  function raw() { return read(K.plan + email(), null); }

  function isPro() {
    const p = raw();
    return !!(p && p.tier === 'pro' && Number(p.expiresAt) > Date.now());
  }

  function current() {
    const p = raw();
    if (p && p.tier === 'pro' && Number(p.expiresAt) > Date.now()) {
      return { tier: 'pro', since: p.since || null, expiresAt: p.expiresAt, lastOrder: p.lastOrder || null };
    }
    return { tier: 'free', since: p && p.since ? p.since : null, expiresAt: null, lastOrder: p ? p.lastOrder : null };
  }

  function tier() { return isPro() ? 'pro' : 'free'; }
  function limits() { return LIMITS[tier()]; }

  function daysLeft() {
    const p = current();
    if (p.tier !== 'pro') return 0;
    return Math.max(0, Math.ceil((p.expiresAt - Date.now()) / DAY));
  }

  /* ---------------- Aktivasi / perpanjangan ---------------- */
  function activate(days, meta = {}) {
    const now = Date.now();
    const prev = raw();
    const prevActive = !!(prev && prev.tier === 'pro' && Number(prev.expiresAt) > now);
    const base = prevActive ? Number(prev.expiresAt) : now;
    const next = {
      tier: 'pro',
      since: prevActive ? ((prev && prev.since) || now) : now,
      expiresAt: base + Number(days) * DAY,
      lastOrder: meta.orderId || (prev && prev.lastOrder) || null,
      updatedAt: now
    };
    write(K.plan + email(), next);
    return next;
  }

  /* ---------------- Transaksi ---------------- */
  function txs() {
    const list = read(K.tx + email(), []);
    return Array.isArray(list) ? list : [];
  }
  function addTx(tx) {
    const list = txs();
    list.unshift(tx);
    write(K.tx + email(), list.slice(0, 100));
  }

  /* ---------------- Harga & kupon ---------------- */
  function quote(planId, couponCode) {
    const plan = PLANS[planId];
    if (!plan || plan.price <= 0) return null;
    const c = couponCode ? COUPONS[String(couponCode).trim().toUpperCase()] : null;
    const discount = c ? Math.round(plan.price * c.pct / 100) : 0;
    return { plan, coupon: c || null, base: plan.price, discount, total: plan.price - discount };
  }

  /* ---------------- Pembelian (simulasi) ---------------- */
  function purchase({ planId, method, coupon, orderId }) {
    const q = quote(planId, coupon);
    if (!q) return { ok: false, error: 'Paket tidak valid.' };
    const id = orderId || newOrderId();
    const activated = activate(q.plan.days, { orderId: id });
    addTx({
      orderId: id,
      kind: 'purchase',
      desc: q.plan.name + ' — ' + q.plan.short,
      plan: q.plan.id,
      method: method || 'QRIS',
      coupon: q.coupon ? q.coupon.code : null,
      amount: q.total,
      base: q.base,
      discount: q.discount,
      status: 'success',
      at: Date.now(),
      expiresAt: activated.expiresAt
    });
    return { ok: true, orderId: id, plan: q.plan, total: q.total, discount: q.discount, base: q.base, expiresAt: activated.expiresAt };
  }

  /* ---------------- Kode lisensi ---------------- */
  function usedCodes() {
    const l = read(K.lic + email(), []);
    return Array.isArray(l) ? l : [];
  }
  function redeem(code) {
    const up = String(code || '').trim().toUpperCase();
    if (!up) return { ok: false, error: 'Masukkan kode lisensi.' };
    const cfg = CODES[up];
    if (!cfg) return { ok: false, error: 'Kode lisensi tidak dikenal.' };
    if (usedCodes().includes(up)) return { ok: false, error: 'Kode ini sudah pernah dipakai akunmu.' };
    const activated = activate(cfg.days, { orderId: 'LICENSE' });
    const used = usedCodes(); used.push(up); write(K.lic + email(), used);
    addTx({
      orderId: 'LIC-' + up,
      kind: 'license',
      desc: 'Aktivasi lisensi — ' + cfg.label,
      plan: 'license',
      method: 'Kode lisensi',
      coupon: null,
      amount: 0,
      base: 0,
      discount: 0,
      status: 'success',
      at: Date.now(),
      expiresAt: activated.expiresAt
    });
    return { ok: true, label: cfg.label, days: cfg.days, expiresAt: activated.expiresAt };
  }

  /* ---------------- Trial ---------------- */
  function trialAvailable() { return read(K.trial + email(), false) !== true; }
  function startTrial() {
    if (!trialAvailable()) return { ok: false, error: 'Trial sudah pernah dipakai akun ini.' };
    const activated = activate(7, { orderId: 'TRIAL' });
    write(K.trial + email(), true);
    addTx({
      orderId: 'TRIAL-' + Math.random().toString(36).slice(2, 6).toUpperCase(),
      kind: 'trial',
      desc: 'Trial Career Pass — 7 hari',
      plan: 'trial',
      method: 'Trial',
      coupon: null,
      amount: 0,
      base: 0,
      discount: 0,
      status: 'success',
      at: Date.now(),
      expiresAt: activated.expiresAt
    });
    return { ok: true, expiresAt: activated.expiresAt };
  }

  /* ---------------- Pemakaian fitur ---------------- */
  function interviewAnswers() {
    const rawAns = read(key('interview'), {});
    if (!rawAns || typeof rawAns !== 'object' || Array.isArray(rawAns)) return {};
    const out = {};
    Object.keys(rawAns).forEach(k => {
      if (typeof rawAns[k] === 'string' && rawAns[k].trim()) out[k] = rawAns[k];
    });
    return out;
  }

  function key(name) { return 'gp.' + name + '.' + email(); }

  function usage() {
    const answers = interviewAnswers();
    const last = read(key('lastAts'), null);
    return {
      ats: Number(read(key('atsUsed'), 0)) || 0,
      star: Number(read(key('starUsed'), 0)) || 0,
      interview: Object.keys(answers).length,
      atsScore: last && typeof last === 'object' ? last.score : null
    };
  }

  return {
    PLANS, LIMITS, COUPONS, CODES,
    email, key, current, isPro, tier, limits, daysLeft,
    activate, quote, purchase, txs, addTx,
    redeem, usedCodes, trialAvailable, startTrial, usage, interviewAnswers,
    orderId: newOrderId
  };
})();
