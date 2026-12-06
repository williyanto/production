/* Data default, kategori & seed transaksi */
(function () {
  const KEY = 'ml_data_v2';

  // kind: expense | income | debt | transfer ; sign: -1 keluar, +1 masuk
  const C = (id, name, e, c, kind, parent = null, sign, art = null) => ({
    id, name, icon: art ? { e, c, art } : { e, c }, kind, parent,
    sign: sign !== undefined ? sign : kind === 'income' ? 1 : -1,
    active: true,
  });

  const CATEGORIES = [
    // ===== Pengeluaran =====
    C('baby', 'Bayi & Anak-anak', '🧸', '#31495e', 'expense', null, -1, 'cat_baby'),
    C('baby_edu', 'Pendidikan Anak', '🎓', '#26a69a', 'expense', 'baby', -1, 'cat_baby_edu'),
    C('shop', 'Belanja', '🛒', '#f2c94c', 'expense', null, -1, 'cat_shop'),
    C('alfa', 'Alfamart', '🏪', '#e52b2b', 'expense', 'shop', -1, 'cat_alfa'),
    C('indo', 'Indomaret', '🏬', '#f5a623', 'expense', 'shop', -1, 'cat_indo'),
    C('cloth', 'Pakaian & Aksesoris', '👕', '#eec643', 'expense', 'shop', -1, 'cat_cloth'),
    C('online', 'Belanja Online', '🛍️', '#245fd1', 'expense', null, -1, 'cat_online'),
    C('lazada', 'Lazada', '💜', '#2b1d8c', 'expense', 'online', -1, 'cat_lazada'),
    C('shopee', 'Shopee', '🧡', '#ee4d2d', 'expense', 'online', -1, 'cat_shopee'),
    C('tiktok', 'TikTok Shop', '🎵', '#222222', 'expense', 'online', -1, 'cat_tiktok'),
    C('food', 'Makanan & Minuman', '🍱', '#fce5b8', 'expense', null, -1, 'cat_food'),
    C('resto', 'Restoran', '🍽️', '#fbe3b8', 'expense', 'food'),
    C('cafe', 'Kafe', '☕', '#e9d3b5', 'expense', 'food'),
    C('trans', 'Transportasi', '🚆', '#1e5484', 'expense', null, -1, 'cat_trans'),
    C('fuel', 'Bensin', '⛽', '#1e5484', 'expense', 'trans'),
    C('park', 'Parkir', '🅿️', '#1e5484', 'expense', 'trans'),
    C('ojol', 'Taksi Online', '🛵', '#1e5484', 'expense', 'trans'),
    C('bills', 'Tagihan', '🧾', '#162d44', 'expense', null, -1, 'cat_bills'),
    C('elec', 'Listrik', '💡', '#162d44', 'expense', 'bills'),
    C('water', 'Air', '🚰', '#162d44', 'expense', 'bills'),
    C('net', 'Internet', '🌐', '#162d44', 'expense', 'bills'),
    C('phone', 'Pulsa & Paket Data', '📱', '#162d44', 'expense', 'bills'),
    C('invest', 'Investasi', '📈', '#dff0c8', 'expense', null, -1, 'cat_invest'),
    C('fun', 'Hiburan', '🎮', '#6a4fbf', 'expense'),
    C('movie', 'Film', '🎬', '#6a4fbf', 'expense', 'fun'),
    C('health', 'Kesehatan', '💊', '#ffd5dc', 'expense'),
    C('edu', 'Pendidikan', '📚', '#fff0c2', 'expense'),
    C('gift', 'Hadiah & Donasi', '🎁', '#ffd8c2', 'expense'),
    C('family', 'Keluarga', '🏠', '#d7efe1', 'expense'),
    C('insur', 'Asuransi', '🛡️', '#d6e4ff', 'expense'),
    C('other_out', 'Pengeluaran Lainnya', '📦', '#e2e2e2', 'expense'),
    // ===== Pemasukan =====
    C('salary', 'Gaji', '💰', '#d9f3da', 'income', null, 1, 'cat_salary'),
    C('bonus', 'Bonus & THR', '🎉', '#ffe9b3', 'income', null, 1, 'cat_bonus'),
    C('business', 'Bisnis & Usaha', '💼', '#d5ecfb', 'income', null, 1, 'cat_business'),
    C('freelance', 'Freelance', '💻', '#e4dcff', 'income', null, 1, 'cat_freelance'),
    C('dividend', 'Hasil Investasi', '📊', '#dff1c9', 'income', null, 1),
    C('interest', 'Bunga Bank', '🏦', '#d6e4ff', 'income', null, 1),
    C('sell', 'Penjualan', '🏷️', '#ffd8c2', 'income', null, 1),
    C('gift_in', 'Hadiah Diterima', '🎁', '#ffd5dc', 'income', null, 1),
    C('cashback', 'Cashback', '🪙', '#fff0c2', 'income', null, 1),
    C('topup', 'Uang Masuk', '📥', '#cdeefc', 'income', null, 1),
    C('other_in', 'Pemasukan Lainnya', '💵', '#dff1c9', 'income', null, 1),
    // ===== Hutang / Pinjaman =====
    C('debt', 'Hutang', '🤝', '#ffe0b2', 'debt', null, 1),
    C('loan', 'Pinjaman', '💸', '#c8e6c9', 'debt', null, -1),
    C('repay', 'Pelunasan Hutang', '✅', '#ffccbc', 'debt', null, -1),
    C('collect', 'Penagihan Pinjaman', '📬', '#b3e5fc', 'debt', null, 1),
    // ===== Transfer antar dompet =====
    C('transfer_out', 'Transfer Keluar', '🔁', '#d6f5e3', 'transfer', null, -1, 'cat_transfer'),
    C('transfer_in', 'Transfer Masuk', '🔁', '#d6f5e3', 'transfer', null, 1, 'cat_transfer'),
  ];

  const RATES = { IDR: 1, USD: 15850, SGD: 11800, MYR: 3550, EUR: 16700, JPY: 105 };
  const DEFAULT_MEMBERS = [
    { id: 'm1', name: 'Williyanto.adiii', email: 'williyanto.adiii@gmail.com', role: 'Pemilik', color: '#e8e244' },
  ];

  const WALLETS = [
    { id: 'cash', name: 'Dompet Cash', icon: { e: '👛', c: '#36434f', art: 'wallet_cash' }, target: 56000, currency: 'IDR' },
    { id: 'bca', name: 'BCA', icon: { t: 'BCA', c: '#ffffff', fg: '#005baa', art: 'wallet_bca' }, target: 784000.17, currency: 'IDR' },
    { id: 'blu', name: 'Blu BCA Digital', icon: { t: 'blu', c: '#007bc7', fg: '#ffffff', art: 'wallet_blu' }, target: 11018534.97, currency: 'IDR' },
  ];

  const SETTINGS = {
    theme: 'dark',
    lang: 'id',
    moneyStyle: 'full',
    currency: 'IDR',
    dateFormat: 'dd/MM/yyyy',
    weekStart: 1,
    monthStart: 1,
    yearStart: 0,
    future: '1',
    dailyBalance: false,
    excludeOption: true,
    alwaysDetail: true,
    summaryMode: 'inout',
    sound: true,
    reminder: '20:00',
    statusWallet: false,
    passcode: false,
    pinCode: '',
    location: true,
    vibration: true,
    autoSync: false,
    autoPostRecurring: true,
    hideBalance: true,
    rateUpdated: '3 hari yang lalu',
  };

  const pad = (n) => String(n).padStart(2, '0');
  const iso = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;

  function seedTransactions() {
    const now = new Date();
    const today = now.getDate();
    const tx = [];
    let n = 0;
    const add = (date, cat, amount, wallet, note = '', exclude = false, extra = {}) =>
      tx.push({ id: 't' + n++, date, cat, amount, wallet, note, exclude, ...extra, created: Date.now() + n });

    // Bulan lebih awal (-8 s/d -4) agar rekap Tahunan penuh dengan riwayat pemasukan & pengeluaran
    for (let off = -8; off <= -4; off++) {
      const d0 = new Date(now.getFullYear(), now.getMonth() + off, 1);
      const y = d0.getFullYear(), m = d0.getMonth();
      const last = new Date(y, m + 1, 0).getDate();
      const k = Math.abs(off);
      add(iso(y, m, 2), 'food', 480000 + k * 25000, 'cash', 'Makan & minum');
      add(iso(y, m, 5), 'bills', 950000 + k * 20000, 'bca', 'Listrik & internet');
      add(iso(y, m, 9), 'trans', 360000 + k * 15000, 'blu', 'Transportasi');
      add(iso(y, m, 14), 'shop', 780000 + k * 40000, 'bca', 'Belanja bulanan');
      add(iso(y, m, 18), 'invest', 2500000, 'blu', 'Reksa dana');
      add(iso(y, m, 22), 'fun', 540000, 'blu', 'Hiburan');
      if (25 <= last) add(iso(y, m, 25), 'salary', 8200000, 'bca', 'Gaji bulanan');
      if (off === -6) add(iso(y, m, 27), 'bonus', 2000000, 'bca', 'Bonus tengah tahun');
      if (off === -5) add(iso(y, m, 20), 'freelance', 1500000, 'blu', 'Proyek desain');
    }

    // 3 bulan sebelumnya (-3, -2, -1) agar rata-rata 3 bulan pada hari ke-7 = Rp 4.961.233
    // dan akumulasi akhir bulan mencapai ~15,2 M (0 - 16 M pada grafik)
    const pastMonths = [
      {
        off: -3,
        early: [
          [1, 'invest', 3500000, 'blu', 'Reksa dana'],
          [1, 'food', 35000, 'cash', 'Makan siang'],
          [3, 'bills', 1020000, 'bca', 'Tagihan bulanan'],
          [6, 'online', 408699, 'blu', 'Belanja online'],
        ],
        late: [
          [9, 'food', 280000, 'cash', 'Makan & minum'],
          [12, 'shop', 450000, 'bca', 'Keperluan rumah'],
          [15, 'trans', 320000, 'blu', 'Transportasi'],
          [18, 'health', 380000, 'bca', 'Kesehatan'],
          [21, 'fun', 650000, 'blu', 'Hiburan'],
          [24, 'family', 1400000, 'bca', 'Keluarga'],
          [26, 'invest', 3200000, 'blu', 'Investasi bulanan'],
          [28, 'shopee', 1850000, 'blu', 'Shopee'],
          [29, 'cloth', 1700000, 'bca', 'Pakaian'],
        ],
      },
      {
        off: -2,
        early: [
          [1, 'invest', 3500000, 'blu', 'Reksa dana'],
          [1, 'food', 35000, 'cash', 'Sarapan'],
          [3, 'bills', 1020000, 'bca', 'Listrik & internet'],
          [4, 'shop', 405000, 'bca', 'Belanja bulanan'],
        ],
        late: [
          [10, 'food', 310000, 'cash', 'Makan'],
          [13, 'trans', 290000, 'blu', 'Bensin & tol'],
          [16, 'online', 520000, 'blu', 'Lazada'],
          [19, 'edu', 480000, 'bca', 'Kursus'],
          [22, 'gift', 720000, 'bca', 'Hadiah'],
          [25, 'family', 1550000, 'bca', 'Kebutuhan rumah'],
          [27, 'invest', 3000000, 'blu', 'Reksa dana'],
          [28, 'fun', 1600000, 'blu', 'Liburan singkat'],
          [30, 'other_out', 1770000, 'bca', 'Lainnya'],
        ],
      },
      {
        off: -1,
        early: [
          [1, 'invest', 3500000, 'blu', 'Reksa dana'],
          [1, 'food', 30000, 'cash', 'Makan'],
          [2, 'food', 30000, 'cash', 'Makan'],
          [3, 'food', 30000, 'cash', 'Makan'],
          [3, 'bills', 1000000, 'bca', 'Tagihan'],
          [4, 'food', 30000, 'cash', 'Makan'],
          [5, 'food', 30000, 'cash', 'Makan'],
          [5, 'trans', 250000, 'blu', 'Transportasi'],
          [6, 'food', 30000, 'cash', 'Makan'],
          [7, 'food', 30000, 'cash', 'Makan'],
        ],
        late: [
          [10, 'food', 260000, 'cash', 'Makan'],
          [13, 'alfa', 340000, 'bca', 'Alfamart'],
          [16, 'shopee', 610000, 'blu', 'Shopee'],
          [19, 'trans', 380000, 'blu', 'Transportasi'],
          [22, 'family', 1450000, 'bca', 'Keluarga'],
          [25, 'invest', 3100000, 'blu', 'Reksa dana'],
          [27, 'fun', 1900000, 'blu', 'Hiburan'],
          [29, 'other_out', 2200000, 'bca', 'Pengeluaran lain'],
        ],
      },
    ];

    pastMonths.forEach((pm) => {
      const d0 = new Date(now.getFullYear(), now.getMonth() + pm.off, 1);
      const y = d0.getFullYear(), m = d0.getMonth();
      const last = new Date(y, m + 1, 0).getDate();
      pm.early.forEach(([d, c, amt, w, note]) => {
        if (d <= last) add(iso(y, m, d), c, amt, w, note);
      });
      pm.late.forEach(([d, c, amt, w, note]) => {
        if (d <= last) add(iso(y, m, d), c, amt, w, note);
      });
      if (25 <= last) add(iso(y, m, 25), 'salary', 8500000, 'bca', 'Gaji bulanan');
      if (pm.off === -1) {
        add(iso(y, m, 12), 'loan', 500000, 'bca', 'Pinjam modal', false, { person: 'Andi Pratama', dueDate: '2026-12-20' });
        add(iso(y, m, 17), 'debt', 250000, 'cash', 'Talangan makan malam', false, { person: 'Budi Santoso', dueDate: '2026-12-25' });
        add(iso(y, m, 24), 'collect', 200000, 'bca', 'Cicilan 1', false, { person: 'Andi Pratama' });
      }
    });

    // Bulan ini (off = 0) direkonsiliasi persis dengan screenshot
    const cy = now.getFullYear(), cm = now.getMonth();
    const clamp = (d) => Math.max(1, Math.min(today, d));
    const d5 = Math.max(1, today - 2);
    const d6 = Math.max(1, today - 1);

    add(iso(cy, cm, 1), 'topup', 200000, 'cash', '', true);
    add(iso(cy, cm, 1), 'invest', 2000000, 'blu', 'Reksa dana');
    add(iso(cy, cm, 1), 'trans', 100000, 'blu', 'Kartu KRL');
    add(iso(cy, cm, 1), 'food', 20000, 'cash', '');

    add(iso(cy, cm, clamp(2)), 'fuel', 150000, 'blu', 'Pertamax');
    add(iso(cy, cm, clamp(2)), 'bills', 250000, 'bca', 'Tagihan bulanan');
    add(iso(cy, cm, clamp(2)), 'indo', 120000, 'cash', 'Indomaret');
    add(iso(cy, cm, clamp(2)), 'food', 20000, 'cash', '');

    add(iso(cy, cm, clamp(3)), 'elec', 412000, 'bca', 'Token listrik');
    add(iso(cy, cm, clamp(3)), 'net', 350000, 'bca', 'IndiHome');
    add(iso(cy, cm, clamp(3)), 'shopee', 344499, 'blu', 'Shopee');
    add(iso(cy, cm, clamp(3)), 'food', 25000, 'cash', '');

    add(iso(cy, cm, clamp(4)), 'ojol', 132000, 'blu', 'Taksi online');
    add(iso(cy, cm, clamp(4)), 'alfa', 121000, 'cash', 'Alfamart');

    add(iso(cy, cm, d5), 'food', 15000, 'cash', '');
    add(iso(cy, cm, d5), 'food', 10000, 'cash', '');
    add(iso(cy, cm, d5), 'food', 10000, 'cash', '');

    add(iso(cy, cm, d6), 'food', 10000, 'cash', '');

    return tx;
  }

  function defaults() {
    const categories = CATEGORIES.map((c) => ({ ...c, icon: { ...c.icon } }));
    const catMap = Object.fromEntries(categories.map((c) => [c.id, c]));
    const transactions = seedTransactions();

    const wallets = WALLETS.map((w) => {
      const sum = transactions.reduce((s, t) => {
        if (t.wallet !== w.id) return s;
        const sign = catMap[t.cat]?.sign ?? -1;
        return s + sign * t.amount;
      }, 0);
      const init = Math.round((w.target - sum) * 100) / 100;
      return { id: w.id, name: w.name, icon: { ...w.icon }, init, currency: w.currency || 'IDR', members: DEFAULT_MEMBERS.map((m) => ({ ...m })) };
    });

    return {
      v: 2,
      profile: { name: 'Williyanto.adiii', email: 'williyanto.adiii@gmail.com', premium: true },
      settings: { ...SETTINGS },
      rates: { ...RATES },
      cloud: { url: '', apiKey: '', autoSync: false, lastSync: '' },
      wallets,
      categories,
      transactions,
      budgets: [
        { id: 'b1', cat: 'food', amount: 600000 },
        { id: 'b2', cat: 'trans', amount: 500000 },
        { id: 'b3', cat: 'shop', amount: 500000 },
      ],
      goals: [
        { id: 'g1', name: 'Dana Darurat', emoji: '🛡️', target: 20000000, saved: 6500000, deadline: '2027-06-30' },
        { id: 'g2', name: 'Liburan Jepang', emoji: '🗾', target: 15000000, saved: 3000000, deadline: '2027-12-01' },
      ],
      events: [
        { id: 'ev1', name: 'Liburan Akhir Tahun', emoji: '🏖️', endDate: '2026-12-31' },
      ],
      recurring: [
        { id: 'rc1', cat: 'net', wallet: 'bca', amount: 350000, freq: 'Bulanan', nextDate: '2027-01-03', note: 'IndiHome Fiber', auto: true },
        { id: 'rc2', cat: 'invest', wallet: 'blu', amount: 2000000, freq: 'Bulanan', nextDate: '2027-01-01', note: 'Auto-invest Reksa Dana', auto: true },
      ],
      bills: [
        { id: 'bl1', cat: 'elec', wallet: 'bca', amount: 412000, dueDay: 20, name: 'Listrik PLN' },
        { id: 'bl2', cat: 'phone', wallet: 'blu', amount: 100000, dueDay: 15, name: 'Paket Data Bulanan' },
      ],
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        const def = defaults();
        d.settings = { ...SETTINGS, ...(d.settings || {}) };
        d.rates = { ...RATES, ...(d.rates || {}) };
        d.cloud = { ...def.cloud, ...(d.cloud || {}) };
        d.events = d.events || def.events;
        d.recurring = (d.recurring || def.recurring).map((rc) => ({ ...rc, auto: rc.auto !== false }));
        d.bills = d.bills || def.bills;
        d.goals = d.goals || def.goals;
        d.wallets = (d.wallets || def.wallets).map((w) => ({
          ...w,
          currency: w.currency || 'IDR',
          members: Array.isArray(w.members) && w.members.length ? w.members : DEFAULT_MEMBERS.map((m) => ({ ...m })),
        }));
        // Gabungkan kategori baru yang belum ada pada data tersimpan
        const existingIds = new Set((d.categories || []).map((c) => c.id));
        d.categories = [...(d.categories || [])];
        CATEGORIES.forEach((c) => {
          if (!existingIds.has(c.id)) d.categories.push({ ...c, icon: { ...c.icon } });
          else {
            const cur = d.categories.find((x) => x.id === c.id);
            if (cur && c.icon.art && !cur.icon.art) cur.icon = { ...cur.icon, art: c.icon.art };
          }
        });
        return d;
      }
    } catch (e) { console.warn(e); }
    const d = defaults();
    save(d);
    return d;
  }
  function save(d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { console.warn(e); }
  }
  function reset() {
    try { localStorage.removeItem(KEY); } catch (e) { console.warn(e); }
    return load();
  }

  window.DB = { load, save, reset, defaults };
})();
