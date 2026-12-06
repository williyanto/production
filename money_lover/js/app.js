/* Money Lover Web – logika aplikasi */
(function () {
  const $app = document.getElementById('app');
  const $date = document.getElementById('hiddenDate');
  const $photo = document.getElementById('hiddenPhoto');
  const $import = document.getElementById('hiddenImport');
  const $csv = document.getElementById('hiddenCsv');
  const $themeBtn = document.getElementById('themeToggleFloat');
  let D = DB.load();

  const UI = {
    tab: 'home',
    stack: [],
    sheet: null,
    toast: null,
    walletId: 'all',
    recapPeriod: 'month',
    txPeriodMode: 'month',
    txDay: '',
    txCustomStart: '',
    txCustomEnd: '',
    txOff: 0,
    txYear: new Date().getFullYear(),
    txYearView: 'summary',
    txFilter: 'all',
    txSort: 'date',
    txView: 'date',
    showCal: false,
    calSel: null,
    reportKind: 'exp',
    slide: 0,
    chartDay: null,
    topKind: 'expense',
    topPeriod: 'month',
    budgetOff: 0,
    insiderIdx: 0,
    scanAfterPhoto: false,
    voiceRec: null,
    pinLocked: !!(D.settings.passcode && D.settings.pinCode),
    pinMode: null,
    pinInput: '',
    pinTemp: '',
    scroll: {},
  };

  let syncChannel = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      syncChannel = new BroadcastChannel('ml_sync');
      syncChannel.onmessage = (e) => {
        if (e?.data?.type === 'reload') {
          D = DB.load();
          applyTheme();
          render();
        }
      };
    }
  } catch (_) {}

  const persist = () => {
    DB.save(D);
    try { syncChannel?.postMessage({ type: 'reload', ts: Date.now() }); } catch (_) {}
  };

  /* ================= HELPERS ================= */
  const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const CURRENCIES = { IDR: 'Rp', USD: '$', SGD: 'S$', MYR: 'RM', EUR: '€', JPY: '¥' };
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
  const toISO = (d) => iso(d.getFullYear(), d.getMonth(), d.getDate());
  const parseISO = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const todayISO = () => toISO(new Date());
  const addDays = (s, n) => { const d = parseISO(s); d.setDate(d.getDate() + n); return toISO(d); };
  UI.txDay = todayISO();
  UI.txCustomStart = addDays(todayISO(), -29);
  UI.txCustomEnd = todayISO();

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 10);
  const round2 = (v) => Math.round(v * 100) / 100;

  const NF0 = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });
  const NF2 = new Intl.NumberFormat('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function money(v, opt = {}) {
    const a = Math.abs(v);
    const cur = opt.cur || D.settings.currency || 'IDR';
    const sym = CURRENCIES[cur] || cur;
    let body;
    if (D.settings.moneyStyle === 'short' && a >= 1e6 && !opt.full) {
      const f = (x) => new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 }).format(+x.toFixed(2));
      body = a >= 1e9 ? f(a / 1e9) + '\u00A0M' : f(a / 1e6) + '\u00A0Jt';
    } else if (Math.abs(a - Math.round(a)) >= 0.005) {
      body = NF2.format(round2(a));
    } else {
      body = NF0.format(Math.round(a));
    }
    let sign = '';
    if (opt.plus && v > 0) sign = '+';
    if (v < 0 && !opt.abs) sign = '-';
    return `${sign}${sym}\u00A0${body}`;
  }
  const compact = (v) => {
    const f = (x) => new Intl.NumberFormat('id-ID', { maximumFractionDigits: 1 }).format(+x.toFixed(1));
    if (v >= 1e9) return f(v / 1e9) + '\u00A0B';
    if (v >= 1e6) return f(v / 1e6) + '\u00A0M';
    if (v >= 1e3) return f(v / 1e3) + '\u00A0K';
    return f(v);
  };

  function fmtDate(s, fmt = D.settings.dateFormat) {
    if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return s || '';
    const d = parseISO(s);
    const dd = pad(d.getDate()), mm = pad(d.getMonth() + 1), yy = d.getFullYear();
    if (fmt === 'MM/dd/yyyy') return `${mm}/${dd}/${yy}`;
    if (fmt === 'yyyy-MM-dd') return `${yy}-${mm}-${dd}`;
    if (fmt === 'dd-MM-yyyy') return `${dd}-${mm}-${yy}`;
    return `${dd}/${mm}/${yy}`;
  }
  const fmtLong = (s) => { const d = parseISO(s); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
  const dayLabel = (s) => {
    if (s === todayISO()) return 'Hari ini';
    if (s === addDays(todayISO(), -1)) return 'Kemarin';
    if (s === addDays(todayISO(), 1)) return 'Besok';
    return DAYS[parseISO(s).getDay()];
  };

  function monthRange(off) {
    const n = new Date();
    const d = new Date(n.getFullYear(), n.getMonth() + off, 1);
    const y = d.getFullYear(), m = d.getMonth();
    const last = new Date(y, m + 1, 0).getDate();
    return { y, m, last, start: iso(y, m, 1), end: iso(y, m, last) };
  }
  function yearRange(y) { return { y, start: `${y}-01-01`, end: `${y}-12-31` }; }

  const cat = (id) => D.categories.find((c) => c.id === id) || { id, name: 'Tidak diketahui', icon: { e: '❔', c: '#999' }, sign: -1, kind: 'expense' };
  const rootCat = (id) => { const c = cat(id); return c.parent ? cat(c.parent) : c; };
  const wal = (id) => D.wallets.find((w) => w.id === id) || D.wallets[0];
  const walCurrency = (id) => wal(id)?.currency || 'IDR';
  const toBase = (amount, fromCur, toCur = D.settings.currency || 'IDR') => {
    if (fromCur === toCur) return round2(amount);
    const rFrom = D.rates?.[fromCur] || 1;
    const rTo = D.rates?.[toCur] || 1;
    return round2((amount * rFrom) / rTo);
  };
  const activeCurrency = () => (UI.walletId === 'all' ? (D.settings.currency || 'IDR') : walCurrency(UI.walletId));
  const amtInScope = (t, targetCur = activeCurrency()) => toBase(t.amount, walCurrency(t.wallet), targetCur);
  const signed = (t) => cat(t.cat).sign * t.amount;
  const signedInScope = (t, targetCur = activeCurrency()) => cat(t.cat).sign * amtInScope(t, targetCur);

  const walletBalance = (id) => {
    const w = D.wallets.find((x) => x.id === id);
    if (!w) return 0;
    return round2(D.transactions.reduce((s, t) => (t.wallet === id ? s + signed(t) : s), +w.init || 0));
  };
  const totalBalance = () => round2(D.wallets.reduce((s, w) => s + toBase(walletBalance(w.id), w.currency || 'IDR'), 0));
  const scopeTx = (walletId = UI.walletId) => (walletId === 'all' ? D.transactions : D.transactions.filter((t) => t.wallet === walletId));
  const inRange = (list, a, b) => list.filter((t) => t.date >= a && t.date <= b);
  const isKind = (t, k) => !t.exclude && cat(t.cat).kind === k;
  const sumKind = (list, k, targetCur = activeCurrency()) =>
    list.reduce((s, t) => (isKind(t, k) ? s + amtInScope(t, targetCur) : s), 0);
  const sortTx = (list, mode = 'date') => {
    const arr = [...list];
    if (mode === 'desc') return arr.sort((a, b) => amtInScope(b) - amtInScope(a));
    if (mode === 'asc') return arr.sort((a, b) => amtInScope(a) - amtInScope(b));
    return arr.sort((a, b) => (a.date === b.date ? (b.created || 0) - (a.created || 0) : a.date < b.date ? 1 : -1));
  };
  const kindOfType = (type) => (type === 'income' ? 'income' : type === 'debt' ? 'debt' : type === 'transfer' ? 'transfer' : 'expense');

  /* ================= AUTO-POST TRANSAKSI BERULANG ================= */
  function advanceDate(s, freq) {
    const d = parseISO(s);
    if (freq === 'Harian') d.setDate(d.getDate() + 1);
    else if (freq === 'Mingguan') d.setDate(d.getDate() + 7);
    else if (freq === 'Tahunan') d.setFullYear(d.getFullYear() + 1);
    else {
      const day = d.getDate();
      d.setDate(1);
      d.setMonth(d.getMonth() + 1);
      const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
      d.setDate(Math.min(day, last));
    }
    return toISO(d);
  }

  function processDueRecurring(silent = false) {
    if (!D.settings.autoPostRecurring) return 0;
    const today = todayISO();
    let posted = 0;
    (D.recurring || []).forEach((rc) => {
      if (rc.auto === false || !rc.nextDate) return;
      let guard = 0;
      while (rc.nextDate <= today && guard++ < 24) {
        D.transactions.push({
          id: 't' + uid(),
          date: rc.nextDate,
          cat: rc.cat,
          amount: rc.amount,
          wallet: rc.wallet,
          note: rc.note || `Otomatis (${rc.freq})`,
          exclude: false,
          userAdded: true,
          created: Date.now() + posted,
        });
        rc.nextDate = advanceDate(rc.nextDate, rc.freq);
        posted++;
      }
    });
    if (posted > 0) {
      persist();
      if (!silent) toast(`${posted} transaksi berulang dicatat otomatis 🔁`);
    }
    return posted;
  }

  function iconHTML(icon, size = 42, badge = '') {
    if (!icon) icon = { e: '❔', c: '#999' };
    if (icon.art && window.ART?.[icon.art]) {
      return `<div class="cat-icon" style="width:${size}px;height:${size}px;">${window.ART[icon.art]}${badge}</div>`;
    }
    if (icon.t) {
      const border = icon.c.toLowerCase() === '#ffffff' ? 'box-shadow: inset 0 0 0 1.5px #d6d6d6;' : '';
      return `<div class="cat-icon" style="width:${size}px;height:${size}px;background:${icon.c};color:${icon.fg};font-size:${Math.round(size * 0.3)}px;${border}">${esc(icon.t)}${badge}</div>`;
    }
    return `<div class="cat-icon" style="width:${size}px;height:${size}px;background:${icon.c};font-size:${Math.round(size * 0.5)}px">${icon.e}${badge}</div>`;
  }
  function walletBadge(w) {
    const i = w.icon;
    if (i.art && window.ART?.[i.art]) {
      return `<span class="badge" style="background:${i.c};border-radius:50%">${window.ART[i.art]}</span>`;
    }
    return `<span class="badge" style="background:${i.c};color:${i.fg || '#fff'}">${i.e ? i.e : esc(i.t[0])}</span>`;
  }
  const initial = () => (D.profile.name || 'U').trim()[0].toUpperCase();

  function applyTheme() {
    let t = D.settings.theme;
    if (t === 'system') t = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', t);
    document.querySelector('meta[name="theme-color"]').setAttribute('content', t === 'dark' ? '#000000' : '#ffffff');
    if ($themeBtn) {
      const isDark = t === 'dark';
      $themeBtn.innerHTML = `${isDark ? IC.sun : IC.moon}<span>${isDark ? 'Mode Terang' : 'Mode Gelap'}</span>`;
    }
  }
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', () => { if (D.settings.theme === 'system') applyTheme(); });
  if ($themeBtn) $themeBtn.addEventListener('click', () => A.toggleDark());
  if (typeof window !== 'undefined' && window.addEventListener) {
    window.addEventListener('storage', (e) => {
      if (e.key === 'ml_data_v2') { D = DB.load(); applyTheme(); render(); }
    });
  }

  let toastTimer;
  function toast(msg) {
    UI.toast = msg;
    document.querySelector('.toast')?.remove();
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    $app.appendChild(el);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { UI.toast = null; document.querySelector('.toast')?.remove(); }, 2300);
  }

  const top = () => UI.stack[UI.stack.length - 1];
  function push(s) { s._anim = true; UI.stack.push(s); render(); }
  function pop() { UI.stack.pop(); render(); }
  function openSheet(s) { s._anim = true; UI.sheet = s; render(); }
  function closeSheet() {
    if (UI.voiceRec) { try { UI.voiceRec.stop(); } catch (_) {} UI.voiceRec = null; }
    UI.sheet = null;
    render();
  }

  /* ================= ALERTS / NOTIFICATIONS ================= */
  function getAlerts() {
    const r = monthRange(0);
    const alerts = [];
    D.bills.forEach((bl) => {
      const paid = inRange(D.transactions, r.start, r.end).some((t) => t.cat === bl.cat && t.amount === bl.amount);
      if (!paid) alerts.push({ type: 'bill', id: bl.id, title: `Tagihan ${bl.name}`, desc: `${money(bl.amount, { cur: walCurrency(bl.wallet) })} · Jatuh tempo tgl ${bl.dueDay}`, action: 'payBill', label: 'Bayar' });
    });
    D.budgets.forEach((b) => {
      const spent = catTotal(b.cat, r);
      const pct = b.amount ? Math.round((spent / b.amount) * 100) : 0;
      if (pct >= 80) alerts.push({ type: 'budget', id: b.id, title: `Anggaran ${cat(b.cat).name} (${pct}%)`, desc: `${money(spent)} dari ${money(b.amount)}` });
    });
    D.recurring.forEach((rc) => {
      alerts.push({ type: 'rec', id: rc.id, title: `Rutin: ${cat(rc.cat).name}`, desc: `${money(rc.amount, { cur: walCurrency(rc.wallet) })} · ${rc.freq}${rc.nextDate ? ' · Berikutnya ' + fmtDate(rc.nextDate) : ''}`, action: 'runRecurring', label: 'Catat' });
    });
    return alerts;
  }

  /* ================= RENDER ================= */
  function render() {
    document.querySelectorAll('[data-scroll]').forEach((el) => (UI.scroll[el.dataset.scroll] = el.scrollTop));
    let h = '';
    if (UI.tab === 'home') h += renderHome();
    else if (UI.tab === 'tx') h += renderTx();
    else if (UI.tab === 'budget') h += renderBudget();
    else h += renderAccount();
    h += renderNav();
    UI.stack.forEach((s, i) => (h += renderScreen(s, i)));
    if (UI.sheet) h += renderSheet(UI.sheet);
    if (UI.pinLocked || UI.pinMode) h += renderPinOverlay();
    if (UI.toast) h += `<div class="toast">${esc(UI.toast)}</div>`;
    $app.innerHTML = h;
    UI.stack.forEach((s) => (s._anim = false));
    if (UI.sheet) UI.sheet._anim = false;
    document.querySelectorAll('[data-scroll]').forEach((el) => {
      const v = UI.scroll[el.dataset.scroll];
      if (v) el.scrollTop = v;
    });
    document.querySelectorAll('.month-tabs').forEach((tabs) => {
      const on = tabs.querySelector('.on');
      if (on) tabs.scrollLeft = on.offsetLeft - (tabs.clientWidth - on.clientWidth) / 2;
    });
    const f = document.querySelector('[data-autofocus]');
    if (f && document.activeElement !== f) { f.focus(); f.removeAttribute('data-autofocus'); }
  }

  function renderNav() {
    const it = (tab, icon, label) =>
      `<button class="nav-item ${UI.tab === tab ? 'active' : ''}" data-a="tab" data-tab="${tab}">${IC[icon]}<span>${label}</span></button>`;
    return `<nav class="bottom-nav">
      ${it('home', 'home', 'Ringkasan')}
      ${it('tx', 'wallet', 'Transaksi')}
      <button class="fab" data-a="add" aria-label="Tambah transaksi">${IC.plus}</button>
      ${it('budget', 'budget', 'Anggaran')}
      ${it('account', 'user', 'Akun')}
    </nav>`;
  }

  /* ---------------- HOME ---------------- */
  function renderHome() {
    const hidden = D.settings.hideBalance;
    const total = totalBalance();
    const baseCur = D.settings.currency || 'IDR';
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    const hasAlert = getAlerts().some((a) => a.type === 'bill' || a.type === 'budget');
    const wallets = D.wallets.slice(0, 3)
      .map((w) => {
        const b = walletBalance(w.id);
        const wc = w.currency || 'IDR';
        const fx = wc !== baseCur ? `<div class="fx-sub">≈ ${money(toBase(b, wc))}</div>` : '';
        return `<div class="wrow" data-a="walletDetail" data-id="${w.id}">${iconHTML(w.icon, 40)}<div class="name">${esc(w.name)}${w.members?.length > 1 ? ` <small class="muted">(${w.members.length} anggota)</small>` : ''}</div><div class="amt">${money(b, { cur: wc })}${fx}</div></div>`;
      })
      .join('');

    return `<div class="screen"><div class="content with-nav" data-scroll="home">
      <div class="home-head">
        <div class="bal">
          <div class="bal-amount ${hidden ? 'hidden-bal' : ''}"><span class="bal-text">${hidden ? '**********' : money(total)}</span><button data-a="toggleHide" aria-label="Sembunyikan saldo">${hidden ? IC.eyeOff : IC.eye}</button></div>
          <div class="bal-label">Jumlah saldo <span class="qi" data-a="info" data-k="balance" style="color:var(--text-2)">${IC.helpFill}</span></div>
        </div>
        <div class="acts">
          <button class="icon-btn" data-a="toggleDark" aria-label="Ganti tema">${dark ? IC.sun : IC.moon}</button>
          <button class="icon-btn" data-a="search" aria-label="Cari">${IC.search}</button>
          <button class="icon-btn" data-a="notif" aria-label="Notifikasi">${IC.bell}${hasAlert ? '<span class="notif-dot"></span>' : ''}</button>
        </div>
      </div>

      <div class="card wallet-card">
        <div class="head"><b>Dompet Saya</b><button class="link" data-a="push" data-s="wallets">Lihat semua</button></div>
        ${wallets || '<div class="empty">Belum ada dompet</div>'}
      </div>

      <div class="section-title"><span>Rekap arus kas</span><button class="link" data-a="push" data-s="report">Analisis lengkap</button></div>
      ${renderRecapCard()}

      <div class="section-title"><span>Laporan bulan ini</span><button class="link" data-a="push" data-s="report">Melihat laporan-laporan</button></div>
      ${renderReportCard()}

      <div class="section-title"><span>Kategori teratas</span><button class="link" data-a="push" data-s="report">Lihat detailnya</button></div>
      ${renderTopSpending()}

      <div class="section-title"><span>Transaksi terkini</span><button class="link" data-a="tab" data-tab="tx">Lihat semua</button></div>
      ${renderRecent()}

      <div class="section-title"><span>Money Insider</span><button class="green" data-a="cycleInsider" aria-label="Ganti kategori Money Insider" style="width:28px">${IC.insider}</button></div>
      ${renderInsider()}
    </div></div>`;
  }

  function renderRecapCard() {
    const tdy = todayISO();
    const mR = monthRange(0);
    const yR = yearRange(new Date().getFullYear());
    const range = UI.recapPeriod === 'day' ? { start: tdy, end: tdy } : UI.recapPeriod === 'year' ? yR : mR;
    const list = inRange(D.transactions, range.start, range.end);
    const baseCur = D.settings.currency || 'IDR';
    const inc = sumKind(list, 'income', baseCur);
    const exp = sumKind(list, 'expense', baseCur);
    const net = inc - exp;
    return `<div class="card recap-card">
      <div class="seg">
        <button class="${UI.recapPeriod === 'day' ? 'on' : ''}" data-a="recapPeriod" data-p="day">Hari Ini</button>
        <button class="${UI.recapPeriod === 'month' ? 'on' : ''}" data-a="recapPeriod" data-p="month">Bulan Ini</button>
        <button class="${UI.recapPeriod === 'year' ? 'on' : ''}" data-a="recapPeriod" data-p="year">Tahun Ini</button>
      </div>
      <div class="recap-grid">
        <div class="box"><small>Pemasukan</small><b class="blue">+${money(inc)}</b></div>
        <div class="box"><small>Pengeluaran</small><b class="red">-${money(exp)}</b></div>
        <div class="box"><small>Selisih</small><b class="${net < 0 ? 'red' : 'green'}">${money(net, { plus: true })}</b></div>
      </div>
      <div class="quick-actions-row">
        <button class="btn-exp" data-a="addKind" data-v="expense">+ Catat Pengeluaran</button>
        <button class="btn-inc" data-a="addKind" data-v="income">+ Catat Pemasukan</button>
      </div>
    </div>`;
  }

  function renderReportCard() {
    const r = monthRange(0);
    const list = inRange(D.transactions, r.start, r.end);
    const baseCur = D.settings.currency || 'IDR';
    const exp = sumKind(list, 'expense', baseCur), inc = sumKind(list, 'income', baseCur);
    const slides = ['Laporan bulan ini', 'Laporan tren'];
    const other = slides[(UI.slide + 1) % 2];
    let body;
    if (UI.slide === 0) {
      body = `<div class="report-tabs">
          <button class="${UI.reportKind === 'exp' ? 'on' : ''}" data-a="reportKind" data-k="exp"><div class="lbl">Total pengeluaran</div><div class="val red">${money(exp)}</div></button>
          <button class="inc ${UI.reportKind === 'inc' ? 'on inc' : ''}" data-a="reportKind" data-k="inc"><div class="lbl">Total pendapatan</div><div class="val blue">${money(inc)}</div></button>
        </div>
        <div class="chart-wrap" data-a="chartTap">${lineChart()}</div>
        <div class="chart-legend"><span><i style="background:${UI.reportKind === 'exp' ? 'var(--red)' : 'var(--blue)'}"></i>Bulan ini</span><span><i style="background:#9e9e9e"></i>Rata-rata 3 bulan sebelumnya <span class="qi" data-a="info" data-k="avg" style="color:var(--text-2)">${IC.helpFill}</span></span></div>`;
    } else {
      body = trendChart();
    }
    return `<div class="card report-card">${body}
      <div class="slide-nav"><button data-a="slide" data-d="-1">${IC.chevL}</button><span data-a="slide" data-d="1" style="cursor:pointer">${other}</span><button data-a="slide" data-d="1">${IC.chevR}</button></div>
      <div class="dots">${slides.map((_, i) => `<i class="${i === UI.slide ? 'on' : ''}"></i>`).join('')}</div>
    </div>`;
  }

  function niceMax(v) {
    if (v <= 0) return 4000;
    const x = v / 4;
    const p = Math.pow(10, Math.floor(Math.log10(x)));
    const f = x / p;
    const n = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
    return n * p * 4;
  }

  const CH = { W: 400, H: 230, L: 18, R: 52, T: 64, B: 26 };
  function lineChart() {
    const kind = UI.reportKind === 'exp' ? 'expense' : 'income';
    const color = kind === 'expense' ? '#f25b5b' : '#2ba6e1';
    const baseCur = D.settings.currency || 'IDR';
    const r = monthRange(0);
    const today = new Date().getDate();
    const cum = (rr) => {
      const a = new Array(rr.last + 1).fill(0);
      inRange(D.transactions, rr.start, rr.end).forEach((t) => {
        if (isKind(t, kind)) a[+t.date.slice(8, 10)] += amtInScope(t, baseCur);
      });
      for (let i = 1; i <= rr.last; i++) a[i] += a[i - 1];
      return a;
    };
    const cur = cum(r);
    const avg = new Array(r.last + 1).fill(0);
    for (let off = -1; off >= -3; off--) {
      const rr = monthRange(off), c = cum(rr);
      for (let d = 1; d <= r.last; d++) avg[d] += c[Math.min(d, rr.last)] / 3;
    }
    const max = niceMax(Math.max(...cur.slice(1, today + 1), ...avg.slice(1)));
    const { W, H, L, R, T, B } = CH;
    const pw = W - L - R, ph = H - T - B;
    const x = (d) => L + ((d - 1) / (r.last - 1)) * pw;
    const y = (v) => T + (1 - v / max) * ph;
    let grid = '';
    for (let i = 0; i <= 4; i++) {
      const yy = T + (i / 4) * ph;
      grid += `<line x1="${L}" x2="${W - R + 6}" y1="${yy}" y2="${yy}" stroke="var(--line)" stroke-dasharray="${i === 4 ? '0' : '4 4'}"/>`;
      grid += `<text x="${W - R + 12}" y="${yy + 4}" font-size="12" fill="var(--text-2)">${compact(max * (1 - i / 4))}</text>`;
    }
    const avgPath = avg.slice(1).map((v, i) => `${i ? 'L' : 'M'}${x(i + 1).toFixed(1)},${y(v).toFixed(1)}`).join('');
    const curPts = cur.slice(1, today + 1).map((v, i) => [x(i + 1), y(v)]);
    const curPath = curPts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');
    const area = curPts.length ? `${curPath}L${curPts[curPts.length - 1][0]},${T + ph}L${curPts[0][0]},${T + ph}Z` : '';
    const sel = Math.min(Math.max(UI.chartDay || today, 1), today);
    const sx = x(sel), sy = y(cur[sel]);
    const mm = pad(r.m + 1);
    const selDate = iso(r.y, r.m, sel);
    return `<div class="chart-tip">${fmtDate(selDate, 'dd/MM/yyyy')}: <b style="color:${color}">${money(cur[sel])}</b><br>Periode yang sama: <b style="color:var(--text)">${money(Math.round(avg[sel]))}</b></div>
      <svg viewBox="0 0 ${W} ${H}" width="100%" style="overflow:visible">
        <defs><linearGradient id="gArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".35"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
        ${grid}
        <path d="${avgPath}" fill="none" stroke="#9e9e9e" stroke-width="2.2"/>
        <path d="${area}" fill="url(#gArea)"/>
        <path d="${curPath}" fill="none" stroke="${color}" stroke-width="2.6"/>
        <line x1="${sx}" x2="${sx}" y1="${T}" y2="${T + ph}" stroke="var(--text-2)" stroke-width="1"/>
        <circle cx="${sx}" cy="${sy}" r="5" fill="#fff" stroke="${color}" stroke-width="2.5"/>
        <text x="${L}" y="${H - 6}" font-size="12" fill="var(--text)" text-anchor="start">01/${mm}</text>
        <text x="${W - R}" y="${H - 6}" font-size="12" fill="var(--text)" text-anchor="end">${r.last}/${mm}</text>
      </svg>`;
  }

  function trendChart() {
    const baseCur = D.settings.currency || 'IDR';
    const months = [];
    for (let off = -5; off <= 0; off++) {
      const r = monthRange(off), list = inRange(D.transactions, r.start, r.end);
      months.push({ l: `${pad(r.m + 1)}/${String(r.y).slice(2)}`, e: sumKind(list, 'expense', baseCur), i: sumKind(list, 'income', baseCur) });
    }
    const max = niceMax(Math.max(...months.map((m) => Math.max(m.e, m.i))));
    const W = 400, H = 230, L = 14, R = 52, T = 20, B = 28;
    const pw = W - L - R, ph = H - T - B, bw = pw / months.length;
    let g = '';
    for (let i = 0; i <= 4; i++) {
      const yy = T + (i / 4) * ph;
      g += `<line x1="${L}" x2="${W - R + 6}" y1="${yy}" y2="${yy}" stroke="var(--line)" stroke-dasharray="${i === 4 ? '0' : '4 4'}"/><text x="${W - R + 12}" y="${yy + 4}" font-size="12" fill="var(--text-2)">${compact(max * (1 - i / 4))}</text>`;
    }
    months.forEach((m, k) => {
      const cx = L + bw * k + bw / 2;
      const he = (m.e / max) * ph, hi = (m.i / max) * ph;
      g += `<rect x="${cx - 13}" y="${T + ph - he}" width="12" height="${he}" rx="2" fill="#f25b5b"/>`;
      g += `<rect x="${cx + 1}" y="${T + ph - hi}" width="12" height="${hi}" rx="2" fill="#2ba6e1"/>`;
      g += `<text x="${cx}" y="${H - 8}" font-size="12" fill="var(--text${k === 5 ? '' : '-2'})" text-anchor="middle">${m.l}</text>`;
    });
    const last = months[5];
    return `<div class="report-tabs" style="grid-template-columns:1fr 1fr;padding-bottom:6px">
        <div><div class="lbl muted">Pengeluaran bulan ini</div><div class="val red" style="font-size:17px;font-weight:500">${money(last.e)}</div></div>
        <div><div class="lbl muted">Pendapatan bulan ini</div><div class="val blue" style="font-size:17px;font-weight:500">${money(last.i)}</div></div>
      </div>
      <div style="padding:8px 0 0"><svg viewBox="0 0 ${W} ${H}" width="100%">${g}</svg></div>
      <div class="chart-legend"><span><i style="background:var(--red)"></i>Pengeluaran</span><span><i style="background:var(--blue)"></i>Pendapatan</span></div>`;
  }

  function weekRange() {
    const t = new Date();
    const ws = +D.settings.weekStart;
    const diff = (t.getDay() - ws + 7) % 7;
    const s = new Date(t.getFullYear(), t.getMonth(), t.getDate() - diff);
    const e = new Date(s.getFullYear(), s.getMonth(), s.getDate() + 6);
    return { start: toISO(s), end: toISO(e) };
  }

  function topByKind(range, kind = 'expense', txList = D.transactions, targetCur = D.settings.currency || 'IDR') {
    const map = {};
    let total = 0;
    inRange(txList, range.start, range.end).forEach((t) => {
      if (!isKind(t, kind)) return;
      const rc = rootCat(t.cat);
      const val = amtInScope(t, targetCur);
      map[rc.id] = (map[rc.id] || 0) + val;
      total += val;
    });
    return { total, items: Object.entries(map).map(([id, v]) => ({ c: cat(id), v })).sort((a, b) => b.v - a.v) };
  }

  function renderTopSpending() {
    const tdy = todayISO();
    const range = UI.topPeriod === 'day'
      ? { start: tdy, end: tdy }
      : UI.topPeriod === 'week'
        ? weekRange()
        : UI.topPeriod === 'year'
          ? yearRange(new Date().getFullYear())
          : monthRange(0);
    const baseCur = D.settings.currency || 'IDR';
    const { total, items } = topByKind(range, UI.topKind, D.transactions, baseCur);
    const pctCls = UI.topKind === 'income' ? 'blue' : 'red';
    const rows = items.slice(0, 3).map((it) => `<div class="trow" data-a="catDetail" data-id="${it.c.id}" data-s="${range.start}" data-e="${range.end}" data-k="${UI.topKind}" style="cursor:pointer">${iconHTML(it.c.icon, 42)}<div class="info"><div class="t">${esc(it.c.name)}</div><div class="s">${money(it.v)}</div></div><div class="pct ${pctCls}">${Math.round((it.v / total) * 100)}%</div></div>`).join('');
    return `<div class="card top-card">
      <div class="seg" style="margin-bottom:8px">
        <button class="${UI.topKind === 'expense' ? 'on' : ''}" data-a="topKind" data-k="expense">Pengeluaran</button>
        <button class="${UI.topKind === 'income' ? 'on' : ''}" data-a="topKind" data-k="income">Pemasukan</button>
      </div>
      <div class="seg">
        <button class="${UI.topPeriod === 'day' ? 'on' : ''}" data-a="topPeriod" data-p="day">Hari</button>
        <button class="${UI.topPeriod === 'week' ? 'on' : ''}" data-a="topPeriod" data-p="week">Minggu</button>
        <button class="${UI.topPeriod === 'month' ? 'on' : ''}" data-a="topPeriod" data-p="month">Bulan</button>
        <button class="${UI.topPeriod === 'year' ? 'on' : ''}" data-a="topPeriod" data-p="year">Tahun</button>
      </div>
      ${rows || `<div class="empty" style="padding:24px">Belum ada ${UI.topKind === 'income' ? 'pemasukan' : 'pengeluaran'} pada periode ini</div>`}
    </div>`;
  }

  function txRow(t, mode = 'recent') {
    const c = cat(t.cat), w = wal(t.wallet), v = signed(t), wc = w?.currency || 'IDR';
    const cls = c.kind === 'transfer' ? 'green' : v < 0 ? 'red' : 'blue';
    const amt = money(v, { cur: wc });
    if (mode === 'recent') {
      return `<div class="trow" data-a="txDetail" data-id="${t.id}">${iconHTML(c.icon, 42, walletBadge(w))}<div class="info"><div class="t">${esc(c.name)}</div><div class="s">${fmtLong(t.date)}</div></div><div class="amt ${cls}">${amt}</div></div>`;
    }
    const authorName = t.author || D.profile.name;
    const memberObj = (w?.members || []).find((m) => m.name === authorName);
    const avColor = memberObj?.color || '#e9e04a';
    const avInit = (authorName || 'W').trim()[0].toUpperCase();
    const who = `<span class="mini-avatar" style="background:${avColor}">${avInit}</span>${esc(authorName)}`;
    const personTag = t.person ? `👤 ${esc(t.person)}` : '';
    const sub = t.note ? `${personTag ? personTag + ' · ' : ''}${esc(t.note)}` : (personTag || (D.settings.alwaysDetail ? who : ''));
    const subLine = mode === 'search' ? `${fmtLong(t.date)}${sub ? ' · ' + sub : ''}` : sub;
    return `<div class="trow" data-a="txDetail" data-id="${t.id}">${iconHTML(c.icon, 42)}<div class="info"><div class="t">${esc(c.name)}</div>${subLine ? `<div class="s">${subLine}</div>` : ''}</div><div class="amt ${cls}">${amt}</div></div>`;
  }

  function renderRecent() {
    const list = sortTx(D.transactions.filter((t) => t.date <= todayISO())).slice(0, 3);
    return `<div class="card" style="padding:8px 0">${list.map((t) => txRow(t)).join('') || '<div class="empty" style="padding:24px">Belum ada transaksi</div>'}</div>`;
  }

  function insiderCandidates() {
    const r = monthRange(0);
    const { items } = topByKind(r, 'expense');
    const foodIdx = items.findIndex((it) => it.c.id === 'food');
    if (foodIdx > 0) {
      const [foodItem] = items.splice(foodIdx, 1);
      items.unshift(foodItem);
    }
    return items;
  }

  function renderInsider() {
    const r = monthRange(0), lr = monthRange(-1);
    const today = new Date().getDate();
    const items = insiderCandidates();
    if (!items.length) return `<div class="card insider"><div class="empty" style="padding:20px">Belum ada data untuk dianalisis</div></div>`;
    const chosen = items[UI.insiderIdx % items.length];
    const c = chosen.c;
    const baseCur = D.settings.currency || 'IDR';
    const sumCat = (a, b) => inRange(D.transactions, a, b).reduce((s, t) => (isKind(t, 'expense') && rootCat(t.cat).id === c.id ? s + amtInScope(t, baseCur) : s), 0);
    const cur = chosen.v;
    const prev = sumCat(lr.start, iso(lr.y, lr.m, Math.min(today, lr.last)));
    const pct = prev ? Math.round((cur / prev) * 100) : 100;
    const lower = cur <= prev;
    const shown = Math.min(pct, 100);
    const C2 = 2 * Math.PI * 30;
    return `<div class="card insider">
      <div class="h">${esc(c.name)} <span class="qi" data-a="info" data-k="insider" style="color:var(--text)">${IC.info}</span></div>
      <div class="tot">Total pengeluaran <b>${money(cur)}</b></div>
      <div class="body">
        <div class="l"><div class="m">Bulan ini</div><div class="a">Rata-rata</div><div><b style="font-weight:500">+${money(cur / today)}</b> <span class="muted">/hari</span></div></div>
        <div class="r"><div class="ring"><svg viewBox="0 0 72 72" width="72" height="72"><circle cx="36" cy="36" r="30" fill="none" stroke="var(--ring-track)" stroke-width="5"/><circle cx="36" cy="36" r="30" fill="none" stroke="${lower ? 'var(--green)' : 'var(--red)'}" stroke-width="5" stroke-dasharray="${(shown / 100) * C2} ${C2}" transform="rotate(-90 36 36)" stroke-linecap="round"/></svg><span>${pct}%</span></div>${lower ? 'Lebih rendah dari bulan lalu' : 'Lebih tinggi dari bulan lalu'}</div>
      </div>
      <div class="btns"><button class="btn btn-soft" data-a="toast" data-m="Uji coba gratis diaktifkan 🎉">Uji coba gratis</button><button class="btn btn-green" data-a="toast" data-m="Anda sudah berlangganan Premium ✨">Berlangganan sekarang</button></div>
    </div>`;
  }

  /* ---------------- TRANSAKSI ---------------- */
  const TX_OFFS = [-12, -11, -10, -9, -8, -7, -6, -5, -4, -3, -2, -1, 0, 1];
  function txMonthRange(off) {
    if (off === 1) { const n = monthRange(1); return { ...n, end: '9999-12-31' }; }
    return monthRange(off);
  }
  function tabLabel(off) {
    if (off === -1) return 'BULAN LALU';
    if (off === 0) return 'BULAN INI';
    if (off === 1) return 'MASA DEPAN';
    const r = monthRange(off);
    return `${pad(r.m + 1)}/${r.y}`;
  }
  function walletPill() {
    const isAll = UI.walletId === 'all';
    const w = isAll ? null : wal(UI.walletId);
    const ic = isAll ? iconHTML({ e: '🌐', c: '#2a6f3c', art: 'wallet_all' }, 28) : iconHTML(w.icon, 28);
    return `<button class="wallet-pill" data-a="pickWalletFilter">${ic}<span>${isAll ? 'Total' : esc(w.name)}</span>${IC.updown}</button>`;
  }

  function renderTx() {
    const cur = activeCurrency();
    const bal = UI.walletId === 'all' ? totalBalance() : walletBalance(UI.walletId);
    const scope = scopeTx();
    const curY = new Date().getFullYear();

    let r;
    if (UI.txPeriodMode === 'day') r = { start: UI.txDay, end: UI.txDay };
    else if (UI.txPeriodMode === 'year') r = yearRange(UI.txYear);
    else if (UI.txPeriodMode === 'custom') r = { start: UI.txCustomStart, end: UI.txCustomEnd };
    else r = txMonthRange(UI.txOff);

    const periodAll = inRange(scope, r.start, r.end);
    const applyKindFilter = (arr) => (UI.txFilter === 'all' ? arr : arr.filter((t) => cat(t.cat).kind === UI.txFilter));

    const inflow = periodAll.reduce((s, t) => (signed(t) > 0 ? s + amtInScope(t, cur) : s), 0);
    const outflow = periodAll.reduce((s, t) => (signed(t) < 0 ? s + amtInScope(t, cur) : s), 0);

    let subHeader = '';
    if (UI.txPeriodMode === 'day') {
      subHeader = `<div class="period-bar">
        <button class="arrow" data-a="txDayShift" data-d="-1">${IC.chevL}</button>
        <button class="pill" data-a="txPickDay">${dayLabel(UI.txDay)}, ${fmtDate(UI.txDay)}</button>
        <button class="arrow" data-a="txDayShift" data-d="1">${IC.chevR}</button>
      </div>`;
    } else if (UI.txPeriodMode === 'year') {
      const years = [curY - 3, curY - 2, curY - 1, curY, curY + 1];
      subHeader = `<div class="month-tabs">${years.map((y) => `<button class="${y === UI.txYear ? 'on' : ''}" data-a="txYear" data-y="${y}">${y}</button>`).join('')}</div>`;
    } else if (UI.txPeriodMode === 'custom') {
      subHeader = `<div class="adv-filter" style="margin-top:6px;margin-bottom:6px">
        <div class="range-row">
          <div><label>Dari Tanggal</label><input type="date" data-bind="txCustomStart" value="${UI.txCustomStart}"/></div>
          <div><label>Sampai Tanggal</label><input type="date" data-bind="txCustomEnd" value="${UI.txCustomEnd}"/></div>
        </div>
        <div class="filter-chips" style="padding:8px 0 0">
          <button data-a="txPreset" data-p="7d">7 Hari</button>
          <button data-a="txPreset" data-p="30d">30 Hari</button>
          <button data-a="txPreset" data-p="payday">Siklus Gajian (25)</button>
        </div>
      </div>`;
    } else {
      const tabs = TX_OFFS.map((o) => `<button class="${o === UI.txOff ? 'on' : ''}" data-a="txOff" data-o="${o}">${tabLabel(o)}</button>`).join('');
      subHeader = `<div class="month-tabs">${tabs}</div>`;
    }

    const initSum = UI.walletId === 'all'
      ? D.wallets.reduce((s, w) => s + toBase(+w.init || 0, w.currency || 'IDR', cur), 0)
      : +wal(UI.walletId).init;
    const opening = initSum + scope.filter((t) => t.date < r.start).reduce((s, t) => s + signedInScope(t, cur), 0);
    let summary;
    if (D.settings.summaryMode === 'balance') {
      summary = `<div class="r"><span>Saldo awal</span><span>${money(opening, { cur })}</span></div><div class="r"><span>Saldo akhir</span><span>${money(opening + inflow - outflow, { cur })}</span></div><div class="net">${money(inflow - outflow, { plus: true, cur })}</div>`;
    } else {
      summary = `<div class="r"><span>Pemasukan</span><span class="blue">+${money(inflow, { cur })}</span></div><div class="r"><span>Pengeluaran</span><span class="red">-${money(outflow, { cur })}</span></div><div class="net">${money(inflow - outflow, { plus: true, cur })}</div>`;
    }

    let list = applyKindFilter(periodAll);
    if (UI.txPeriodMode === 'month' && UI.calSel) list = list.filter((t) => t.date === UI.calSel);

    let groups = '';
    if (UI.txPeriodMode === 'year' && UI.txYearView === 'summary') {
      const now = new Date();
      let rows = '';
      for (let m = 0; m < 12; m++) {
        const ms = iso(UI.txYear, m, 1), me = iso(UI.txYear, m, new Date(UI.txYear, m + 1, 0).getDate());
        const mList = applyKindFilter(inRange(scope, ms, me));
        const mIn = sumKind(mList, 'income', cur);
        const mOut = sumKind(mList, 'expense', cur);
        const mNet = mIn - mOut;
        const off = (UI.txYear - now.getFullYear()) * 12 + (m - now.getMonth());
        rows += `<button class="year-row" data-a="jumpMonth" data-o="${off}">
          <span class="mname">${MONTHS[m]}</span>
          <span class="vals"><span class="blue">+${compact(mIn)}</span><span class="red">-${compact(mOut)}</span></span>
          <span class="net ${mNet < 0 ? 'red' : mNet > 0 ? 'blue' : ''}">${money(mNet, { plus: true, cur })}</span>
        </button>`;
      }
      groups = `<div class="card" style="margin-top:14px;overflow:hidden">${rows}</div>`;
    } else if (UI.txView === 'category') {
      const map = {};
      list.forEach((t) => { const rc = rootCat(t.cat); (map[rc.id] = map[rc.id] || []).push(t); });
      groups = Object.entries(map)
        .map(([id, arr]) => ({ c: cat(id), arr, tot: arr.reduce((s, t) => s + signedInScope(t, cur), 0) }))
        .sort((a, b) => a.tot - b.tot)
        .map((g) => `<div class="day-group"><div class="day-head">${iconHTML(g.c.icon, 40)}<div class="w" style="font-size:16px">${esc(g.c.name)}<small>${g.arr.length} transaksi</small></div><div class="t">${money(g.tot, { cur })}</div></div>${sortTx(g.arr, UI.txSort).map((t) => txRow(t, 'search')).join('')}</div>`)
        .join('');
    } else if (UI.txSort !== 'date') {
      const sorted = sortTx(list, UI.txSort);
      groups = sorted.length ? `<div class="card" style="margin-top:12px;padding:6px 0">${sorted.map((t) => txRow(t, 'search')).join('')}</div>` : '';
    } else {
      const byDay = {};
      sortTx(list).forEach((t) => (byDay[t.date] = byDay[t.date] || []).push(t));
      groups = Object.entries(byDay).map(([d, arr]) => {
        const dt = parseISO(d);
        const tot = arr.reduce((s, t) => s + signedInScope(t, cur), 0);
        const eodBal = D.settings.dailyBalance
          ? initSum + scope.filter((t) => t.date <= d).reduce((s, t) => s + signedInScope(t, cur), 0)
          : null;
        return `<div class="day-group"><div class="day-head"><div class="d">${pad(dt.getDate())}</div><div class="w">${dayLabel(d)}<small>${MONTHS[dt.getMonth()]} ${dt.getFullYear()}</small></div><div class="t" style="text-align:right">${money(tot, { plus: true, cur })}${eodBal !== null ? `<small style="display:block;font-size:12px;color:var(--text-2);font-weight:400;margin-top:2px">Saldo ${money(eodBal, { cur })}</small>` : ''}</div></div>${arr.map((t) => txRow(t, 'day')).join('')}</div>`;
      }).join('');
    }
    if (!groups) groups = `<div class="empty"><div class="big">🧾</div>Tidak ada transaksi<br><small>Ketuk + untuk menambahkan transaksi</small></div>`;

    const modeTabs = `<div style="padding:8px 14px 6px;background:var(--header)"><div class="seg">
      <button class="${UI.txPeriodMode === 'day' ? 'on' : ''}" data-a="txPeriodMode" data-m="day">Harian</button>
      <button class="${UI.txPeriodMode === 'month' ? 'on' : ''}" data-a="txPeriodMode" data-m="month">Bulanan</button>
      <button class="${UI.txPeriodMode === 'year' ? 'on' : ''}" data-a="txPeriodMode" data-m="year">Tahunan</button>
      <button class="${UI.txPeriodMode === 'custom' ? 'on' : ''}" data-a="txPeriodMode" data-m="custom">Kustom</button>
    </div></div>`;

    const filterChips = `<div class="filter-chips">
      <button class="${UI.txFilter === 'all' ? 'on' : ''}" data-a="txFilter" data-f="all">Semua</button>
      <button class="${UI.txFilter === 'expense' ? 'on' : ''}" data-a="txFilter" data-f="expense">Pengeluaran</button>
      <button class="${UI.txFilter === 'income' ? 'on' : ''}" data-a="txFilter" data-f="income">Pemasukan</button>
      <button class="${UI.txFilter === 'transfer' ? 'on' : ''}" data-a="txFilter" data-f="transfer">Transfer</button>
      <button class="${UI.txFilter === 'debt' ? 'on' : ''}" data-a="txFilter" data-f="debt">Hutang</button>
    </div>`;

    const rightLink = UI.txPeriodMode === 'month' && UI.txOff < 1
      ? `<button data-a="toggleCal">${IC.calendar}<span>${UI.showCal ? 'Sembunyikan' : 'Tampilkan kalender'}</span><span style="width:18px;transform:${UI.showCal ? 'rotate(180deg)' : 'none'}">${IC.chevD}</span></button>`
      : UI.txPeriodMode === 'year'
        ? `<button data-a="toggleYearView">${IC.filter}<span>${UI.txYearView === 'summary' ? 'Daftar transaksi' : 'Rekap 12 bulan'}</span></button>`
        : `<button data-a="addKind" data-v="expense">${IC.plus}<span>Catat</span></button>`;

    return `<div class="screen">
      <div class="tx-top">
        <button class="icon-btn" data-a="info" data-k="tx">${IC.help}</button>
        ${walletPill()}
        <div style="display:flex"><button class="icon-btn" data-a="search">${IC.search}</button><button class="icon-btn" data-a="txMore">${IC.more}</button></div>
      </div>
      <div class="tx-balance"><div class="l">Saldo</div><div class="v">${money(bal, { cur })}</div></div>
      ${modeTabs}
      ${subHeader}
      <div class="content with-nav" data-scroll="tx">
        <div class="tx-summary">${summary}</div>
        <div class="tx-links">
          <button data-a="pushReportMode">${IC.bars}<span>Melihat laporan-lap...</span></button>
          ${rightLink}
        </div>
        ${filterChips}
        ${UI.txPeriodMode === 'month' && UI.showCal && UI.txOff < 1 ? renderCalendar(r) : ''}
        ${groups}
      </div>
    </div>`;
  }

  function renderCalendar(r) {
    const cur = activeCurrency();
    const first = new Date(r.y, r.m, 1).getDay();
    const ws = +D.settings.weekStart;
    const lead = (first - ws + 7) % 7;
    const sums = {};
    inRange(scopeTx(), r.start, r.end).forEach((t) => (sums[t.date] = (sums[t.date] || 0) + signedInScope(t, cur)));
    let cells = '';
    for (let i = 0; i < 7; i++) cells += `<div class="wd">${DAYS[(ws + i) % 7].slice(0, 3)}</div>`;
    for (let i = 0; i < lead; i++) cells += '<div></div>';
    for (let d = 1; d <= r.last; d++) {
      const k = iso(r.y, r.m, d), v = sums[k];
      cells += `<button class="day ${k === todayISO() ? 'today' : ''} ${k === UI.calSel ? 'sel' : ''}" data-a="calSel" data-d="${k}">${d}${v ? `<small class="${v < 0 ? 'red' : 'blue'}">${compact(Math.abs(v))}</small>` : ''}</button>`;
    }
    return `<div class="calendar"><div class="cal-grid">${cells}</div></div>`;
  }

  /* ---------------- ANGGARAN ---------------- */
  function catTotal(catId, range) {
    const baseCur = D.settings.currency || 'IDR';
    return inRange(D.transactions, range.start, range.end).reduce((s, t) => {
      if (!isKind(t, 'expense')) return s;
      const c = cat(t.cat);
      return t.cat === catId || c.parent === catId ? s + amtInScope(t, baseCur) : s;
    }, 0);
  }

  function renderBudget() {
    const r = monthRange(UI.budgetOff);
    const items = D.budgets.map((b) => ({ ...b, c: cat(b.cat), spent: catTotal(b.cat, r) }));
    const total = items.reduce((s, b) => s + +b.amount, 0);
    const spent = items.reduce((s, b) => s + b.spent, 0);
    const remain = total - spent;
    const today = new Date();
    const daysLeft = UI.budgetOff === 0 ? r.last - today.getDate() : UI.budgetOff > 0 ? r.last : 0;
    const pct = total ? Math.min(spent / total, 1) : 0;
    const Rr = 110, cx = 130, cy = 130;
    const arcLen = Math.PI * Rr;
    const tabs = [[-1, 'BULAN LALU'], [0, 'BULAN INI'], [1, 'BULAN DEPAN']]
      .map(([o, l]) => `<button class="${o === UI.budgetOff ? 'on' : ''}" data-a="budgetOff" data-o="${o}">${l}</button>`).join('');

    const list = items.map((b) => {
      const p = b.amount ? (b.spent / b.amount) * 100 : 0;
      const left = b.amount - b.spent;
      return `<button class="budget-item" data-a="editBudget" data-id="${b.id}"><div class="top">${iconHTML(b.c.icon, 40)}<div class="nm">${esc(b.c.name)}</div><div class="val">${money(b.amount)}<small class="${left < 0 ? 'red' : ''}">${left < 0 ? 'Melebihi ' + money(-left) : 'Sisa ' + money(left)}</small></div></div><div class="bar"><i class="${p > 100 ? 'over' : ''}" style="width:${Math.min(p, 100)}%"></i></div></button>`;
    }).join('');

    return `<div class="screen">
      <div class="topbar"><h1 class="title-left" style="margin-left:6px">Anggaran</h1><button class="icon-btn" data-a="push" data-s="goals" aria-label="Target Tabungan">${IC.target}</button><button class="icon-btn" data-a="info" data-k="budget">${IC.help}</button></div>
      <div class="month-tabs">${tabs}</div>
      <div class="content with-nav" data-scroll="budget">
        <div class="card budget-gauge" style="margin-top:14px">
          <div class="gauge"><svg viewBox="0 0 260 140" width="260" height="140">
            <path d="M ${cx - Rr} ${cy} A ${Rr} ${Rr} 0 0 1 ${cx + Rr} ${cy}" fill="none" stroke="var(--card-3)" stroke-width="12" stroke-linecap="round"/>
            <path d="M ${cx - Rr} ${cy} A ${Rr} ${Rr} 0 0 1 ${cx + Rr} ${cy}" fill="none" stroke="${remain < 0 ? 'var(--red)' : 'var(--green)'}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${pct * arcLen} ${arcLen}"/>
          </svg><div class="center"><small>Jumlah yang dapat Anda belanjakan</small><b class="${remain < 0 ? 'red' : 'green'}">${money(remain)}</b></div></div>
          <div class="budget-stats">
            <div><b>${compact(total)}</b><small>Total anggaran</small></div>
            <div><b>${compact(spent)}</b><small>Total pengeluaran</small></div>
            <div><b>${daysLeft} hari</b><small>Sampai akhir bulan</small></div>
          </div>
          <button class="btn btn-green" style="margin-top:18px" data-a="newBudget">Buat Anggaran</button>
        </div>
        <div class="section-title"><span>${MONTHS[r.m]} ${r.y}</span><button class="link" data-a="push" data-s="goals">Target Tabungan</button></div>
        <div class="card" style="padding:4px 0">${list || '<div class="empty"><div class="big">🎯</div>Belum ada anggaran.<br>Buat anggaran untuk mengontrol pengeluaran Anda.</div>'}</div>
      </div>
    </div>`;
  }

  /* ---------------- AKUN ---------------- */
  function renderAccount() {
    const item = (icon, label, a, extra = '') => `<button class="list-item" data-a="${a}" ${extra}><span class="ic">${IC[icon]}</span><span class="tx">${label}</span><span class="chev">${IC.chevR}</span></button>`;
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    return `<div class="screen alt">
      <div class="topbar"><h1 style="margin-left:6px">Akun</h1><button class="help-link" data-a="info" data-k="support">Bantuan &amp; Dukungan ${IC.help}</button></div>
      <div class="content with-nav" data-scroll="account">
        <div class="account-head" data-a="editProfile" style="cursor:pointer">
          <div class="avatar-wrap"><div class="avatar">${initial()}</div>
            ${D.profile.premium ? '<div class="ribbon"><div class="tail l"></div><div class="mid">AKUN PREMIUM</div><div class="tail r"></div></div>' : ''}</div>
          <div class="nm">${esc(D.profile.name)}</div><div class="em">${esc(D.profile.email)}</div>
          <span class="go">${IC.chevR}</span>
        </div>
        ${item('wallet', 'Dompet Saya', 'push', 'data-s="wallets"')}
        ${item('users', 'Dompet Bersama', 'push', 'data-s="sharedWallets"')}
        ${item('cube', 'Kategori', 'push', 'data-s="categories"')}
        ${item('target', 'Target Tabungan', 'push', 'data-s="goals"')}
        <div style="padding:10px 20px 12px"><button class="btn btn-soft" data-a="push" data-s="cloudSync">Sinkronisasi Cloud &amp; Perangkat</button></div>
        ${item('cloud', 'Sinkronisasi Cloud', 'push', 'data-s="cloudSync"')}
        ${item('bolt', 'Panduan Pencatatan Cerdas', 'push', 'data-s="smartGuide"')}
        ${item('briefcase', 'Acara', 'push', 'data-s="events"')}
        ${item('repeat', 'Transaksi Berulang', 'push', 'data-s="recurring"')}
        ${item('bill', 'Tagihan', 'push', 'data-s="bills"')}
        ${item('debt', 'Hutang-Piutang', 'push', 'data-s="debts"')}
        ${item('tools', 'Alat', 'push', 'data-s="tools"')}
        <button class="list-item" data-a="toggleDark"><span class="ic">${dark ? IC.moon : IC.sun}</span><span class="tx">Mode gelap</span><span class="switch ${dark ? 'on' : ''}"></span></button>
        ${item('settings', 'Pengaturan', 'push', 'data-s="settings"')}
        ${item('info', 'Tentang', 'info', 'data-k="about"')}
      </div>
    </div>`;
  }

  /* ================= STACK SCREENS ================= */
  function renderScreen(s, i) {
    const key = s.name + i;
    const f = SCREENS[s.name];
    return f ? f(s, key, i) : '';
  }
  const bar = (title, right = '', icon = 'back') => `<div class="topbar"><button class="icon-btn" data-a="pop">${IC[icon]}</button><h1>${title}</h1>${right}</div>`;
  const cls = (s, extra = '') => `screen ${extra} ${s.name === 'add' ? 'modal' : 'pushed'} ${s._anim ? '' : 'noanim'}`;
  const screenAttr = (s, i, extra = '') => `style="z-index:${30 + i * 2};${s._anim ? '' : 'animation:none;'}${extra}"`;

  function computePersonDebts(kind) {
    const baseCur = D.settings.currency || 'IDR';
    const map = {};
    const mainId = kind === 'loan' ? 'loan' : 'debt';
    const settleId = kind === 'loan' ? 'collect' : 'repay';
    D.transactions.forEach((t) => {
      if (t.cat !== mainId && t.cat !== settleId) return;
      const person = (t.person || '').trim() || 'Umum';
      if (!map[person]) map[person] = { person, principal: 0, paid: 0, dueDate: '', items: [] };
      const val = amtInScope(t, baseCur);
      if (t.cat === mainId) {
        map[person].principal = round2(map[person].principal + val);
        if (t.dueDate && (!map[person].dueDate || t.dueDate < map[person].dueDate)) map[person].dueDate = t.dueDate;
      } else {
        map[person].paid = round2(map[person].paid + val);
      }
      map[person].items.push(t);
    });
    return Object.values(map).map((g) => ({ ...g, remain: Math.max(0, round2(g.principal - g.paid)) }))
      .sort((a, b) => b.remain - a.remain);
  }

  const SCREENS = {
    add: renderAdd,
    pickCategory: (s, key, i) => renderCategories(s, key, true, i),
    categories: (s, key, i) => renderCategories(s, key, false, i),
    txDetail(s, key, i) {
      const t = D.transactions.find((x) => x.id === s.id);
      if (!t) return '';
      const c = cat(t.cat), w = wal(t.wallet), v = signed(t), wc = w?.currency || 'IDR';
      const ev = t.eventId ? D.events.find((x) => x.id === t.eventId) : null;
      return `<div class="${cls(s)}" ${screenAttr(s, i)}>
        ${bar('Detail transaksi', `<button class="icon-btn" data-a="editTx" data-id="${t.id}">${IC.edit}</button><button class="icon-btn" data-a="delTx" data-id="${t.id}">${IC.trash}</button>`)}
        <div class="content" data-scroll="${key}">
          <div class="card detail-card" style="margin-top:10px">
            <div class="hd">${iconHTML(c.icon, 48)}<div class="t">${esc(c.name)}</div></div>
            <div class="amount ${c.kind === 'transfer' ? 'green' : v < 0 ? 'red' : 'blue'}">${money(v, { cur: wc })}</div>
            ${t.person ? `<div class="meta">${IC.user}<span>${esc(t.person)}${t.dueDate ? ' · Jatuh tempo ' + fmtDate(t.dueDate) : ''}</span></div>` : ''}
            ${t.note ? `<div class="meta">${IC.note}<span>${esc(t.note)}</span></div>` : ''}
            <div class="meta">${IC.calendar}<span>${DAYS[parseISO(t.date).getDay()]}, ${fmtDate(t.date)}</span></div>
            <div class="meta"><span style="width:24px">${iconHTML(w.icon, 24)}</span><span>${esc(w.name)}${t.author ? ' · Oleh ' + esc(t.author) : ''}</span></div>
            ${ev ? `<div class="meta">${IC.briefcase}<span>${esc(ev.emoji + ' ' + ev.name)}</span></div>` : ''}
            ${t.exclude ? `<div class="meta">${IC.eyeOff}<span class="muted">Tidak dimasukkan dalam laporan</span></div>` : ''}
            ${t.photo ? `<div class="receipt-preview" style="margin:12px 0 0"><img src="${t.photo}" alt="Struk transaksi" /></div>` : ''}
          </div>
          <div class="detail-actions"><button class="btn btn-soft" data-a="editTx" data-id="${t.id}">Ubah</button><button class="btn btn-ghost" style="color:var(--red)" data-a="delTx" data-id="${t.id}">Hapus</button></div>
        </div></div>`;
    },
    settings: renderSettings,
    tools(s, key, i) {
      const it = (icon, label, a) => `<button class="list-item" data-a="${a}"><span class="ic">${IC[icon]}</span><span class="tx">${label}</span></button>`;
      return `<div class="${cls(s, 'alt')}" ${screenAttr(s, i)}>${bar('Alat')}
        <div class="content" data-scroll="${key}">
          ${it('split', 'Hitung Bagi Tagihan (Split Bill)', 'openSplitBill')}
          ${it('upload', 'Impor CSV / Mutasi Bank', 'importCsv')}
          ${it('csv', 'Ekspor CSV', 'exportCsv')}
          ${it('sheet', 'Ekspor ke Google Sheets', 'exportSheets')}
          ${it('download', 'Backup Data (JSON)', 'exportJson')}
          ${it('upload', 'Pulihkan Data (Impor JSON)', 'importJson')}
          ${it('currency', 'Kurs Mata Uang', 'updateRates')}
          ${it('atm', 'Pencarian ATM', 'findAtm')}
          ${it('bank', 'Pencarian Bank', 'findBank')}
          <div class="tools-sep"></div>
        </div></div>`;
    },
    importCsv(s, key, i) {
      const rows = s.rows || [];
      const wOpts = D.wallets.map((w) => `<option value="${esc(w.id)}" ${w.id === s.walletId ? 'selected' : ''}>${esc(w.name)} (${w.currency || 'IDR'})</option>`).join('');
      const preview = rows.slice(0, 30).map((r) => `<div class="trow">
        <div class="info"><div class="t">${esc(r.note || r.categoryName || (r.kind === 'income' ? 'Pemasukan' : 'Pengeluaran'))}</div>
          <div class="s">${fmtDate(r.date)} · ${esc(r.categoryName || 'Otomatis')} · ${esc(r.walletName || wal(s.walletId).name)}</div></div>
        <div class="amt ${r.kind === 'income' ? 'blue' : 'red'}">${r.kind === 'income' ? '+' : '-'}${money(r.amount)}</div>
      </div>`).join('');
      return `<div class="${cls(s)}" ${screenAttr(s, i)}>${bar('Impor CSV / Mutasi')}
        <div class="content" data-scroll="${key}" style="padding-bottom:24px">
          <div class="card form" style="margin-top:12px;padding:16px">
            <div class="field"><label>Dompet Default (jika kolom dompet kosong)</label><select data-bind="importWallet">${wOpts}</select></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="pill-btn" data-a="pickCsvFile">Pilih File .CSV</button>
              <button class="pill-btn" data-a="demoCsvImport">Coba Contoh Mutasi CSV</button>
            </div>
          </div>
          <div class="section-title"><span>Pratinjau (${rows.length} baris valid)</span></div>
          <div class="card" style="padding:4px 0">${preview || '<div class="empty" style="padding:28px">Pilih file CSV atau coba contoh mutasi untuk melihat pratinjau.</div>'}</div>
          ${rows.length ? `<div style="padding:18px 14px"><button class="btn btn-green" data-a="commitCsvImport">Impor ${rows.length} Transaksi</button></div>` : ''}
        </div></div>`;
    },
    splitBill(s, key, i) {
      const base = parseFloat(String(s.total || '').replace(/\./g, '').replace(',', '.')) || 0;
      const tax = parseFloat(s.tax) || 0;
      const disc = parseFloat(String(s.disc || '').replace(/\./g, '').replace(',', '.')) || 0;
      const ppl = Math.max(1, parseInt(s.ppl, 10) || 2);
      const grand = Math.max(0, Math.round(base * (1 + tax / 100) - disc));
      const each = Math.ceil(grand / ppl);
      return `<div class="${cls(s)}" ${screenAttr(s, i)}>${bar('Bagi Tagihan (Split Bill)')}
        <div class="content" data-scroll="${key}" style="padding-bottom:24px">
          <div class="card form" style="margin-top:12px;padding:18px">
            <div class="field"><label>Total Tagihan (Rp)</label><input type="text" inputmode="decimal" data-bind="split" data-k="total" value="${esc(s.total || '')}" placeholder="cth. 240000" data-autofocus/></div>
            <div class="field"><label>Pajak &amp; Servis (%)</label><input type="text" inputmode="decimal" data-bind="split" data-k="tax" value="${esc(s.tax || '0')}" placeholder="cth. 11"/></div>
            <div class="field"><label>Diskon / Promo (Rp)</label><input type="text" inputmode="decimal" data-bind="split" data-k="disc" value="${esc(s.disc || '0')}" placeholder="0"/></div>
            <div class="field" style="margin-bottom:0"><label>Jumlah Orang</label><input type="number" min="1" data-bind="split" data-k="ppl" value="${ppl}"/></div>
          </div>
          <div class="card report-sum" style="margin-top:12px">
            <div class="r"><span class="muted">Total Akhir</span><b id="splitGrand">${money(grand)}</b></div>
            <div class="r"><span class="muted">Per Orang (${ppl} orang)</span><b id="splitEach" class="green" style="font-size:20px">${money(each)}</b></div>
          </div>
          <div style="padding:16px 14px"><button class="btn btn-green" data-a="saveSplitTx" data-v="${each}">Catat Bagian Saya (${money(each)})</button></div>
        </div></div>`;
    },
    wallets(s, key, i) {
      const baseCur = D.settings.currency || 'IDR';
      const rows = D.wallets.map((w) => {
        const b = walletBalance(w.id);
        const wc = w.currency || 'IDR';
        const fx = wc !== baseCur ? `<div class="fx-sub">≈ ${money(toBase(b, wc))}</div>` : '';
        return `<div class="wrow" data-a="editWallet" data-id="${w.id}">${iconHTML(w.icon, 42)}<div class="name">${esc(w.name)}<div class="muted" style="font-size:13px;margin-top:2px">${wc} · ${D.transactions.filter((t) => t.wallet === w.id).length} transaksi${w.members?.length > 1 ? ` · ${w.members.length} anggota` : ''}</div></div><div class="amt">${money(b, { cur: wc })}${fx}</div></div>`;
      }).join('');
      return `<div class="${cls(s)}" ${screenAttr(s, i)}>${bar('Dompet Saya', `<button class="icon-btn" data-a="newWallet">${IC.plus}</button>`)}
        <div class="content" data-scroll="${key}">
          <div class="section-title"><span>Total</span><button class="link" data-a="updateRates">Kurs Mata Uang</button></div>
          <div class="card"><div class="wrow" style="padding:16px 20px">${iconHTML({ e: '🌐', c: '#2a6f3c', art: 'wallet_all' }, 42)}<div class="name">Total (${baseCur})</div><div class="amt">${money(totalBalance())}</div></div></div>
          <div class="section-title"><span>Termasuk dalam total</span></div>
          <div class="card wallet-card" style="margin-top:0">${rows}</div>
          <div style="padding:20px 14px;display:grid;gap:10px">
            <button class="btn btn-green" data-a="newWallet">Tambah dompet</button>
            <button class="btn btn-soft" data-a="addKind" data-v="transfer">Transfer Antar Dompet</button>
            <button class="btn btn-ghost" data-a="push" data-s="sharedWallets">Kelola Dompet Bersama</button>
          </div>
        </div></div>`;
    },
    sharedWallets(s, key, i) {
      const wid = s.walletId || D.wallets[0]?.id;
      const w = wal(wid);
      const members = w?.members || [];
      const tabs = D.wallets.map((x) => `<button class="${x.id === wid ? 'on' : ''}" data-a="sharedWalletPick" data-id="${x.id}">${esc(x.name)}</button>`).join('');
      const contrib = members.map((m) => {
        const spent = D.transactions.filter((t) => t.wallet === wid && (t.author || D.profile.name) === m.name && signed(t) < 0).reduce((a, t) => a + t.amount, 0);
        const inc = D.transactions.filter((t) => t.wallet === wid && (t.author || D.profile.name) === m.name && signed(t) > 0).reduce((a, t) => a + t.amount, 0);
        return `<div class="card sub-card"><div class="row">
          <div class="av" style="width:40px;height:40px;border-radius:50%;background:${m.color || '#e8e244'};color:#222;font-weight:700;display:grid;place-items:center">${esc((m.name || 'U')[0].toUpperCase())}</div>
          <div class="info"><b>${esc(m.name)} <span class="muted" style="font-size:12px">(${esc(m.role || 'Anggota')})</span></b>
            <small>${esc(m.email || '')}</small>
            <small>Keluar: <span class="red">${money(spent, { cur: w.currency })}</span> · Masuk: <span class="blue">${money(inc, { cur: w.currency })}</span></small>
          </div>
          ${members.length > 1 && m.role !== 'Pemilik' ? `<button class="pill-btn danger" data-a="delWalletMember" data-wid="${wid}" data-mid="${m.id}">Hapus</button>` : ''}
        </div></div>`;
      }).join('');
      return `<div class="${cls(s)}" ${screenAttr(s, i)}>${bar('Dompet Bersama', `<button class="icon-btn" data-a="addWalletMember" data-wid="${wid}">${IC.plus}</button>`)}
        <div class="month-tabs">${tabs}</div>
        <div class="content" data-scroll="${key}" style="padding-bottom:24px">
          <div class="section-title"><span>Anggota (${members.length})</span><button class="link" data-a="addWalletMember" data-wid="${wid}">+ Undang Anggota</button></div>
          ${contrib}
          <div style="padding:18px 14px"><button class="btn btn-green" data-a="addWalletMember" data-wid="${wid}">Tambah Anggota Dompet</button></div>
        </div></div>`;
    },
    cloudSync(s, key, i) {
      const cl = D.cloud || {};
      const token = s.token || '';
      return `<div class="${cls(s)}" ${screenAttr(s, i)}>${bar('Sinkronisasi Cloud')}
        <div class="content" data-scroll="${key}" style="padding-bottom:28px">
          <div class="card sync-box">
            <div style="font-weight:600;font-size:16px;margin-bottom:4px">Kode Sinkronisasi Lintas Perangkat</div>
            <div class="muted" style="font-size:13.5px;margin-bottom:12px">Salin kode ini ke perangkat lain untuk memindahkan atau menyinkronkan data seketika tanpa server.</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">
              <button class="btn btn-green" style="height:42px;font-size:14px" data-a="genSyncToken">Buat &amp; Salin Kode</button>
              <button class="btn btn-soft" style="height:42px;font-size:14px" data-a="applySyncToken">Pulihkan dari Kode</button>
            </div>
            <textarea class="code-box" data-bind="syncToken" placeholder="Tempel kode MLSYNC1:... di sini atau klik Buat Kode">${esc(token)}</textarea>
          </div>
          <div class="card sync-box">
            <div style="font-weight:600;font-size:16px;margin-bottom:4px">Endpoint Server Cloud (JSONBin / REST / Supabase)</div>
            <div class="muted" style="font-size:13px;margin-bottom:12px">Terakhir sinkron: ${esc(cl.lastSync || 'Belum pernah')}</div>
            <div class="field"><label>URL Endpoint (GET / PUT JSON)</label><input type="text" data-bind="cloud" data-k="url" value="${esc(cl.url || '')}" placeholder="https://api.jsonbin.io/v3/b/..."/></div>
            <div class="field"><label>API Key / Master Key (opsional)</label><input type="text" data-bind="cloud" data-k="apiKey" value="${esc(cl.apiKey || '')}" placeholder="Masukkan key jika diperlukan"/></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
              <button class="btn btn-green" style="height:42px;font-size:14px" data-a="cloudPush">Kirim ke Cloud</button>
              <button class="btn btn-soft" style="height:42px;font-size:14px" data-a="cloudPull">Ambil dari Cloud</button>
            </div>
          </div>
        </div></div>`;
    },
    report: renderReport,
    catDetail(s, key, i) {
      const c = cat(s.catId);
      const cur = activeCurrency();
      const list = sortTx(inRange(scopeTx(), s.start, s.end).filter((t) => {
        if (!isKind(t, s.kind)) return false;
        const rc = rootCat(t.cat);
        return t.cat === s.catId || rc.id === s.catId;
      }));
      const tot = list.reduce((sum, t) => sum + amtInScope(t, cur), 0);
      return `<div class="${cls(s)}" ${screenAttr(s, i)}>${bar(esc(c.name))}
        <div class="content" data-scroll="${key}">
          <div class="card report-sum" style="margin-top:12px">
            <div class="r"><span class="muted">Periode</span><span>${fmtDate(s.start)} – ${fmtDate(s.end)}</span></div>
            <div class="r"><span class="muted">Total (${list.length} transaksi)</span><b class="${s.kind === 'income' ? 'blue' : 'red'}">${money(tot, { cur })}</b></div>
          </div>
          <div class="card" style="margin-top:12px;padding:6px 0">${list.map((t) => txRow(t, 'search')).join('') || '<div class="empty">Tidak ada transaksi</div>'}</div>
        </div></div>`;
    },
    search(s, key, i) {
      const f = s.filters || {};
      const optsW = `<option value="">Semua Dompet</option>` + D.wallets.map((w) => `<option value="${w.id}" ${f.wallet === w.id ? 'selected' : ''}>${esc(w.name)}</option>`).join('');
      const optsC = `<option value="">Semua Kategori</option>` + D.categories.filter((c) => c.kind !== 'transfer').map((c) => `<option value="${c.id}" ${f.cat === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('');
      const adv = s.showFilter ? `<div class="adv-filter">
        <div class="range-row" style="margin-bottom:8px">
          <div><label>Jenis</label><select data-bind="sfilter" data-k="kind"><option value="" ${!f.kind ? 'selected' : ''}>Semua</option><option value="expense" ${f.kind === 'expense' ? 'selected' : ''}>Pengeluaran</option><option value="income" ${f.kind === 'income' ? 'selected' : ''}>Pemasukan</option><option value="transfer" ${f.kind === 'transfer' ? 'selected' : ''}>Transfer</option><option value="debt" ${f.kind === 'debt' ? 'selected' : ''}>Hutang</option></select></div>
          <div><label>Urutkan</label><select data-bind="sfilter" data-k="sort"><option value="date" ${!f.sort || f.sort === 'date' ? 'selected' : ''}>Terbaru</option><option value="desc" ${f.sort === 'desc' ? 'selected' : ''}>Nominal Terbesar</option><option value="asc" ${f.sort === 'asc' ? 'selected' : ''}>Nominal Terkecil</option></select></div>
        </div>
        <div class="range-row" style="margin-bottom:8px">
          <div><label>Dompet</label><select data-bind="sfilter" data-k="wallet">${optsW}</select></div>
          <div><label>Kategori</label><select data-bind="sfilter" data-k="cat">${optsC}</select></div>
        </div>
        <div class="range-row" style="margin-bottom:8px">
          <div><label>Dari Tanggal</label><input type="date" data-bind="sfilter" data-k="start" value="${esc(f.start || '')}"/></div>
          <div><label>Sampai Tanggal</label><input type="date" data-bind="sfilter" data-k="end" value="${esc(f.end || '')}"/></div>
        </div>
        <div class="range-row">
          <div><label>Nominal Min</label><input type="text" inputmode="decimal" data-bind="sfilter" data-k="min" value="${esc(f.min || '')}" placeholder="0"/></div>
          <div><label>Nominal Maks</label><input type="text" inputmode="decimal" data-bind="sfilter" data-k="max" value="${esc(f.max || '')}" placeholder="∞"/></div>
        </div>
      </div>` : '';
      return `<div class="${cls(s)}" ${screenAttr(s, i)}>
        <div class="topbar"><button class="icon-btn" data-a="pop">${IC.back}</button><div class="search-bar">${IC.search}<input data-bind="search" placeholder="Cari catatan, kategori, kontak, jumlah…" value="${esc(s.q || '')}" data-autofocus /></div><button class="icon-btn" data-a="toggleSearchFilter">${IC.filter}</button></div>
        ${adv}
        <div class="content" data-scroll="${key}"><div id="searchResults">${searchResults(s.q || '', f)}</div></div></div>`;
    },
    debts(s, key, i) {
      const tab = s.tab || 'loan';
      const groups = computePersonDebts(tab);
      const totRemain = groups.reduce((sum, g) => sum + g.remain, 0);
      const totPaid = groups.reduce((sum, g) => sum + g.paid, 0);
      const cards = groups.map((g) => {
        const pct = g.principal ? Math.min(100, Math.round((g.paid / g.principal) * 100)) : 100;
        const settled = g.remain <= 0;
        return `<div class="card person-card" data-a="openPersonDebt" data-person="${esc(g.person)}" data-kind="${tab}">
          <div class="top">
            <div class="av">${esc(g.person[0].toUpperCase())}</div>
            <div class="info">
              <b>${esc(g.person)}</b>
              <small>${g.items.length} catatan${g.dueDate ? ' · Jatuh tempo ' + fmtDate(g.dueDate) : ''}</small>
              <small>Total ${money(g.principal)} · Terbayar ${money(g.paid)}</small>
            </div>
            <div style="text-align:right">
              <span class="status-pill ${settled ? 'paid' : ''}">${settled ? 'Lunas' : 'Sisa ' + money(g.remain)}</span>
            </div>
          </div>
          <div class="bar" style="margin-left:0"><i style="width:${pct}%"></i></div>
        </div>`;
      }).join('');
      return `<div class="${cls(s)}" ${screenAttr(s, i)}>${bar('Hutang-Piutang', `<button class="icon-btn" data-a="addKind" data-v="debt">${IC.plus}</button>`)}
        <div class="cat-tabs">
          <button class="${tab === 'loan' ? 'on' : ''}" data-a="debtTab" data-k="loan">PIUTANG (DIPINJAM)</button>
          <button class="${tab === 'debt' ? 'on' : ''}" data-a="debtTab" data-k="debt">HUTANG (MEMINJAM)</button>
        </div>
        <div class="content" data-scroll="${key}" style="padding-bottom:24px">
          <div class="card report-sum" style="margin-top:12px">
            <div class="r"><span class="muted">${tab === 'loan' ? 'Total Piutang Belum Lunas' : 'Total Hutang Belum Lunas'}</span><b class="${tab === 'loan' ? 'blue' : 'red'}">${money(totRemain)}</b></div>
            <div class="r"><span class="muted">Sudah Terbayar / Cicilan</span><b class="green">${money(totPaid)}</b></div>
          </div>
          ${cards || `<div class="empty"><div class="big">🤝</div>Belum ada catatan ${tab === 'loan' ? 'piutang' : 'hutang'}.<br><small>Ketuk + untuk menambahkan dengan nama kontak</small></div>`}
        </div></div>`;
    },
    personDebt(s, key, i) {
      const groups = computePersonDebts(s.kind);
      const g = groups.find((x) => x.person === s.person) || { person: s.person, principal: 0, paid: 0, remain: 0, items: [] };
      const pct = g.principal ? Math.min(100, Math.round((g.paid / g.principal) * 100)) : 100;
      const list = sortTx(g.items);
      return `<div class="${cls(s)}" ${screenAttr(s, i)}>${bar(esc(g.person))}
        <div class="content" data-scroll="${key}" style="padding-bottom:24px">
          <div class="card report-sum" style="margin-top:12px">
            <div class="r"><span class="muted">Total Pokok</span><b>${money(g.principal)}</b></div>
            <div class="r"><span class="muted">Sudah Dibayar / Cicilan</span><b class="green">${money(g.paid)}</b></div>
            <div class="divider" style="margin:8px 0"></div>
            <div class="r"><span class="muted">Sisa Belum Lunas</span><b class="${g.remain > 0 ? 'red' : 'green'}">${money(g.remain)}</b></div>
            <div class="bar" style="margin:10px 0 0"><i style="width:${pct}%"></i></div>
          </div>
          ${g.remain > 0 ? `<div style="padding:14px 14px 4px"><button class="btn btn-green" data-a="payDebt" data-person="${esc(g.person)}" data-kind="${s.kind}" data-remain="${g.remain}">Catat Cicilan / Pelunasan</button></div>` : ''}
          <div class="section-title"><span>Riwayat dengan ${esc(g.person)}</span></div>
          <div class="card" style="padding:6px 0">${list.map((t) => txRow(t, 'search')).join('')}</div>
        </div></div>`;
    },
    goals(s, key, i) {
      const totalSaved = D.goals.reduce((sum, g) => sum + +g.saved, 0);
      const totalTarget = D.goals.reduce((sum, g) => sum + +g.target, 0);
      const cards = D.goals.map((g) => {
        const pct = g.target ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
        const remain = Math.max(0, g.target - g.saved);
        return `<div class="card sub-card">
          <div class="row"><div style="font-size:32px">${g.emoji || '🎯'}</div>
            <div class="info"><b>${esc(g.name)} (${pct}%)</b><small>${money(g.saved)} / ${money(g.target)} · Sisa ${money(remain)}</small><small>Target ${fmtDate(g.deadline)}</small></div>
            <button class="pill-btn" data-a="topupGoal" data-id="${g.id}">+ Dana</button>
          </div>
          <div class="bar" style="margin-left:0"><i style="width:${pct}%"></i></div>
          <div style="display:flex;justify-content:flex-end;margin-top:8px"><button class="muted" style="font-size:12.5px;color:var(--red)" data-a="delGoal" data-id="${g.id}">Hapus target</button></div>
        </div>`;
      }).join('');
      return `<div class="${cls(s)}" ${screenAttr(s, i)}>${bar('Target Tabungan', `<button class="icon-btn" data-a="newGoal">${IC.plus}</button>`)}
        <div class="content" data-scroll="${key}" style="padding-bottom:24px">
          <div class="card report-sum" style="margin-top:12px">
            <div class="r"><span class="muted">Total Terkumpul</span><b class="green">${money(totalSaved)}</b></div>
            <div class="r"><span class="muted">Total Target</span><span>${money(totalTarget)}</span></div>
          </div>
          ${cards || '<div class="empty"><div class="big">🎯</div>Belum ada target tabungan.</div>'}
          <div style="padding:18px 14px"><button class="btn btn-green" data-a="newGoal">Buat Target Tabungan</button></div>
        </div></div>`;
    },
    smartGuide(s, key, i) {
      const tips = [
        { e: '📸', t: 'Scan Struk Otomatis (OCR)', d: 'Ketuk ikon kamera di Tambah Transaksi untuk memindai total belanja, toko & tanggal langsung dari foto struk.', a: 'add', lbl: 'Coba Scan' },
        { e: '🎙️', t: 'Input Suara Bahasa Indonesia', d: 'Ketuk ikon mikrofon di Tambah Transaksi dan ucapkan seperti "Beli bensin lima puluh ribu pakai BCA".', a: 'add', lbl: 'Coba Suara' },
        { e: '💬', t: 'Catat Cepat via Chat', d: 'Ketuk tombol chat hijau dan tulis "makan siang 25rb" untuk mengisi otomatis nominal, kategori & catatan.', a: 'add', lbl: 'Coba Chat' },
        { e: '🔁', t: 'Transfer & Multi-Mata Uang', d: 'Pindahkan saldo antar dompet (termasuk USD, SGD, EUR, JPY) dengan konversi kurs otomatis.', a: 'addKind', v: 'transfer', lbl: 'Coba Transfer' },
        { e: '📥', t: 'Impor CSV & Sinkronisasi Cloud', d: 'Impor mutasi bank CSV lewat Alat atau sinkronkan antar perangkat lewat Kode Sinkronisasi di Akun.', a: 'pushTools', lbl: 'Buka Alat' },
      ];
      return `<div class="${cls(s)}" ${screenAttr(s, i)}>${bar('Panduan Pencatatan Cerdas')}
        <div class="content" data-scroll="${key}" style="padding-bottom:24px">
          ${tips.map((tp) => `<div class="card sub-card"><div class="row"><div style="font-size:32px">${tp.e}</div><div class="info"><b>${tp.t}</b><small>${tp.d}</small></div></div><div style="margin-top:12px"><button class="pill-btn" data-a="${tp.a}" ${tp.v ? `data-v="${tp.v}"` : ''}>${tp.lbl}</button></div></div>`).join('')}
        </div></div>`;
    },
    events(s, key, i) {
      const cards = D.events.map((ev) => {
        const spent = D.transactions.filter((t) => t.eventId === ev.id).reduce((sum, t) => sum + (signed(t) < 0 ? amtInScope(t, D.settings.currency) : 0), 0);
        return `<div class="card sub-card"><div class="row"><div style="font-size:32px">${ev.emoji || '🧳'}</div><div class="info"><b>${esc(ev.name)}</b><small>Berakhir ${fmtDate(ev.endDate)} · Total: ${money(spent)}</small></div><button class="pill-btn danger" data-a="delEvent" data-id="${ev.id}">Hapus</button></div></div>`;
      }).join('');
      return `<div class="${cls(s)}" ${screenAttr(s, i)}>${bar('Acara', `<button class="icon-btn" data-a="newEvent">${IC.plus}</button>`)}
        <div class="content" data-scroll="${key}" style="padding-bottom:24px">
          ${cards || '<div class="empty"><div class="big">🧳</div>Belum ada acara.<br><small>Buat acara untuk melacak pengeluaran khusus seperti liburan atau proyek.</small></div>'}
          <div style="padding:18px 14px"><button class="btn btn-green" data-a="newEvent">Buat Acara Baru</button></div>
        </div></div>`;
    },
    recurring(s, key, i) {
      const cards = D.recurring.map((rc) => {
        const c = cat(rc.cat), w = wal(rc.wallet);
        return `<div class="card sub-card"><div class="row">${iconHTML(c.icon, 42)}<div class="info"><b>${esc(c.name)} · ${money(rc.amount, { cur: w?.currency })}</b><small>${esc(rc.freq)} · ${esc(w.name)}${rc.nextDate ? ' · Jadwal: ' + fmtDate(rc.nextDate) : ''}</small><small>${rc.note ? esc(rc.note) + ' · ' : ''}${rc.auto !== false ? '<span class="green">Auto-Post Aktif</span>' : 'Manual'}</small></div><button class="pill-btn" data-a="runRecurring" data-id="${rc.id}">Catat</button><button class="pill-btn danger" data-a="delRecurring" data-id="${rc.id}">Hapus</button></div></div>`;
      }).join('');
      return `<div class="${cls(s)}" ${screenAttr(s, i)}>${bar('Transaksi Berulang', `<button class="icon-btn" data-a="newRecurring">${IC.plus}</button>`)}
        <div class="content" data-scroll="${key}" style="padding-bottom:24px">
          <div class="card" style="margin-top:12px;overflow:hidden">
            <button class="list-item" data-a="toggleAutoRec"><span class="tx">Catat Otomatis saat Jatuh Tempo<small>Transaksi berulang langsung masuk saat tanggal tercapai</small></span><span class="switch ${D.settings.autoPostRecurring ? 'on' : ''}"></span></button>
          </div>
          ${cards || '<div class="empty"><div class="big">🔁</div>Belum ada transaksi berulang.</div>'}
          <div style="padding:18px 14px"><button class="btn btn-green" data-a="newRecurring">Tambah Transaksi Berulang</button></div>
        </div></div>`;
    },
    bills(s, key, i) {
      const r = monthRange(0);
      const cards = D.bills.map((bl) => {
        const c = cat(bl.cat), w = wal(bl.wallet);
        const paid = inRange(D.transactions, r.start, r.end).some((t) => t.cat === bl.cat && t.amount === bl.amount);
        return `<div class="card sub-card"><div class="row">${iconHTML(c.icon, 42)}<div class="info"><b>${esc(bl.name)} · ${money(bl.amount, { cur: w?.currency })}</b><small>Jatuh tempo tgl ${bl.dueDay} · ${esc(w.name)} · <span class="${paid ? 'green' : 'red'}">${paid ? 'Sudah dibayar bulan ini' : 'Belum dibayar'}</span></small></div><button class="pill-btn" data-a="payBill" data-id="${bl.id}">Bayar</button><button class="pill-btn danger" data-a="delBill" data-id="${bl.id}">Hapus</button></div></div>`;
      }).join('');
      return `<div class="${cls(s)}" ${screenAttr(s, i)}>${bar('Tagihan', `<button class="icon-btn" data-a="newBill">${IC.plus}</button>`)}
        <div class="content" data-scroll="${key}" style="padding-bottom:24px">
          ${cards || '<div class="empty"><div class="big">🧾</div>Belum ada tagihan rutin.</div>'}
          <div style="padding:18px 14px"><button class="btn btn-green" data-a="newBill">Tambah Tagihan</button></div>
        </div></div>`;
    },
  };

  /* ---------------- ADD TRANSACTION ---------------- */
  function exprDisplay(e) {
    return e
      .replace(/[0-9,]+/g, (tok) => {
        const [i, dec] = tok.split(',');
        const ii = i ? Number(i).toLocaleString('id-ID') : '0';
        return dec !== undefined ? ii + ',' + dec : ii;
      })
      .replace(/([+\-×÷])/g, ' $1 ');
  }
  function evalExpr(e) {
    let s = e.replace(/×/g, '*').replace(/÷/g, '/').replace(/,/g, '.').replace(/[+\-*/.]+$/, '');
    if (!/^[0-9+\-*/.]*$/.test(s) || !s) return 0;
    try {
      const v = Function('"use strict";return (' + s + ')')();
      return isFinite(v) ? Math.round(v * 100) / 100 : 0;
    } catch (_) { return 0; }
  }
  function hasOperator(e) { return /[+\-×÷]/.test(e.slice(1)); }
  function quickAmounts(kind) {
    const baseExp = [10000, 300000, 12000, 15000];
    const userTx = sortTx(D.transactions.filter((t) => t.userAdded && cat(t.cat).kind === kind));
    const freq = {};
    userTx.forEach((t) => { freq[t.amount] = (freq[t.amount] || 0) + 1; });
    const userArr = Object.entries(freq).sort((a, b) => b[1] - a[1]).map((x) => +x[0]);
    if (kind === 'expense') {
      const merged = [...userArr, ...baseExp].filter((v, i, a) => a.indexOf(v) === i);
      return merged.slice(0, 6);
    }
    const allFreq = {};
    sortTx(D.transactions).slice(0, 200).forEach((t) => { if (cat(t.cat).kind === kind) allFreq[t.amount] = (allFreq[t.amount] || 0) + 1; });
    const arr = Object.entries(allFreq).sort((a, b) => b[1] - a[1]).slice(0, 6).map((x) => +x[0]);
    return arr.length ? arr : [100000, 500000, 1000000, 5000000];
  }

  function renderAdd(s, key, i) {
    const kind = kindOfType(s.type);
    const isTrf = s.type === 'transfer';
    const isDebt = s.type === 'debt';
    const c = s.cat ? cat(s.cat) : null;
    const w = wal(s.wallet);
    const wCur = w?.currency || 'IDR';
    const wTo = s.toWallet ? wal(s.toWallet) : null;
    const amount = evalExpr(s.expr);
    const valid = amount > 0 && (isTrf ? (wTo && wTo.id !== w.id) : !!c);

    const segDefs = [
      ['expense', 'Pengeluaran', 't-exp'],
      ['income', 'Pemasukan', 't-inc'],
      ['transfer', 'Transfer', 't-trf'],
      ['debt', 'Hutang', 't-debt'],
    ];
    const seg = segDefs.map(([v, l, tc]) => `<button class="${s.type === v ? `on ${tc}` : ''}" data-a="addType" data-v="${v}">${l}</button>`).join('');
    const amtCls = s.expr === '0' ? 'zero' : isTrf ? '' : kind === 'income' || (c && c.sign > 0) ? 'inc' : 'exp';
    const rowCls = isTrf ? '' : kind === 'income' || (c && c.sign > 0) ? 'inc' : 'exp';
    const k = (label, kk, cl = '') => `<button class="${cl}" data-a="key" data-k="${kk}">${label}</button>`;
    const goLabel = hasOperator(s.expr) ? '=' : IC.chevR;
    const ev = s.eventId ? D.events.find((x) => x.id === s.eventId) : null;

    const quickCatList = D.categories.filter((x) => x.kind === kind && x.active !== false);
    const orderedQuick = [...quickCatList.filter((x) => !x.parent), ...quickCatList.filter((x) => x.parent)].slice(0, 12);
    const quickCatsHTML = isTrf ? '' : `<div class="quick-cats">
      ${orderedQuick.map((qc) => `<button class="qcat-chip ${s.cat === qc.id ? 'on' : ''}" data-a="pickQuickCat" data-id="${qc.id}">${iconHTML(qc.icon, 24)}<span>${esc(qc.name)}</span></button>`).join('')}
      <button class="qcat-chip more" data-a="pickCat">Semua Kategori ›</button>
      <button class="qcat-chip more" data-a="newCatFromAdd">+ Baru</button>
    </div>`;

    const existingPeople = [...new Set(D.transactions.map((t) => t.person).filter(Boolean))].slice(0, 6);
    const members = w?.members || [];
    const authorRow = members.length > 1 ? `<div class="frow"><span class="ic">${IC.users}</span><div class="main"><div class="member-chips">${members.map((m) => `<button class="member-chip ${(s.author || D.profile.name) === m.name ? 'on' : ''}" data-a="pickAuthor" data-n="${esc(m.name)}"><span class="member-dot" style="background:${m.color || '#e8e244'}">${esc(m.name[0].toUpperCase())}</span>${esc(m.name)}</button>`).join('')}</div></div></div>` : '';

    return `<div class="${cls(s, 'add-screen')}" ${screenAttr(s, i)}>
      ${bar(s.id ? 'Ubah transaksi' : 'Tambah transaksi', '', 'close')}
      <div class="add-form" data-scroll="${key}">
        <div class="seg">${seg}</div>
        <div class="frow" data-a="pickWalletAdd" style="cursor:pointer"><span class="ic">${IC.wallet}</span><div class="main" style="font-size:16.5px">${isTrf ? 'Dari: ' : ''}${esc(w.name)} (${wCur})</div><span class="chev" style="color:var(--text-2);width:18px">${IC.chevR}</span></div>
        ${isTrf ? `<div class="frow" data-a="pickToWalletAdd" style="cursor:pointer"><span class="ic">${IC.transfer}</span><div class="main" style="font-size:16.5px">Ke: ${wTo ? esc(wTo.name) + ' (' + (wTo.currency || 'IDR') + ')' : 'Pilih dompet tujuan'}</div><span class="chev" style="color:var(--text-2);width:18px">${IC.chevR}</span></div>` : ''}
        <div class="frow"><span class="ic"><span class="idr">${wCur}</span></span><div class="main">
          <div class="amount-row ${rowCls}">
            <div class="amount-box ${amtCls}" id="amountBox" data-a="showKeypad">${exprDisplay(s.expr)}</div>
            <button class="keypad-toggle" data-a="toggleKeypad" aria-label="Tampilkan/sembunyikan keypad">${IC.keyboard}</button>
          </div>
          <div class="eval-preview" id="evalPreview" style="${hasOperator(s.expr) ? '' : 'display:none'}">= ${money(amount, { cur: wCur })}</div>
        </div></div>
        ${isTrf ? `<div class="frow"><span class="ic">${IC.bill}</span><div class="main"><input class="note-input" data-bind="fee" inputmode="decimal" placeholder="Biaya admin transfer (opsional)" value="${esc(s.fee || '')}" /></div></div>` : `
        <div class="frow" data-a="pickCat" style="cursor:pointer"><span class="ic">${c ? iconHTML(c.icon, 42) : '<span class="cat-placeholder"></span>'}</span><div class="main"><span class="cat-name ${c ? 'set' : ''}">${c ? esc(c.name) : 'Pilih Kategori'}</span></div><span class="chev" style="color:var(--text-2);width:18px">${IC.chevR}</span></div>
        ${quickCatsHTML}`}
        ${isDebt ? `<div class="frow"><span class="ic">${IC.user}</span><div class="main"><input class="note-input" data-bind="person" placeholder="Nama orang / kontak (cth. Andi)" value="${esc(s.person || '')}" /></div></div>
        ${existingPeople.length ? `<div class="quick-cats">${existingPeople.map((p) => `<button class="qcat-chip ${s.person === p ? 'on' : ''}" data-a="pickPerson" data-p="${esc(p)}">${esc(p)}</button>`).join('')}</div>` : ''}
        <div class="frow"><span class="ic">${IC.clock}</span><div class="main"><input type="date" class="note-input" data-bind="dueDate" value="${esc(s.dueDate || '')}" title="Tanggal jatuh tempo"/></div></div>` : ''}
        <div class="frow"><span class="ic">${IC.note}</span><div class="main"><input class="note-input" data-bind="note" placeholder="Tulis catatan" value="${esc(s.note)}" /></div></div>
        <div class="frow"><span class="ic">${IC.calendar}</span><div class="main date-nav">
          <button class="arrow" data-a="dateShift" data-d="-1">${IC.chevL}</button>
          <button class="pill" data-a="pickDate">${DAYS[parseISO(s.date).getDay()]}, ${fmtDate(s.date)}</button>
          <button class="arrow" data-a="dateShift" data-d="1">${IC.chevR}</button></div></div>
        ${authorRow}
        ${!isTrf && D.events.length ? `<div class="frow" data-a="pickEventAdd" style="cursor:pointer"><span class="ic">${IC.briefcase}</span><div class="main" style="color:${ev ? 'var(--text)' : 'var(--text-2)'}">${ev ? esc(ev.emoji + ' ' + ev.name) : 'Pilih Acara (opsional)'}</div></div>` : ''}
        ${!isTrf && D.settings.excludeOption ? `<div class="frow"><span class="ic">${IC.eyeOff}</span><label class="main check-row"><input type="checkbox" data-bind="exclude" ${s.exclude ? 'checked' : ''}/> Tidak dimasukkan dalam laporan</label></div>` : ''}
        ${s.photo ? `<div class="receipt-preview"><img src="${s.photo}" alt="Lampiran struk"/><button class="del-photo" data-a="removePhoto" aria-label="Hapus foto">${IC.close}</button></div>` : ''}
      </div>
      <div class="keypad-area">
        <div class="save-bar"><button class="save ${valid ? 'ok' : ''}" id="saveBtn" data-a="saveTx">Simpan</button>
          <button class="round-g" data-a="openScanSheet" aria-label="Scan Struk / Foto">${IC.scan}${s.photo ? '<span class="dot-badge"></span>' : ''}</button>
          <button class="round-g" data-a="openVoiceSheet" aria-label="Input Suara">${IC.mic}</button>
          <button class="round-g" data-a="smartAdd" aria-label="Catat cepat dengan chat">${IC.chat}</button></div>
        <div id="kpWrap" style="${s.keypad ? '' : 'display:none'}">
          <div class="chips">${quickAmounts(isTrf ? 'expense' : kind).map((v) => `<button data-a="chip" data-v="${v}">${v.toFixed(1)}</button>`).join('')}</div>
          <div class="keypad">
            ${k('C', 'C', 'op')}${k('÷', '÷', 'op')}${k('×', '×', 'op')}${k(IC.backspace, 'back', 'op')}
            ${k('7', '7')}${k('8', '8')}${k('9', '9')}${k('−', '-', 'op')}
            ${k('4', '4')}${k('5', '5')}${k('6', '6')}${k('+', '+', 'op')}
            ${k('1', '1')}${k('2', '2')}${k('3', '3')}${k(goLabel, 'go', 'go')}
            ${k('0', '0')}${k('000', '000')}${k(',', ',')}
          </div>
        </div>
      </div>
    </div>`;
  }

  function updateAddUI() {
    const s = top();
    if (!s || s.name !== 'add') return;
    const isTrf = s.type === 'transfer';
    const c = s.cat ? cat(s.cat) : null;
    const wCur = walCurrency(s.wallet);
    const amount = evalExpr(s.expr);
    const box = document.getElementById('amountBox');
    if (box) {
      box.textContent = exprDisplay(s.expr);
      box.className = 'amount-box ' + (s.expr === '0' ? 'zero' : isTrf ? '' : kindOfType(s.type) === 'income' || (c && c.sign > 0) ? 'inc' : 'exp');
      box.scrollLeft = box.scrollWidth;
    }
    const prev = document.getElementById('evalPreview');
    if (prev) {
      if (hasOperator(s.expr)) { prev.style.display = ''; prev.textContent = `= ${money(amount, { cur: wCur })}`; }
      else prev.style.display = 'none';
    }
    const btn = document.getElementById('saveBtn');
    if (btn) btn.classList.toggle('ok', amount > 0 && (isTrf ? (s.toWallet && s.toWallet !== s.wallet) : !!s.cat));
    const goBtn = document.querySelector('.keypad .go');
    if (goBtn) goBtn.innerHTML = hasOperator(s.expr) ? '=' : IC.chevR;
  }

  function pressKey(k) {
    const s = top();
    if (!s || s.name !== 'add') return;
    if (D.settings.vibration && navigator.vibrate) navigator.vibrate(8);
    let e = s.expr;
    const isOp = (ch) => '+-×÷'.includes(ch);
    const last = e[e.length - 1];
    const curTok = e.split(/[+\-×÷]/).pop();
    if (/^\d$/.test(k)) {
      if (curTok.replace(',', '').length >= 13) return;
      e = e === '0' ? k : curTok === '0' ? e.slice(0, -1) + k : e + k;
    } else if (k === '000') {
      if (e !== '0' && !isOp(last) && curTok !== '0') e += '000';
    } else if (k === ',') {
      if (!curTok.includes(',')) e += isOp(last) ? '0,' : ',';
    } else if (isOp(k)) {
      if (isOp(last)) e = e.slice(0, -1) + k;
      else if (last !== ',') e += k;
    } else if (k === 'C') e = '0';
    else if (k === 'back') e = e.length > 1 ? e.slice(0, -1) : '0';
    else if (k === 'go') {
      if (hasOperator(e)) {
        const v = evalExpr(e);
        e = v > 0 ? String(v).replace('.', ',') : '0';
      } else {
        if (s.type !== 'transfer' && !s.cat) {
          push({ name: 'pickCategory', kind: kindOfType(s.type), selected: s.cat });
        } else if (evalExpr(e) > 0) {
          saveTx();
        } else {
          s.keypad = false;
          render();
        }
        return;
      }
    }
    s.expr = e;
    updateAddUI();
  }

  function openAdd(tx, initType = 'expense', initDate = null, initAmount = null) {
    const def = UI.walletId !== 'all' ? UI.walletId : D.wallets[0]?.id;
    if (!def) { toast('Tambahkan dompet terlebih dahulu'); return; }
    const otherW = D.wallets.find((w) => w.id !== def)?.id || def;
    if (tx) {
      const k = cat(tx.cat).kind;
      push({ name: 'add', id: tx.id, type: k === 'transfer' ? 'expense' : k, wallet: tx.wallet, toWallet: otherW, fee: '', expr: String(tx.amount).replace('.', ','), cat: tx.cat, note: tx.note || '', date: tx.date, exclude: !!tx.exclude, eventId: tx.eventId || '', photo: tx.photo || '', person: tx.person || '', dueDate: tx.dueDate || '', author: tx.author || D.profile.name, keypad: true });
    } else {
      push({ name: 'add', type: initType, wallet: def, toWallet: otherW, fee: '', expr: initAmount ? String(initAmount) : '0', cat: null, note: '', date: initDate || todayISO(), exclude: false, eventId: '', photo: '', person: '', dueDate: '', author: D.profile.name, keypad: true });
    }
  }

  function saveTx() {
    const s = top();
    const amount = evalExpr(s.expr);
    if (amount <= 0) {
      toast('Masukkan nominal terlebih dahulu');
      if (!s.keypad) { s.keypad = true; render(); }
      return;
    }
    if (s.type === 'transfer') {
      if (!s.toWallet || s.toWallet === s.wallet) return toast('Pilih dompet tujuan yang berbeda');
      const fromW = wal(s.wallet), toW = wal(s.toWallet);
      const fromCur = fromW.currency || 'IDR', toCur = toW.currency || 'IDR';
      const inAmt = fromCur === toCur ? amount : toBase(amount, fromCur, toCur);
      const baseNote = s.note.trim();
      const ts = Date.now();
      D.transactions.push({ id: 't' + uid(), created: ts, date: s.date, cat: 'transfer_out', amount, wallet: s.wallet, note: baseNote || `Transfer ke ${toW.name}`, exclude: true, photo: s.photo || '', author: s.author || D.profile.name, userAdded: true });
      D.transactions.push({ id: 't' + uid(), created: ts + 1, date: s.date, cat: 'transfer_in', amount: inAmt, wallet: s.toWallet, note: baseNote || `Transfer dari ${fromW.name}`, exclude: true, photo: s.photo || '', author: s.author || D.profile.name, userAdded: true });
      const fee = parseFloat(String(s.fee || '').replace(/\./g, '').replace(',', '.')) || 0;
      if (fee > 0) {
        D.transactions.push({ id: 't' + uid(), created: ts + 2, date: s.date, cat: 'other_out', amount: fee, wallet: s.wallet, note: `Biaya admin transfer ke ${toW.name}`, exclude: false, author: s.author || D.profile.name, userAdded: true });
      }
      persist();
      UI.stack.pop();
      render();
      toast('Transfer antar dompet berhasil');
      return;
    }
    if (!s.cat) {
      toast('Pilih kategori pengeluaran/pemasukan');
      push({ name: 'pickCategory', kind: kindOfType(s.type), selected: s.cat });
      return;
    }
    const data = {
      date: s.date, cat: s.cat, amount, wallet: s.wallet, note: s.note.trim(),
      exclude: s.exclude, eventId: s.eventId || '', photo: s.photo || '',
      person: (s.person || '').trim(), dueDate: s.dueDate || '',
      author: s.author || D.profile.name, userAdded: true,
    };
    if (s.id) {
      const t = D.transactions.find((x) => x.id === s.id);
      Object.assign(t, data);
    } else D.transactions.push({ id: 't' + uid(), created: Date.now(), ...data });
    persist();
    UI.stack.pop();
    render();
    toast(s.id ? 'Transaksi diperbarui' : 'Transaksi berhasil disimpan');
  }

  function parseSmartText(txt) {
    const low = String(txt || '').toLowerCase().trim();
    let amount = 0, walletId = null, spokenNote = '';
    if (window.Extras?.wordsToDigitsID) {
      const wRes = window.Extras.wordsToDigitsID(txt);
      if (wRes.amount > 0) amount = wRes.amount;
      if (wRes.walletId) walletId = wRes.walletId;
      spokenNote = wRes.cleanNote;
    }
    if (!amount) {
      const m = low.match(/(\d+(?:[.,]\d+)?)\s*(jt|juta|rb|ribu|k|m)?/);
      if (m) {
        const num = parseFloat(m[1].replace(',', '.'));
        const unit = m[2] || '';
        const mult = unit === 'jt' || unit === 'juta' || unit === 'm' ? 1e6 : unit === 'rb' || unit === 'ribu' || unit === 'k' ? 1e3 : 1;
        amount = Math.round(num * mult);
      }
    }
    const rules = [
      [['gaji', 'salary', 'upah'], 'salary', 'income'],
      [['bonus', 'thr'], 'bonus', 'income'],
      [['bisnis', 'usaha', 'omzet'], 'business', 'income'],
      [['freelance', 'proyek', 'project'], 'freelance', 'income'],
      [['dividen', 'bunga'], 'interest', 'income'],
      [['kopi', 'coffee', 'cafe', 'kafe', 'starbucks', 'kenangan'], 'cafe', 'expense'],
      [['makan', 'sarapan', 'siang', 'malam', 'bakso', 'mie', 'nasi', 'minum', 'resto'], 'food', 'expense'],
      [['bensin', 'pertamax', 'pertalite', 'bbm', 'spbu'], 'fuel', 'expense'],
      [['gojek', 'grab', 'ojol', 'ojek', 'taksi', 'bus', 'kereta', 'krl'], 'ojol', 'expense'],
      [['parkir'], 'park', 'expense'],
      [['alfamart', 'alfa'], 'alfa', 'expense'],
      [['indomaret', 'indo'], 'indo', 'expense'],
      [['shopee'], 'shopee', 'expense'],
      [['lazada'], 'lazada', 'expense'],
      [['tiktok'], 'tiktok', 'expense'],
      [['listrik', 'pln', 'token'], 'elec', 'expense'],
      [['internet', 'wifi', 'indihome'], 'net', 'expense'],
      [['pulsa', 'kuota', 'paket'], 'phone', 'expense'],
      [['belanja', 'baju', 'sepatu'], 'shop', 'expense'],
      [['reksa', 'saham', 'invest', 'emas'], 'invest', 'expense'],
    ];
    let matchedCat = null, matchedType = null;
    for (const [kws, cid, tp] of rules) {
      if (kws.some((kw) => low.includes(kw))) { matchedCat = cid; matchedType = tp; break; }
    }
    const note = spokenNote || txt.replace(/(\d+(?:[.,]\d+)?)\s*(jt|juta|rb|ribu|k|m)?/gi, '').trim() || txt.trim();
    return { amount, cat: matchedCat, type: matchedType, walletId, note };
  }

  /* ---------------- CATEGORIES ---------------- */
  function renderCategories(s, key, picker, i) {
    const kinds = [['expense', 'PENGELUARAN'], ['income', 'PEMASUKAN'], ['debt', 'HUTANG/<br>PINJAMAN']];
    const kind = s.kind === 'transfer' ? 'expense' : s.kind;
    const tabs = `<div class="cat-tabs">${kinds.map(([k, l]) => `<button class="${k === kind ? 'on' : ''}" data-a="catTab" data-k="${k}">${l}</button>`).join('')}</div>`;
    const visible = (c) => c.active !== false || s.showInactive;
    const parents = D.categories.filter((c) => c.kind === kind && !c.parent && visible(c));
    const q = (s.q || '').toLowerCase();
    const groups = parents.map((p) => {
      const kids = D.categories.filter((c) => c.parent === p.id && visible(c));
      const match = (c) => !q || c.name.toLowerCase().includes(q);
      if (q && !match(p) && !kids.some(match)) return '';
      const row = (c, child, last) => `<button class="cat-row ${child ? 'child' : ''} ${last ? 'last' : ''} ${picker && s.selected === c.id ? 'selected' : ''}" data-a="${picker ? 'chooseCat' : 'editCat'}" data-id="${c.id}" style="${c.active === false ? 'opacity:.45' : ''}">${iconHTML(c.icon, child ? 38 : 40)}<span class="nm">${esc(c.name)}</span>${picker ? (s.selected === c.id ? `<span class="green" style="width:22px">${IC.check}</span>` : '') : `<span class="chev">${IC.chevR}</span>`}</button>`;
      return `<div class="cat-group">${row(p)}${kids.map((k, idx) => row(k, true, idx === kids.length - 1)).join('')}</div>`;
    }).join('');
    const title = picker ? 'Pilih kategori' : 'Kategori';
    const curW = UI.walletId === 'all' ? { e: '🌐', c: '#2a6f3c', art: 'wallet_all' } : wal(UI.walletId)?.icon;
    return `<div class="${cls(s, 'alt')}" ${screenAttr(s, i, 'background:var(--bg);')}>
      ${bar(title, `${picker ? '' : `<button data-a="pickWalletFilter" style="display:flex;align-items:center;gap:2px;color:var(--text-2)">${iconHTML(curW, 24)}<span style="width:16px">${IC.updown}</span></button>`}<button class="icon-btn" data-a="catSearch">${IC.search}</button>`)}
      ${s.searching ? `<div style="padding:0 14px 10px;background:var(--bg2)"><div class="search-bar">${IC.search}<input data-bind="catq" placeholder="Cari kategori" value="${esc(s.q || '')}" data-autofocus/></div></div>` : ''}
      ${tabs}
      <div class="content" data-scroll="${key}">
        <button class="cat-new" data-a="newCat">${IC.plusCircle.replace('<svg', '<svg style="color:var(--green)"')}KATEGORI BARU</button>
        <div id="catGroups">${groups || '<div class="empty">Tidak ada kategori</div>'}</div>
        <div style="height:20px"></div>
      </div>
      <button class="cat-footer" data-a="toggleInactive">${IC.eyeFill}${s.showInactive ? 'Sembunyikan kategori yang tidak aktif' : 'Tampilkan kategori yang tidak aktif'}</button>
    </div>`;
  }

  const EMOJIS = ['🍱', '🍔', '☕', '🍜', '🛒', '🛍️', '👕', '🚆', '🛵', '⛽', '🚗', '✈️', '🧾', '💡', '🌐', '📱', '🏠', '🧸', '🎓', '📚', '💊', '🏥', '🎮', '🎬', '🎁', '🐶', '💰', '📈', '🏦', '💵', '🎉', '🏷️', '🤝', '💸', '🛡️', '📦', '💄', '⚽', '🍼', '🔧'];
  const COLORS = ['#fbe3b8', '#f3c623', '#e53935', '#ee4d2d', '#1e6fd9', '#1f4e79', '#16324f', '#3b5a7a', '#6a4fbf', '#1f9d8f', '#dff1c9', '#ffd5dc', '#d6e4ff', '#e2e2e2'];

  function catForm(c, kind, onCreated = null) {
    const kEff = c ? c.kind : (kind === 'transfer' ? 'expense' : kind);
    const parents = D.categories.filter((x) => x.kind === kEff && !x.parent && (!c || x.id !== c.id));
    openSheet({
      type: 'form',
      title: c ? 'Ubah kategori' : 'Kategori baru',
      values: c ? { name: c.name, e: c.icon.e || '📦', c: c.icon.c, parent: c.parent || '', active: c.active === false ? 'no' : 'yes' } : { name: '', e: '📦', c: COLORS[0], parent: '', active: 'yes' },
      fields: [
        { k: 'name', label: 'Nama kategori', type: 'text', focus: !c },
        { k: 'e', label: 'Ikon', type: 'emoji' },
        { k: 'c', label: 'Warna latar', type: 'color' },
        { k: 'parent', label: 'Kategori induk', type: 'select', options: [{ v: '', l: '— Tidak ada —' }, ...parents.map((p) => ({ v: p.id, l: p.name }))] },
        ...(c ? [{ k: 'active', label: 'Status', type: 'select', options: [{ v: 'yes', l: 'Aktif' }, { v: 'no', l: 'Tidak aktif' }] }] : []),
      ],
      onSave(v) {
        if (!v.name.trim()) return toast('Nama kategori wajib diisi'), false;
        if (c) {
          Object.assign(c, { name: v.name.trim(), icon: { e: v.e, c: v.c }, parent: v.parent || null, active: v.active !== 'no' });
        } else {
          const newObj = { id: 'c' + uid(), name: v.name.trim(), icon: { e: v.e, c: v.c }, kind: kEff, parent: v.parent || null, sign: kEff === 'income' ? 1 : -1, active: true };
          D.categories.push(newObj);
          if (onCreated) onCreated(newObj);
        }
        persist();
        toast('Kategori disimpan');
      },
      onDelete: c ? () => {
        if (D.transactions.some((t) => t.cat === c.id || cat(t.cat).parent === c.id)) return toast('Kategori dipakai transaksi. Nonaktifkan saja.'), false;
        D.categories = D.categories.filter((x) => x.id !== c.id && x.parent !== c.id);
        persist();
        toast('Kategori dihapus');
      } : null,
    });
  }

  /* ---------------- SETTINGS ---------------- */
  const opt = (arr) => arr.map(([v, l]) => ({ v, l }));
  function settingsDef() {
    const ex = todayISO();
    return [
      { h: 'Tampilan' },
      { k: 'theme', l: 'Tema', opts: opt([['light', 'Terang'], ['dark', 'Gelap'], ['system', 'Ikuti sistem']]) },
      { k: 'lang', l: 'Pilih bahasa', opts: opt([['id', 'Bahasa Indonesia'], ['en', 'English']]) },
      { k: 'moneyStyle', l: 'Gaya untuk label uang', opts: opt([['full', 'Rp 1.500.000'], ['short', 'Rp 1,5 Jt']]) },
      { k: 'currency', l: 'Mata uang utama (Laporan)', sub: true, opts: opt([['IDR', 'IDR'], ['USD', 'USD'], ['SGD', 'SGD'], ['MYR', 'MYR'], ['EUR', 'EUR'], ['JPY', 'JPY']]) },
      { k: 'dateFormat', l: 'Pilih format tanggal', subFn: () => fmtDate(ex), opts: ['dd/MM/yyyy', 'MM/dd/yyyy', 'yyyy-MM-dd', 'dd-MM-yyyy'].map((f) => ({ v: f, l: fmtDate(ex, f) })) },
      { k: 'weekStart', l: 'Tetapkan hari pertama mingguan', sub: true, opts: opt([[1, 'Senin'], [0, 'Minggu'], [6, 'Sabtu']]) },
      { k: 'monthStart', l: 'Tetapkan hari pertama bulanan', sub: true, opts: opt([[1, 'Pertama'], [5, 'Ke-5'], [10, 'Ke-10'], [15, 'Ke-15'], [25, 'Ke-25']]) },
      { k: 'yearStart', l: 'Bulan pertama dalam tahun', sub: true, opts: MONTHS.map((m, i) => ({ v: i, l: m })) },
      { k: 'future', l: 'Atur jangka waktu masa depan', sub: true, opts: opt([['1', '1 bulan'], ['3', '3 bulan'], ['6', '6 bulan'], ['12', '1 tahun']]) },
      { k: 'dailyBalance', l: 'Saldo harian', toggle: true },
      { k: 'excludeOption', l: 'Tidak dimasukan dalam laporan', toggle: true, desc: 'Aktifkan pilihan Kecualikan dari laporan untuk Menambah Transaksi dan Menyunting Transaksi.' },
      { k: 'alwaysDetail', l: 'Selalu tampilkan rincian transaksi', toggle: true },
      { k: 'autoPostRecurring', l: 'Catat otomatis transaksi berulang', toggle: true },
      { k: 'summaryMode', l: 'Mode Ringkasan', sub: true, opts: opt([['inout', 'Tampilkan Uang Masuk/Keluar'], ['balance', 'Tampilkan Saldo Awal/Akhir']]) },
      { sep: true },
      { h: 'Notifikasi' },
      { k: 'sound', l: 'Nada pemberitahuan', toggle: true, desc: 'Putar suara untuk pemberitahuan' },
      { k: 'reminder', l: 'Pengingat harian untuk menambah transaksi', sub: true, opts: opt([['off', 'Mati'], ['08:00', '08:00'], ['12:00', '12:00'], ['20:00', '20:00'], ['21:00', '21:00']]) },
      { a: 'toast', m: 'Dompet akan tampil di bilah status (demo)', l: 'Tampilkan dompet pada bilah status' },
      { sep: true },
      { h: 'Sistem' },
      { a: 'setupPin', l: 'Aktifkan kata sandi', descFn: () => (D.settings.passcode && D.settings.pinCode ? 'Aktif (4 digit PIN)' : 'Belum diatur') },
      { k: 'location', l: 'Gunakan lokasi', toggle: true },
      { k: 'vibration', l: 'Enable numeric keypad vibration', toggle: true },
      { sep: true },
      { h: 'Database' },
      { k: 'autoSync', l: 'Sinkronisasi otomatis hanya melalui Wi-Fi', toggle: true, desc: 'Pembaruan terakhir: kurang dari satu menit yang lalu' },
      { a: 'push', s2: 'cloudSync', l: 'Sinkronisasi Cloud & Kode Perangkat', descFn: () => D.cloud?.lastSync || 'Ketuk untuk atur' },
      { a: 'updateRates', l: 'Ketuk untuk memperbarui nilai tukar', descFn: () => D.settings.rateUpdated || '3 hari yang lalu' },
      { a: 'logoutMenu', l: 'Keluar', descTxt: D.profile.email },
      { sep: true },
      { h: 'Tentang' },
      { a: 'info', k2: 'howto', l: 'Cara Pakai' },
      { a: 'info', k2: 'about', l: 'Tentang Money Lover' },
    ];
  }
  function renderSettings(s, key, i) {
    const rows = settingsDef().map((d) => {
      if (d.h) return `<div class="set-head">${d.h}</div>`;
      if (d.sep) return '<div class="set-sep"></div>';
      if (d.toggle) {
        const on = !!D.settings[d.k];
        return `<button class="list-item" data-a="setToggle" data-k="${d.k}"><span class="tx">${d.l}${d.desc ? `<small>${d.desc}</small>` : ''}</span><span class="switch ${on ? 'on' : ''}"></span></button>`;
      }
      if (d.opts) {
        let sub = '';
        if (d.subFn) sub = d.subFn();
        else if (d.sub) sub = (d.opts.find((o) => String(o.v) === String(D.settings[d.k])) || {}).l || '';
        return `<button class="list-item" data-a="setOpt" data-k="${d.k}"><span class="tx">${d.l}${sub ? `<small>${esc(sub)}</small>` : ''}</span></button>`;
      }
      const desc = d.descFn ? d.descFn() : d.descTxt;
      return `<button class="list-item" data-a="${d.a}" ${d.m ? `data-m="${esc(d.m)}"` : ''} ${d.k2 ? `data-k="${d.k2}"` : ''} ${d.s2 ? `data-s="${d.s2}"` : ''}><span class="tx">${d.l}${desc ? `<small>${esc(desc)}</small>` : ''}</span></button>`;
    }).join('');
    return `<div class="${cls(s, 'alt')}" ${screenAttr(s, i)}>${bar('Pengaturan')}<div class="content settings" data-scroll="${key}">${rows}<div style="height:30px"></div></div></div>`;
  }

  /* ---------------- PIN OVERLAY ---------------- */
  function renderPinOverlay() {
    const title = UI.pinMode === 'set' ? 'Buat PIN 4 digit' : UI.pinMode === 'confirm' ? 'Konfirmasi PIN 4 digit' : 'Masukkan PIN';
    const dots = [0, 1, 2, 3].map((i) => `<i class="${i < UI.pinInput.length ? 'on' : ''}"></i>`).join('');
    const btn = (lbl, k) => `<button data-a="pinKey" data-k="${k}">${lbl}</button>`;
    return `<div class="pin-overlay">
      <div style="font-size:42px;margin-bottom:8px">🔒</div>
      <h2 style="margin:0;font-size:20px;font-weight:500">${title}</h2>
      <div class="muted" style="margin-top:6px;font-size:14px">Money Lover</div>
      <div class="pin-dots">${dots}</div>
      <div class="pin-pad">
        ${btn('1', '1')}${btn('2', '2')}${btn('3', '3')}
        ${btn('4', '4')}${btn('5', '5')}${btn('6', '6')}
        ${btn('7', '7')}${btn('8', '8')}${btn('9', '9')}
        ${UI.pinMode ? btn('Batal', 'cancel') : '<div></div>'}${btn('0', '0')}${btn(IC.backspace, 'back')}
      </div>
    </div>`;
  }

  /* ---------------- REPORT (HARIAN / BULANAN / TAHUNAN / KUSTOM) ---------------- */
  const PALETTE = ['#f25b5b', '#f7941d', '#f3c623', '#2db84c', '#2ba6e1', '#6a4fbf', '#e84393', '#1f9d8f', '#9e9e9e'];
  function donut(items, total) {
    if (!total) return '<div class="empty" style="padding:20px">Tidak ada data</div>';
    const R = 52, C2 = 2 * Math.PI * R;
    let acc = 0, segs = '', legend = '';
    const topItems = items.slice(0, 8);
    const rest = items.slice(8).reduce((s, x) => s + x.v, 0);
    if (rest) topItems.push({ c: { name: 'Lainnya' }, v: rest });
    topItems.forEach((it, i) => {
      const len = (it.v / total) * C2;
      segs += `<circle cx="70" cy="70" r="${R}" fill="none" stroke="${PALETTE[i % PALETTE.length]}" stroke-width="22" stroke-dasharray="${len} ${C2 - len}" stroke-dashoffset="${-acc}" transform="rotate(-90 70 70)"/>`;
      acc += len;
      legend += `<div><i style="background:${PALETTE[i % PALETTE.length]}"></i><span>${esc(it.c.name)}</span><span class="muted">${Math.round((it.v / total) * 100)}%</span></div>`;
    });
    return `<div class="donut-wrap"><svg viewBox="0 0 140 140" width="140" height="140">${segs}</svg><div class="donut-legend">${legend}</div></div>`;
  }

  function renderPeriodChart(mode, scope, r, exp, inc, cur) {
    if (mode === 'day' || mode === 'custom') {
      const mr = monthRange(0);
      const dayAvg = sumKind(inRange(scope, mr.start, mr.end), 'expense', cur) / Math.max(1, new Date().getDate());
      const mx = Math.max(exp, inc, mode === 'day' ? dayAvg : 0, 1);
      const row = (lbl, val, col) => `<div class="hbar-item"><div class="lbl"><span>${lbl}</span><b>${money(val, { cur })}</b></div><div class="track"><div class="fill" style="width:${Math.round((val / mx) * 100)}%;background:${col}"></div></div></div>`;
      return `<div class="card hbar" style="margin-top:12px">
        ${row(mode === 'day' ? 'Pemasukan Hari Ini' : 'Total Pemasukan', inc, 'var(--blue)')}
        ${row(mode === 'day' ? 'Pengeluaran Hari Ini' : 'Total Pengeluaran', exp, 'var(--red)')}
        ${mode === 'day' ? row('Rata-rata Harian Bulan Ini', Math.round(dayAvg), '#9e9e9e') : ''}
      </div>`;
    }
    if (mode === 'month') {
      const days = [];
      for (let d = 1; d <= r.last; d++) {
        const dt = iso(r.y, r.m, d);
        const dl = inRange(scope, dt, dt);
        days.push({ d, e: sumKind(dl, 'expense', cur), i: sumKind(dl, 'income', cur) });
      }
      const max = niceMax(Math.max(...days.map((x) => Math.max(x.e, x.i))));
      const W = 400, H = 170, L = 12, R = 48, T = 14, B = 24;
      const pw = W - L - R, ph = H - T - B, bw = pw / days.length;
      let g = '';
      for (let i = 0; i <= 4; i++) {
        const yy = T + (i / 4) * ph;
        g += `<line x1="${L}" x2="${W - R + 4}" y1="${yy}" y2="${yy}" stroke="var(--line)" stroke-dasharray="${i === 4 ? '0' : '4 4'}"/><text x="${W - R + 10}" y="${yy + 4}" font-size="11" fill="var(--text-2)">${compact(max * (1 - i / 4))}</text>`;
      }
      days.forEach((x, idx) => {
        const bx = L + idx * bw + 1;
        const w2 = Math.max(2, bw / 2 - 1);
        const he = (x.e / max) * ph, hi = (x.i / max) * ph;
        if (he > 0) g += `<rect x="${bx}" y="${T + ph - he}" width="${w2}" height="${he}" rx="1" fill="#f25b5b"/>`;
        if (hi > 0) g += `<rect x="${bx + w2}" y="${T + ph - hi}" width="${w2}" height="${hi}" rx="1" fill="#2ba6e1"/>`;
        if (x.d === 1 || x.d % 5 === 0 || x.d === r.last) g += `<text x="${bx + w2}" y="${H - 6}" font-size="10.5" fill="var(--text-2)" text-anchor="middle">${x.d}</text>`;
      });
      return `<div class="card" style="margin-top:12px;padding:12px 4px 6px"><svg viewBox="0 0 ${W} ${H}" width="100%">${g}</svg>
        <div class="chart-legend"><span><i style="background:var(--red)"></i>Pengeluaran Harian</span><span><i style="background:var(--blue)"></i>Pemasukan Harian</span></div></div>`;
    }
    const months = [];
    for (let m = 0; m < 12; m++) {
      const ms = iso(r.y, m, 1), me = iso(r.y, m, new Date(r.y, m + 1, 0).getDate());
      const ml = inRange(scope, ms, me);
      months.push({ m, l: MONTHS_SHORT[m], e: sumKind(ml, 'expense', cur), i: sumKind(ml, 'income', cur) });
    }
    const max = niceMax(Math.max(...months.map((m) => Math.max(m.e, m.i))));
    const W = 400, H = 180, L = 10, R = 48, T = 14, B = 24;
    const pw = W - L - R, ph = H - T - B, bw = pw / 12;
    let g = '';
    for (let i = 0; i <= 4; i++) {
      const yy = T + (i / 4) * ph;
      g += `<line x1="${L}" x2="${W - R + 4}" y1="${yy}" y2="${yy}" stroke="var(--line)" stroke-dasharray="${i === 4 ? '0' : '4 4'}"/><text x="${W - R + 10}" y="${yy + 4}" font-size="11" fill="var(--text-2)">${compact(max * (1 - i / 4))}</text>`;
    }
    months.forEach((m, k) => {
      const cx = L + bw * k + bw / 2;
      const he = (m.e / max) * ph, hi = (m.i / max) * ph;
      if (he > 0) g += `<rect x="${cx - 7}" y="${T + ph - he}" width="6.5" height="${he}" rx="1.5" fill="#f25b5b"/>`;
      if (hi > 0) g += `<rect x="${cx + 0.5}" y="${T + ph - hi}" width="6.5" height="${hi}" rx="1.5" fill="#2ba6e1"/>`;
      g += `<text x="${cx}" y="${H - 6}" font-size="10.5" fill="var(--text-2)" text-anchor="middle">${m.l}</text>`;
    });
    const yearTable = months.map((m) => {
      const net = m.i - m.e;
      return `<button class="year-row" data-a="reportJumpMonth" data-y="${r.y}" data-m="${m.m}">
        <span class="mname">${MONTHS[m.m]}</span>
        <span class="vals"><span class="blue">+${compact(m.i)}</span><span class="red">-${compact(m.e)}</span></span>
        <span class="net ${net < 0 ? 'red' : net > 0 ? 'blue' : ''}">${money(net, { plus: true, cur })}</span>
      </button>`;
    }).join('');
    return `<div class="card" style="margin-top:12px;padding:12px 4px 6px"><svg viewBox="0 0 ${W} ${H}" width="100%">${g}</svg>
      <div class="chart-legend"><span><i style="background:var(--red)"></i>Pengeluaran</span><span><i style="background:var(--blue)"></i>Pemasukan</span></div></div>
      <div class="section-title"><span>Rincian 12 Bulan (${r.y})</span></div>
      <div class="card" style="overflow:hidden">${yearTable}</div>`;
  }

  function renderReport(s, key, i) {
    const mode = s.mode || 'month';
    const curY = new Date().getFullYear();
    const off = s.off ?? 0;
    const dayStr = s.day || todayISO();
    const yr = s.year ?? curY;
    const cur = activeCurrency();

    let r, periodLbl;
    if (mode === 'day') {
      r = { start: dayStr, end: dayStr };
      periodLbl = `${dayLabel(dayStr)}, ${fmtDate(dayStr)}`;
    } else if (mode === 'year') {
      r = yearRange(yr);
      periodLbl = `Tahun ${yr}`;
    } else if (mode === 'custom') {
      r = { start: s.start || addDays(todayISO(), -29), end: s.end || todayISO() };
      periodLbl = `${fmtDate(r.start)} – ${fmtDate(r.end)}`;
    } else {
      r = monthRange(off);
      periodLbl = `${MONTHS[r.m]} ${r.y}`;
    }

    const scope = scopeTx();
    const list = inRange(scope, r.start, r.end);
    const initSum = UI.walletId === 'all'
      ? D.wallets.reduce((a, w) => a + toBase(+w.init || 0, w.currency || 'IDR', cur), 0)
      : +wal(UI.walletId).init;
    const opening = initSum + scope.filter((t) => t.date < r.start).reduce((a, t) => a + signedInScope(t, cur), 0);
    const closing = opening + list.reduce((a, t) => a + signedInScope(t, cur), 0);
    const exp = sumKind(list, 'expense', cur), inc = sumKind(list, 'income', cur);
    const ex = topByKind(r, 'expense', scope, cur).items;
    const ic = topByKind(r, 'income', scope, cur).items;
    const detail = (items, total, color, kind) => items.map((it) => `<div class="trow" data-a="catDetail" data-id="${it.c.id}" data-s="${r.start}" data-e="${r.end}" data-k="${kind}" style="cursor:pointer">${iconHTML(it.c.icon, 38)}<div class="info"><div class="t" style="font-size:15.5px">${esc(it.c.name)}</div><div class="s">${Math.round((it.v / total) * 100)}%</div></div><div style="color:${color}">${money(it.v, { cur })}</div></div>`).join('');

    const periodCtrl = mode === 'custom'
      ? `<div class="adv-filter" style="margin-top:6px;margin-bottom:6px"><div class="range-row"><div><label>Dari</label><input type="date" data-bind="repStart" value="${r.start}"/></div><div><label>Sampai</label><input type="date" data-bind="repEnd" value="${r.end}"/></div></div></div>`
      : `<div class="period-bar"><button class="arrow" data-a="reportShift" data-d="-1">${IC.chevL}</button><button class="pill">${periodLbl}</button><button class="arrow" data-a="reportShift" data-d="1">${IC.chevR}</button></div>`;

    return `<div class="${cls(s)}" ${screenAttr(s, i)}>
      <div class="topbar"><button class="icon-btn" data-a="pop">${IC.back}</button><h1 style="flex:0 0 auto">Laporan</h1><div style="flex:1;display:flex;justify-content:flex-end">${walletPill()}</div></div>
      <div style="padding:8px 14px 6px;background:var(--header)"><div class="seg">
        <button class="${mode === 'day' ? 'on' : ''}" data-a="reportMode" data-m="day">Harian</button>
        <button class="${mode === 'month' ? 'on' : ''}" data-a="reportMode" data-m="month">Bulanan</button>
        <button class="${mode === 'year' ? 'on' : ''}" data-a="reportMode" data-m="year">Tahunan</button>
        <button class="${mode === 'custom' ? 'on' : ''}" data-a="reportMode" data-m="custom">Kustom</button>
      </div></div>
      ${periodCtrl}
      <div class="content" data-scroll="${key}">
        <div class="card report-sum" style="margin-top:12px">
          <div class="r"><span class="muted">Saldo awal</span><span>${money(opening, { cur })}</span></div>
          <div class="r"><span class="muted">Saldo akhir</span><span>${money(closing, { cur })}</span></div>
          <div class="divider" style="margin:8px 0"></div>
          <div class="r"><span class="muted">Pendapatan bersih</span><span class="${inc - exp < 0 ? 'red' : 'blue'}">${money(inc - exp, { plus: true, cur })}</span></div>
        </div>
        ${renderPeriodChart(mode, scope, r, exp, inc, cur)}
        <div class="section-title"><span>Pengeluaran</span><span class="red">${money(exp, { cur })}</span></div>
        <div class="card" style="padding-top:12px">${donut(ex, exp)}${detail(ex, exp, 'var(--red)', 'expense')}</div>
        <div class="section-title"><span>Pemasukan</span><span class="blue">${money(inc, { cur })}</span></div>
        <div class="card" style="padding-top:12px;margin-bottom:24px">${donut(ic, inc)}${detail(ic, inc, 'var(--blue)', 'income')}</div>
      </div></div>`;
  }

  /* ---------------- SEARCH ---------------- */
  function searchResults(q, f = {}) {
    q = (q || '').trim().toLowerCase();
    const hasFilter = !!(f.kind || f.wallet || f.cat || f.start || f.end || f.min || f.max || (f.sort && f.sort !== 'date'));
    if (!q && !hasFilter) return '<div class="card" style="margin-top:10px;padding:6px 0"><div class="empty" style="padding:30px">Ketik atau gunakan tombol filter untuk mencari transaksi</div></div>';
    const digits = q.replace(/\D/g, '');
    const minV = parseFloat(String(f.min || '').replace(/\./g, '').replace(',', '.')) || 0;
    const maxV = parseFloat(String(f.max || '').replace(/\./g, '').replace(',', '.')) || Infinity;

    const filtered = D.transactions.filter((t) => {
      const c = cat(t.cat);
      if (q && !(c.name.toLowerCase().includes(q) || (t.note || '').toLowerCase().includes(q) || (t.person || '').toLowerCase().includes(q) || wal(t.wallet).name.toLowerCase().includes(q) || (digits && String(t.amount).includes(digits)))) return false;
      if (f.kind && c.kind !== f.kind) return false;
      if (f.wallet && t.wallet !== f.wallet) return false;
      if (f.cat && t.cat !== f.cat && c.parent !== f.cat) return false;
      if (f.start && t.date < f.start) return false;
      if (f.end && t.date > f.end) return false;
      const val = amtInScope(t, D.settings.currency);
      if (val < minV || val > maxV) return false;
      return true;
    });
    const res = sortTx(filtered, f.sort || 'date').slice(0, 200);
    const total = filtered.reduce((s, t) => s + signedInScope(t, D.settings.currency), 0);
    if (!res.length) return '<div class="card" style="margin-top:10px;padding:6px 0"><div class="empty" style="padding:30px">Tidak ditemukan</div></div>';
    return `<div class="section-title"><span>${filtered.length} hasil</span><span class="${total < 0 ? 'red' : 'blue'}">${money(total, { plus: true })}</span></div>
      <div class="card" style="padding:6px 0">${res.map((t) => txRow(t, 'search')).join('')}</div>`;
  }

  /* ================= SHEETS ================= */
  function renderSheet(sh) {
    if (sh.type === 'options') {
      const opts = sh.options.map((o) => `<button class="opt" data-a="optPick" data-v="${esc(o.v)}">${o.icon || `<span class="radio ${String(o.v) === String(sh.value) ? 'on' : ''}"></span>`}<span class="flex">${esc(o.l)}</span>${o.amt ? `<span class="amt">${o.amt}</span>` : ''}${o.icon && String(o.v) === String(sh.value) ? `<span class="green" style="width:22px">${IC.check}</span>` : ''}</button>`).join('');
      if (sh.center) return `<div class="overlay center" data-a="closeSheet"><div class="dialog" data-a="noop"><h3>${sh.title}</h3>${opts}<div class="acts"><button data-a="closeSheet">BATAL</button></div></div></div>`;
      return `<div class="overlay" data-a="closeSheet"><div class="sheet" data-a="noop"><div class="grab"></div><h3>${sh.title}</h3>${opts}</div></div>`;
    }
    if (sh.type === 'notif') {
      const list = sh.alerts.map((al) => `<div class="opt" style="cursor:default">
        <div class="flex"><div style="font-weight:500">${esc(al.title)}</div><div class="muted" style="font-size:13px;margin-top:2px">${esc(al.desc)}</div></div>
        ${al.action ? `<button class="pill-btn" data-a="${al.action}" data-id="${al.id}">${al.label}</button>` : ''}
      </div>`).join('');
      return `<div class="overlay" data-a="closeSheet"><div class="sheet" data-a="noop"><div class="grab"></div><h3>Notifikasi &amp; Pengingat</h3>${list || '<div class="empty" style="padding:28px">Tidak ada pengingat baru 🎉</div>'}</div></div>`;
    }
    if (sh.type === 'voice') {
      return `<div class="overlay" data-a="closeSheet"><div class="sheet" data-a="noop"><div class="grab"></div><h3>Input Suara Pintar</h3>
        <div class="voice-box">
          <div class="voice-pulse">${IC.mic}</div>
          <div class="muted" style="font-size:13.5px;margin-bottom:10px">${esc(sh.status || 'Ucapkan atau ketik kalimat transaksi')}</div>
          <div class="field" style="text-align:left"><label>Hasil Suara / Kalimat</label><input type="text" data-bind="voiceText" value="${esc(sh.text || '')}" placeholder="cth. Beli bensin lima puluh ribu pakai BCA"/></div>
        </div>
        <div class="form-acts">
          <button class="btn btn-ghost" data-a="retryVoice">Rekam Ulang</button>
          <button class="btn btn-green" data-a="applyVoice">Terapkan</button>
        </div>
      </div></div>`;
    }
    if (sh.type === 'ocr') {
      return `<div class="overlay center" data-a="closeSheet"><div class="dialog" data-a="noop"><h3>Memindai Struk (OCR)</h3>
        <div class="ocr-status">
          <div class="muted" style="font-size:14px">${esc(sh.status || 'Memproses gambar…')}</div>
          <div class="ocr-bar"><i style="width:${sh.pct || 20}%"></i></div>
        </div>
        <div class="acts"><button data-a="closeSheet">TUTUP</button></div>
      </div></div>`;
    }
    if (sh.type === 'rates') {
      const curs = ['USD', 'SGD', 'MYR', 'EUR', 'JPY'];
      return `<div class="overlay" data-a="closeSheet"><div class="sheet" data-a="noop"><div class="grab"></div><h3>Kurs Mata Uang (ke IDR)</h3>
        <div class="form">${curs.map((c) => `<div class="field"><label>1 ${c} = ... IDR</label><input type="text" inputmode="decimal" data-bind="rate" data-k="${c}" value="${esc(sh.values[c])}"/></div>`).join('')}</div>
        <div class="form-acts"><button class="btn btn-soft" data-a="fetchLiveRates">Perbarui Otomatis</button><button class="btn btn-green" data-a="saveRates">Simpan</button></div>
      </div></div>`;
    }
    if (sh.type === 'confirm' || sh.type === 'info') {
      return `<div class="overlay center" data-a="closeSheet"><div class="dialog" data-a="noop"><h3>${sh.title}</h3><p>${sh.msg}</p><div class="acts">${sh.type === 'confirm' ? `<button data-a="closeSheet">BATAL</button><button class="${sh.danger ? 'danger' : ''}" data-a="confirmOk">${sh.ok || 'OK'}</button>` : '<button data-a="closeSheet">OK</button>'}</div></div></div>`;
    }
    if (sh.type === 'form') {
      const v = sh.values;
      const fields = sh.fields.map((f) => {
        let input;
        if (f.type === 'emoji') input = `<div class="emoji-grid">${EMOJIS.map((e) => `<button class="${v[f.k] === e ? 'on' : ''}" data-a="formPick" data-k="${f.k}" data-v="${e}">${e}</button>`).join('')}</div>`;
        else if (f.type === 'color') input = `<div class="emoji-grid">${COLORS.map((c) => `<button class="${v[f.k] === c ? 'on' : ''}" data-a="formPick" data-k="${f.k}" data-v="${c}" style="background:${c}"></button>`).join('')}</div>`;
        else if (f.type === 'select') input = `<select data-bind="field" data-k="${f.k}">${f.options.map((o) => `<option value="${esc(o.v)}" ${String(o.v) === String(v[f.k]) ? 'selected' : ''}>${esc(o.l)}</option>`).join('')}</select>`;
        else input = `<input type="text" ${f.type === 'number' ? 'inputmode="decimal"' : ''} data-bind="field" data-k="${f.k}" value="${esc(v[f.k] ?? '')}" placeholder="${esc(f.ph || '')}" ${f.focus ? 'data-autofocus' : ''}/>`;
        return `<div class="field"><label>${f.label}</label>${input}</div>`;
      }).join('');
      return `<div class="overlay" data-a="closeSheet"><div class="sheet" data-a="noop"><div class="grab"></div><h3>${sh.title}</h3>
        <div class="form">${fields}</div>
        <div class="form-acts">${sh.onDelete ? `<button class="btn btn-ghost" style="color:var(--red)" data-a="formDelete">Hapus</button>` : ''}<button class="btn btn-green" data-a="formSave">${sh.saveLabel || 'Simpan'}</button></div>
      </div></div>`;
    }
    return '';
  }

  function options(title, opts, value, onPick, center = false) {
    openSheet({ type: 'options', title, options: opts, value, onPick, center });
  }
  function confirmDlg(title, msg, onOk, ok = 'OK', danger = false) {
    openSheet({ type: 'confirm', title, msg, onOk, ok, danger });
  }
  const INFO = {
    balance: ['Jumlah saldo', 'Total saldo dari semua dompet yang dikonversi otomatis ke mata uang utama sesuai kurs terkini.'],
    avg: ['Rata-rata 3 bulan', 'Garis abu-abu adalah rata-rata kumulatif pengeluaran/pendapatan pada periode yang sama dalam 3 bulan sebelumnya.'],
    insider: ['Money Insider', 'Kategori dengan pengeluaran terbesar bulan ini dibandingkan dengan periode yang sama di bulan lalu. Ketuk ikon panah hijau untuk berganti kategori.'],
    tx: ['Transaksi', 'Pilih mode Harian, Bulanan, Tahunan, atau Kustom, lalu filter Pengeluaran, Pemasukan, Transfer, atau Hutang.'],
    budget: ['Anggaran', 'Tetapkan batas pengeluaran bulanan per kategori. Pengeluaran sub-kategori ikut dihitung.'],
    support: ['Bantuan & Dukungan', 'Ini adalah aplikasi web Money Lover. Semua data disimpan secara lokal di browser Anda (localStorage) dan dapat disinkronkan via Kode / Cloud.'],
    howto: ['Cara Pakai', '1. Ketuk + hijau untuk menambah Pengeluaran, Pemasukan, Transfer, atau Hutang.<br>2. Gunakan chip kategori cepat, Scan Struk (OCR), Input Suara, atau Chat.<br>3. Pantau arus kas Harian, Bulanan, Tahunan, & Rentang Kustom di Ringkasan, Transaksi, dan Laporan.<br>4. Atur Multi-Mata Uang, Dompet Bersama, & Sinkronisasi Cloud di menu Akun.'],
    about: ['Tentang Money Lover', 'Money Lover Web<br>Versi 3.0.0<br><br>Dilengkapi Pengeluaran/Pemasukan/Transfer, Hutang-Piutang per Kontak, Rentang Kustom, Auto-Post Berulang, Impor CSV, OCR Struk, Input Suara, Multi-Mata Uang, Dompet Bersama & Sinkronisasi Cloud.'],
  };

  async function runOcrFlow(dataUrl, fallbackText = '') {
    openSheet({ type: 'ocr', status: 'Mempersiapkan gambar struk…', pct: 10 });
    try {
      const parsed = await window.Extras.scanReceiptImage(dataUrl, (st, pct) => {
        if (UI.sheet && UI.sheet.type === 'ocr') {
          UI.sheet.status = st; UI.sheet.pct = pct;
          render();
        }
      }, fallbackText);
      UI.sheet = null;
      const s = top();
      if (s && s.name === 'add') {
        s.type = 'expense';
        if (parsed.amount > 0) s.expr = String(parsed.amount);
        if (parsed.cat) s.cat = parsed.cat;
        if (parsed.note) s.note = parsed.note;
        if (parsed.date) s.date = parsed.date;
        if (dataUrl) s.photo = dataUrl;
      }
      render();
      toast(parsed.amount > 0 ? `Struk terbaca: ${money(parsed.amount)} 📸` : 'Foto dilampirkan, silakan lengkapi nominal');
    } catch (err) {
      UI.sheet = null;
      const s = top();
      if (s && s.name === 'add' && dataUrl) s.photo = dataUrl;
      render();
      toast(err.message || 'Gagal membaca struk otomatis');
    }
  }

  function startVoiceModal() {
    openSheet({ type: 'voice', status: 'Mengaktifkan mikrofon…', text: '' });
    UI.voiceRec = window.Extras.startVoiceRecognition({
      onStatus(st) { if (UI.sheet?.type === 'voice') { UI.sheet.status = st; render(); } },
      onResult(txt) {
        if (UI.sheet?.type === 'voice') {
          UI.sheet.text = txt;
          const inp = document.querySelector('[data-bind="voiceText"]');
          if (inp) inp.value = txt;
        }
      },
      onError(msg) {
        if (UI.sheet?.type === 'voice') { UI.sheet.status = msg; render(); }
      },
    });
  }

  /* ================= ACTIONS ================= */
  const A = {
    noop() {},
    tab(d) { UI.tab = d.tab; UI.stack = []; render(); const c = document.querySelector('[data-scroll]'); if (c) c.scrollTop = 0; },
    goTab(d) { UI.tab = d.tab; UI.stack = []; render(); },
    pushTools() { UI.tab = 'account'; UI.stack = [{ name: 'tools', _anim: true }]; render(); },
    add() { openAdd(); },
    addKind(d) { openAdd(null, d.v, UI.txPeriodMode === 'day' && UI.tab === 'tx' ? UI.txDay : null); },
    pop() { pop(); },
    push(d) {
      const s = { name: d.s };
      if (d.s === 'categories') s.kind = 'expense';
      if (d.s === 'report') { s.mode = 'month'; s.off = 0; s.day = todayISO(); s.year = new Date().getFullYear(); s.start = addDays(todayISO(), -29); s.end = todayISO(); }
      if (d.s === 'debts') s.tab = 'loan';
      push(s);
    },
    pushReportMode() {
      const m = UI.txPeriodMode;
      push({ name: 'report', mode: m, off: UI.txOff > 0 ? 0 : UI.txOff, day: UI.txDay, year: UI.txYear, start: UI.txCustomStart, end: UI.txCustomEnd });
    },
    toast(d) { toast(d.m); },
    info(d) { const [t, m] = INFO[d.k] || ['Info', '']; openSheet({ type: 'info', title: t, msg: m }); },
    toggleHide() { D.settings.hideBalance = !D.settings.hideBalance; persist(); render(); },
    search() { push({ name: 'search', q: '', filters: {} }); },
    toggleSearchFilter() { const s = top(); s.showFilter = !s.showFilter; render(); },
    notif() { openSheet({ type: 'notif', alerts: getAlerts() }); },
    walletDetail(d) { UI.walletId = d.id; UI.tab = 'tx'; UI.txOff = 0; render(); },
    recapPeriod(d) { UI.recapPeriod = d.p; render(); },
    reportKind(d) { UI.reportKind = d.k; UI.chartDay = null; render(); },
    slide(d) { UI.slide = (UI.slide + +d.d + 2) % 2; render(); },
    chartTap(d, el, e) { chartFromEvent(el, e); },
    topKind(d) { UI.topKind = d.k; render(); },
    topPeriod(d) { UI.topPeriod = d.p; render(); },
    catDetail(d) { push({ name: 'catDetail', catId: d.id, start: d.s, end: d.e, kind: d.k || 'expense' }); },
    cycleInsider() {
      const len = insiderCandidates().length;
      if (len > 1) UI.insiderIdx = (UI.insiderIdx + 1) % len;
      render();
    },
    // transaksi period & filter
    txPeriodMode(d) { UI.txPeriodMode = d.m; UI.calSel = null; render(); },
    txDayShift(d) { UI.txDay = addDays(UI.txDay, +d.d); render(); },
    txPickDay() { $date.value = UI.txDay; $date.dataset.target = 'txDay'; try { $date.showPicker(); } catch (_) { $date.click(); } },
    txPreset(d) {
      const t = todayISO();
      if (d.p === '7d') { UI.txCustomStart = addDays(t, -6); UI.txCustomEnd = t; }
      else if (d.p === '30d') { UI.txCustomStart = addDays(t, -29); UI.txCustomEnd = t; }
      else {
        const now = new Date();
        const pm = now.getDate() >= 25 ? new Date(now.getFullYear(), now.getMonth(), 25) : new Date(now.getFullYear(), now.getMonth() - 1, 25);
        const nm = new Date(pm.getFullYear(), pm.getMonth() + 1, 24);
        UI.txCustomStart = toISO(pm); UI.txCustomEnd = toISO(nm);
      }
      render();
    },
    txOff(d) { UI.txOff = +d.o; UI.calSel = null; render(); },
    txYear(d) { UI.txYear = +d.y; render(); },
    toggleYearView() { UI.txYearView = UI.txYearView === 'summary' ? 'list' : 'summary'; render(); },
    jumpMonth(d) { UI.txPeriodMode = 'month'; UI.txOff = +d.o; UI.calSel = null; render(); },
    txFilter(d) { UI.txFilter = d.f; render(); },
    toggleCal() { UI.showCal = !UI.showCal; UI.calSel = null; render(); },
    calSel(d) { UI.calSel = UI.calSel === d.d ? null : d.d; render(); },
    txMore() {
      options('Opsi', [
        { v: 'date', l: 'Lihat berdasarkan transaksi' },
        { v: 'category', l: 'Lihat berdasarkan kategori' },
        { v: 'sort_date', l: 'Urutkan: Terbaru' },
        { v: 'sort_desc', l: 'Urutkan: Nominal Terbesar' },
        { v: 'sort_asc', l: 'Urutkan: Nominal Terkecil' },
        { v: 'csv', l: 'Ekspor CSV' },
      ], UI.txSort !== 'date' ? 'sort_' + UI.txSort : UI.txView, (v) => {
        if (v === 'csv') return exportCsv();
        if (v.startsWith('sort_')) { UI.txSort = v.slice(5); return; }
        UI.txSort = 'date';
        UI.txView = v;
      });
    },
    pickWalletFilter() {
      options('Pilih dompet', [
        { v: 'all', l: 'Total', icon: iconHTML({ e: '🌐', c: '#2a6f3c', art: 'wallet_all' }, 36), amt: money(totalBalance()) },
        ...D.wallets.map((w) => ({ v: w.id, l: w.name, icon: iconHTML(w.icon, 36), amt: money(walletBalance(w.id), { cur: w.currency }) })),
      ], UI.walletId, (v) => { UI.walletId = v; });
    },
    txDetail(d) { push({ name: 'txDetail', id: d.id }); },
    editTx(d) { const t = D.transactions.find((x) => x.id === d.id); UI.stack.pop(); openAdd(t); },
    delTx(d) {
      confirmDlg('Hapus transaksi?', 'Transaksi yang dihapus tidak dapat dikembalikan.', () => {
        D.transactions = D.transactions.filter((t) => t.id !== d.id);
        persist();
        UI.stack = UI.stack.filter((s) => !(s.name === 'txDetail' && s.id === d.id));
        toast('Transaksi dihapus');
      }, 'HAPUS', true);
    },
    // add screen
    addType(d) {
      const s = top();
      if (s.type !== d.v) {
        s.type = d.v;
        s.cat = null;
        if (d.v === 'transfer' && (!s.toWallet || s.toWallet === s.wallet)) {
          s.toWallet = D.wallets.find((w) => w.id !== s.wallet)?.id || s.wallet;
        }
      }
      render();
    },
    pickWalletAdd() {
      const s = top();
      options('Pilih dompet', D.wallets.map((w) => ({ v: w.id, l: w.name, icon: iconHTML(w.icon, 36), amt: money(walletBalance(w.id), { cur: w.currency }) })), s.wallet, (v) => {
        s.wallet = v;
        if (s.type === 'transfer' && s.toWallet === v) {
          s.toWallet = D.wallets.find((w) => w.id !== v)?.id || v;
        }
      });
    },
    pickToWalletAdd() {
      const s = top();
      const opts = D.wallets.filter((w) => w.id !== s.wallet);
      if (!opts.length) return toast('Tambahkan dompet lain untuk transfer');
      options('Pilih dompet tujuan', opts.map((w) => ({ v: w.id, l: w.name, icon: iconHTML(w.icon, 36), amt: money(walletBalance(w.id), { cur: w.currency }) })), s.toWallet, (v) => { s.toWallet = v; });
    },
    pickQuickCat(d) { const s = top(); s.cat = d.id; render(); },
    pickPerson(d) { const s = top(); s.person = d.p; render(); },
    pickAuthor(d) { const s = top(); s.author = d.n; render(); },
    newCatFromAdd() {
      const s = top();
      catForm(null, kindOfType(s.type), (newObj) => { s.cat = newObj.id; });
    },
    pickEventAdd() {
      const s = top();
      options('Pilih Acara', [
        { v: '', l: '— Tidak ada acara —' },
        ...D.events.map((ev) => ({ v: ev.id, l: `${ev.emoji || '🧳'} ${ev.name}` })),
      ], s.eventId || '', (v) => { s.eventId = v; });
    },
    openScanSheet() {
      options('Scan Struk & Foto', [
        { v: 'scan', l: 'Pilih & Scan Foto Struk (OCR)' },
        { v: 'photo', l: 'Lampirkan Foto Saja' },
        { v: 'demo', l: 'Coba Contoh Struk Otomatis' },
      ], '', (v) => {
        if (v === 'scan') { UI.scanAfterPhoto = true; $photo.value = ''; $photo.click(); }
        else if (v === 'photo') { UI.scanAfterPhoto = false; $photo.value = ''; $photo.click(); }
        else if (v === 'demo') {
          const sample = window.Extras.generateSampleReceiptDataUrl();
          runOcrFlow(sample.dataUrl, sample.fallbackText);
        }
      });
    },
    removePhoto() { const s = top(); if (s && s.name === 'add') { s.photo = ''; render(); } },
    openVoiceSheet() { startVoiceModal(); },
    retryVoice() { if (UI.voiceRec) { try { UI.voiceRec.stop(); } catch (_) {} } startVoiceModal(); },
    applyVoice() {
      const txt = UI.sheet?.text || '';
      if (!txt.trim()) return toast('Belum ada teks suara');
      const res = parseSmartText(txt);
      if (UI.voiceRec) { try { UI.voiceRec.stop(); } catch (_) {} UI.voiceRec = null; }
      UI.sheet = null;
      const s = top();
      if (s && s.name === 'add') {
        if (res.type) s.type = res.type;
        if (res.cat) s.cat = res.cat;
        if (res.walletId && D.wallets.some((w) => w.id === res.walletId)) s.wallet = res.walletId;
        if (res.amount > 0) s.expr = String(res.amount);
        if (res.note) s.note = res.note;
      }
      render();
      toast('Diisi dari suara 🎙️');
    },
    smartAdd() {
      openSheet({
        type: 'form',
        title: 'Catat Cepat via Chat',
        saveLabel: 'Terapkan',
        values: { text: '' },
        fields: [{ k: 'text', label: 'Contoh: "makan siang 25rb", "beli bensin lima puluh ribu pakai bca"', type: 'text', ph: 'Tulis transaksi Anda…', focus: true }],
        onSave(v) {
          if (!v.text.trim()) return toast('Masukkan teks transaksi'), false;
          const res = parseSmartText(v.text);
          const s = top();
          if (s && s.name === 'add') {
            if (res.type) s.type = res.type;
            if (res.cat) s.cat = res.cat;
            if (res.walletId && D.wallets.some((w) => w.id === res.walletId)) s.wallet = res.walletId;
            if (res.amount > 0) s.expr = String(res.amount);
            if (res.note) s.note = res.note;
            toast('Diisi otomatis dari chat ✨');
          }
        },
      });
    },
    showKeypad() { const s = top(); document.activeElement?.blur(); if (!s.keypad) { s.keypad = true; render(); } },
    toggleKeypad() { const s = top(); document.activeElement?.blur(); s.keypad = !s.keypad; render(); },
    pickCat() { const s = top(); push({ name: 'pickCategory', kind: kindOfType(s.type), selected: s.cat }); },
    chooseCat(d) {
      const catObj = cat(d.id);
      UI.stack.pop();
      const s = top();
      s.type = catObj.kind;
      s.cat = d.id;
      render();
    },
    dateShift(d) { const s = top(); s.date = addDays(s.date, +d.d); render(); },
    pickDate() {
      const s = top();
      $date.value = s.date;
      $date.dataset.target = 'add';
      try { $date.showPicker(); } catch (_) { $date.click(); }
    },
    key(d) { pressKey(d.k); },
    chip(d) { const s = top(); s.expr = String(+d.v); updateAddUI(); },
    saveTx() { saveTx(); },
    // categories
    catTab(d) {
      const s = top();
      s.kind = d.k;
      if (s.name === 'pickCategory' && UI.stack.length >= 2) {
        const prev = UI.stack[UI.stack.length - 2];
        if (prev && prev.name === 'add' && prev.type !== d.k) {
          prev.type = d.k;
          prev.cat = null;
          s.selected = null;
        }
      }
      render();
    },
    catSearch() { const s = top(); s.searching = !s.searching; if (!s.searching) s.q = ''; render(); },
    toggleInactive() { const s = top(); s.showInactive = !s.showInactive; render(); },
    newCat() { catForm(null, top().kind); },
    editCat(d) { catForm(cat(d.id)); },
    // wallets & shared wallets
    newWallet() { walletForm(null); },
    editWallet(d) { walletForm(wal(d.id)); },
    sharedWalletPick(d) { top().walletId = d.id; render(); },
    addWalletMember(d) {
      const w = wal(d.wid);
      const colors = ['#4fc3f7', '#ff8a65', '#81c784', '#ba68c8', '#ffd54f'];
      openSheet({
        type: 'form', title: `Tambah Anggota: ${w.name}`,
        values: { name: '', email: '', role: 'Anggota' },
        fields: [
          { k: 'name', label: 'Nama anggota', type: 'text', ph: 'cth. Pasangan / Rina', focus: true },
          { k: 'email', label: 'Email (opsional)', type: 'text', ph: 'rina@email.com' },
          { k: 'role', label: 'Peran', type: 'select', options: [{ v: 'Anggota', l: 'Anggota' }, { v: 'Editor', l: 'Editor' }] },
        ],
        onSave(v) {
          if (!v.name.trim()) return toast('Nama anggota wajib diisi'), false;
          w.members = w.members || [];
          w.members.push({ id: 'm' + uid(), name: v.name.trim(), email: v.email.trim(), role: v.role, color: colors[w.members.length % colors.length] });
          persist(); toast('Anggota ditambahkan');
        },
      });
    },
    delWalletMember(d) {
      const w = wal(d.wid);
      w.members = (w.members || []).filter((m) => m.id !== d.mid);
      persist(); render(); toast('Anggota dihapus');
    },
    // debts & installments
    debtTab(d) { top().tab = d.k; render(); },
    openPersonDebt(d) { push({ name: 'personDebt', person: d.person, kind: d.kind }); },
    payDebt(d) {
      const remain = +d.remain || 0;
      const settleCat = d.kind === 'loan' ? 'collect' : 'repay';
      const wOpts = D.wallets.map((w) => ({ v: w.id, l: w.name }));
      openSheet({
        type: 'form', title: `${d.kind === 'loan' ? 'Penagihan' : 'Pelunasan'}: ${d.person}`,
        values: { amount: String(remain), wallet: D.wallets[0]?.id || 'cash', note: 'Cicilan / Pelunasan' },
        fields: [
          { k: 'amount', label: 'Jumlah (Rp)', type: 'number', focus: true },
          { k: 'wallet', label: 'Dompet', type: 'select', options: wOpts },
          { k: 'note', label: 'Catatan', type: 'text' },
        ],
        onSave(v) {
          const amt = parseFloat(String(v.amount).replace(/\./g, '').replace(',', '.')) || 0;
          if (amt <= 0) return toast('Masukkan jumlah > 0'), false;
          D.transactions.push({ id: 't' + uid(), date: todayISO(), cat: settleCat, amount: amt, wallet: v.wallet, person: d.person, note: v.note.trim(), exclude: false, userAdded: true, created: Date.now() });
          persist(); toast('Cicilan / pelunasan dicatat ✅');
        },
      });
    },
    // budget
    budgetOff(d) { UI.budgetOff = +d.o; render(); },
    newBudget() { budgetForm(null); },
    editBudget(d) { budgetForm(D.budgets.find((b) => b.id === d.id)); },
    // goals
    newGoal() {
      openSheet({
        type: 'form', title: 'Buat Target Tabungan',
        values: { name: '', emoji: '🎯', target: '', saved: '0', deadline: addDays(todayISO(), 180) },
        fields: [
          { k: 'name', label: 'Nama target', type: 'text', ph: 'cth. Beli Laptop', focus: true },
          { k: 'emoji', label: 'Ikon', type: 'emoji' },
          { k: 'target', label: 'Target nominal (Rp)', type: 'number', ph: 'cth. 15000000' },
          { k: 'saved', label: 'Sudah terkumpul (Rp)', type: 'number' },
          { k: 'deadline', label: 'Tanggal target (YYYY-MM-DD)', type: 'text' },
        ],
        onSave(v) {
          const target = parseFloat(String(v.target).replace(/\./g, '').replace(',', '.')) || 0;
          const saved = parseFloat(String(v.saved).replace(/\./g, '').replace(',', '.')) || 0;
          if (!v.name.trim() || target <= 0) return toast('Nama & target nominal wajib diisi'), false;
          const dt = /^\d{4}-\d{2}-\d{2}$/.test(v.deadline) ? v.deadline : addDays(todayISO(), 180);
          D.goals.push({ id: 'g' + uid(), name: v.name.trim(), emoji: v.emoji, target, saved, deadline: dt });
          persist(); toast('Target tabungan dibuat');
        },
      });
    },
    topupGoal(d) {
      const g = D.goals.find((x) => x.id === d.id);
      if (!g) return;
      const wOpts = [{ v: '', l: '— Jangan potong dompet —' }, ...D.wallets.map((w) => ({ v: w.id, l: `${w.name} (${money(walletBalance(w.id), { cur: w.currency })})` }))];
      openSheet({
        type: 'form', title: `Tambah Dana: ${g.name}`,
        values: { amount: '', wallet: D.wallets[0]?.id || '' },
        fields: [
          { k: 'amount', label: 'Jumlah setoran (Rp)', type: 'number', ph: 'cth. 500000', focus: true },
          { k: 'wallet', label: 'Sumber dompet', type: 'select', options: wOpts },
        ],
        onSave(v) {
          const amt = parseFloat(String(v.amount).replace(/\./g, '').replace(',', '.')) || 0;
          if (amt <= 0) return toast('Masukkan jumlah dana'), false;
          g.saved = round2(g.saved + amt);
          if (v.wallet) {
            D.transactions.push({ id: 't' + uid(), date: todayISO(), cat: 'invest', amount: amt, wallet: v.wallet, note: `Tabungan: ${g.name}`, exclude: false, userAdded: true, created: Date.now() });
          }
          persist(); toast('Dana tabungan ditambahkan 🎯');
        },
      });
    },
    delGoal(d) {
      confirmDlg('Hapus target tabungan?', 'Target ini akan dihapus dari daftar.', () => {
        D.goals = D.goals.filter((g) => g.id !== d.id);
        persist(); toast('Target dihapus');
      }, 'HAPUS', true);
    },
    // split bill
    openSplitBill() { push({ name: 'splitBill', total: '', tax: '0', disc: '0', ppl: 2 }); },
    saveSplitTx(d) {
      const amt = +d.v;
      if (amt <= 0) return toast('Masukkan total tagihan dulu');
      openAdd(null, 'expense', todayISO(), amt);
    },
    // events, recurring, bills
    newEvent() {
      openSheet({
        type: 'form', title: 'Buat Acara Baru',
        values: { name: '', emoji: '✈️', endDate: addDays(todayISO(), 30) },
        fields: [
          { k: 'name', label: 'Nama acara', type: 'text', ph: 'cth. Liburan Bali' },
          { k: 'emoji', label: 'Ikon', type: 'emoji' },
          { k: 'endDate', label: 'Tanggal berakhir (YYYY-MM-DD)', type: 'text' },
        ],
        onSave(v) {
          if (!v.name.trim()) return toast('Nama acara wajib diisi'), false;
          const dt = /^\d{4}-\d{2}-\d{2}$/.test(v.endDate) ? v.endDate : addDays(todayISO(), 30);
          D.events.push({ id: 'ev' + uid(), name: v.name.trim(), emoji: v.emoji, endDate: dt });
          persist(); toast('Acara ditambahkan');
        },
      });
    },
    delEvent(d) {
      confirmDlg('Hapus acara?', 'Acara ini akan dihapus dari daftar.', () => {
        D.events = D.events.filter((e) => e.id !== d.id);
        persist(); toast('Acara dihapus');
      }, 'HAPUS', true);
    },
    toggleAutoRec() {
      D.settings.autoPostRecurring = !D.settings.autoPostRecurring;
      persist();
      if (D.settings.autoPostRecurring) processDueRecurring();
      render();
    },
    newRecurring() {
      const opts = D.categories.filter((c) => !c.parent && c.kind !== 'transfer').map((c) => ({ v: c.id, l: c.name }));
      const wOpts = D.wallets.map((w) => ({ v: w.id, l: w.name }));
      openSheet({
        type: 'form', title: 'Transaksi Berulang Baru',
        values: { cat: opts[0].v, wallet: wOpts[0].v, amount: '', freq: 'Bulanan', nextDate: todayISO(), note: '' },
        fields: [
          { k: 'cat', label: 'Kategori', type: 'select', options: opts },
          { k: 'wallet', label: 'Dompet', type: 'select', options: wOpts },
          { k: 'amount', label: 'Jumlah', type: 'number', ph: 'cth. 350000' },
          { k: 'freq', label: 'Frekuensi', type: 'select', options: [{ v: 'Harian', l: 'Harian' }, { v: 'Mingguan', l: 'Mingguan' }, { v: 'Bulanan', l: 'Bulanan' }, { v: 'Tahunan', l: 'Tahunan' }] },
          { k: 'nextDate', label: 'Jadwal Berikutnya (YYYY-MM-DD)', type: 'text' },
          { k: 'note', label: 'Catatan', type: 'text', ph: 'Opsional' },
        ],
        onSave(v) {
          const amount = parseFloat(String(v.amount).replace(/\./g, '').replace(',', '.')) || 0;
          if (amount <= 0) return toast('Jumlah harus lebih dari 0'), false;
          const nextDate = /^\d{4}-\d{2}-\d{2}$/.test(v.nextDate) ? v.nextDate : todayISO();
          D.recurring.push({ id: 'rc' + uid(), cat: v.cat, wallet: v.wallet, amount, freq: v.freq, nextDate, note: v.note.trim(), auto: true });
          persist();
          processDueRecurring(true);
          toast('Transaksi berulang disimpan');
        },
      });
    },
    runRecurring(d) {
      const rc = D.recurring.find((x) => x.id === d.id);
      if (!rc) return;
      D.transactions.push({ id: 't' + uid(), date: todayISO(), cat: rc.cat, amount: rc.amount, wallet: rc.wallet, note: rc.note || rc.freq, exclude: false, userAdded: true, created: Date.now() });
      rc.nextDate = advanceDate(rc.nextDate || todayISO(), rc.freq);
      UI.sheet = null;
      persist(); render(); toast('Transaksi dicatat untuk hari ini');
    },
    delRecurring(d) {
      D.recurring = D.recurring.filter((x) => x.id !== d.id);
      persist(); render(); toast('Transaksi berulang dihapus');
    },
    newBill() {
      const opts = D.categories.filter((c) => c.kind === 'expense').map((c) => ({ v: c.id, l: c.name }));
      const wOpts = D.wallets.map((w) => ({ v: w.id, l: w.name }));
      openSheet({
        type: 'form', title: 'Tambah Tagihan',
        values: { name: '', cat: 'bills', wallet: wOpts[0].v, amount: '', dueDay: '20' },
        fields: [
          { k: 'name', label: 'Nama tagihan', type: 'text', ph: 'cth. Air PDAM' },
          { k: 'cat', label: 'Kategori', type: 'select', options: opts },
          { k: 'wallet', label: 'Dompet', type: 'select', options: wOpts },
          { k: 'amount', label: 'Jumlah', type: 'number', ph: 'cth. 150000' },
          { k: 'dueDay', label: 'Tanggal jatuh tempo (1-31)', type: 'number' },
        ],
        onSave(v) {
          const amount = parseFloat(String(v.amount).replace(/\./g, '').replace(',', '.')) || 0;
          if (!v.name.trim() || amount <= 0) return toast('Nama & jumlah tagihan wajib diisi'), false;
          const dueDay = Math.min(31, Math.max(1, parseInt(v.dueDay, 10) || 1));
          D.bills.push({ id: 'bl' + uid(), name: v.name.trim(), cat: v.cat, wallet: v.wallet, amount, dueDay });
          persist(); toast('Tagihan disimpan');
        },
      });
    },
    payBill(d) {
      const bl = D.bills.find((x) => x.id === d.id);
      if (!bl) return;
      D.transactions.push({ id: 't' + uid(), date: todayISO(), cat: bl.cat, amount: bl.amount, wallet: bl.wallet, note: bl.name, exclude: false, userAdded: true, created: Date.now() });
      UI.sheet = null;
      persist(); render(); toast(`Tagihan ${bl.name} dibayar`);
    },
    delBill(d) {
      D.bills = D.bills.filter((x) => x.id !== d.id);
      persist(); render(); toast('Tagihan dihapus');
    },
    // account & cloud
    editProfile() {
      openSheet({
        type: 'form', title: 'Profil',
        values: { name: D.profile.name, email: D.profile.email },
        fields: [{ k: 'name', label: 'Nama', type: 'text' }, { k: 'email', label: 'Email', type: 'text' }],
        onSave(v) { if (!v.name.trim()) return toast('Nama wajib diisi'), false; D.profile.name = v.name.trim(); D.profile.email = v.email.trim(); persist(); toast('Profil diperbarui'); },
      });
    },
    toggleDark() {
      const dark = document.documentElement.getAttribute('data-theme') === 'dark';
      D.settings.theme = dark ? 'light' : 'dark';
      persist(); applyTheme(); render();
    },
    genSyncToken() {
      const tok = window.Extras.encodeSyncToken(D);
      const s = top();
      if (s && s.name === 'cloudSync') s.token = tok;
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(tok).catch(() => {});
      render();
      toast('Kode sinkronisasi dibuat & disalin 📋');
    },
    applySyncToken() {
      const s = top();
      const tok = s?.token || '';
      try {
        const parsed = window.Extras.decodeSyncToken(tok);
        D = parsed;
        persist();
        UI.stack = []; UI.tab = 'home'; UI.walletId = 'all';
        applyTheme(); render();
        toast('Data berhasil disinkronkan ✅');
      } catch (err) {
        toast(err.message || 'Kode tidak valid');
      }
    },
    async cloudPush() {
      try {
        toast('Mengirim ke Cloud…');
        await window.Extras.cloudPush(D.cloud, D);
        D.cloud.lastSync = 'Push ' + fmtLong(todayISO());
        persist(); render(); toast('Berhasil dikirim ke Cloud ☁️');
      } catch (err) {
        toast('Gagal kirim: ' + err.message);
      }
    },
    async cloudPull() {
      try {
        toast('Mengambil dari Cloud…');
        const pulled = await window.Extras.cloudPull(D.cloud);
        D = pulled;
        D.cloud = D.cloud || {};
        D.cloud.lastSync = 'Pull ' + fmtLong(todayISO());
        persist(); UI.stack = []; UI.tab = 'home'; applyTheme(); render();
        toast('Data diambil dari Cloud ☁️');
      } catch (err) {
        toast('Gagal ambil: ' + err.message);
      }
    },
    // settings & rates
    setToggle(d) { D.settings[d.k] = !D.settings[d.k]; persist(); render(); },
    setOpt(d) {
      const def = settingsDef().find((x) => x.k === d.k);
      options(def.l, def.opts, D.settings[d.k], (v) => {
        const orig = def.opts.find((o) => String(o.v) === String(v));
        D.settings[d.k] = orig ? orig.v : v;
        persist();
        if (d.k === 'theme') applyTheme();
      }, true);
    },
    updateRates() {
      openSheet({ type: 'rates', values: { ...D.rates } });
    },
    saveRates() {
      const sh = UI.sheet;
      ['USD', 'SGD', 'MYR', 'EUR', 'JPY'].forEach((c) => {
        const v = parseFloat(String(sh.values[c]).replace(/\./g, '').replace(',', '.'));
        if (v > 0) D.rates[c] = v;
      });
      D.settings.rateUpdated = 'Diperbarui manual';
      UI.sheet = null;
      persist(); render(); toast('Kurs mata uang disimpan');
    },
    async fetchLiveRates() {
      try {
        const res = await fetch('https://open.er-api.com/v6/latest/IDR');
        const json = await res.json();
        const r = json?.rates;
        if (!r) throw new Error('Data kurs tidak tersedia');
        ['USD', 'SGD', 'MYR', 'EUR', 'JPY'].forEach((c) => {
          if (r[c]) {
            const idrRate = Math.round((1 / r[c]) * 100) / 100;
            D.rates[c] = idrRate;
            if (UI.sheet?.values) UI.sheet.values[c] = idrRate;
          }
        });
        D.settings.rateUpdated = 'Baru saja diperbarui';
        persist(); render(); toast('Kurs langsung diperbarui 🌐');
      } catch (_) {
        D.settings.rateUpdated = 'Kurs lokal (offline)';
        persist(); render(); toast('Offline – gunakan kurs manual');
      }
    },
    setupPin() {
      if (D.settings.passcode && D.settings.pinCode) {
        options('Kata sandi', [
          { v: 'change', l: 'Ubah PIN' },
          { v: 'off', l: 'Matikan kata sandi' },
        ], '', (v) => {
          if (v === 'off') { D.settings.passcode = false; D.settings.pinCode = ''; persist(); toast('Kata sandi dimatikan'); }
          else { UI.pinMode = 'set'; UI.pinInput = ''; UI.pinTemp = ''; }
        }, true);
      } else {
        UI.pinMode = 'set'; UI.pinInput = ''; UI.pinTemp = ''; render();
      }
    },
    pinKey(d) {
      const k = d.k;
      if (k === 'cancel') { UI.pinMode = null; UI.pinInput = ''; UI.pinTemp = ''; render(); return; }
      if (k === 'back') { UI.pinInput = UI.pinInput.slice(0, -1); render(); return; }
      if (!/^\d$/.test(k) || UI.pinInput.length >= 4) return;
      UI.pinInput += k;
      if (UI.pinInput.length < 4) { render(); return; }
      if (UI.pinMode === 'set') {
        UI.pinTemp = UI.pinInput; UI.pinInput = ''; UI.pinMode = 'confirm'; render();
      } else if (UI.pinMode === 'confirm') {
        if (UI.pinInput === UI.pinTemp) {
          D.settings.passcode = true; D.settings.pinCode = UI.pinInput; persist();
          UI.pinMode = null; UI.pinInput = ''; UI.pinTemp = ''; render(); toast('PIN berhasil diaktifkan');
        } else {
          UI.pinInput = ''; UI.pinMode = 'set'; UI.pinTemp = ''; render(); toast('PIN tidak cocok, coba lagi');
        }
      } else if (UI.pinLocked) {
        if (UI.pinInput === D.settings.pinCode) {
          UI.pinLocked = false; UI.pinInput = ''; render();
        } else {
          UI.pinInput = ''; render(); toast('PIN salah');
        }
      }
    },
    logoutMenu() {
      options('Keluar', [
        { v: 'reset', l: 'Reset ke data awal' },
        { v: 'clear', l: 'Hapus semua transaksi' },
      ], '', (v) => {
        if (v === 'clear') {
          confirmDlg('Hapus semua transaksi?', 'Semua transaksi akan dihapus permanen. Dompet & kategori tetap ada.', () => {
            D.transactions = []; persist(); toast('Semua transaksi dihapus');
          }, 'HAPUS', true);
        } else if (v === 'reset') {
          confirmDlg('Keluar & Reset?', 'Data lokal akan direset ke data contoh awal.', () => {
            const theme = D.settings.theme;
            D = DB.reset(); D.settings.theme = theme; persist();
            UI.stack = []; UI.tab = 'home'; UI.walletId = 'all'; applyTheme();
            toast('Data telah direset');
          }, 'RESET', true);
        }
      }, true);
    },
    // tools & CSV import
    importCsv() { push({ name: 'importCsv', rows: [], walletId: D.wallets[0]?.id || 'cash' }); },
    pickCsvFile() { if ($csv) { $csv.value = ''; $csv.click(); } },
    demoCsvImport() {
      const tdy = todayISO();
      const sample = [
        'Tanggal,Kategori,Jenis,Jumlah,Dompet,Catatan',
        `${tdy},Makanan & Minuman,Pengeluaran,32000,Dompet Cash,Nasi goreng spesial`,
        `${tdy},Transportasi,Pengeluaran,24000,Blu BCA Digital,KRL & Ojol`,
        `${tdy},Freelance,Pemasukan,750000,BCA,Desain landing page`,
      ].join('\n');
      const s = top();
      if (s && s.name === 'importCsv') {
        s.rows = window.Extras.parseCSV(sample);
        render();
        toast(`${s.rows.length} baris contoh dimuat`);
      }
    },
    commitCsvImport() {
      const s = top();
      if (!s || s.name !== 'importCsv' || !s.rows.length) return;
      const baseTs = Date.now();
      let count = 0;
      s.rows.forEach((r, idx) => {
        const wMatch = D.wallets.find((w) => w.name.toLowerCase() === (r.walletName || '').toLowerCase());
        const wallet = wMatch ? wMatch.id : (s.walletId || D.wallets[0]?.id);
        let cMatch = D.categories.find((c) => c.name.toLowerCase() === (r.categoryName || '').toLowerCase() && c.kind === r.kind);
        if (!cMatch) {
          const guessed = parseSmartText((r.categoryName || '') + ' ' + (r.note || ''));
          if (guessed.cat) cMatch = cat(guessed.cat);
        }
        const catId = cMatch ? cMatch.id : (r.kind === 'income' ? 'other_in' : 'other_out');
        D.transactions.push({
          id: 't' + uid(), date: r.date, cat: catId, amount: r.amount, wallet,
          note: r.note || r.categoryName || 'Impor CSV', exclude: !!r.exclude,
          userAdded: true, created: baseTs + idx,
        });
        count++;
      });
      persist();
      UI.stack.pop();
      render();
      toast(`${count} transaksi berhasil diimpor 📥`);
    },
    exportCsv() { exportCsv(); },
    exportSheets() { exportCsv(true); },
    exportJson() { exportJson(); },
    importJson() { if ($import) { $import.value = ''; $import.click(); } },
    findAtm() { window.open('https://www.google.com/maps/search/ATM+terdekat', '_blank'); },
    findBank() { window.open('https://www.google.com/maps/search/Bank+terdekat', '_blank'); },
    // sheets
    closeSheet() { closeSheet(); },
    optPick(d) { const sh = UI.sheet; UI.sheet = null; sh.onPick(d.v); render(); },
    confirmOk() { const sh = UI.sheet; UI.sheet = null; sh.onOk(); render(); },
    formPick(d) { UI.sheet.values[d.k] = d.v; render(); },
    formSave() { const sh = UI.sheet; if (sh.onSave(sh.values) === false) return; UI.sheet = null; render(); },
    formDelete() {
      const sh = UI.sheet;
      UI.sheet = null;
      confirmDlg('Hapus?', 'Data yang dihapus tidak dapat dikembalikan.', () => { if (sh.onDelete() === false) return; }, 'HAPUS', true);
    },
    // report navigation
    reportMode(d) { const s = top(); s.mode = d.m; render(); },
    reportShift(d) {
      const s = top(), delta = +d.d;
      if (s.mode === 'day') s.day = addDays(s.day || todayISO(), delta);
      else if (s.mode === 'year') s.year = (s.year ?? new Date().getFullYear()) + delta;
      else s.off = (s.off ?? 0) + delta;
      render();
    },
    reportJumpMonth(d) {
      const now = new Date();
      const s = top();
      s.mode = 'month';
      s.off = (+d.y - now.getFullYear()) * 12 + (+d.m - now.getMonth());
      render();
    },
  };

  function chartFromEvent(wrap, e) {
    const svg = wrap.querySelector('svg');
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const xv = ((e.clientX - rect.left) / rect.width) * CH.W;
    const r = monthRange(0);
    const day = Math.round(((xv - CH.L) / (CH.W - CH.L - CH.R)) * (r.last - 1)) + 1;
    const today = new Date().getDate();
    const nd = Math.min(Math.max(day, 1), today);
    if (nd !== UI.chartDay) { UI.chartDay = nd; wrap.innerHTML = lineChart(); }
  }

  function walletForm(w) {
    const ICONS = [{ e: '👛', c: '#36434f' }, { e: '💳', c: '#1565c0' }, { e: '🏦', c: '#005baa' }, { e: '💰', c: '#2a6f3c' }, { e: '📱', c: '#6a4fbf' }, { e: '🐷', c: '#e84393' }];
    const curOpts = ['IDR', 'USD', 'SGD', 'MYR', 'EUR', 'JPY'].map((c) => ({ v: c, l: `${c} (${CURRENCIES[c]})` }));
    openSheet({
      type: 'form',
      title: w ? 'Ubah dompet' : 'Tambah dompet',
      values: w ? { name: w.name, init: String(w.init), currency: w.currency || 'IDR', e: w.icon.e || '🏦' } : { name: '', init: '0', currency: 'IDR', e: '👛' },
      fields: [
        { k: 'name', label: 'Nama dompet', type: 'text', ph: 'cth. Mandiri', focus: !w },
        { k: 'currency', label: 'Mata uang dompet', type: 'select', options: curOpts },
        { k: 'init', label: 'Saldo awal', type: 'number' },
        { k: 'e', label: 'Ikon', type: 'emoji' },
      ],
      onSave(v) {
        if (!v.name.trim()) return toast('Nama dompet wajib diisi'), false;
        const init = parseFloat(String(v.init).replace(/\./g, '').replace(',', '.')) || 0;
        const ic = ICONS.find((i) => i.e === v.e) || { e: v.e, c: '#36434f' };
        if (w) {
          w.name = v.name.trim(); w.init = init; w.currency = v.currency || 'IDR';
          if (!w.icon.t && v.e !== w.icon.e) w.icon = { ...ic };
        } else {
          D.wallets.push({
            id: 'w' + uid(), name: v.name.trim(), init, currency: v.currency || 'IDR', icon: { ...ic },
            members: [{ id: 'm1', name: D.profile.name, email: D.profile.email, role: 'Pemilik', color: '#e8e244' }],
          });
        }
        persist();
        toast('Dompet disimpan');
      },
      onDelete: w ? () => {
        if (D.wallets.length <= 1) return toast('Minimal harus ada satu dompet'), false;
        D.transactions = D.transactions.filter((t) => t.wallet !== w.id);
        D.wallets = D.wallets.filter((x) => x.id !== w.id);
        if (UI.walletId === w.id) UI.walletId = 'all';
        persist();
        toast('Dompet dihapus');
      } : null,
    });
  }

  function budgetForm(b) {
    const opts = [];
    D.categories.filter((c) => c.kind === 'expense' && !c.parent).forEach((p) => {
      opts.push({ v: p.id, l: p.name });
      D.categories.filter((c) => c.parent === p.id).forEach((c) => opts.push({ v: c.id, l: '   └ ' + c.name }));
    });
    openSheet({
      type: 'form',
      title: b ? 'Ubah anggaran' : 'Buat anggaran',
      values: b ? { cat: b.cat, amount: String(b.amount) } : { cat: opts[0].v, amount: '' },
      fields: [
        { k: 'cat', label: 'Kategori', type: 'select', options: opts },
        { k: 'amount', label: 'Jumlah per bulan (Rp)', type: 'number', ph: 'cth. 500000' },
      ],
      onSave(v) {
        const amount = parseFloat(String(v.amount).replace(/\./g, '').replace(',', '.')) || 0;
        if (amount <= 0) return toast('Jumlah anggaran harus lebih dari 0'), false;
        const existing = D.budgets.find((x) => x.cat === v.cat && x !== b);
        if (b) Object.assign(b, { cat: v.cat, amount });
        else if (existing) existing.amount = amount;
        else D.budgets.push({ id: 'b' + uid(), cat: v.cat, amount });
        persist();
        toast('Anggaran disimpan');
      },
      onDelete: b ? () => { D.budgets = D.budgets.filter((x) => x !== b); persist(); toast('Anggaran dihapus'); } : null,
    });
  }

  function exportCsv(sheets) {
    const rows = [['Tanggal', 'Kategori', 'Kategori Induk', 'Jenis', 'Jumlah', 'Dompet', 'Catatan', 'Dikecualikan']];
    sortTx(D.transactions).forEach((t) => {
      const c = cat(t.cat);
      const j = c.kind === 'expense' ? 'Pengeluaran' : c.kind === 'income' ? 'Pemasukan' : c.kind === 'transfer' ? 'Transfer' : 'Hutang/Pinjaman';
      rows.push([t.date, c.name, c.parent ? cat(c.parent).name : '', j, signed(t), wal(t.wallet).name, t.note || '', t.exclude ? 'Ya' : '']);
    });
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `money-lover-${todayISO()}.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast(sheets ? 'CSV diunduh – impor ke Google Sheets' : 'CSV berhasil diekspor');
    if (sheets) window.open('https://sheets.new', '_blank');
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(D, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `money-lover-backup-${todayISO()}.json`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    toast('Backup JSON berhasil diunduh');
  }

  /* ================= EVENTS ================= */
  $app.addEventListener('click', (e) => {
    const el = e.target.closest('[data-a]');
    if (!el) return;
    const fn = A[el.dataset.a];
    if (fn) { e.stopPropagation(); fn(el.dataset, el, e); }
  });

  let raf = 0;
  $app.addEventListener('pointermove', (e) => {
    if (!(e.buttons & 1) && e.pointerType === 'mouse') return;
    const w = e.target.closest('.chart-wrap');
    if (!w) return;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => chartFromEvent(w, e));
  });

  $app.addEventListener('input', (e) => {
    const t = e.target, b = t.dataset.bind;
    if (!b) return;
    const s = top();
    if (b === 'note' && s) s.note = t.value;
    else if (b === 'fee' && s) s.fee = t.value;
    else if (b === 'person' && s) s.person = t.value;
    else if (b === 'dueDate' && s) s.dueDate = t.value;
    else if (b === 'voiceText' && UI.sheet) UI.sheet.text = t.value;
    else if (b === 'rate' && UI.sheet) UI.sheet.values[t.dataset.k] = t.value;
    else if (b === 'syncToken' && s) s.token = t.value;
    else if (b === 'cloud') { D.cloud[t.dataset.k] = t.value; persist(); }
    else if (b === 'field' && UI.sheet) UI.sheet.values[t.dataset.k] = t.value;
    else if (b === 'split' && s && s.name === 'splitBill') {
      s[t.dataset.k] = t.value;
      const base = parseFloat(String(s.total || '').replace(/\./g, '').replace(',', '.')) || 0;
      const tax = parseFloat(s.tax) || 0;
      const disc = parseFloat(String(s.disc || '').replace(/\./g, '').replace(',', '.')) || 0;
      const ppl = Math.max(1, parseInt(s.ppl, 10) || 2);
      const grand = Math.max(0, Math.round(base * (1 + tax / 100) - disc));
      const each = Math.ceil(grand / ppl);
      const sg = document.getElementById('splitGrand'); if (sg) sg.textContent = money(grand);
      const se = document.getElementById('splitEach'); if (se) se.textContent = money(each);
      const sb = document.querySelector('[data-a="saveSplitTx"]');
      if (sb) { sb.dataset.v = each; sb.textContent = `Catat Bagian Saya (${money(each)})`; }
    }
    else if (b === 'search' && s) { s.q = t.value; document.getElementById('searchResults').innerHTML = searchResults(s.q, s.filters); }
    else if (b === 'sfilter' && s) { s.filters = s.filters || {}; s.filters[t.dataset.k] = t.value; document.getElementById('searchResults').innerHTML = searchResults(s.q, s.filters); }
    else if (b === 'catq' && s) {
      s.q = t.value;
      const tmp = document.createElement('div');
      tmp.innerHTML = renderCategories(s, 'tmp', s.name === 'pickCategory', 0);
      const g = tmp.querySelector('#catGroups');
      document.getElementById('catGroups').innerHTML = g ? g.innerHTML : '';
    }
  });
  $app.addEventListener('change', (e) => {
    const t = e.target, b = t.dataset.bind;
    if (b === 'exclude') top().exclude = t.checked;
    if (b === 'field' && UI.sheet) UI.sheet.values[t.dataset.k] = t.value;
    if (b === 'dueDate' && top()) top().dueDate = t.value;
    if (b === 'txCustomStart') { UI.txCustomStart = t.value; render(); }
    if (b === 'txCustomEnd') { UI.txCustomEnd = t.value; render(); }
    if (b === 'repStart' && top()) { top().start = t.value; render(); }
    if (b === 'repEnd' && top()) { top().end = t.value; render(); }
    if (b === 'importWallet' && top()) top().walletId = t.value;
    if (b === 'sfilter' && top()) { top().filters = top().filters || {}; top().filters[t.dataset.k] = t.value; document.getElementById('searchResults').innerHTML = searchResults(top().q, top().filters); }
  });
  $app.addEventListener('focusin', (e) => {
    if (e.target.classList.contains('note-input')) {
      const s = top();
      if (s && s.keypad) { s.keypad = false; const k = document.getElementById('kpWrap'); if (k) k.style.display = 'none'; }
    }
  });
  $date.addEventListener('change', () => {
    if (!$date.value) return;
    if ($date.dataset.target === 'txDay') { UI.txDay = $date.value; render(); return; }
    const s = top();
    if (s && s.name === 'add') { s.date = $date.value; render(); }
  });
  if ($photo) {
    $photo.addEventListener('change', () => {
      const file = $photo.files && $photo.files[0];
      const s = top();
      if (!file || !s || s.name !== 'add') return;
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = String(reader.result || '');
        if (UI.scanAfterPhoto) {
          UI.scanAfterPhoto = false;
          runOcrFlow(dataUrl);
        } else {
          s.photo = dataUrl;
          render();
          toast('Foto struk dilampirkan');
        }
      };
      reader.readAsDataURL(file);
    });
  }
  if ($import) {
    $import.addEventListener('change', () => {
      const file = $import.files && $import.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || ''));
          if (!Array.isArray(parsed.wallets) || !Array.isArray(parsed.transactions)) throw new Error('Format tidak valid');
          D = parsed;
          persist();
          UI.stack = []; UI.tab = 'home'; UI.walletId = 'all';
          applyTheme(); render();
          toast('Data berhasil dipulihkan ✅');
        } catch (_) {
          toast('File JSON tidak valid');
        }
      };
      reader.readAsText(file);
    });
  }
  if ($csv) {
    $csv.addEventListener('change', () => {
      const file = $csv.files && $csv.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const rows = window.Extras.parseCSV(String(reader.result || ''));
        const s = top();
        if (s && s.name === 'importCsv') {
          s.rows = rows;
          render();
          toast(rows.length ? `${rows.length} baris CSV terbaca` : 'Tidak ada baris valid di CSV');
        }
      };
      reader.readAsText(file);
    });
  }

  document.addEventListener('keydown', (e) => {
    const s = top();
    const typing = ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName);
    if (e.key === 'Escape') {
      if (UI.sheet) closeSheet();
      else if (UI.stack.length) pop();
      return;
    }
    if (s && s.name === 'add' && !UI.sheet && !typing) {
      const map = { '*': '×', x: '×', '/': '÷', Backspace: 'back', Enter: 'go', '.': ',', ',': ',', '+': '+', '-': '-', Delete: 'C' };
      const k = /^\d$/.test(e.key) ? e.key : map[e.key];
      if (k) { e.preventDefault(); pressKey(k); }
    }
  });

  processDueRecurring(true);
  applyTheme();
  render();
})();
