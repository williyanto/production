/**
 * SERVIS.IN v4.0 — Aplikasi Perawatan Kendaraan
 * Fitur:
 * - Ringkasan Padat & Rapi + Kartu Prioritas Minggu Ini
 * - Multi-Kendaraan & Template Per Model Kendaraan
 * - Pengingat Oli, Servis, Sparepart (Odometer vs Waktu - Mana Tercapai Dulu)
 * - Pencarian Riwayat + Filter Kategori, Rentang Waktu & Urutan Biaya
 * - Statistik Odometer & Grafik Biaya Tahunan
 * - Pengingat Dokumen (STNK, Plat, SIM, Asuransi)
 * - Sinkronisasi Antar Perangkat (File Cloud & Kode Sinkron) + Backup/Restore
 * - Layar Sambutan Pengguna Baru, Dialog Konfirmasi + Undo, Input Ribuan Otomatis, Swipe & Pull-to-Refresh
 * Author: Williyanto Adi 2026
 */
(function () {
  'use strict';

  // Bersihkan Service Worker & cache lama agar browser mobile langsung memuat versi terbaru
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then((regs) => {
      regs.forEach((r) => r.unregister());
    }).catch(() => {});
  }

  const STORE_KEY = 'servis_in_store_v4';
  const V3_KEY = 'servis_in_store_v3';
  const OLD_KEY = 'servis_in_app_state_v2026';
  const ACCOUNTS_KEY = 'servis_in_accounts_v1';
  const ACTIVE_ACC_KEY = 'servis_in_active_account_id';
  const NOTIF_DATE_KEY = 'servis_in_last_notif_date';

  const APP_VERSION = '2.0.4';
  const APP_UPDATED_DATE = '22 Desember 2026';
  const GITHUB_RELEASES_API = 'https://api.github.com/repos/williyanto/Servis.In/releases/latest';
  const GITHUB_RELEASES_WEB = 'https://github.com/williyanto/Servis.In/releases';

  const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const MONTHS_S = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  const CAT = {
    oli:       { label: 'Oli',       icon: 'droplet', color: '#C87A0A' },
    servis:    { label: 'Servis',    icon: 'wrench',  color: '#4F6EF7' },
    sparepart: { label: 'Sparepart', icon: 'cog',     color: '#168A5B' },
    lainnya:   { label: 'Lainnya',   icon: 'receipt', color: '#64748B' }
  };

  const DOC_TYPES = {
    stnk:     { label: 'Pajak tahunan (STNK)', icon: 'file',   renew: 12 },
    plat:     { label: 'Ganti plat 5 tahunan', icon: 'car',    renew: 60 },
    sim:      { label: 'SIM',                  icon: 'id',     renew: 60 },
    asuransi: { label: 'Asuransi',             icon: 'shield', renew: 12 },
    lainnya:  { label: 'Dokumen lain',         icon: 'file',   renew: 12 }
  };

  // Template Per Model Kendaraan Populer di Indonesia
  const MODEL_TEMPLATES = [
    {
      id: 'vario-pcx',
      label: 'Honda Vario 160 · PCX 160 · ADV 160 (6-Digit)',
      type: 'Skutik (Skuter Matik)',
      defaultName: 'Honda Vario 160',
      odoLimit: 1000000,
      items: [
        { category: 'oli', name: 'Oli Mesin Matic', intervalKm: 2500, intervalMonths: 2, estCost: 75000, notes: 'SPX2 / MPX2 10W-30 (0.8L)' },
        { category: 'oli', name: 'Oli Gardan / Transmisi', intervalKm: 5000, intervalMonths: 4, estCost: 25000, notes: 'Gear Oil 120ml' },
        { category: 'servis', name: 'Servis Berkala & Pembersihan CVT', intervalKm: 4000, intervalMonths: 3, estCost: 95000, notes: 'Injeksi, Throttle Body & CVT' },
        { category: 'sparepart', name: 'Kampas Rem Depan / Belakang', intervalKm: 8000, intervalMonths: 6, estCost: 85000, notes: 'Cek ketebalan kampas' },
        { category: 'sparepart', name: 'Filter Udara', intervalKm: 12000, intervalMonths: 10, estCost: 65000, notes: 'Elemen filter kertas' },
        { category: 'sparepart', name: 'Busi', intervalKm: 12000, intervalMonths: 12, estCost: 95000, notes: 'NGK LMAR8L-9' },
        { category: 'sparepart', name: 'V-Belt & Roller Set', intervalKm: 24000, intervalMonths: 20, estCost: 265000, notes: 'Paket V-Belt + Roller' },
        { category: 'oli', name: 'Air Radiator (Coolant)', intervalKm: 12000, intervalMonths: 12, estCost: 45000, notes: 'Pre-mixed Coolant' }
      ]
    },
    {
      id: 'vario-old',
      label: 'Honda Vario 110/125/150 Lama (5-Digit 99.999,9)',
      type: 'Skutik (Skuter Matik)',
      defaultName: 'Honda Vario 125',
      odoLimit: 100000,
      items: [
        { category: 'oli', name: 'Oli Mesin Matic', intervalKm: 2500, intervalMonths: 2, estCost: 70000, notes: 'MPX2 / SPX2 10W-30 (0.8L)' },
        { category: 'oli', name: 'Oli Gardan / Transmisi', intervalKm: 5000, intervalMonths: 4, estCost: 22000, notes: 'Gear Oil 120ml' },
        { category: 'servis', name: 'Servis Berkala & CVT', intervalKm: 4000, intervalMonths: 3, estCost: 85000, notes: 'Injeksi & CVT' },
        { category: 'sparepart', name: 'Kampas Rem Depan / Belakang', intervalKm: 8000, intervalMonths: 6, estCost: 75000, notes: '' },
        { category: 'sparepart', name: 'Filter Udara & Busi', intervalKm: 12000, intervalMonths: 10, estCost: 80000, notes: '' },
        { category: 'sparepart', name: 'V-Belt & Roller Set', intervalKm: 24000, intervalMonths: 20, estCost: 240000, notes: '' }
      ]
    },
    {
      id: 'beat-scoopy',
      label: 'Honda BeAT · Scoopy · Genio (5-Digit)',
      type: 'Skutik (Skuter Matik)',
      defaultName: 'Honda BeAT',
      odoLimit: 100000,
      items: [
        { category: 'oli', name: 'Oli Mesin Matic (BeAT/Scoopy)', intervalKm: 2500, intervalMonths: 2, estCost: 65000, notes: 'MPX2 10W-30 (0.65L)' },
        { category: 'oli', name: 'Oli Gardan / Transmisi', intervalKm: 5000, intervalMonths: 4, estCost: 22000, notes: 'Gear Oil 120ml' },
        { category: 'servis', name: 'Servis Berkala & CVT', intervalKm: 4000, intervalMonths: 3, estCost: 80000, notes: 'Cek CVT & Injeksi PGM-FI' },
        { category: 'sparepart', name: 'Kampas Rem Depan & Belakang', intervalKm: 8000, intervalMonths: 6, estCost: 65000, notes: '' },
        { category: 'sparepart', name: 'Filter Udara', intervalKm: 12000, intervalMonths: 10, estCost: 55000, notes: '' },
        { category: 'sparepart', name: 'Busi Standar / Iridium', intervalKm: 10000, intervalMonths: 10, estCost: 45000, notes: '' },
        { category: 'sparepart', name: 'V-Belt & Roller Set eSAF', intervalKm: 24000, intervalMonths: 20, estCost: 210000, notes: '' }
      ]
    },
    {
      id: 'nmax-aerox',
      label: 'Yamaha NMAX · Aerox · Lexi · Grand Filano (6-Digit)',
      type: 'Skutik (Skuter Matik)',
      defaultName: 'Yamaha NMAX 155',
      odoLimit: 1000000,
      items: [
        { category: 'oli', name: 'Oli Mesin Yamalube', intervalKm: 2500, intervalMonths: 2, estCost: 82000, notes: 'Power Matic / Super Matic (0.9L)' },
        { category: 'oli', name: 'Oli Gardan', intervalKm: 5000, intervalMonths: 4, estCost: 25000, notes: '150ml' },
        { category: 'servis', name: 'Servis Injeksi & CVT', intervalKm: 4000, intervalMonths: 3, estCost: 100000, notes: 'Greasing CVT & cek YECVT/Roller' },
        { category: 'sparepart', name: 'Kampas Rem Cakram', intervalKm: 8000, intervalMonths: 6, estCost: 85000, notes: 'Depan & Belakang' },
        { category: 'sparepart', name: 'Filter Udara & Busi', intervalKm: 12000, intervalMonths: 10, estCost: 90000, notes: '' },
        { category: 'sparepart', name: 'V-Belt & Roller Set', intervalKm: 20000, intervalMonths: 18, estCost: 255000, notes: '' },
        { category: 'oli', name: 'Yamacoolant Radiator', intervalKm: 12000, intervalMonths: 12, estCost: 50000, notes: '' }
      ]
    },
    {
      id: 'motor-sport-bebek',
      label: 'Motor Sport 150–250cc (CB150R · R15 · CBR · ZX25R)',
      type: 'Sport (Naked & Fairing)',
      defaultName: 'Honda CB150R',
      odoLimit: 1000000,
      items: [
        { category: 'oli', name: 'Oli Mesin Sport', intervalKm: 2500, intervalMonths: 2, estCost: 110000, notes: 'Full Synthetic 10W-40 / 10W-50 (1.0L - 1.5L)' },
        { category: 'servis', name: 'Servis Injeksi & Pelumasan Rantai', intervalKm: 3000, intervalMonths: 3, estCost: 95000, notes: 'Setel ketegangan rantai & klep' },
        { category: 'sparepart', name: 'Kampas Rem Depan / Belakang', intervalKm: 8000, intervalMonths: 6, estCost: 95000, notes: '' },
        { category: 'sparepart', name: 'Gear Set & Rantai Roda', intervalKm: 20000, intervalMonths: 18, estCost: 340000, notes: 'Paket Gear Depan, Belakang & Rantai' },
        { category: 'sparepart', name: 'Filter Udara & Busi Iridium', intervalKm: 12000, intervalMonths: 12, estCost: 135000, notes: '' },
        { category: 'oli', name: 'Air Radiator (Coolant)', intervalKm: 12000, intervalMonths: 12, estCost: 55000, notes: '' }
      ]
    },
    {
      id: 'motor-bebek',
      label: 'Motor Bebek (Supra X · Revo · Jupiter · MX King)',
      type: 'Bebek (Moped / Underbone)',
      defaultName: 'Honda Supra X 125',
      odoLimit: 100000,
      items: [
        { category: 'oli', name: 'Oli Mesin Bebek', intervalKm: 2500, intervalMonths: 2, estCost: 65000, notes: 'SAE 10W-30 / 10W-40 (0.8L)' },
        { category: 'servis', name: 'Servis & Setel Rantai', intervalKm: 3000, intervalMonths: 3, estCost: 70000, notes: '' },
        { category: 'sparepart', name: 'Kampas Rem Depan / Belakang', intervalKm: 8000, intervalMonths: 6, estCost: 60000, notes: '' },
        { category: 'sparepart', name: 'Gear Set & Rantai', intervalKm: 18000, intervalMonths: 16, estCost: 220000, notes: '' },
        { category: 'sparepart', name: 'Filter Udara & Busi', intervalKm: 12000, intervalMonths: 12, estCost: 75000, notes: '' }
      ]
    },
    {
      id: 'mpv-avanza-xpander',
      label: 'MPV / LMPV (Avanza · Xpander · Grand Livina · Ertiga · Stargazer)',
      type: 'MPV/LMPV (Multi/Low Purpose Vehicle)',
      defaultName: 'Toyota Avanza Veloz',
      odoLimit: 1000000,
      items: [
        { category: 'oli', name: 'Oli Mesin & Filter Oli', intervalKm: 10000, intervalMonths: 6, estCost: 650000, notes: 'Full Synthetic 0W-20 / 5W-30 (4L) + Filter' },
        { category: 'servis', name: 'Servis Berkala & Tune Up', intervalKm: 10000, intervalMonths: 6, estCost: 550000, notes: 'Bersihkan rem 4 roda, throttle body & scanner' },
        { category: 'servis', name: 'Spooring, Balancing & Rotasi Ban', intervalKm: 10000, intervalMonths: 6, estCost: 250000, notes: 'Rotasi silang 4 roda' },
        { category: 'oli', name: 'Oli Transmisi (Matic / CVT / Manual)', intervalKm: 40000, intervalMonths: 24, estCost: 750000, notes: 'ATF / CVTF FE' },
        { category: 'sparepart', name: 'Filter Udara & Filter Kabin AC', intervalKm: 20000, intervalMonths: 12, estCost: 280000, notes: 'Jaga sirkulasi AC tetap bersih' },
        { category: 'sparepart', name: 'Kampas Rem (Brake Pad)', intervalKm: 30000, intervalMonths: 18, estCost: 480000, notes: '' },
        { category: 'oli', name: 'Minyak Rem & Air Radiator', intervalKm: 40000, intervalMonths: 24, estCost: 320000, notes: 'DOT 3/4 & Long Life Coolant' }
      ]
    },
    {
      id: 'suv-diesel-innova-fortuner',
      label: 'SUV / MPV Diesel (Innova · Fortuner · Pajero Sport)',
      type: 'SUV (Sport Utility Vehicle)',
      defaultName: 'Toyota Fortuner',
      odoLimit: 1000000,
      items: [
        { category: 'oli', name: 'Oli Mesin Diesel & Filter Oli', intervalKm: 10000, intervalMonths: 6, estCost: 950000, notes: '5W-30 / 10W-30 API CI-4/CK-4 (6-7L) + Filter' },
        { category: 'sparepart', name: 'Filter Solar (Fuel Filter)', intervalKm: 20000, intervalMonths: 12, estCost: 350000, notes: 'Wajib rutin untuk injektor common-rail' },
        { category: 'servis', name: 'Servis Berkala & Purging Diesel', intervalKm: 20000, intervalMonths: 12, estCost: 650000, notes: 'Pembersihan EGR, intercooler & rem' },
        { category: 'servis', name: 'Spooring, Balancing & Rotasi Ban', intervalKm: 10000, intervalMonths: 6, estCost: 300000, notes: '' },
        { category: 'oli', name: 'Oli Transmisi ATF & Oli Gardan', intervalKm: 40000, intervalMonths: 24, estCost: 1100000, notes: 'ATF WS + Differential Oil' },
        { category: 'sparepart', name: 'Filter Udara & Filter Kabin AC', intervalKm: 20000, intervalMonths: 12, estCost: 340000, notes: '' },
        { category: 'sparepart', name: 'Kampas Rem Depan & Belakang', intervalKm: 30000, intervalMonths: 18, estCost: 650000, notes: '' }
      ]
    },
    {
      id: 'suv-compact-hrv-creta',
      label: 'Crossover / CUV (HR-V · Creta · Raize · Rocky · WR-V)',
      type: 'Crossover (CUV)',
      defaultName: 'Honda HR-V',
      odoLimit: 1000000,
      items: [
        { category: 'oli', name: 'Oli Mesin & Filter Oli', intervalKm: 10000, intervalMonths: 6, estCost: 700000, notes: '0W-20 Full Synthetic (4L)' },
        { category: 'servis', name: 'Servis Berkala & Cek Rem', intervalKm: 10000, intervalMonths: 6, estCost: 500000, notes: 'Cek EPB & sensor ADAS' },
        { category: 'servis', name: 'Spooring & Balancing', intervalKm: 10000, intervalMonths: 6, estCost: 250000, notes: '' },
        { category: 'oli', name: 'Oli Transmisi CVT / IVT', intervalKm: 40000, intervalMonths: 24, estCost: 850000, notes: 'HCF-2 / SP-CVT1' },
        { category: 'sparepart', name: 'Filter Kabin AC & Filter Udara', intervalKm: 20000, intervalMonths: 12, estCost: 320000, notes: '' },
        { category: 'sparepart', name: 'Busi Iridium', intervalKm: 40000, intervalMonths: 36, estCost: 600000, notes: '' }
      ]
    },
    {
      id: 'city-brio-hatchback',
      label: 'LCGC / City Car / Hatchback (Brio · Agya · Ayla · Jazz · Yaris)',
      type: 'LCGC (Low Cost Green Car)',
      defaultName: 'Honda Brio Satya',
      odoLimit: 1000000,
      items: [
        { category: 'oli', name: 'Oli Mesin & Filter Oli', intervalKm: 10000, intervalMonths: 6, estCost: 580000, notes: '0W-20 (3.5L - 4L) + Filter Oli' },
        { category: 'servis', name: 'Servis Berkala & Cek Rem', intervalKm: 10000, intervalMonths: 6, estCost: 450000, notes: '' },
        { category: 'servis', name: 'Spooring & Balancing', intervalKm: 10000, intervalMonths: 6, estCost: 220000, notes: '' },
        { category: 'oli', name: 'Oli Transmisi CVTF / MTF', intervalKm: 40000, intervalMonths: 24, estCost: 650000, notes: '' },
        { category: 'sparepart', name: 'Filter AC & Filter Udara', intervalKm: 20000, intervalMonths: 12, estCost: 240000, notes: '' }
      ]
    },
    {
      id: 'sedan-civic-mazda',
      label: 'Sedan / Coupe / Wagon (Civic · City · Accord · Mazda 3 · Altis)',
      type: 'Sedan',
      defaultName: 'Honda Civic',
      odoLimit: 1000000,
      items: [
        { category: 'oli', name: 'Oli Mesin & Filter Oli', intervalKm: 10000, intervalMonths: 6, estCost: 850000, notes: '0W-20 / 5W-30 Full Synthetic' },
        { category: 'servis', name: 'Servis Berkala & Tune Up', intervalKm: 10000, intervalMonths: 6, estCost: 600000, notes: 'Cek rem 4 roda & sistem pendingin' },
        { category: 'servis', name: 'Spooring, Balancing & Rotasi Ban', intervalKm: 10000, intervalMonths: 6, estCost: 280000, notes: '' },
        { category: 'oli', name: 'Oli Transmisi ATF / CVT', intervalKm: 40000, intervalMonths: 24, estCost: 900000, notes: '' },
        { category: 'sparepart', name: 'Filter Udara & Filter Kabin', intervalKm: 20000, intervalMonths: 12, estCost: 350000, notes: '' },
        { category: 'sparepart', name: 'Busi Iridium / Laser', intervalKm: 40000, intervalMonths: 36, estCost: 750000, notes: '' }
      ]
    },
    {
      id: 'pickup-niaga',
      label: 'Pick-up & Niaga (L300 · Gran Max · Carry · Traga · Hilux)',
      type: 'Pick-up & Niaga',
      defaultName: 'Daihatsu Gran Max Pick-up',
      odoLimit: 1000000,
      items: [
        { category: 'oli', name: 'Oli Mesin & Filter Oli', intervalKm: 5000, intervalMonths: 3, estCost: 420000, notes: 'Interval lebih rapat untuk kendaraan niaga' },
        { category: 'servis', name: 'Servis Rem, Kopling & Kaki-kaki', intervalKm: 10000, intervalMonths: 6, estCost: 450000, notes: 'Cek per daun, ball joint & tie rod' },
        { category: 'oli', name: 'Oli Gardan & Oli Transmisi', intervalKm: 20000, intervalMonths: 12, estCost: 380000, notes: 'SAE 90 / 80W-90' },
        { category: 'sparepart', name: 'Filter Udara & Filter Bahan Bakar', intervalKm: 15000, intervalMonths: 9, estCost: 220000, notes: '' },
        { category: 'sparepart', name: 'Kampas Rem & Kampas Kopling (Cek)', intervalKm: 25000, intervalMonths: 12, estCost: 550000, notes: '' }
      ]
    },
    {
      id: 'ev-electric',
      label: 'Mobil Listrik / EV (Air EV · Binguo · Ioniq 5 · BYD)',
      type: 'Kendaraan Listrik (EV)',
      defaultName: 'Wuling Air EV',
      odoLimit: 1000000,
      items: [
        { category: 'servis', name: 'Inspeksi Sistem Baterai & Motor Listrik', intervalKm: 10000, intervalMonths: 6, estCost: 300000, notes: 'Cek SOH baterai, konektor HV & firmware' },
        { category: 'oli', name: 'Oli Gardan / Reduction Gear EV', intervalKm: 20000, intervalMonths: 12, estCost: 280000, notes: '' },
        { category: 'sparepart', name: 'Filter Kabin AC', intervalKm: 15000, intervalMonths: 12, estCost: 150000, notes: '' },
        { category: 'servis', name: 'Rotasi Ban, Balancing & Cek Rem', intervalKm: 10000, intervalMonths: 6, estCost: 200000, notes: '' }
      ]
    },
    {
      id: 'ev-motor',
      label: 'Motor Listrik (ALVA · Polytron Fox-R · Gesits · Yadea)',
      type: 'Motor Listrik (EV)',
      defaultName: 'Polytron Fox-R',
      odoLimit: 1000000,
      items: [
        { category: 'servis', name: 'Inspeksi Baterai, Controller & Konektor', intervalKm: 5000, intervalMonths: 6, estCost: 120000, notes: 'Cek soket pengisian & kesehatan sel' },
        { category: 'sparepart', name: 'Kampas Rem Depan & Belakang', intervalKm: 8000, intervalMonths: 6, estCost: 85000, notes: '' },
        { category: 'servis', name: 'Cek Ban, Bearing Roda & Suspensi', intervalKm: 5000, intervalMonths: 6, estCost: 75000, notes: '' }
      ]
    }
  ];

  const $ = (id) => document.getElementById(id);
  const ic = (name) => `<svg class="ic"><use href="#i-${name}"/></svg>`;
  const vehicleIcon = (type) => ic(getVehicleCategoryGroup(type) === 'motor' ? 'bike' : 'car');

  // ---------------- Date & Format Helpers ----------------
  function fmtISO(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  const today = () => fmtISO(new Date());
  function parseISO(s) {
    if (!s) return new Date();
    const p = s.split('-').map(Number);
    return new Date(p[0], (p[1] || 1) - 1, p[2] || 1);
  }
  function addDays(s, n) { const d = parseISO(s); d.setDate(d.getDate() + Math.round(n)); return fmtISO(d); }
  function addMonths(s, m) {
    const d = parseISO(s);
    const w = Math.floor(m);
    d.setMonth(d.getMonth() + w);
    const extra = Math.round((m - w) * 30);
    if (extra > 0) d.setDate(d.getDate() + extra);
    return fmtISO(d);
  }
  function daysBetween(a, b) { return Math.round((parseISO(b) - parseISO(a)) / 86400000); }
  function fmtDate(s) { if (!s) return '-'; const d = parseISO(s); return `${d.getDate()} ${MONTHS_S[d.getMonth()]} ${d.getFullYear()}`; }
  function fmtDateShort(s) { if (!s) return '-'; const d = parseISO(s); return `${d.getDate()} ${MONTHS_S[d.getMonth()]}`; }
  const num = (n) => Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const rp = (n) => 'Rp ' + num(n);
  const ODO_ROLLOVER_LIMIT = 100000;
  function odoNum(n) {
    const rounded = Math.round((Number(n) || 0) * 10) / 10;
    const neg = rounded < 0 ? '-' : '';
    const abs = Math.abs(rounded);
    const intPart = Math.floor(abs + 1e-9);
    const decDigit = Math.round((abs - intPart) * 10);
    const intStr = intPart.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return decDigit > 0 ? `${neg}${intStr},${decDigit}` : `${neg}${intStr}`;
  }
  function defaultOdoLimitForVehicle(type, templateId) {
    const tpl = templateId && templateId !== 'none' ? getTemplateById(templateId) : null;
    if (tpl && Number(tpl.odoLimit) > 0) return Number(tpl.odoLimit);
    const grp = getVehicleCategoryGroup(type);
    if (grp === 'mobil' || grp === 'ev') return 1000000;
    if (/Sport|Cruiser|Adventure|Touring|Motor Listrik/i.test(type || '')) return 1000000;
    return 100000;
  }
  function getOdoRolloverLimit(p = state && state.profile) {
    return (p && Number(p.odoRolloverLimit) > 0)
      ? Number(p.odoRolloverLimit)
      : defaultOdoLimitForVehicle(p && p.type, p && p.templateId);
  }
  function formatOdoLimitLabel(limit) {
    const l = Number(limit) || 100000;
    if (l === 100000) return '99.999,9';
    if (l === 1000000) return '999.999';
    return odoNum(l);
  }
  function getOdoRolloverCount(totalOdo, limit = getOdoRolloverLimit()) {
    const lim = Math.max(1000, Number(limit) || ODO_ROLLOVER_LIMIT);
    return Math.max(0, Math.floor(((Number(totalOdo) || 0) + 1e-9) / lim));
  }
  function getOdoMeterValue(totalOdo, limit = getOdoRolloverLimit()) {
    const lim = Math.max(1000, Number(limit) || ODO_ROLLOVER_LIMIT);
    const v = Math.max(0, Number(totalOdo) || 0);
    return Math.round((v % lim) * 10) / 10;
  }
  function getOdoDisplayMode(p = state && state.profile) {
    return p && p.odoDisplayMode === 'continue' ? 'continue' : 'reset';
  }
  function formatOdoDisplay(totalOdo, p = state && state.profile) {
    if (getOdoDisplayMode(p) === 'continue') return odoNum(totalOdo);
    return odoNum(getOdoMeterValue(totalOdo, getOdoRolloverLimit(p)));
  }
  function odoRolloverBadgeHtml(totalOdo, p = state && state.profile) {
    const r = getOdoRolloverCount(totalOdo, getOdoRolloverLimit(p));
    return r > 0 ? `<span class="odo-rollover-pill" title="Putaran odometer ke-${r}">-${r}-</span>` : '';
  }
  function odoInputDisplayVal(totalOdo, p = state && state.profile) {
    if (getOdoDisplayMode(p) === 'continue') return Math.round((Number(totalOdo) || 0) * 10) / 10;
    return getOdoMeterValue(totalOdo, getOdoRolloverLimit(p));
  }
  function resolveOdoInput(rawVal, rolloverCount = 0, p = state && state.profile) {
    const v = Math.max(0, Math.round((Number(rawVal) || 0) * 10) / 10);
    if (getOdoDisplayMode(p) === 'continue') return v;
    const lim = getOdoRolloverLimit(p);
    const roll = Math.max(0, Number(rolloverCount) || 0);
    if (roll > 0 && v < lim) return Math.round(((roll * lim) + v) * 10) / 10;
    return v;
  }
  function setRolloverTabs(groupId, val) {
    const group = $(groupId);
    if (!group) return;
    const target = String(Math.min(3, Math.max(0, Number(val) || 0)));
    group.querySelectorAll('.mini-tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.rollover === target);
    });
  }
  function getSelectedVehicleType(selectId, customInputId) {
    const sel = $(selectId);
    if (!sel) return 'Motor Matic';
    if (sel.value === '__custom__') {
      const custom = $(customInputId) ? $(customInputId).value.trim() : '';
      return custom || 'Kendaraan Kustom';
    }
    return sel.value;
  }
  function setVehicleTypeSelect(selectId, customInputId, typeValue) {
    const sel = $(selectId);
    const customEl = $(customInputId);
    if (!sel) return;
    const val = String(typeValue || 'Skutik (Skuter Matik)');
    const hasOpt = [...sel.options].some((o) => o.value === val && o.value !== '__custom__');
    if (hasOpt) {
      sel.value = val;
      if (customEl) { customEl.hidden = true; customEl.classList.add('hidden'); }
    } else {
      sel.value = '__custom__';
      if (customEl) {
        customEl.hidden = false;
        customEl.classList.remove('hidden');
        customEl.value = val;
      }
    }
  }
  function syncCustomTypeVisibility(selectId, customInputId) {
    const sel = $(selectId);
    const customEl = $(customInputId);
    if (!sel || !customEl) return;
    const isCustom = sel.value === '__custom__';
    customEl.hidden = !isCustom;
    customEl.classList.toggle('hidden', !isCustom);
    if (isCustom && !customEl.value.trim()) customEl.focus();
  }
  function compactRp(n) {
    const v = Math.round(Number(n) || 0);
    if (!v) return '0';
    if (v >= 1000000) return (v / 1000000).toFixed(1).replace('.0', '') + 'jt';
    if (v >= 1000) return Math.round(v / 1000) + 'rb';
    return String(v);
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  const makeId = (p) => `${p}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

  // ---------------- Live Thousand Separator Inputs (UI/UX #3) ----------------
  const DECIMAL_ODO_INPUT_IDS = [
    'modal-input-odo', 'rem-last-odo', 'comp-odo', 'exp-odo', 'input-current-odo', 'nv-odo', 'wl-odo'
  ];
  const INTEGER_INPUT_IDS = [
    'rem-interval-km', 'rem-est-cost', 'comp-cost', 'exp-cost',
    'input-odo-limit-custom', 'wl-odo-limit-custom', 'nv-odo-limit-custom'
  ];
  const NUMERIC_INPUT_IDS = [...DECIMAL_ODO_INPUT_IDS, ...INTEGER_INPUT_IDS];

  function parseFormattedNum(val, allowDecimal = false) {
    if (val == null) return 0;
    const s = String(val).trim();
    if (!s) return 0;
    if (allowDecimal) {
      const commaIdx = s.indexOf(',');
      if (commaIdx !== -1) {
        const intDigits = s.slice(0, commaIdx).replace(/[^\d]/g, '');
        const decDigits = s.slice(commaIdx + 1).replace(/[^\d]/g, '').slice(0, 1);
        const combined = (intDigits || '0') + (decDigits ? '.' + decDigits : '');
        return Math.round((Number(combined) || 0) * 10) / 10;
      }
      if (/^\d+\.\d{1,2}$/.test(s)) {
        return Math.round((Number(s) || 0) * 10) / 10;
      }
    }
    const digits = s.replace(/[^\d]/g, '');
    return digits ? Number(digits) : 0;
  }

  function getNumInput(id) {
    const el = $(id);
    return el ? parseFormattedNum(el.value, DECIMAL_ODO_INPUT_IDS.includes(id)) : 0;
  }

  function setNumInput(id, val) {
    const el = $(id);
    if (!el) return;
    if (DECIMAL_ODO_INPUT_IDS.includes(id)) {
      const n = Math.round((Number(val) || 0) * 10) / 10;
      el.value = n === 0 && el.value === '' ? '' : odoNum(n);
    } else {
      const n = Math.round(Number(val) || 0);
      el.value = n === 0 && el.value === '' ? '' : num(n);
    }
  }

  function formatPlateNumber(raw, allowTrailingSpace = false, hadTrailingSpace = false) {
    if (raw == null) return '';
    const trimmed = String(raw).trim();
    if (!trimmed) return '';
    if (trimmed === '-') return '-';

    const upper = String(raw).toUpperCase();
    let prefix = '';
    let middle = '';
    let suffix = '';
    let stage = 0; // 0: huruf awal (1-2), 1: angka tengah (1-4), 2: huruf akhir (1-3)

    for (let i = 0; i < upper.length; i++) {
      const ch = upper[i];
      if (ch === ' ') {
        if (stage === 0 && prefix.length > 0) stage = 1;
        else if (stage === 1 && middle.length > 0) stage = 2;
        continue;
      }
      const isLetter = ch >= 'A' && ch <= 'Z';
      const isDigit = ch >= '0' && ch <= '9';
      if (stage === 0) {
        if (isLetter) {
          if (prefix.length < 2) prefix += ch;
        } else if (isDigit && prefix.length > 0) {
          stage = 1;
          middle += ch;
        }
      } else if (stage === 1) {
        if (isDigit) {
          if (middle.length < 4) middle += ch;
        } else if (isLetter && middle.length > 0) {
          stage = 2;
          suffix += ch;
        }
      } else {
        if (isLetter && suffix.length < 3) suffix += ch;
      }
    }

    if (!prefix) return '';
    if (!middle && !suffix) {
      return (allowTrailingSpace && hadTrailingSpace) ? `${prefix} ` : prefix;
    }
    if (!suffix) {
      return (allowTrailingSpace && hadTrailingSpace) ? `${prefix} ${middle} ` : `${prefix} ${middle}`;
    }
    return `${prefix} ${middle} ${suffix}`;
  }

  function setupPlateInputs() {
    ['wl-plate', 'nv-plate', 'input-plate-number'].forEach((id) => {
      const el = $(id);
      if (!el) return;
      el.addEventListener('input', (e) => {
        const isDeleting = e && typeof e.inputType === 'string' && e.inputType.startsWith('delete');
        const val = el.value;
        el.value = formatPlateNumber(val, !isDeleting, val.endsWith(' '));
      });
    });
  }

  function setupFormattedNumericInputs() {
    NUMERIC_INPUT_IDS.forEach((id) => {
      const el = $(id);
      if (!el) return;
      const isDecimal = DECIMAL_ODO_INPUT_IDS.includes(id);
      el.setAttribute('type', 'text');
      el.setAttribute('inputmode', isDecimal ? 'decimal' : 'numeric');
      el.addEventListener('input', () => {
        if (isDecimal) {
          const s = String(el.value || '');
          const commaIdx = s.indexOf(',');
          if (commaIdx !== -1) {
            const intDigits = s.slice(0, commaIdx).replace(/[^\d]/g, '');
            const decDigits = s.slice(commaIdx + 1).replace(/[^\d]/g, '').slice(0, 1);
            const intFormatted = intDigits ? num(Number(intDigits)) : '0';
            el.value = `${intFormatted},${decDigits}`;
          } else {
            const digits = s.replace(/[^\d]/g, '');
            el.value = digits ? num(Number(digits)) : '';
          }
        } else {
          const raw = el.value.replace(/[^\d]/g, '');
          el.value = raw ? num(Number(raw)) : '';
        }
      });
    });
  }

  // ---------------- Templates Helper ----------------
  let store = null;
  function getCustomTemplates() {
    if (!store || !Array.isArray(store.customTemplates)) return [];
    return store.customTemplates;
  }

  function getAllTemplates() {
    return [...getCustomTemplates(), ...MODEL_TEMPLATES];
  }

  function getTemplateById(id) {
    return getAllTemplates().find((m) => m.id === id) || null;
  }

  function buildRemindersFromTemplate(templateId, currentOdo) {
    const t = today();
    const tpl = getTemplateById(templateId) || MODEL_TEMPLATES[0];
    return (tpl.items || []).map((item) => ({
      id: makeId('rem'),
      category: item.category || 'servis',
      name: item.name,
      intervalKm: Number(item.intervalKm) || 3000,
      intervalMonths: Number(item.intervalMonths) || 3,
      lastOdo: currentOdo,
      lastDate: t,
      estCost: Number(item.estCost) || 0,
      notes: item.notes || ''
    }));
  }

  function getVehicleCategoryGroup(type) {
    const t = String(type || '').trim();
    if (/^Mobil\b|mobil\s*listrik|LCGC|City Car|Hatchback|Sedan|MPV|LMPV|SUV|Crossover|CUV|Station Wagon|Estate|Coupe|Convertible|Pick-up|Niaga/i.test(t)) return 'mobil';
    if (/^Motor\b|motor\s*listrik|Skutik|Skuter|Bebek|Moped|Underbone|Sport\s*\(|Naked|Fairing|Trail|Dual Purpose|Cruiser|Adventure|Touring|Retro|Classic/i.test(t)) return 'motor';
    if (/Kendaraan Listrik|\bEV\b/i.test(t)) return 'ev';
    return 'other';
  }

  function templateMatchesVehicle(tpl, filterType) {
    if (!filterType || filterType === '__custom__') return true;
    const g = getVehicleCategoryGroup(filterType);
    if (g === 'motor') {
      return getVehicleCategoryGroup(tpl.type) === 'motor' || /^ev-motor$/i.test(tpl.id || '');
    }
    if (g === 'mobil') {
      return getVehicleCategoryGroup(tpl.type) === 'mobil' || /^ev-electric$/i.test(tpl.id || '');
    }
    if (g === 'ev') {
      return tpl.type === 'Kendaraan Listrik (EV)' || getVehicleCategoryGroup(tpl.type) === 'ev';
    }
    return true;
  }

  function populateTemplateSelects(filterType, selectEl, preferredId, showAllModels) {
    if (!selectEl) return;
    const prevVal = preferredId || selectEl.value;
    const customs = getCustomTemplates().filter((m) => showAllModels || templateMatchesVehicle(m, filterType));
    const builtinsRaw = MODEL_TEMPLATES.filter((m) => showAllModels || templateMatchesVehicle(m, filterType));
    const builtins = filterType
      ? builtinsRaw.slice().sort((a, b) => (b.type === filterType ? 1 : 0) - (a.type === filterType ? 1 : 0))
      : builtinsRaw;
    const builtinList = builtins.length ? builtins : MODEL_TEMPLATES;

    let html = '';
    if (customs.length) {
      html += `<optgroup label="Template Kustom Saya">` +
        customs.map((m) => `<option value="${esc(m.id)}">★ ${esc(m.label)} (${m.items.length} item)</option>`).join('') +
        `</optgroup>`;
    }
    html += `<optgroup label="Template Model Bawaan">` +
      builtinList.map((m) => `<option value="${esc(m.id)}">${esc(m.label)}</option>`).join('') +
      `</optgroup>`;
    html += `<optgroup label="Lainnya">` +
      `<option value="__create_custom__">+ Buat Template Kustom Baru…</option>` +
      `<option value="none">Kosongkan (buat manual nanti)</option>` +
      `</optgroup>`;

    selectEl.innerHTML = html;

    if (prevVal && prevVal !== '__create_custom__' && [...selectEl.options].some((o) => o.value === prevVal)) {
      selectEl.value = prevVal;
    } else if (customs.length) {
      selectEl.value = customs[0].id;
    } else if (builtinList.length) {
      selectEl.value = builtinList[0].id;
    }
  }

  const PLATE_STYLES = [
    { key: 'white', label: 'Putih', shortNote: 'Pribadi', subtitle: 'Kendaraan pribadi / badan hukum / PNA', bg: '#FFFFFF', border: '#1F2937' },
    { key: 'black', label: 'Hitam', shortNote: 'Seri Lama', subtitle: 'Kendaraan pribadi (seri lama)', bg: '#16181D', border: '#9CA3AF' },
    { key: 'yellow', label: 'Kuning', shortNote: 'Umum', subtitle: 'Kendaraan umum / transportasi publik', bg: '#FACC15', border: '#1F2937' },
    { key: 'red', label: 'Merah', shortNote: 'Pemerintah', subtitle: 'Kendaraan instansi pemerintah', bg: '#DC2626', border: '#FEE2E2' },
    { key: 'green', label: 'Hijau', shortNote: 'Kawasan Bebas', subtitle: 'Kawasan perdagangan bebas (bebas bea)', bg: '#16A34A', border: '#14532D' },
    { key: 'ev_white', label: 'Putih-Biru', shortNote: 'Listrik EV', subtitle: 'Kendaraan listrik (Kakorlantas Polri)', bg: '#FFFFFF', border: '#1E3A8A', ev: true }
  ];

  function getPlateStyleMeta(key) {
    return PLATE_STYLES.find((s) => s.key === key) || PLATE_STYLES[0];
  }

  function defaultPlateStyleForType(type) {
    return type === 'Kendaraan Listrik (EV)' ? 'ev_white' : 'white';
  }

  function applyPlateBadge(el, plateNumber, subtitle, plateStyle) {
    if (!el) return;
    const style = getPlateStyleMeta(plateStyle).key;
    el.className = `plate plate-${style}`;
    el.innerHTML = `<span>${esc(plateNumber || '-')}</span><small>${esc(subtitle || '-')}</small>`;
  }

  // Placeholder Data Kosong (tanpa data contoh bawaan)
  function createBlankPlaceholderVehicle() {
    return {
      id: makeId('veh'),
      profile: {
        type: 'Motor Matic', name: 'Kendaraan Saya', plateNumber: '-', plateStyle: 'white',
        year: new Date().getFullYear(), currentOdo: 0, odoRolloverLimit: 100000, odoDisplayMode: 'reset', dailyKm: 30, lastOdoUpdate: today(),
        templateId: 'none', odoReminder: { enabled: true, value: 1, unit: 'weeks' }
      },
      reminders: [],
      selectedChecklistIds: [],
      inspections: [],
      expenses: [],
      odoLog: [],
      documents: []
    };
  }

  function normalizeVehicle(v) {
    v.profile = v.profile || {};
    const p = v.profile;
    p.type = p.type || 'Motor Matic';
    p.name = p.name || 'Kendaraan';
    const rawPlate = String(p.plateNumber || '-').trim();
    p.plateNumber = rawPlate === '-' || !rawPlate ? '-' : (formatPlateNumber(rawPlate, false) || rawPlate.toUpperCase());
    p.plateStyle = p.plateStyle || defaultPlateStyleForType(p.type);
    p.year = p.year || new Date().getFullYear();
    p.currentOdo = Math.round((Number(p.currentOdo) || 0) * 10) / 10;
    p.odoRolloverLimit = Number(p.odoRolloverLimit) > 0
      ? Number(p.odoRolloverLimit)
      : defaultOdoLimitForVehicle(p.type, p.templateId);
    p.odoDisplayMode = p.odoDisplayMode === 'continue' ? 'continue' : 'reset';
    p.dailyKm = Number(p.dailyKm) || 30;
    p.lastOdoUpdate = p.lastOdoUpdate || today();
    p.odoReminder = p.odoReminder || { enabled: true, value: 1, unit: 'weeks' };
    v.id = v.id || makeId('veh');
    v.reminders = Array.isArray(v.reminders) ? v.reminders : [];
    v.expenses = Array.isArray(v.expenses) ? v.expenses : [];
    v.inspections = Array.isArray(v.inspections) ? v.inspections : [];
    v.selectedChecklistIds = Array.isArray(v.selectedChecklistIds) ? v.selectedChecklistIds : [];
    v.documents = Array.isArray(v.documents) ? v.documents : [];
    v.odoLog = Array.isArray(v.odoLog) ? v.odoLog : [];
    v.odoLog.sort((a, b) => a.date.localeCompare(b.date));
    return v;
  }

  // ---------------- Multi-Account Storage & Helpers ----------------
  let isBrandNewUser = false;
  let isLoggedOut = false;

  function loadAccounts() {
    try {
      const raw = localStorage.getItem(ACCOUNTS_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return arr;
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  }

  function saveAccounts(accs) {
    try {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accs || []));
    } catch (e) {
      console.error(e);
    }
  }

  function getActiveAccountId() {
    return localStorage.getItem(ACTIVE_ACC_KEY) || null;
  }

  function setActiveAccountId(id) {
    if (id) {
      localStorage.setItem(ACTIVE_ACC_KEY, id);
    } else {
      localStorage.removeItem(ACTIVE_ACC_KEY);
    }
  }

  function loadStore() {
    let accounts = loadAccounts();
    const activeAccId = getActiveAccountId();

    // 1. Cek jika sudah ada akun dan ada ID akun yang sedang aktif/login
    if (accounts.length > 0 && activeAccId) {
      const acc = accounts.find((a) => a.id === activeAccId);
      if (acc && acc.store && Array.isArray(acc.store.vehicles) && acc.store.vehicles.length) {
        acc.store.vehicles.forEach(normalizeVehicle);
        if (!acc.store.vehicles.some((v) => v.id === acc.store.activeId)) acc.store.activeId = acc.store.vehicles[0].id;
        acc.store.theme = acc.store.theme === 'dark' ? 'dark' : 'light';
        acc.lastLogin = new Date().toISOString();
        saveAccounts(accounts);
        return acc.store;
      }
    }

    // 2. Migrasi otomatis data lama bagi pengguna yang sebelumnya sudah menggunakan v4/v3
    if (accounts.length === 0) {
      try {
        let legacyStore = null;
        const raw4 = localStorage.getItem(STORE_KEY);
        if (raw4) {
          const s = JSON.parse(raw4);
          if (s && Array.isArray(s.vehicles) && s.vehicles.length) legacyStore = s;
        }
        if (!legacyStore) {
          const raw3 = localStorage.getItem(V3_KEY);
          if (raw3) {
            const s = JSON.parse(raw3);
            if (s && Array.isArray(s.vehicles) && s.vehicles.length) legacyStore = s;
          }
        }
        if (!legacyStore) {
          const old = localStorage.getItem(OLD_KEY);
          if (old) {
            const o = JSON.parse(old);
            if (o && o.profile) {
              const theme = o.theme;
              delete o.theme;
              const v = normalizeVehicle(o);
              legacyStore = { theme: theme === 'dark' ? 'dark' : 'light', activeId: v.id, vehicles: [v], updatedAt: new Date().toISOString() };
            }
          }
        }

        if (legacyStore && Array.isArray(legacyStore.vehicles) && legacyStore.vehicles.length) {
          legacyStore.vehicles.forEach(normalizeVehicle);
          if (!legacyStore.vehicles.some((v) => v.id === legacyStore.activeId)) legacyStore.activeId = legacyStore.vehicles[0].id;
          legacyStore.theme = legacyStore.theme === 'dark' ? 'dark' : 'light';
          const firstVeh = legacyStore.vehicles[0];
          const accName = (firstVeh && firstVeh.profile && firstVeh.profile.name) ? firstVeh.profile.name : 'Akun Utama';
          const newAcc = {
            id: 'acc_' + Date.now().toString(36),
            name: accName,
            createdAt: new Date().toISOString(),
            lastLogin: new Date().toISOString(),
            vehicleSummary: `${firstVeh.profile.name} · ${firstVeh.profile.plateNumber || ''}`,
            store: legacyStore
          };
          accounts = [newAcc];
          saveAccounts(accounts);
          setActiveAccountId(newAcc.id);
          return legacyStore;
        }
      } catch (e) {
        console.error('Migration error:', e);
      }
    }

    // 3. Jika ada akun tersimpan tapi status sedang logout (tidak ada activeAccId)
    if (accounts.length > 0 && !activeAccId) {
      isLoggedOut = true;
      // Gunakan akun pertama sebagai fallback sementara agar render engine siap di balik modal
      const acc = accounts[0];
      if (acc && acc.store && Array.isArray(acc.store.vehicles)) {
        acc.store.vehicles.forEach(normalizeVehicle);
        return acc.store;
      }
    }

    // 4. Pengguna baru sama sekali (belum ada data)
    isBrandNewUser = true;
    const v = normalizeVehicle(createBlankPlaceholderVehicle());
    return { theme: 'light', activeId: v.id, vehicles: [v], updatedAt: new Date().toISOString() };
  }

  store = loadStore();
  let state = getActive();
  function getActive() { return store.vehicles.find((v) => v.id === store.activeId) || store.vehicles[0]; }

  let syncFileHandle = null;
  let fbAutoBackupTimer = null;
  let isRestoringFromFirebase = false;

  function maybeRunScheduledFirebaseBackup(showNotice) {
    if (isRestoringFromFirebase || !window.ServisInFirebase) return;
    if (!window.ServisInFirebase.isScheduledBackupDue()) return;
    clearTimeout(fbAutoBackupTimer);
    fbAutoBackupTimer = setTimeout(() => {
      if (!window.ServisInFirebase.isScheduledBackupDue()) return;
      window.ServisInFirebase.backupStore(store)
        .then(() => {
          if (showNotice) toast('Backup terjadwal ke Firebase selesai');
        })
        .catch(() => {});
    }, 1500);
  }

  let autoSyncTimer = null;

  function scheduleAutoCloudSync() {
    if (isRestoringFromFirebase || !window.ServisInFirebase) return;
    const fb = window.ServisInFirebase;
    const st = fb.getState ? fb.getState() : null;
    if (!st || !st.user || !st.autoSync) return;
    clearTimeout(autoSyncTimer);
    autoSyncTimer = setTimeout(() => {
      const cur = fb.getState ? fb.getState() : null;
      if (cur && cur.user && cur.autoSync && !isRestoringFromFirebase) {
        fb.backupStore(store).catch(() => {});
      }
    }, 2500);
  }

  function save() {
    store.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(store));
    } catch (e) {
      console.error(e);
    }

    // Selalu sinkronkan data ke akun yang sedang aktif
    const activeId = getActiveAccountId();
    if (activeId) {
      const accs = loadAccounts();
      const idx = accs.findIndex((a) => a.id === activeId);
      if (idx >= 0) {
        accs[idx].store = store;
        accs[idx].lastLogin = new Date().toISOString();
        const v = getActive();
        if (v && v.profile) {
          accs[idx].vehicleSummary = `${v.profile.name} · ${v.profile.plateNumber || ''}`;
        }
        saveAccounts(accs);
      }
    }

    if (syncFileHandle) {
      writeToSyncFile().catch(() => {});
    }

    scheduleAutoCloudSync();
    maybeRunScheduledFirebaseBackup(false);
    updateSyncStatusUI();
    updateNotifUI();
  }

  // UI state
  let reminderFilter = 'all';
  let showAllParts = false;
  let riwayatView = 'perawatan';
  let searchQuery = '';
  let searchCat = 'all';
  let searchRange = 'all';
  let searchSort = 'new';
  let viewY = parseISO(today()).getFullYear();
  let viewM = parseISO(today()).getMonth();
  let reportYear = parseISO(today()).getFullYear();

  // ---------------- Engine: Pengingat Odometer vs Waktu ----------------
  function evalReminder(rem) {
    const cur = Number(state.profile.currentOdo) || 0;
    const dailyKm = Math.max(1, Number(state.profile.dailyKm) || 30);
    const t = today();
    const lastDate = rem.lastDate || t;

    if (rem.trackingMode === 'condition') {
      const cond = rem.conditionStatus || 'good';
      const status = (cond === 'overdue' || cond === 'due_soon') ? cond : 'good';
      const maxPct = status === 'overdue' ? 100 : status === 'due_soon' ? 82 : 15;
      const badge = status === 'overdue' ? 'Perlu ganti' : status === 'due_soon' ? 'Cek kondisi' : 'Kondisi baik';
      const lastOdoTxt = Number(rem.lastOdo) > 0 ? ` (${formatOdoDisplay(rem.lastOdo)} km)` : '';
      const reason = `Ganti saat rusak · Terakhir ${fmtDate(lastDate)}${lastOdoTxt}`;
      return Object.assign({}, rem, {
        trackingMode: 'condition',
        conditionStatus: status,
        targetOdo: 0,
        remKm: 0,
        pctKm: 0,
        targetDate: lastDate,
        remDays: 0,
        pctTime: 0,
        dominant: 'kondisi',
        maxPct,
        status,
        effectiveDue: null,
        badge,
        reason
      });
    }

    const intervalKm = Math.max(100, Number(rem.intervalKm) || 2000);
    const targetOdo = (Number(rem.lastOdo) || 0) + intervalKm;
    const remKm = targetOdo - cur;
    const pctKm = Math.min(150, Math.max(0, ((cur - (Number(rem.lastOdo) || 0)) / intervalKm) * 100));

    const months = Math.max(0.5, Number(rem.intervalMonths) || 1);
    const targetDate = addMonths(lastDate, months);
    const totalDays = Math.max(1, daysBetween(lastDate, targetDate));
    const remDays = daysBetween(t, targetDate);
    const pctTime = Math.min(150, Math.max(0, (Math.max(0, daysBetween(lastDate, t)) / totalDays) * 100));

    const dominant = pctKm >= pctTime ? 'odometer' : 'waktu';
    const maxPct = Math.max(pctKm, pctTime);

    let status = 'good';
    if (remKm <= 0 || remDays <= 0 || maxPct >= 100) status = 'overdue';
    else if (maxPct >= 78 || remKm <= 300 || remDays <= 14) status = 'due_soon';

    const predicted = addDays(t, remKm <= 0 ? 0 : Math.round(remKm / dailyKm));
    const effectiveDue = daysBetween(predicted, targetDate) >= 0 ? predicted : targetDate;

    let badge;
    if (status === 'overdue') badge = remKm <= 0 ? `Lewat ${odoNum(Math.abs(remKm))} km` : `Lewat ${Math.abs(remDays)} hr`;
    else if (status === 'due_soon') badge = dominant === 'odometer' ? `${odoNum(remKm)} km lagi` : `${remDays} hr lagi`;
    else badge = dominant === 'odometer' ? `${odoNum(remKm)} km` : `${remDays} hr`;

    let reason;
    if (status === 'overdue') reason = remKm <= 0 ? `Lewat ${odoNum(Math.abs(remKm))} km dari target ${formatOdoDisplay(targetOdo)} km` : `Lewat ${Math.abs(remDays)} hari dari ${fmtDate(targetDate)}`;
    else if (dominant === 'odometer') reason = `Target ${formatOdoDisplay(targetOdo)} km (sisa ${odoNum(remKm)} km)`;
    else reason = `Target ${fmtDate(targetDate)} (sisa ${remDays} hari)`;

    return Object.assign({}, rem, { targetOdo, remKm, pctKm, targetDate, remDays, pctTime, dominant, maxPct, status, effectiveDue, badge, reason });
  }
  const evaluated = () => state.reminders.map(evalReminder).sort((a, b) => b.maxPct - a.maxPct);

  function evalOdoReminder() {
    const cfg = state.profile.odoReminder;
    const since = Math.max(0, daysBetween(state.profile.lastOdoUpdate || today(), today()));
    const interval = cfg.unit === 'weeks' ? cfg.value * 7 : cfg.value;
    const remDays = interval - since;
    return {
      enabled: cfg.enabled, isDue: cfg.enabled && remDays <= 0, remDays, since,
      label: `Setiap ${cfg.value} ${cfg.unit === 'weeks' ? 'minggu' : 'hari'}`
    };
  }

  // ---------------- Engine: Dokumen ----------------
  function evalDoc(d) {
    const remDays = daysBetween(today(), d.expiry);
    const status = remDays < 0 ? 'overdue' : remDays <= (Number(d.remindDays) || 30) ? 'due_soon' : 'good';
    const badge = status === 'overdue' ? `Lewat ${Math.abs(remDays)} hr` : status === 'due_soon' ? `${remDays} hr lagi` : `${remDays} hr`;
    return Object.assign({}, d, { remDays, status, badge });
  }
  const docsEval = () => state.documents.map(evalDoc).sort((a, b) => a.remDays - b.remDays);

  // ---------------- Engine: Odometer & Statistik ----------------
  function logSorted() { return state.odoLog.slice().sort((a, b) => a.date.localeCompare(b.date)); }
  function odoAt(dateISO) {
    const log = logSorted();
    if (!log.length) return state.profile.currentOdo;
    let val = log[0].odo;
    log.forEach((e) => { if (e.date <= dateISO) val = e.odo; });
    return val;
  }
  function recordOdo(odo, date) {
    state.odoLog = state.odoLog.filter((e) => e.date !== date);
    state.odoLog.push({ date, odo });
    state.odoLog.sort((a, b) => a.date.localeCompare(b.date));
  }
  function setOdometer(odo, date) {
    state.profile.currentOdo = odo;
    state.profile.lastOdoUpdate = date;
    recordOdo(odo, date);
  }
  function kmInMonth(y, m) {
    const start = fmtISO(new Date(y, m, 1));
    const endDate = fmtISO(new Date(y, m + 1, 0));
    const end = endDate > today() ? today() : endDate;
    if (end < start) return 0;
    return Math.max(0, odoAt(end) - odoAt(addDays(start, -1)));
  }
  function computeStats() {
    const log = logSorted();
    const res = { avg: null, totalKm: 0, costPerKm: null };
    if (log.length >= 2) {
      const last = log[log.length - 1];
      const windowStart = addDays(last.date, -90);
      let base = log[0];
      log.forEach((e) => { if (e.date <= windowStart) base = e; });
      const days = daysBetween(base.date, last.date);
      if (days > 0 && last.odo >= base.odo) res.avg = (last.odo - base.odo) / days;
      res.totalKm = last.odo - log[0].odo;
      if (res.totalKm > 0) {
        const spent = state.expenses
          .filter((e) => e.date >= log[0].date && e.date <= last.date)
          .reduce((s, e) => s + (Number(e.cost) || 0), 0);
        res.costPerKm = spent / res.totalKm;
      }
    }
    return res;
  }

  // ---------------- Engine: Riwayat Bulanan ----------------
  function monthData(y, m) {
    const now = parseISO(today());
    const diff = (y - now.getFullYear()) * 12 + (m - now.getMonth());
    const type = diff < 0 ? 'past' : diff === 0 ? 'current' : 'future';
    const recorded = state.expenses
      .filter((e) => { const d = parseISO(e.date); return d.getFullYear() === y && d.getMonth() === m; })
      .sort((a, b) => b.date.localeCompare(a.date));
    const totalRecorded = recorded.reduce((s, e) => s + (Number(e.cost) || 0), 0);

    const projected = [];
    if (diff >= 0) {
      const dailyKm = Math.max(1, Number(state.profile.dailyKm) || 30);
      const start = new Date(y, m, 1);
      const end = new Date(y, m + 1, 0);
      evaluated().forEach((it) => {
        const kmCycle = Math.max(7, Math.round(it.intervalKm / dailyKm));
        const timeCycle = Math.max(7, Math.round(it.intervalMonths * 30.4375));
        const cycle = Math.min(kmCycle, timeCycle);
        let due = it.status === 'overdue' ? today() : it.effectiveDue;
        for (let i = 0; i < 18; i++) {
          const d = parseISO(due);
          if (d > end) break;
          if (d >= start) {
            projected.push({ remId: it.id, title: it.name, category: it.category, cost: Number(it.estCost) || 0, date: due, label: i === 0 && it.status === 'overdue' ? 'Lewat jadwal' : (kmCycle <= timeCycle ? 'Prediksi odometer' : 'Jadwal waktu') });
            break;
          }
          due = addDays(due, cycle);
        }
      });
    }
    const totalProjected = projected.reduce((s, e) => s + e.cost, 0);
    return { type, diff, recorded, totalRecorded, projected, totalProjected };
  }

  // ---------------- Render Functions ----------------
  function applyTheme() {
    const dark = store.theme === 'dark';
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    $('meta-theme-color').setAttribute('content', dark ? '#11141B' : '#F3F5F9');
    $('input-dark-mode').checked = dark;
  }

  function shortVehicleType(type) {
    const t = String(type || '').trim();
    const map = {
      'LCGC (Low Cost Green Car)': 'LCGC',
      'City Car / Hatchback': 'City Car',
      'Sedan': 'Sedan',
      'MPV/LMPV (Multi/Low Purpose Vehicle)': 'MPV/LMPV',
      'SUV (Sport Utility Vehicle)': 'SUV',
      'Crossover (CUV)': 'Crossover',
      'Station Wagon / Estate': 'Station Wagon',
      'Coupe & Convertible': 'Coupe',
      'Pick-up & Niaga': 'Pick-up',
      'Skutik (Skuter Matik)': 'Skutik',
      'Bebek (Moped / Underbone)': 'Bebek',
      'Sport (Naked & Fairing)': 'Sport',
      'Trail / Dual Purpose': 'Trail',
      'Cruiser': 'Cruiser',
      'Adventure / Touring': 'Adventure',
      'Retro / Classic': 'Retro',
      'Motor Listrik (EV)': 'Motor EV',
      'Kendaraan Listrik (EV)': 'EV'
    };
    if (map[t]) return map[t];
    return t.replace(/\s*\([^)]*\)/g, '').split('/')[0].trim() || t;
  }

  const dismissedPlateReminderIds = new Set();

  function renderHeader() {
    const p = state.profile;
    document.title = `${p.name} — Servis.In`;
    $('header-vehicle-icon').innerHTML = vehicleIcon(p.type);
    $('header-vehicle-name').textContent = p.name;
    $('header-vehicle-meta').textContent = `${p.plateNumber} · ${shortVehicleType(p.type)} · ${p.year}`;
    $('header-vehicle-count').textContent = store.vehicles.length > 1 ? `${store.vehicles.length} kendaraan` : '';

    const plateBanner = $('dash-plate-reminder');
    if (plateBanner) {
      const needsPlate = !p.plateNumber || p.plateNumber === '-';
      plateBanner.hidden = !needsPlate || dismissedPlateReminderIds.has(state.id);
    }
  }

  // Ultra-Compact Reminder Row (Fits 6-8 items per screen!)
  function compactReminderRow(it) {
    const cat = CAT[it.category] || CAT.servis;
    const pct = Math.min(100, Math.round(it.maxPct));
    const noteText = it.notes ? ` · ${esc(it.notes)}` : '';
    return `
      <div class="swipe-wrap" data-swipe-row>
        <div class="swipe-actions">
          <button type="button" class="swipe-btn done" data-action="complete-rem" data-id="${it.id}">Selesai</button>
          <button type="button" class="swipe-btn edit" data-action="edit-rem" data-id="${it.id}">Edit</button>
          <button type="button" class="swipe-btn del" data-action="delete-rem" data-id="${it.id}">Hapus</button>
        </div>
        <div class="c-row" data-open-item="rem" data-id="${it.id}">
          <span class="c-status-bar ${it.status}"></span>
          <span class="rem-ic ${it.category}">${ic(cat.icon)}</span>
          <div class="c-main">
            <div class="c-line1">
              <span class="c-title">${esc(it.name)}</span>
            </div>
            <div class="c-line2">
              <div class="c-mini-bar ${it.status}"><i style="width:${pct}%"></i></div>
              <span>${it.trackingMode === 'condition' ? `Sesuai kondisi · Terakhir ${fmtDateShort(it.lastDate)}` : `${formatOdoDisplay(it.targetOdo)} km · ${fmtDateShort(it.targetDate)}`} · <b>${rp(it.estCost)}</b>${noteText}</span>
            </div>
          </div>
          <div class="c-right">
            <span class="chip ${it.status}">${it.badge}</span>
            <button type="button" class="btn-quick-done" data-action="complete-rem" data-id="${it.id}" title="Catat Selesai" aria-label="Selesai">${ic('check')}</button>
          </div>
        </div>
      </div>`;
  }

  function renderRingkasan() {
    const p = state.profile;
    const odo = evalOdoReminder();
    const list = evaluated();
    const urgent = list.filter((r) => r.status !== 'good');
    const docs = docsEval().filter((d) => d.status !== 'good');
    const estUrgentCost = urgent.reduce((s, r) => s + (Number(r.estCost) || 0), 0);

    $('home-odo-value').textContent = formatOdoDisplay(p.currentOdo, p);
    const homeRollBadge = $('home-odo-rollover');
    if (homeRollBadge) {
      const roll = getOdoRolloverCount(p.currentOdo, getOdoRolloverLimit(p));
      homeRollBadge.classList.toggle('hidden', roll <= 0);
      if (roll > 0) {
        homeRollBadge.textContent = `-${roll}-`;
        homeRollBadge.title = getOdoDisplayMode(p) === 'reset'
          ? `${roll}x putaran (total ${odoNum(p.currentOdo)} km)`
          : `${roll}x putaran (total kumulatif)`;
      }
    }
    $('home-odo-updated-text').textContent = odo.since === 0 ? 'Hari ini' : fmtDateShort(p.lastOdoUpdate);
    $('odo-due-dot').classList.toggle('hidden', !odo.isDue);

    $('sum-urgent-count').textContent = urgent.length;
    $('sum-doc-count').textContent = docs.length;
    $('sum-cost-est').textContent = compactRp(estUrgentCost) === '0' ? 'Rp 0' : 'Rp ' + compactRp(estUrgentCost);

    $('strip-urgent-btn').className = 'sum-item' + (urgent.some((r) => r.status === 'overdue') ? ' bad' : urgent.length ? ' warn' : '');
    $('strip-doc-btn').className = 'sum-item' + (docs.some((d) => d.status === 'overdue') ? ' bad' : docs.length ? ' warn' : '');

    const nb = $('nav-badge-checklist');
    nb.textContent = urgent.length;
    nb.classList.toggle('hidden', urgent.length === 0);

    $('count-cat-all').textContent = list.length;
    ['oli', 'servis', 'sparepart'].forEach((c) => { $('count-cat-' + c).textContent = list.filter((r) => r.category === c).length; });

    const filtered = reminderFilter === 'all' ? list : list.filter((r) => r.category === reminderFilter);

    // Priority Card at top (UI/UX #6)
    let prioHTML = '';
    if (urgent.length > 0 && reminderFilter === 'all') {
      const top = urgent[0];
      const isOverdue = top.status === 'overdue';
      prioHTML = `
        <div class="priority-banner ${isOverdue ? '' : 'warn'}">
          <div class="prio-left">
            <span class="prio-tag">${isOverdue ? 'Prioritas' : 'Segera'}</span>
            <span class="prio-text">${esc(top.name)} <span class="prio-sub">· ${top.badge}</span></span>
          </div>
          <button type="button" class="btn-tonal" data-action="complete-rem" data-id="${top.id}">Selesai</button>
        </div>`;
    }

    $('reminders-container').innerHTML = filtered.length
      ? `${prioHTML}<div class="compact-stack">${filtered.map(compactReminderRow).join('')}</div>`
      : '<div class="empty-box">Belum ada pengingat. Tekan tombol + untuk menambah.</div>';
  }

  // ----- Pencarian, Filter & Urutan Riwayat -----
  function searchTokens() {
    return searchQuery.toLowerCase().split(/\s+/).filter(Boolean);
  }
  function highlight(text, tokens) {
    let out = esc(text);
    tokens.forEach((t) => {
      const re = new RegExp('(' + esc(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
      out = out.replace(re, '<mark>$1</mark>');
    });
    return out;
  }
  function expenseRow(e, tokens) {
    tokens = tokens || [];
    const c = CAT[e.category] || CAT.lainnya;
    const meta = [fmtDate(e.date), e.odo ? `${formatOdoDisplay(e.odo)} km${getOdoRolloverCount(e.odo, getOdoRolloverLimit()) > 0 ? ` (-${getOdoRolloverCount(e.odo, getOdoRolloverLimit())}-)` : ''}` : '', e.note].filter(Boolean).map((m) => highlight(m, tokens)).join(' · ');
    return `<div class="row-card">
      <span class="rem-ic ${e.category}">${ic(c.icon)}</span>
      <div class="row-body"><div class="row-title">${highlight(e.title, tokens)}</div><div class="row-meta">${meta}</div></div>
      <div class="row-end"><span class="row-amount">${rp(e.cost)}</span>
        <button type="button" class="btn-ghost-icon" data-action="edit-exp" data-id="${e.id}" aria-label="Edit">${ic('edit')}</button>
        <button type="button" class="btn-ghost-icon" data-action="delete-exp" data-id="${e.id}" aria-label="Hapus">${ic('trash')}</button>
      </div>
    </div>`;
  }

  function isFilterActive() {
    return searchQuery.length > 0 || searchCat !== 'all' || searchRange !== 'all' || searchSort !== 'new';
  }

  function renderSearch() {
    const tokens = searchTokens();
    const hasFilter = searchCat !== 'all' || searchRange !== 'all' || searchSort !== 'new';
    const active = tokens.length > 0 || hasFilter;

    $('btn-clear-search').hidden = !searchQuery;
    $('filter-dot').hidden = !hasFilter;
    $('btn-filter-toggle').classList.toggle('active', !$('filter-panel').hidden || hasFilter);
    $('month-content').hidden = active;
    $('search-results').hidden = !active;
    if (!active) return;

    const t = today();
    const curYear = parseISO(t).getFullYear();

    const hits = state.expenses
      .filter((e) => {
        if (searchCat !== 'all' && e.category !== searchCat) return false;
        if (searchRange === '30' && daysBetween(e.date, t) > 30) return false;
        if (searchRange === '90' && daysBetween(e.date, t) > 90) return false;
        if (searchRange === 'year' && parseISO(e.date).getFullYear() !== curYear) return false;
        if (!tokens.length) return true;
        const hay = [e.title, e.note, (CAT[e.category] || CAT.lainnya).label, e.date, fmtDate(e.date), e.odo].join(' ').toLowerCase();
        return tokens.every((tk) => hay.includes(tk));
      })
      .sort((a, b) => {
        if (searchSort === 'old') return a.date.localeCompare(b.date);
        if (searchSort === 'high') return (Number(b.cost) || 0) - (Number(a.cost) || 0);
        if (searchSort === 'low') return (Number(a.cost) || 0) - (Number(b.cost) || 0);
        return b.date.localeCompare(a.date);
      });

    const total = hits.reduce((s, e) => s + (Number(e.cost) || 0), 0);
    $('search-summary').textContent = hits.length ? `${hits.length} catatan ditemukan · total ${rp(total)}` : 'Tidak ada catatan yang cocok';

    let html = '';
    let lastKey = '';
    const groupByMonth = searchSort === 'new' || searchSort === 'old';
    hits.forEach((e) => {
      if (groupByMonth) {
        const d = parseISO(e.date);
        const key = `${d.getFullYear()}-${d.getMonth()}`;
        if (key !== lastKey) { html += `<div class="group-label">${MONTHS[d.getMonth()]} ${d.getFullYear()}</div>`; lastKey = key; }
      }
      html += expenseRow(e, tokens);
    });
    $('search-results-list').innerHTML = html || '<div class="empty-box">Tidak ada riwayat yang cocok dengan pencarian/filter.</div>';
  }

  function renderRiwayat() {
    ['perawatan', 'odometer', 'tahunan'].forEach((v) => {
      $('seg-' + v).classList.toggle('active', riwayatView === v);
      $('view-' + v).hidden = riwayatView !== v;
    });
    $('btn-add-expense').hidden = riwayatView !== 'perawatan';
    if (riwayatView === 'perawatan') renderPerawatan();
    else if (riwayatView === 'odometer') renderOdometerView();
    else renderTahunanView();
  }

  function renderPerawatan() {
    renderSearch();
    const d = monthData(viewY, viewM);
    const title = `${MONTHS[viewM]} ${viewY}`;
    $('expense-month-title').textContent = title;
    const badge = $('expense-month-badge');
    badge.textContent = d.type === 'current' ? 'Bulan ini' : 'Kembali ke bulan ini';
    badge.classList.toggle('static', d.type === 'current');

    $('label-primary-cost').textContent = 'Biaya dikeluarkan';
    $('val-primary-cost').textContent = rp(d.totalRecorded);
    if (d.type === 'past') {
      $('label-secondary-cost').textContent = 'Jumlah catatan';
      $('val-secondary-cost').textContent = `${d.recorded.length} catatan`;
    } else {
      $('label-secondary-cost').textContent = 'Estimasi servis';
      $('val-secondary-cost').textContent = rp(d.totalProjected);
    }

    const items = d.type === 'future' && !d.recorded.length ? d.projected : d.recorded.concat(d.projected);
    const totals = { oli: 0, servis: 0, sparepart: 0, lainnya: 0 };
    items.forEach((i) => { totals[totals[i.category] !== undefined ? i.category : 'lainnya'] += Number(i.cost) || 0; });
    const grand = Object.values(totals).reduce((a, b) => a + b, 0);
    $('expense-cat-breakdown').innerHTML = grand === 0
      ? '<div class="empty-note">Belum ada data pada bulan ini</div>'
      : `<div class="stack-bar">${Object.keys(totals).filter((k) => totals[k] > 0).map((k) => `<div style="width:${Math.max(4, Math.round(totals[k] / grand * 100))}%;background:${CAT[k].color}"></div>`).join('')}</div>
         <div class="legend">${Object.keys(totals).filter((k) => totals[k] > 0).map((k) => `<span><i style="background:${CAT[k].color}"></i>${CAT[k].label} ${rp(totals[k])}</span>`).join('')}</div>`;

    $('recorded-section-title').textContent = 'Riwayat perawatan';
    $('recorded-expense-list').innerHTML = d.recorded.length
      ? d.recorded.map((e) => expenseRow(e)).join('')
      : '<div class="empty-box">Belum ada riwayat pada bulan ini.</div>';

    const sec = $('projected-expenses-section');
    if (d.type === 'past') { sec.hidden = true; return; }
    sec.hidden = false;
    $('projected-section-title').textContent = d.type === 'current' ? 'Jatuh tempo bulan ini' : 'Proyeksi jadwal servis';
    $('projected-expense-list').innerHTML = d.projected.length
      ? d.projected.map((p) => {
          const c = CAT[p.category] || CAT.servis;
          return `<div class="row-card dashed">
            <span class="rem-ic ${p.category}">${ic(c.icon)}</span>
            <div class="row-body"><div class="row-title">${esc(p.title)}</div><div class="row-meta">${fmtDate(p.date)} · ${p.label}</div></div>
            <div class="row-end"><span class="row-amount">${rp(p.cost)}</span>
              <button type="button" class="btn-tonal" data-action="complete-rem" data-id="${p.remId}">Selesai</button></div>
          </div>`;
        }).join('')
      : '<div class="empty-box">Tidak ada jadwal jatuh tempo pada bulan ini.</div>';
  }

  function renderOdometerView() {
    const st = computeStats();
    const now = parseISO(today());
    $('stat-avg-day').textContent = st.avg == null ? '-' : `${st.avg.toFixed(1).replace('.', ',')} km`;
    $('stat-km-month').textContent = `${odoNum(kmInMonth(now.getFullYear(), now.getMonth()))} km`;
    $('stat-total-km').textContent = st.totalKm ? `${odoNum(st.totalKm)} km` : '-';
    $('stat-cost-km').textContent = st.costPerKm == null ? '-' : `Rp ${num(st.costPerKm)}`;

    const applyCard = $('apply-avg-card');
    if (st.avg == null) {
      applyCard.hidden = false;
      $('stat-avg-note').textContent = 'Catat odometer berkala untuk menghitung rata-rata harian.';
      $('btn-apply-avg').hidden = true;
    } else {
      const rounded = Math.max(1, Math.round(st.avg));
      applyCard.hidden = false;
      $('btn-apply-avg').hidden = rounded === Number(state.profile.dailyKm);
      $('stat-avg-note').textContent = rounded === Number(state.profile.dailyKm)
        ? `Prediksi servis memakai ${rounded} km/hari (sesuai data terukur).`
        : `Terukur ${rounded} km/hari, prediksi memakai ${state.profile.dailyKm} km/hari.`;
    }

    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({ y: d.getFullYear(), m: d.getMonth(), km: kmInMonth(d.getFullYear(), d.getMonth()), cur: i === 0 });
    }
    const max = Math.max(1, ...months.map((x) => x.km));
    $('odo-chart').innerHTML = months.map((x) => `
      <div class="bar-col ${x.cur ? 'current' : ''}">
        <span class="bar-val">${x.km ? odoNum(x.km) : '0'}</span>
        <div class="bar-track"><div class="bar-fill" style="height:${Math.max(3, Math.round(x.km / max * 100))}%"></div></div>
        <span class="bar-lbl">${MONTHS_S[x.m]}</span>
      </div>`).join('');

    const log = logSorted();
    const rows = log.map((e, i) => ({ e, delta: i > 0 ? e.odo - log[i - 1].odo : null })).reverse().slice(0, 12);
    $('odo-log-list').innerHTML = rows.length
      ? rows.map(({ e, delta }) => `
        <div class="row-card">
          <span class="rem-ic servis">${ic('gauge')}</span>
          <div class="row-body"><div class="row-title">${formatOdoDisplay(e.odo)} km${odoRolloverBadgeHtml(e.odo)}</div><div class="row-meta">${fmtDate(e.date)}${delta != null ? ` · +${odoNum(delta)} km` : ''}</div></div>
          <button type="button" class="btn-ghost-icon" data-action="delete-log" data-id="${e.date}" aria-label="Hapus">${ic('trash')}</button>
        </div>`).join('')
      : '<div class="empty-box">Belum ada catatan odometer.</div>';
  }

  // ----- Grafik Biaya Tahunan -----
  function renderTahunanView() {
    $('year-title').textContent = reportYear;
    const yearExps = state.expenses.filter((e) => parseISO(e.date).getFullYear() === reportYear);
    const prevExps = state.expenses.filter((e) => parseISO(e.date).getFullYear() === reportYear - 1);

    const total = yearExps.reduce((s, e) => s + (Number(e.cost) || 0), 0);
    const prevTotal = prevExps.reduce((s, e) => s + (Number(e.cost) || 0), 0);
    const now = parseISO(today());
    const divisor = reportYear === now.getFullYear() ? Math.max(1, now.getMonth() + 1) : 12;

    $('year-total').textContent = rp(total);
    $('year-avg').textContent = rp(Math.round(total / divisor));

    if (prevTotal > 0) {
      const diffPct = Math.round(((total - prevTotal) / prevTotal) * 100);
      $('year-delta').textContent = `${diffPct >= 0 ? '+' : ''}${diffPct}% dibanding ${reportYear - 1}`;
    } else {
      $('year-delta').textContent = `${yearExps.length} transaksi tercatat`;
    }

    // 12-Month Stacked Bars
    const monthly = Array.from({ length: 12 }, () => ({ oli: 0, servis: 0, sparepart: 0, lainnya: 0, sum: 0 }));
    const catYear = { oli: 0, servis: 0, sparepart: 0, lainnya: 0 };

    yearExps.forEach((e) => {
      const m = parseISO(e.date).getMonth();
      const c = monthly[m][e.category] !== undefined ? e.category : 'lainnya';
      const val = Number(e.cost) || 0;
      monthly[m][c] += val;
      monthly[m].sum += val;
      catYear[c] += val;
    });

    const maxMonth = Math.max(1, ...monthly.map((m) => m.sum));
    $('year-chart').innerHTML = monthly.map((m, idx) => {
      const isCur = reportYear === now.getFullYear() && idx === now.getMonth();
      const segs = Object.keys(CAT).filter((k) => m[k] > 0).map((k) => {
        const h = Math.max(3, Math.round((m[k] / maxMonth) * 100));
        return `<div class="bar-seg" style="height:${h}%;background:${CAT[k].color}"></div>`;
      }).join('');
      return `
        <div class="bar-col ${isCur ? 'current' : ''}">
          <span class="bar-val">${compactRp(m.sum)}</span>
          <div class="bar-track">${segs}</div>
          <span class="bar-lbl">${MONTHS_S[idx].slice(0, 3)}</span>
        </div>`;
    }).join('');

    $('year-legend').innerHTML = Object.keys(CAT).map((k) =>
      `<span><i style="background:${CAT[k].color}"></i>${CAT[k].label}</span>`
    ).join('');

    $('year-cats').innerHTML = total === 0
      ? '<div class="empty-note">Belum ada pengeluaran pada tahun ini.</div>'
      : Object.keys(CAT).map((k) => {
          const val = catYear[k];
          const pct = total ? Math.round((val / total) * 100) : 0;
          return `<div class="cat-row">
            <div class="cat-row-left"><span class="cat-dot" style="background:${CAT[k].color}"></span><span>${CAT[k].label}</span></div>
            <strong>${rp(val)} <small style="color:var(--text-3);font-weight:400">(${pct}%)</small></strong>
          </div>`;
        }).join('');

    const topList = yearExps.slice().sort((a, b) => (Number(b.cost) || 0) - (Number(a.cost) || 0)).slice(0, 5);
    $('year-top').innerHTML = topList.length
      ? topList.map((e) => expenseRow(e)).join('')
      : '<div class="empty-box">Belum ada transaksi pada tahun ini.</div>';
  }

  function renderChecklist() {
    const list = evaluated();
    const parts = showAllParts ? list : list.filter((r) => r.status !== 'good');
    const valid = new Set(list.map((r) => r.id));
    state.selectedChecklistIds = state.selectedChecklistIds.filter((id) => valid.has(id));

    $('due-checklist-container').innerHTML = parts.length
      ? parts.map((it) => {
          const checked = state.selectedChecklistIds.includes(it.id);
          return `<label class="check-card ${checked ? 'checked' : ''}">
            <input type="checkbox" data-check-part="${it.id}" ${checked ? 'checked' : ''}>
            <div class="row-body"><div class="row-title">${esc(it.name)}</div><div class="row-meta">${esc(it.reason)}</div></div>
            <div class="row-end"><span class="row-amount">${rp(it.estCost)}</span><span class="chip ${it.status}">${it.badge}</span></div>
          </label>`;
        }).join('')
      : '<div class="empty-box">Tidak ada part yang mendesak. Aktifkan "Semua" untuk melihat seluruh komponen.</div>';

    const sel = list.filter((r) => state.selectedChecklistIds.includes(r.id));
    $('chk-selected-count').textContent = sel.length;
    $('chk-selected-cost').textContent = `Estimasi: ${rp(sel.reduce((s, r) => s + (Number(r.estCost) || 0), 0))}`;
    $('btn-complete-checked').disabled = sel.length === 0;

    $('physical-checklist-container').innerHTML = state.inspections.length
      ? state.inspections.map((i) => `
        <div class="insp-card">
          <div class="row-body"><div class="row-title">${esc(i.title)}</div><div class="row-meta">${esc(i.sub || '')}</div></div>
          <div class="insp-right">
            <div class="insp-btns">
              <button type="button" class="insp-btn ${i.status === 'ok' ? 'active-ok' : ''}" data-insp-id="${i.id}" data-insp-val="ok">Aman</button>
              <button type="button" class="insp-btn ${i.status === 'warn' ? 'active-warn' : ''}" data-insp-id="${i.id}" data-insp-val="warn">Cek</button>
              <button type="button" class="insp-btn ${i.status === 'bad' ? 'active-bad' : ''}" data-insp-id="${i.id}" data-insp-val="bad">Ganti</button>
            </div>
            <div class="insp-tools">
              <button type="button" class="btn-ghost-icon" data-action="edit-insp" data-id="${i.id}" aria-label="Edit">${ic('edit')}</button>
              <button type="button" class="btn-ghost-icon" data-action="delete-insp" data-id="${i.id}" aria-label="Hapus">${ic('trash')}</button>
            </div>
          </div>
        </div>`).join('')
      : '<div class="empty-box">Belum ada item pemeriksaan fisik. Tekan "+ Item" untuk menambah.</div>';
  }

  function renderDocs() {
    const docs = docsEval();
    const alerts = docs.filter((d) => d.status !== 'good').length;
    const nb = $('nav-badge-doc');
    nb.textContent = alerts;
    nb.classList.toggle('hidden', alerts === 0);

    $('doc-list').innerHTML = docs.length
      ? `<div class="compact-stack">${docs.map((d) => {
          const t = DOC_TYPES[d.type] || DOC_TYPES.lainnya;
          return `
            <div class="swipe-wrap" data-swipe-row>
              <div class="swipe-actions">
                <button type="button" class="swipe-btn done" data-action="renew-doc" data-id="${d.id}">Perpanjang</button>
                <button type="button" class="swipe-btn edit" data-action="edit-doc" data-id="${d.id}">Edit</button>
                <button type="button" class="swipe-btn del" data-action="delete-doc" data-id="${d.id}">Hapus</button>
              </div>
              <div class="c-row" data-open-item="doc" data-id="${d.id}">
                <span class="c-status-bar ${d.status}"></span>
                <span class="rem-ic ${d.status === 'good' ? 'sparepart' : d.status === 'due_soon' ? 'oli' : 'lainnya'}">${ic(t.icon)}</span>
                <div class="c-main">
                  <div class="c-line1"><span class="c-title">${esc(d.name)}</span></div>
                  <div class="c-line2"><span>${t.label} · Berlaku s.d. <b>${fmtDate(d.expiry)}</b></span></div>
                </div>
                <div class="c-right">
                  <span class="chip ${d.status}">${d.badge}</span>
                </div>
              </div>
            </div>`;
        }).join('')}</div>`
      : '<div class="empty-box">Belum ada dokumen. Tambahkan pajak STNK, SIM, atau asuransi.</div>';
  }

  // Mini tab state untuk rata-rata km (day / week)
  let profileRateUnit = 'day';
  let wlRollover = 0;
  let nvRollover = 0;
  let modalRollover = 0;
  let profileRollover = 0;
  let wlOdoLimit = 100000;
  let nvOdoLimit = 100000;
  let profileOdoLimit = 100000;

  function setOdoLimitTabs(groupId, wrapId, customInputId, limitVal) {
    const group = $(groupId);
    const wrap = $(wrapId);
    const lim = Math.max(1000, Number(limitVal) || 100000);
    const preset = (lim === 100000 || lim === 1000000) ? String(lim) : 'custom';
    if (group) {
      group.querySelectorAll('.mini-tab-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.odoLimit === preset);
      });
    }
    if (wrap) wrap.classList.toggle('hidden', preset !== 'custom');
    if (preset === 'custom' && customInputId) setNumInput(customInputId, lim);
  }

  function updateRolloverPreviewHint(inputId, rollover, hintId, defaultMsg, limit = 100000) {
    const hintEl = $(hintId);
    if (!hintEl) return;
    const lim = Math.max(1000, Number(limit) || 100000);
    const raw = getNumInput(inputId);
    const r = Math.max(0, Number(rollover) || 0);
    const fakeProfile = { odoDisplayMode: 'reset', odoRolloverLimit: lim };
    if (r > 0) {
      const total = resolveOdoInput(raw, r, fakeProfile);
      hintEl.textContent = `Total tercatat: ${odoNum(total)} km (kode -${r}- saat kontak ON)`;
    } else if (raw >= lim) {
      const autoR = getOdoRolloverCount(raw, lim);
      hintEl.textContent = `Total tercatat: ${odoNum(raw)} km (otomatis terdeteksi ${autoR}x putaran -${autoR}-)`;
    } else {
      hintEl.textContent = defaultMsg;
    }
  }

  function updateRateConversionHint(val) {
    const n = Math.max(0, Number(val) || 0);
    const hint = $('rate-convert-hint');
    if (!hint) return;
    if (profileRateUnit === 'day') {
      hint.textContent = `≈ ${n} km/hari (${n * 7} km/minggu)`;
    } else {
      const perDay = Math.round(n / 7);
      hint.textContent = `≈ ${n} km/minggu (${perDay} km/hari)`;
    }
  }

  function setProfileRateUnit(unit) {
    if (unit === profileRateUnit) return;
    const input = $('input-daily-km');
    const curVal = Number(input.value) || (profileRateUnit === 'day' ? 30 : 210);
    profileRateUnit = unit;
    if (unit === 'week') {
      input.value = Math.round(curVal * 7);
      if ($('rate-unit-badge')) $('rate-unit-badge').textContent = 'km/minggu';
    } else {
      input.value = Math.max(1, Math.round(curVal / 7));
      if ($('rate-unit-badge')) $('rate-unit-badge').textContent = 'km/hari';
    }
    document.querySelectorAll('#mini-tab-rate-unit .mini-tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.rateUnit === unit);
    });
    updateRateConversionHint(input.value);
  }

  function renderTemplatePreview() {
    const sel = $('apply-template-select');
    if (!sel) return;
    const tplId = sel.value;
    const box = $('template-preview-box');
    const editBtn = $('btn-edit-template');
    const editLabel = $('btn-edit-template-label');
    const delBtn = $('btn-del-custom-tpl');

    if (tplId === '__create_custom__') {
      box.innerHTML = '<span style="font-size:11.5px;color:var(--text-2)">Klik tombol di bawah untuk membuat template kustom baru.</span>';
      if (editBtn) editBtn.hidden = true;
      if (delBtn) delBtn.hidden = true;
      if ($('template-action-row')) $('template-action-row').hidden = true;
      return;
    }

    if (!tplId || tplId === 'none') {
      box.innerHTML = '<span style="font-size:11.5px;color:var(--text-3)">Kosongkan daftar pengingat (buat manual sendiri).</span>';
      if (editBtn) editBtn.hidden = true;
      if (delBtn) delBtn.hidden = true;
      if ($('template-action-row')) $('template-action-row').hidden = true;
      return;
    }

    const tpl = getTemplateById(tplId);
    if (!tpl) {
      box.innerHTML = '';
      if (editBtn) editBtn.hidden = true;
      if (delBtn) delBtn.hidden = true;
      if ($('template-action-row')) $('template-action-row').hidden = true;
      return;
    }

    const isCustom = String(tpl.id).startsWith('ctpl-');
    if ($('template-action-row')) $('template-action-row').hidden = false;
    if (editBtn) {
      editBtn.hidden = false;
      if (editLabel) {
        editLabel.textContent = isCustom ? 'Edit Template' : 'Sesuaikan Template';
      }
    }
    if (delBtn) {
      delBtn.hidden = !isCustom;
    }

    box.innerHTML = `
      <div class="tpl-prev-head">
        <div class="tpl-prev-title-wrap">
          <span class="tpl-type-badge ${isCustom ? 'custom' : 'builtin'}">${isCustom ? '★ Kustom' : 'Model Bawaan'}</span>
          <strong>${esc(tpl.defaultName || tpl.label)}</strong>
          <small>(${esc(tpl.type)})</small>
        </div>
        <div class="tpl-prev-actions">
          <button type="button" class="btn-ghost-sm" id="btn-quick-edit-tpl" title="Edit / sesuaikan template ini">
            <svg class="ic"><use href="#i-edit"/></svg><span>${isCustom ? 'Edit' : 'Sesuaikan'}</span>
          </button>
          <span>${tpl.items.length} item</span>
        </div>
      </div>
      <div class="tpl-prev-tags">
        ${tpl.items.map((it) => `<span class="tpl-tag">${esc(it.name)} · <b>${num(it.intervalKm)} km</b> / ${it.intervalMonths} bln</span>`).join('')}
      </div>
    `;

    const quickEdit = $('btn-quick-edit-tpl');
    if (quickEdit) {
      quickEdit.addEventListener('click', () => {
        openCustomTemplateModal(tpl, false);
      });
    }
  }

  let profilePlateStyle = 'white';

  function renderPlatePickerUI(hostId, selectedStyle, previewPlate, previewYear, onSelect) {
    const host = $(hostId);
    if (!host) return;
    const active = getPlateStyleMeta(selectedStyle);
    const pText = formatPlateNumber(previewPlate, false) || (previewPlate || '').trim().toUpperCase() || 'B 1234 NI';
    const yText = `${String(previewYear == null ? '' : previewYear).trim() || new Date().getFullYear()}`;
    host.innerHTML = `
      <div class="plate-picker-preview">
        <div class="plate-picker-meta">
          <strong>Mode: ${esc(active.label)}</strong>
          <small>${esc(active.subtitle)}</small>
        </div>
        <div class="plate plate-${esc(active.key)}">
          <span>${esc(pText)}</span>
          <small>${esc(yText)}</small>
        </div>
      </div>
      <div class="plate-picker-grid">
        ${PLATE_STYLES.map((s) => `
          <button type="button" class="plate-opt ${s.key === active.key ? 'active' : ''}" data-plate-style="${esc(s.key)}">
            <span class="plate-swatch ${s.ev ? 'ev' : ''}" style="background:${s.bg};border-color:${s.border};"></span>
            <span class="plate-opt-text">
              <strong>${esc(s.label)}</strong>
              <small>${esc(s.shortNote)}</small>
            </span>
          </button>
        `).join('')}
      </div>
    `;
    host.querySelectorAll('[data-plate-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        onSelect(btn.dataset.plateStyle);
      });
    });
  }

  function updateProfilePlatePicker() {
    const p = state.profile;
    const plate = $('input-plate-number') ? $('input-plate-number').value : p.plateNumber;
    const year = $('input-vehicle-year') ? $('input-vehicle-year').value : String(p.year);
    const formatted = formatPlateNumber(plate, false) || plate || p.plateNumber;
    applyPlateBadge($('profile-preview-plate-box'), formatted, `${year || p.year}`, profilePlateStyle);
    renderPlatePickerUI('input-plate-picker', profilePlateStyle, plate, year, (nextStyle) => {
      profilePlateStyle = nextStyle;
      updateProfilePlatePicker();
    });
  }

  function renderProfile() {
    const p = state.profile;
    profilePlateStyle = p.plateStyle || defaultPlateStyleForType(p.type);
    $('profile-preview-icon').innerHTML = vehicleIcon(p.type);
    $('profile-preview-type').textContent = p.type;
    $('profile-preview-name').textContent = p.name;
    applyPlateBadge($('profile-preview-plate-box'), p.plateNumber, `${p.year}`, profilePlateStyle);

    // Render Akun Aktif & Logout Card
    const accs = loadAccounts();
    const activeAccId = getActiveAccountId();
    const activeAcc = accs.find((a) => a.id === activeAccId) || { name: p.name || 'Akun Utama' };
    if ($('account-user-name')) $('account-user-name').textContent = activeAcc.name;
    if ($('account-user-meta')) {
      const vCount = store.vehicles ? store.vehicles.length : 1;
      $('account-user-meta').textContent = `${vCount} Kendaraan · ${p.name}`;
    }

    setVehicleTypeSelect('input-vehicle-type', 'input-vehicle-type-custom', p.type);
    $('input-vehicle-name').value = p.name;
    $('input-plate-number').value = p.plateNumber;
    $('input-vehicle-year').value = p.year;
    profileOdoLimit = getOdoRolloverLimit(p);
    setOdoLimitTabs('mini-tab-profile-limit', 'profile-limit-custom-wrap', 'input-odo-limit-custom', profileOdoLimit);
    setNumInput('input-current-odo', odoInputDisplayVal(p.currentOdo, p));
    profileRollover = getOdoRolloverCount(p.currentOdo, profileOdoLimit);
    setRolloverTabs('mini-tab-profile-rollover', profileRollover);
    if ($('mini-tab-profile-rollover')) {
      $('mini-tab-profile-rollover').hidden = getOdoDisplayMode(p) === 'continue';
    }
    const odoDispMode = getOdoDisplayMode(p);
    document.querySelectorAll('#mini-tab-odo-display .mini-tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.odoDisplay === odoDispMode);
    });
    if ($('lbl-profile-odo-display')) {
      $('lbl-profile-odo-display').textContent = `Tampilan ≥ ${formatOdoLimitLabel(profileOdoLimit)} km`;
    }
    if ($('profile-odo-display-hint')) {
      const roll = getOdoRolloverCount(p.currentOdo, profileOdoLimit);
      if (roll > 0) {
        $('profile-odo-display-hint').textContent = `Dari awal: ${odoNum(getOdoMeterValue(p.currentOdo, profileOdoLimit))} km (-${roll}-) · Lanjutkan: ${odoNum(p.currentOdo)} km`;
      } else {
        $('profile-odo-display-hint').textContent = `Contoh ≥ ${formatOdoLimitLabel(profileOdoLimit)} km: Dari awal 17.954,2 (-1-) · Lanjutkan ${odoNum(profileOdoLimit + 17954.2)} km`;
      }
    }
    updateProfilePlatePicker();

    // Mini tab rata-rata penggunaan (Per Hari / Per Minggu)
    if (profileRateUnit === 'day') {
      $('input-daily-km').value = p.dailyKm;
      if ($('rate-unit-badge')) $('rate-unit-badge').textContent = 'km/hari';
    } else {
      $('input-daily-km').value = Math.round(p.dailyKm * 7);
      if ($('rate-unit-badge')) $('rate-unit-badge').textContent = 'km/minggu';
    }
    document.querySelectorAll('#mini-tab-rate-unit .mini-tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.rateUnit === profileRateUnit);
    });
    updateRateConversionHint($('input-daily-km').value);

    $('btn-delete-vehicle').disabled = store.vehicles.length <= 1;

    // Populate template selector in Profile filtered by active vehicle category (motor vs mobil)
    const currentSelected = $('apply-template-select').value;
    const preferredTplId = p.templateId || (currentSelected && currentSelected !== '__create_custom__' ? currentSelected : 'vario-pcx');
    populateTemplateSelects(p.type, $('apply-template-select'), preferredTplId, false);
    renderTemplatePreview();

    const activeTpl = getTemplateById(p.templateId);
    $('template-active-label').textContent = activeTpl
      ? `Aktif: ${activeTpl.label}`
      : 'Pilih model atau buat template kustom';

    const r = p.odoReminder;
    const o = evalOdoReminder();
    $('input-odo-rem-enabled').checked = r.enabled;
    $('input-odo-rem-val').value = r.value;
    $('input-odo-rem-unit').value = r.unit;
    $('profile-odo-rem-status').textContent = !o.enabled ? 'Nonaktif' : o.isDue ? `${o.label} · saatnya update` : `${o.label} · ${o.remDays} hari lagi`;
    const body = $('odo-reminder-settings-body');
    body.style.opacity = r.enabled ? '1' : '.45';
    body.style.pointerEvents = r.enabled ? 'auto' : 'none';
    document.querySelectorAll('[data-odo-preset]').forEach((c) => c.classList.toggle('active', c.dataset.odoPreset === `${r.value}-${r.unit}`));

    updateSyncStatusUI();
    updateNotifUI();
  }

  function renderVehicleList() {
    $('vehicle-list').innerHTML = store.vehicles.map((v) => `
      <button type="button" class="row-card clickable ${v.id === store.activeId ? 'active-item' : ''}" data-switch-vehicle="${v.id}">
        <span class="v-avatar">${vehicleIcon(v.profile.type)}</span>
        <div class="row-body"><div class="row-title">${esc(v.profile.name)}</div><div class="row-meta">${esc(v.profile.plateNumber)} · ${formatOdoDisplay(v.profile.currentOdo, v.profile)} km${odoRolloverBadgeHtml(v.profile.currentOdo, v.profile)}</div></div>
        ${v.id === store.activeId ? `<span style="color:var(--primary)">${ic('check')}</span>` : ''}
      </button>`).join('');
  }

  function renderAll() {
    applyTheme();
    renderHeader();
    renderRingkasan();
    renderRiwayat();
    renderChecklist();
    renderDocs();
    renderProfile();
  }

  // ---------------- Toast with Undo & Custom Confirm (UI/UX #2) ----------------
  function toast(msg, undoCallback) {
    const el = document.createElement('div');
    el.className = 'toast-msg';
    const span = document.createElement('span');
    span.textContent = msg;
    el.appendChild(span);

    if (typeof undoCallback === 'function') {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'toast-undo';
      btn.textContent = 'Urungkan';
      btn.addEventListener('click', () => {
        undoCallback();
        el.remove();
      });
      el.appendChild(btn);
    }

    $('toast-container').appendChild(el);
    setTimeout(() => {
      if (!el.parentNode) return;
      el.style.opacity = '0';
      el.style.transition = 'opacity .25s';
      setTimeout(() => el.remove(), 260);
    }, undoCallback ? 4800 : 2500);
  }

  let confirmCallback = null;
  function askConfirm(title, message, okLabel, onConfirm) {
    $('confirm-title').textContent = title || 'Konfirmasi';
    $('confirm-msg').textContent = message || 'Apakah Anda yakin?';
    $('confirm-ok').textContent = okLabel || 'Hapus';
    confirmCallback = onConfirm;
    openModal('modal-confirm');
  }

  const openModal = (id) => { $(id).classList.add('open'); $(id).setAttribute('aria-hidden', 'false'); };
  const closeModal = (id) => { $(id).classList.remove('open'); $(id).setAttribute('aria-hidden', 'true'); };

  function switchTab(id) {
    document.querySelectorAll('.tab-pane').forEach((p) => p.classList.toggle('active', p.id === id));
    document.querySelectorAll('.nav-tab').forEach((b) => b.classList.toggle('active', b.dataset.target === id));
    if ($('btn-add-reminder')) $('btn-add-reminder').classList.toggle('hidden', id !== 'tab-ringkasan');
    $('app-content').scrollTop = 0;
  }

  function download(filename, text, mime) {
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 500);
  }

  // ---------------- Detail Modal (#modal-item) ----------------
  function openItemDetail(kind, id) {
    if (kind === 'rem') {
      const raw = state.reminders.find((r) => r.id === id);
      if (!raw) return;
      const it = evalReminder(raw);
      $('item-title').textContent = it.name;
      $('item-body').innerHTML = it.trackingMode === 'condition'
        ? `
          <dt>Kategori</dt><dd>${(CAT[it.category] || CAT.servis).label}</dd>
          <dt>Mode</dt><dd>Ganti Saat Rusak / Kondisi</dd>
          <dt>Status</dt><dd>${it.badge}</dd>
          <dt>Terakhir Diganti</dt><dd>${Number(it.lastOdo) > 0 ? `${formatOdoDisplay(it.lastOdo)} km${odoRolloverBadgeHtml(it.lastOdo, state.profile)} · ` : ''}${fmtDate(it.lastDate)}</dd>
          <dt>Estimasi Biaya</dt><dd>${rp(it.estCost)}</dd>
          ${it.notes ? `<dt>Catatan</dt><dd>${esc(it.notes)}</dd>` : ''}
        `
        : `
          <dt>Kategori</dt><dd>${(CAT[it.category] || CAT.servis).label}</dd>
          <dt>Status</dt><dd>${it.badge} (${Math.round(it.maxPct)}%)</dd>
          <dt>Target Odometer</dt><dd>${formatOdoDisplay(it.targetOdo)} km${odoRolloverBadgeHtml(it.targetOdo, state.profile)} (tiap ${num(it.intervalKm)} km)</dd>
          <dt>Target Waktu</dt><dd>${fmtDate(it.targetDate)} (tiap ${it.intervalMonths} bln)</dd>
          <dt>Servis Terakhir</dt><dd>${formatOdoDisplay(it.lastOdo)} km${odoRolloverBadgeHtml(it.lastOdo, state.profile)} · ${fmtDate(it.lastDate)}</dd>
          <dt>Estimasi Biaya</dt><dd>${rp(it.estCost)}</dd>
          ${it.notes ? `<dt>Catatan</dt><dd>${esc(it.notes)}</dd>` : ''}
        `;
      $('item-actions').innerHTML = `
        <button type="button" class="btn-primary" data-item-act="complete-rem" data-id="${it.id}">Catat Selesai</button>
        ${it.trackingMode === 'condition' ? '' : `<button type="button" class="btn-ghost" data-item-act="export-rem-ics" data-id="${it.id}">Kalender (.ics)</button>`}
        <button type="button" class="btn-ghost" data-item-act="edit-rem" data-id="${it.id}">Edit</button>
        <button type="button" class="btn-ghost" style="color:var(--danger)" data-item-act="delete-rem" data-id="${it.id}">Hapus</button>
      `;
      openModal('modal-item');
    } else if (kind === 'doc') {
      const raw = state.documents.find((d) => d.id === id);
      if (!raw) return;
      const d = evalDoc(raw);
      const t = DOC_TYPES[d.type] || DOC_TYPES.lainnya;
      $('item-title').textContent = d.name;
      $('item-body').innerHTML = `
        <dt>Jenis</dt><dd>${t.label}</dd>
        <dt>Berlaku Sampai</dt><dd>${fmtDate(d.expiry)} (${d.badge})</dd>
        <dt>Pengingat</dt><dd>${d.remindDays} hari sebelum jatuh tempo</dd>
        ${d.notes ? `<dt>Catatan</dt><dd>${esc(d.notes)}</dd>` : ''}
      `;
      $('item-actions').innerHTML = `
        <button type="button" class="btn-primary" data-item-act="renew-doc" data-id="${d.id}">Perpanjang</button>
        <button type="button" class="btn-ghost" data-item-act="export-doc-ics" data-id="${d.id}">Kalender (.ics)</button>
        <button type="button" class="btn-ghost" data-item-act="edit-doc" data-id="${d.id}">Edit</button>
        <button type="button" class="btn-ghost" style="color:var(--danger)" data-item-act="delete-doc" data-id="${d.id}">Hapus</button>
      `;
      openModal('modal-item');
    }
  }

  // ---------------- Kalender (.ics) & Notifikasi Browser ----------------
  function icsEscape(s) {
    return String(s == null ? '' : s)
      .replace(/\\/g, '\\\\')
      .replace(/;/g, '\\;')
      .replace(/,/g, '\\,')
      .replace(/\r?\n/g, '\\n');
  }

  function icsDate(iso) {
    return String(iso || today()).replace(/-/g, '').slice(0, 8);
  }

  function buildIcsContent(events) {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Servis.In//Jadwal Perawatan Kendaraan//ID',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH'
    ];
    events.forEach((ev) => {
      const start = icsDate(ev.dateISO);
      const end = icsDate(addDays(ev.dateISO, 1));
      const alarmDays = Math.max(1, Number(ev.remindDays) || 1);
      lines.push(
        'BEGIN:VEVENT',
        `UID:${icsEscape(ev.uid)}@servis.in`,
        `DTSTAMP:${stamp}`,
        `DTSTART;VALUE=DATE:${start}`,
        `DTEND;VALUE=DATE:${end}`,
        `SUMMARY:${icsEscape(ev.title)}`,
        `DESCRIPTION:${icsEscape(ev.description || '')}`,
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:${icsEscape(ev.title)}`,
        `TRIGGER:-P${alarmDays}D`,
        'END:VALARM',
        'END:VEVENT'
      );
    });
    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  }

  function reminderToIcsEvent(raw) {
    const it = evalReminder(raw);
    const p = state.profile;
    return {
      uid: `rem-${it.id}`,
      dateISO: it.effectiveDue,
      remindDays: 3,
      title: `[Servis.In] ${it.name} — ${p.name}`,
      description: `Kendaraan: ${p.name} (${p.plateNumber})\\nTarget Odometer: ${formatOdoDisplay(it.targetOdo, p)} km\\nEstimasi Biaya: ${rp(it.estCost)}${it.notes ? '\\nCatatan: ' + it.notes : ''}`
    };
  }

  function docToIcsEvent(raw) {
    const d = evalDoc(raw);
    const p = state.profile;
    const t = DOC_TYPES[d.type] || DOC_TYPES.lainnya;
    return {
      uid: `doc-${d.id}`,
      dateISO: d.expiry,
      remindDays: d.remindDays || 14,
      title: `[Servis.In] Jatuh Tempo ${d.name} — ${p.name}`,
      description: `Jenis: ${t.label}\\nKendaraan: ${p.name} (${p.plateNumber})\\nBerlaku sampai: ${fmtDate(d.expiry)}${d.notes ? '\\nCatatan: ' + d.notes : ''}`
    };
  }

  function exportAllSchedulesIcs() {
    const events = [
      ...state.reminders.filter((r) => r.trackingMode !== 'condition').map(reminderToIcsEvent),
      ...state.documents.map(docToIcsEvent)
    ];
    if (!events.length) {
      toast('Belum ada jadwal perawatan atau dokumen untuk diekspor');
      return;
    }
    const slug = (state.profile.name || 'kendaraan').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'kendaraan';
    download(`servisin-jadwal-${slug}-${today()}.ics`, buildIcsContent(events), 'text/calendar;charset=utf-8');
    toast(`${events.length} jadwal diekspor ke Kalender (.ics)`);
  }

  function updateNotifUI() {
    const toggle = $('input-notif-enabled');
    const statusEl = $('notif-perm-status');
    const testBtn = $('btn-test-notif');
    if (!toggle || !statusEl) return;
    if (!('Notification' in window)) {
      toggle.checked = false;
      toggle.disabled = true;
      statusEl.textContent = 'Browser ini belum mendukung notifikasi web.';
      if (testBtn) testBtn.hidden = true;
      return;
    }
    const perm = Notification.permission;
    const active = Boolean(store && store.notifEnabled) && perm === 'granted';
    toggle.checked = active;
    toggle.disabled = false;
    if (perm === 'denied') {
      statusEl.textContent = 'Izin diblokir browser. Aktifkan lewat pengaturan situs.';
      if (testBtn) testBtn.hidden = true;
    } else if (active) {
      statusEl.textContent = 'Aktif · pengingat otomatis saat ada jadwal dekat/lewat.';
      if (testBtn) testBtn.hidden = false;
    } else if (perm === 'granted') {
      statusEl.textContent = 'Izin diberikan (nonaktif).';
      if (testBtn) testBtn.hidden = false;
    } else {
      statusEl.textContent = 'Izin notifikasi: belum aktif.';
      if (testBtn) testBtn.hidden = true;
    }
  }

  function maybeShowDailyNotification(force = false) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    if (!force && (!store || !store.notifEnabled)) return;
    const t = today();
    if (!force && localStorage.getItem(NOTIF_DATE_KEY) === t) return;

    const urgentRems = evaluated().filter((r) => r.status !== 'good');
    const urgentDocs = docsEval().filter((d) => d.status !== 'good');
    const odo = evalOdoReminder();
    const parts = [];
    if (urgentRems.length) parts.push(`${urgentRems.length} perawatan (${urgentRems[0].name})`);
    if (urgentDocs.length) parts.push(`${urgentDocs.length} dokumen (${urgentDocs[0].name})`);
    if (odo.isDue) parts.push('saatnya update odometer');

    if (!parts.length && !force) return;
    const body = parts.length
      ? `${state.profile.name}: ${parts.join(', ')}.`
      : `${state.profile.name}: Semua jadwal servis & dokumen aman.`;
    try {
      new Notification('Pengingat Servis.In', { body, icon: 'assets/logo.png' });
      localStorage.setItem(NOTIF_DATE_KEY, t);
    } catch (err) {
      if (force) toast('Gagal menampilkan notifikasi di browser ini');
    }
  }

  // ---------------- Sinkronisasi Antar Perangkat ----------------
  function encodeSyncCode() {
    const payload = JSON.stringify({ app: 'servis.in', v: 4, store });
    const bytes = new TextEncoder().encode(payload);
    let binary = '';
    bytes.forEach((b) => { binary += String.fromCharCode(b); });
    return 'SI1:' + btoa(binary);
  }

  function decodeSyncCode(codeStr) {
    const clean = (codeStr || '').trim();
    if (!clean.startsWith('SI1:')) throw new Error('Prefix tidak valid');
    const binary = atob(clean.slice(4));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const json = new TextDecoder().decode(bytes);
    const parsed = JSON.parse(json);
    if (!parsed || parsed.app !== 'servis.in' || !parsed.store || !Array.isArray(parsed.store.vehicles)) {
      throw new Error('Data tidak valid');
    }
    return parsed.store;
  }

  async function writeToSyncFile() {
    if (!syncFileHandle) return;
    const writable = await syncFileHandle.createWritable();
    await writable.write(JSON.stringify({ app: 'servis.in', version: 4, exportedAt: new Date().toISOString(), store }, null, 2));
    await writable.close();
  }

  async function readFromSyncFile() {
    if (!syncFileHandle) return;
    const file = await syncFileHandle.getFile();
    const text = await file.text();
    if (!text.trim()) {
      await writeToSyncFile();
      return;
    }
    const data = JSON.parse(text);
    if (data && data.store && Array.isArray(data.store.vehicles)) {
      const remoteTime = new Date(data.store.updatedAt || data.exportedAt || 0).getTime();
      const localTime = new Date(store.updatedAt || 0).getTime();
      if (remoteTime > localTime) {
        data.store.vehicles.forEach(normalizeVehicle);
        store = data.store;
        state = getActive();
        localStorage.setItem(STORE_KEY, JSON.stringify(store));
        renderAll();
        toast('Data terbaru dimuat dari file sinkron');
      } else {
        await writeToSyncFile();
        toast('File sinkron diperbarui');
      }
    }
  }

  function updateSyncStatusUI() {
    const hasFS = 'showOpenFilePicker' in window && 'showSaveFilePicker' in window;
    $('sync-file-unsupported').hidden = hasFS;
    $('btn-sync-new').hidden = !hasFS || !!syncFileHandle;
    $('btn-sync-pick').hidden = !hasFS || !!syncFileHandle;
    $('btn-sync-now').hidden = !syncFileHandle;
    $('btn-sync-off').hidden = !syncFileHandle;
    if ($('btn-share-backup')) $('btn-share-backup').hidden = !(navigator.canShare && navigator.share);

    if (syncFileHandle) {
      $('sync-status-short').textContent = `Terhubung: ${syncFileHandle.name}`;
      $('sync-file-status').textContent = `File aktif: ${syncFileHandle.name} (tersimpan otomatis)`;
    } else {
      $('sync-status-short').textContent = 'Siap (Kode Sinkron / File Cloud)';
      $('sync-file-status').textContent = 'Belum ada file sinkron yang dihubungkan';
    }
    if (store.updatedAt) {
      const d = new Date(store.updatedAt);
      $('sync-updated').textContent = `Terakhir diperbarui: ${fmtDate(fmtISO(d))} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }
  }

  // ---------------- Swipe & Pull-to-Refresh Gestures (Touch + Mouse Drag) ----------------
  function initGestures() {
    const content = $('app-content');
    let startX = 0, startY = 0, activeSwipeWrap = null, pulling = false, isDown = false;

    function onStart(x, y, target) {
      startX = x;
      startY = y;
      isDown = true;
      activeSwipeWrap = target.closest('[data-swipe-row]');
      pulling = content.scrollTop === 0 && !target.closest('button, input, select, textarea');
    }

    function onMove(x, y) {
      if (!isDown) return;
      const dx = x - startX;
      const dy = y - startY;

      if (activeSwipeWrap && Math.abs(dx) > 22 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        document.querySelectorAll('[data-swipe-row].swiped').forEach((w) => {
          if (w !== activeSwipeWrap) w.classList.remove('swiped');
        });
        activeSwipeWrap.classList.toggle('swiped', dx < -28);
      }

      if (pulling && dy > 42 && Math.abs(dy) > Math.abs(dx) * 1.8 && content.scrollTop === 0) {
        $('ptr').classList.add('active');
        $('ptr-text').textContent = dy > 80 ? 'Lepaskan untuk memuat ulang' : 'Tarik untuk memuat ulang';
      }
    }

    function onEnd() {
      if (!isDown) return;
      isDown = false;
      const ptr = $('ptr');
      if (ptr.classList.contains('active')) {
        ptr.classList.remove('active');
        renderAll();
        toast('Data diperbarui');
      }
      activeSwipeWrap = null;
      pulling = false;
    }

    content.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) onStart(e.touches[0].clientX, e.touches[0].clientY, e.target);
    }, { passive: true });
    content.addEventListener('touchmove', (e) => {
      if (e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    content.addEventListener('touchend', onEnd, { passive: true });

    content.addEventListener('mousedown', (e) => {
      if (e.button === 0) onStart(e.clientX, e.clientY, e.target);
    });
    window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
    window.addEventListener('mouseup', onEnd);

    document.addEventListener('click', (e) => {
      if (!e.target.closest('[data-swipe-row]')) {
        document.querySelectorAll('[data-swipe-row].swiped').forEach((w) => w.classList.remove('swiped'));
      }
    });
  }

  // ---------------- Custom Template Modal Builder ----------------
  function createCustomTplRowHTML(item) {
    const it = item || { category: 'oli', name: '', intervalKm: 3000, intervalMonths: 3, estCost: 75000, notes: '' };
    return `
      <div class="ctpl-row" data-ctpl-row>
        <div class="ctpl-row-top">
          <select class="form-control" data-ctpl-field="category">
            <option value="oli" ${it.category === 'oli' ? 'selected' : ''}>Ganti Oli</option>
            <option value="servis" ${it.category === 'servis' ? 'selected' : ''}>Servis</option>
            <option value="sparepart" ${it.category === 'sparepart' ? 'selected' : ''}>Sparepart</option>
            <option value="lainnya" ${it.category === 'lainnya' ? 'selected' : ''}>Lainnya</option>
          </select>
          <input type="text" class="form-control" data-ctpl-field="name" placeholder="Nama perawatan (misal: Oli Mesin)" value="${esc(it.name)}" required maxlength="60">
          <button type="button" class="btn-ghost-icon" data-ctpl-del title="Hapus baris">${ic('trash')}</button>
        </div>
        <div class="ctpl-row-sub">
          <input type="number" class="form-control" data-ctpl-field="intervalKm" placeholder="KM (3000)" value="${Number(it.intervalKm) || 3000}" min="100" step="50" required title="Interval Kilometer">
          <input type="number" class="form-control" data-ctpl-field="intervalMonths" placeholder="Bln (3)" value="${Number(it.intervalMonths) || 3}" min="0.5" step="0.5" required title="Interval Bulan">
          <input type="number" class="form-control" data-ctpl-field="estCost" placeholder="Biaya Rp" value="${Number(it.estCost) || 0}" min="0" step="500" required title="Estimasi Biaya (Rp)">
        </div>
      </div>
    `;
  }

  function updateCtplCount() {
    $('ctpl-item-count').textContent = document.querySelectorAll('#ctpl-items-list [data-ctpl-row]').length;
  }

  let customTplTarget = null;

  function openCustomTemplateModal(existingTpl, fromCurrentReminders, targetContext = null) {
    customTplTarget = targetContext;
    const submitBtn = document.querySelector('#form-custom-template button[type="submit"]');
    if (submitBtn) {
      submitBtn.textContent = customTplTarget ? 'Simpan Template' : 'Simpan & Gunakan';
    }
    if (existingTpl) {
      const isCustom = String(existingTpl.id).startsWith('ctpl-');
      $('modal-ctpl-title').textContent = isCustom
        ? 'Edit template kustom'
        : 'Sesuaikan template: ' + (existingTpl.defaultName || existingTpl.label);
      $('ctpl-id').value = isCustom ? existingTpl.id : '';
      $('ctpl-name').value = isCustom
        ? (existingTpl.defaultName || existingTpl.label)
        : (existingTpl.defaultName || existingTpl.label) + ' (Kustom)';
      $('ctpl-type').value = existingTpl.type || state.profile.type;
      $('ctpl-items-list').innerHTML = (existingTpl.items || []).map(createCustomTplRowHTML).join('');
    } else if (fromCurrentReminders) {
      $('modal-ctpl-title').textContent = 'Simpan jadi template kustom';
      $('ctpl-id').value = '';
      $('ctpl-name').value = state.profile.name + ' (Kustom)';
      $('ctpl-type').value = state.profile.type;
      const source = state.reminders.length ? state.reminders : MODEL_TEMPLATES[0].items;
      $('ctpl-items-list').innerHTML = source.map(createCustomTplRowHTML).join('');
    } else {
      $('modal-ctpl-title').textContent = 'Buat template kustom baru';
      $('ctpl-id').value = '';
      $('ctpl-name').value = '';
      $('ctpl-type').value = targetContext === 'welcome'
        ? $('wl-type').value
        : targetContext === 'add-vehicle'
          ? $('nv-type').value
          : state.profile.type;
      const starter = [
        { category: 'oli', name: 'Oli Mesin', intervalKm: 2500, intervalMonths: 2, estCost: 70000 },
        { category: 'servis', name: 'Servis Berkala', intervalKm: 4000, intervalMonths: 3, estCost: 90000 },
        { category: 'sparepart', name: 'Kampas Rem', intervalKm: 8000, intervalMonths: 6, estCost: 75000 }
      ];
      $('ctpl-items-list').innerHTML = starter.map(createCustomTplRowHTML).join('');
    }
    updateCtplCount();
    openModal('modal-custom-template');
  }

  // ---------------- Action Handler (Shared between Row, Swipe & Detail Modal) ----------------
  function handleDataAction(a, id) {
    if (a === 'complete-rem') {
      const r = state.reminders.find((x) => x.id === id); if (!r) return;
      $('comp-rem-id').value = r.id;
      $('comp-item-title').textContent = r.name;
      setNumInput('comp-odo', odoInputDisplayVal(state.profile.currentOdo));
      $('comp-date').value = today();
      setNumInput('comp-cost', r.estCost);
      $('comp-note').value = '';
      openModal('modal-complete-service');
    } else if (a === 'edit-rem') {
      const r = state.reminders.find((x) => x.id === id); if (!r) return;
      $('modal-reminder-title').textContent = 'Edit pengingat';
      $('rem-id').value = r.id; $('rem-category').value = r.category; $('rem-name').value = r.name;
      setReminderModalMode(r.trackingMode === 'condition' ? 'condition' : 'interval', r.conditionStatus || 'good');
      setNumInput('rem-interval-km', r.intervalKm || 3000); $('rem-interval-months').value = r.intervalMonths || 3;
      if (Number(r.lastOdo) > 0) {
        setNumInput('rem-last-odo', odoInputDisplayVal(r.lastOdo));
      } else {
        $('rem-last-odo').value = '';
      }
      $('rem-last-date').value = r.lastDate;
      setNumInput('rem-est-cost', r.estCost); $('rem-notes').value = r.notes || '';
      openModal('modal-reminder');
    } else if (a === 'delete-rem') {
      const r = state.reminders.find((x) => x.id === id); if (!r) return;
      askConfirm('Hapus Pengingat', `Hapus pengingat "${r.name}"?`, 'Hapus', () => {
        const idx = state.reminders.findIndex((x) => x.id === id);
        const removed = state.reminders.splice(idx, 1)[0];
        save(); renderAll();
        toast(`"${removed.name}" dihapus`, () => {
          state.reminders.splice(idx, 0, removed);
          save(); renderAll();
        });
      });
    } else if (a === 'edit-exp') {
      const x = state.expenses.find((y) => y.id === id); if (!x) return;
      $('modal-expense-title').textContent = 'Edit riwayat';
      $('exp-id').value = x.id; $('exp-title').value = x.title; $('exp-category').value = x.category;
      setNumInput('exp-cost', x.cost); $('exp-date').value = x.date; setNumInput('exp-odo', x.odo ? odoInputDisplayVal(x.odo) : 0); $('exp-note').value = x.note || '';
      openModal('modal-expense');
    } else if (a === 'delete-exp') {
      const x = state.expenses.find((y) => y.id === id); if (!x) return;
      askConfirm('Hapus Catatan Riwayat', `Hapus catatan "${x.title}" (${rp(x.cost)})?`, 'Hapus', () => {
        const idx = state.expenses.findIndex((y) => y.id === id);
        const removed = state.expenses.splice(idx, 1)[0];
        save(); renderAll();
        toast('Catatan riwayat dihapus', () => {
          state.expenses.splice(idx, 0, removed);
          save(); renderAll();
        });
      });
    } else if (a === 'export-rem-ics') {
      const raw = state.reminders.find((x) => x.id === id); if (!raw) return;
      const ev = reminderToIcsEvent(raw);
      download(`servisin-${raw.id}.ics`, buildIcsContent([ev]), 'text/calendar;charset=utf-8');
      toast(`"${raw.name}" diekspor ke Kalender (.ics)`);
    } else if (a === 'export-doc-ics') {
      const raw = state.documents.find((x) => x.id === id); if (!raw) return;
      const ev = docToIcsEvent(raw);
      download(`servisin-${raw.id}.ics`, buildIcsContent([ev]), 'text/calendar;charset=utf-8');
      toast(`"${raw.name}" diekspor ke Kalender (.ics)`);
    } else if (a === 'delete-log') {
      if (state.odoLog.length <= 1) { toast('Minimal satu catatan odometer'); return; }
      const entry = state.odoLog.find((x) => x.date === id); if (!entry) return;
      askConfirm('Hapus Catatan Odometer', `Hapus catatan odometer ${formatOdoDisplay(entry.odo)} km (${fmtDate(entry.date)})?`, 'Hapus', () => {
        state.odoLog = state.odoLog.filter((x) => x.date !== id);
        save(); renderAll();
        toast('Catatan odometer dihapus', () => {
          recordOdo(entry.odo, entry.date);
          save(); renderAll();
        });
      });
    } else if (a === 'edit-doc' || a === 'renew-doc') {
      const d = state.documents.find((x) => x.id === id); if (!d) return;
      const renew = a === 'renew-doc';
      $('modal-doc-title').textContent = renew ? 'Perpanjang dokumen' : 'Edit dokumen';
      $('doc-id').value = d.id; $('doc-type').value = d.type; $('doc-name').value = d.name;
      const base = d.expiry > today() ? d.expiry : today();
      $('doc-expiry').value = renew ? addMonths(base, (DOC_TYPES[d.type] || DOC_TYPES.lainnya).renew) : d.expiry;
      $('doc-remind-days').value = d.remindDays; $('doc-notes').value = d.notes || '';
      openModal('modal-doc');
    } else if (a === 'delete-doc') {
      const d = state.documents.find((x) => x.id === id); if (!d) return;
      askConfirm('Hapus Dokumen', `Hapus dokumen "${d.name}"?`, 'Hapus', () => {
        const idx = state.documents.findIndex((x) => x.id === id);
        const removed = state.documents.splice(idx, 1)[0];
        save(); renderAll();
        toast(`Dokumen "${removed.name}" dihapus`, () => {
          state.documents.splice(idx, 0, removed);
          save(); renderAll();
        });
      });
    } else if (a === 'edit-insp') {
      const insp = state.inspections.find((x) => x.id === id); if (!insp) return;
      $('modal-insp-title').textContent = 'Edit item pemeriksaan';
      $('insp-id').value = insp.id;
      $('insp-title-input').value = insp.title;
      $('insp-sub-input').value = insp.sub || '';
      $('insp-status-input').value = insp.status || 'ok';
      openModal('modal-inspection');
    } else if (a === 'delete-insp') {
      const insp = state.inspections.find((x) => x.id === id); if (!insp) return;
      askConfirm('Hapus Pemeriksaan Fisik', `Hapus item "${insp.title}"?`, 'Hapus', () => {
        const idx = state.inspections.findIndex((x) => x.id === id);
        const removed = state.inspections.splice(idx, 1)[0];
        save(); renderChecklist();
        toast(`"${removed.title}" dihapus`, () => {
          state.inspections.splice(idx, 0, removed);
          save(); renderChecklist();
        });
      });
    }
  }

  // ---------------- Event Listeners ----------------
  function syncAppVersionUI() {
    if ($('splash-ver-text')) $('splash-ver-text').textContent = `Versi ${APP_VERSION}`;
    if ($('splash-footer-text')) $('splash-footer-text').textContent = `Williyanto Adi 2026 · v${APP_VERSION}`;
    if ($('sidebar-ver-text')) $('sidebar-ver-text').textContent = `Williyanto Adi 2026 · v${APP_VERSION}`;
    if ($('about-ver-text')) $('about-ver-text').textContent = `Versi ${APP_VERSION}`;
    if ($('about-updated-date')) $('about-updated-date').textContent = `Pembaruan terbaru: ${APP_UPDATED_DATE}`;
    if ($('profile-about-ver')) {
      $('profile-about-ver').innerHTML = `v${esc(APP_VERSION)}<svg class="ic"><use href="#i-chevron-right"/></svg>`;
    }
  }

  function init() {
    syncAppVersionUI();
    let wlSetupMode = 'template'; // 'template' | 'blank' | 'restore'
    let wlPlateStyle = 'white';

    // Pastikan splash intro selalu bisa ditutup & tidak pernah stuck
    const splashEl = $('app-splash');
    const finishSplash = () => {
      if (splashEl) splashEl.classList.add('is-done');
      try {
        if (isBrandNewUser || isLoggedOut) {
          renderWelcomeScreen('login');
          openModal('modal-welcome');
        }
      } catch (err) {
        console.error('finishSplash error:', err);
      }
    };
    if (splashEl) {
      let splashDismissed = false;
      const dismissOnce = () => {
        if (splashDismissed) return;
        splashDismissed = true;
        finishSplash();
      };
      splashEl.addEventListener('click', dismissOnce);
      setTimeout(dismissOnce, 1750);
    }

    setupFormattedNumericInputs();
    setupPlateInputs();
    initGestures();

    // ---------------- Layar Awal (Onboarding: Template / Kosongan / Restore JSON) ----------------

    function hashPassword(pw) {
      const str = String(pw || '');
      let h = 2166136261;
      for (let i = 0; i < str.length; i += 1) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return 'h1:' + (h >>> 0).toString(16);
    }

    function updateWlPlatePicker() {
      // Plat nomor & mode plat nomor diatur setelah daftar melalui menu Profil -> Pengaturan
    }

    function switchWelcomeMode(mode) {
      wlSetupMode = mode;
      document.querySelectorAll('[data-wl-mode]').forEach((b) => {
        b.classList.toggle('active', b.dataset.wlMode === mode);
      });
      const formEl = $('form-welcome');
      const restoreEl = $('wl-restore-section');
      const tplGroup = $('wl-template-group');
      const blankNote = $('wl-blank-note');
      const submitBtn = $('btn-wl-submit');
      const restoreBack = $('btn-wl-restore-back');

      if (mode === 'restore') {
        if (formEl) formEl.hidden = true;
        if (restoreEl) restoreEl.hidden = false;
        if (restoreBack) restoreBack.style.display = 'inline-flex';
        return;
      }

      if (formEl) formEl.hidden = false;
      if (restoreEl) restoreEl.hidden = true;
      const isBlank = mode === 'blank';
      if (tplGroup) tplGroup.hidden = isBlank;
      if (blankNote) blankNote.hidden = !isBlank;
      if (submitBtn) {
        submitBtn.textContent = isBlank ? 'Daftar dengan Data Kosong' : 'Daftar & Mulai Gunakan Servis.In';
      }
      if (isBlank) {
        const tpl = getTemplateById($('wl-template').value);
        if (tpl && $('wl-name').value.trim() === tpl.defaultName) $('wl-name').value = '';
        setNumInput('wl-odo', 0);
      } else {
        const tpl = getTemplateById($('wl-template').value);
        if (tpl && !$('wl-name').value.trim()) $('wl-name').value = tpl.defaultName;
      }
    }

    function setWelcomeAuthStatus(elId, msg, tone) {
      const el = $(elId);
      if (!el) return;
      if (!msg) {
        el.hidden = true;
        el.textContent = '';
        el.classList.remove('is-error', 'is-success');
        return;
      }
      el.hidden = false;
      el.textContent = msg;
      el.classList.toggle('is-error', tone === 'error');
      el.classList.toggle('is-success', tone === 'success');
    }

    let wlGoogleLinkedInReg = false;

    function syncWelcomeGoogleState() {
      const fb = window.ServisInFirebase;
      const fbState = fb ? fb.getState() : null;
      const user = (wlGoogleLinkedInReg && fbState) ? fbState.user : null;
      const regOut = $('wl-reg-google-out');
      const regIn = $('wl-reg-google-in');

      if (user) {
        if (regOut) regOut.hidden = true;
        if (regIn) regIn.hidden = false;
        if ($('wl-reg-name')) $('wl-reg-name').textContent = user.displayName || 'Pengguna Google';
        if ($('wl-reg-email')) $('wl-reg-email').textContent = user.email || '-';
        if ($('wl-reg-avatar') && $('wl-reg-avatar-fallback')) {
          if (user.photoURL) {
            $('wl-reg-avatar').src = user.photoURL;
            $('wl-reg-avatar').hidden = false;
            $('wl-reg-avatar-fallback').hidden = true;
          } else {
            $('wl-reg-avatar').hidden = true;
            $('wl-reg-avatar-fallback').hidden = false;
          }
        }
        if ($('wl-acc-name') && !$('wl-acc-name').value.trim()) {
          $('wl-acc-name').value = user.displayName || '';
        }
      } else {
        if (regOut) regOut.hidden = false;
        if (regIn) regIn.hidden = true;
      }
    }

    function switchWelcomeTab(tab) {
      const isLogin = tab === 'login' || tab === 'saved';
      const panelLogin = $('wpanel-login');
      const panelNew = $('wpanel-new');
      const tabLogin = $('wtab-btn-login');
      const tabNew = $('wtab-btn-new');
      const titleText = $('welcome-title-text');
      const subText = $('welcome-sub-text');
      const greetingEl = $('welcome-greeting');
      const backBtn = $('btn-welcome-back-saved');
      const hasUsedBefore = loadAccounts().length > 0 || isLoggedOut || localStorage.getItem('servis_in_has_used') === '1';

      const sheetEl = document.querySelector('#modal-welcome .welcome-sheet');
      if (sheetEl) sheetEl.classList.toggle('is-register', !isLogin);
      if (panelLogin) panelLogin.style.display = isLogin ? 'block' : 'none';
      if (panelNew) panelNew.style.display = isLogin ? 'none' : 'block';
      if (tabLogin) tabLogin.classList.toggle('active', isLogin);
      if (tabNew) tabNew.classList.toggle('active', !isLogin);
      if (backBtn) backBtn.style.display = isLogin ? 'none' : 'inline-flex';
      if (greetingEl) {
        greetingEl.hidden = !isLogin;
        greetingEl.textContent = hasUsedBefore ? 'Selamat datang kembali!' : 'Selamat datang di Servis.In';
      }
      if (titleText) titleText.textContent = isLogin ? 'Login' : 'Daftar';
      if (subText) {
        subText.textContent = isLogin
          ? 'Aplikasi pintar pengingat ganti oli, servis berkala, cek komponen, dan proyeksi biaya kendaraan Anda.'
          : 'Buat akun baru dan tambahkan kendaraan pertama Anda.';
      }
      setWelcomeAuthStatus('wl-login-status', '');
      setWelcomeAuthStatus('wl-reg-status', '');
      syncWelcomeGoogleState();
    }

    function renderWelcomeScreen(preferTab) {
      const accs = loadAccounts();
      const hasAccounts = accs.length > 0;
      const savedSection = $('wl-saved-section');
      const countEl = $('welcome-saved-count');
      const closeBtn = $('btn-close-welcome');

      if (countEl) countEl.textContent = accs.length;

      const isCurrentlyLoggedIn = Boolean(getActiveAccountId());
      if (closeBtn) closeBtn.style.display = isCurrentlyLoggedIn ? 'flex' : 'none';

      // Populate dropdown jenis & template
      populateTemplateSelects($('wl-type').value, $('wl-template'), null, false);
      const tpl = getTemplateById($('wl-template').value);
      if (tpl && wlSetupMode === 'template') $('wl-name').value = tpl.defaultName;
      if (!getNumInput('wl-odo')) setNumInput('wl-odo', 0);
      syncCustomTypeVisibility('wl-type', 'wl-type-custom');
      wlOdoLimit = defaultOdoLimitForVehicle(getSelectedVehicleType('wl-type', 'wl-type-custom'), $('wl-template').value);
      setOdoLimitTabs('mini-tab-wl-limit', 'wl-limit-custom-wrap', 'wl-odo-limit-custom', wlOdoLimit);
      if ($('wl-rollover-q')) $('wl-rollover-q').textContent = `Lewat ${formatOdoLimitLabel(wlOdoLimit)} km?`;
      wlRollover = 0;
      setRolloverTabs('mini-tab-wl-rollover', 0);
      updateRolloverPreviewHint('wl-odo', wlRollover, 'wl-rollover-hint', 'Bisa pakai koma (misal 17.954,2). Pilih -1- jika spidometer sudah reset ke 0.', wlOdoLimit);
      wlPlateStyle = defaultPlateStyleForType($('wl-type').value);
      switchWelcomeMode(wlSetupMode);

      // Render daftar akun yang pernah tersimpan di perangkat
      const listEl = $('saved-accounts-list');
      if (savedSection) savedSection.hidden = !hasAccounts;
      if (listEl) {
        if (!accs.length) {
          listEl.innerHTML = '';
        } else {
          listEl.innerHTML = accs.map((a) => {
            const firstV = (a.store && a.store.vehicles && a.store.vehicles[0]) ? a.store.vehicles[0] : null;
            const vType = firstV ? firstV.profile.type : 'Kendaraan';
            const vName = firstV ? firstV.profile.name : 'Kendaraan';
            const vPlate = firstV ? firstV.profile.plateNumber : '';
            const vYear = firstV ? firstV.profile.year : '';
            const vOdo = firstV ? `${formatOdoDisplay(firstV.profile.currentOdo, firstV.profile)} km${odoRolloverBadgeHtml(firstV.profile.currentOdo, firstV.profile)}` : '-';
            const vMeta = [vName, vPlate, vYear ? `(${vYear})` : ''].filter(Boolean).join(' · ');
            const gBadge = a.googleEmail ? ` · ${esc(a.googleEmail)}` : '';
            return `
              <div class="saved-acc-card">
                <div class="saved-acc-avatar">${vehicleIcon(vType)}</div>
                <div class="saved-acc-main">
                  <div class="saved-acc-name">${esc(a.name || vName)}</div>
                  <div class="saved-acc-meta">${esc(vMeta)}</div>
                  <div class="saved-acc-sub">Odometer: <b>${vOdo}</b>${gBadge}</div>
                </div>
                <div class="saved-acc-actions">
                  <button type="button" class="btn-acc-enter" data-enter-acc="${esc(a.id)}">Masuk</button>
                  <button type="button" class="btn-acc-del" data-del-acc="${esc(a.id)}" title="Hapus akun dari perangkat">${ic('trash')}</button>
                </div>
              </div>
            `;
          }).join('');
        }
      }

      syncWelcomeGoogleState();
      switchWelcomeTab(preferTab || 'login');
    }

    function handleLogout() {
      const accs = loadAccounts();
      const activeId = getActiveAccountId();
      const currentAcc = accs.find((a) => a.id === activeId) || { name: 'Akun Anda' };

      askConfirm(
        'Keluar dari Akun',
        `Keluar dari akun "${currentAcc.name}"? Data kendaraan Anda tetap tersimpan dan dapat dibuka kembali kapan saja dari layar awal.`,
        'Keluar',
        () => {
          save();
          try { localStorage.setItem('servis_in_has_used', '1'); } catch (e) { /* ignore */ }
          setActiveAccountId(null);
          wlGoogleLinkedInReg = false;
          if ($('wl-acc-name')) $('wl-acc-name').value = '';
          if ($('wl-reg-username')) $('wl-reg-username').value = '';
          if ($('wl-reg-password')) $('wl-reg-password').value = '';
          if (window.ServisInFirebase) {
            window.ServisInFirebase.signOut().catch(() => {});
          }
          isLoggedOut = true;
          renderWelcomeScreen('login');
          openModal('modal-welcome');
          toast('Berhasil keluar dari akun');
        }
      );
    }

    document.querySelectorAll('[data-wl-mode]').forEach((btn) => {
      btn.addEventListener('click', () => switchWelcomeMode(btn.dataset.wlMode));
    });

    function refreshWlLimitUI() {
      setOdoLimitTabs('mini-tab-wl-limit', 'wl-limit-custom-wrap', 'wl-odo-limit-custom', wlOdoLimit);
      if ($('wl-rollover-q')) $('wl-rollover-q').textContent = `Lewat ${formatOdoLimitLabel(wlOdoLimit)} km?`;
      updateRolloverPreviewHint('wl-odo', wlRollover, 'wl-rollover-hint', 'Bisa pakai koma (misal 17.954,2). Pilih -1- jika spidometer sudah reset ke 0.', wlOdoLimit);
    }

    $('wl-type').addEventListener('change', () => {
      syncCustomTypeVisibility('wl-type', 'wl-type-custom');
      const nextType = getSelectedVehicleType('wl-type', 'wl-type-custom');
      if (/Listrik|\bEV\b/i.test(nextType)) {
        wlPlateStyle = 'ev_white';
      } else if (wlPlateStyle === 'ev_white') {
        wlPlateStyle = 'white';
      }
      updateWlPlatePicker();
      populateTemplateSelects($('wl-type').value, $('wl-template'), null, false);
      if (wlSetupMode === 'template') {
        const tpl = getTemplateById($('wl-template').value);
        if (tpl) $('wl-name').value = tpl.defaultName;
      }
      wlOdoLimit = defaultOdoLimitForVehicle(nextType, $('wl-template').value);
      refreshWlLimitUI();
    });
    if ($('wl-plate')) $('wl-plate').addEventListener('input', updateWlPlatePicker);
    if ($('wl-year')) $('wl-year').addEventListener('input', updateWlPlatePicker);

    $('wl-template').addEventListener('change', () => {
      if ($('wl-template').value === '__create_custom__') {
        populateTemplateSelects($('wl-type').value, $('wl-template'), null, false);
        openCustomTemplateModal(null, false, 'welcome');
        return;
      }
      const tpl = getTemplateById($('wl-template').value);
      if (tpl) $('wl-name').value = tpl.defaultName;
      wlOdoLimit = defaultOdoLimitForVehicle(getSelectedVehicleType('wl-type', 'wl-type-custom'), $('wl-template').value);
      refreshWlLimitUI();
    });

    document.querySelectorAll('#mini-tab-wl-limit .mini-tab-btn').forEach((b) => {
      b.addEventListener('click', () => {
        if (b.dataset.odoLimit === 'custom') {
          $('wl-limit-custom-wrap').classList.remove('hidden');
          const cur = getNumInput('wl-odo-limit-custom');
          if (!cur) setNumInput('wl-odo-limit-custom', wlOdoLimit);
          wlOdoLimit = Math.max(1000, getNumInput('wl-odo-limit-custom') || 100000);
          document.querySelectorAll('#mini-tab-wl-limit .mini-tab-btn').forEach((x) => x.classList.toggle('active', x === b));
          if ($('wl-rollover-q')) $('wl-rollover-q').textContent = `Lewat ${formatOdoLimitLabel(wlOdoLimit)} km?`;
          updateRolloverPreviewHint('wl-odo', wlRollover, 'wl-rollover-hint', 'Bisa pakai koma (misal 17.954,2). Pilih -1- jika spidometer sudah reset ke 0.', wlOdoLimit);
          $('wl-odo-limit-custom').focus();
        } else {
          wlOdoLimit = Number(b.dataset.odoLimit) || 100000;
          refreshWlLimitUI();
        }
      });
    });
    if ($('wl-odo-limit-custom')) {
      $('wl-odo-limit-custom').addEventListener('input', () => {
        wlOdoLimit = Math.max(1000, getNumInput('wl-odo-limit-custom') || 100000);
        if ($('wl-rollover-q')) $('wl-rollover-q').textContent = `Lewat ${formatOdoLimitLabel(wlOdoLimit)} km?`;
        updateRolloverPreviewHint('wl-odo', wlRollover, 'wl-rollover-hint', 'Bisa pakai koma (misal 17.954,2). Pilih -1- jika spidometer sudah reset ke 0.', wlOdoLimit);
      });
    }

    if ($('wl-odo')) {
      $('wl-odo').addEventListener('input', () => {
        updateRolloverPreviewHint('wl-odo', wlRollover, 'wl-rollover-hint', 'Bisa pakai koma (misal 17.954,2). Pilih -1- jika spidometer sudah reset ke 0.', wlOdoLimit);
      });
    }
    document.querySelectorAll('#mini-tab-wl-rollover .mini-tab-btn').forEach((b) => {
      b.addEventListener('click', () => {
        wlRollover = Number(b.dataset.rollover) || 0;
        setRolloverTabs('mini-tab-wl-rollover', wlRollover);
        updateRolloverPreviewHint('wl-odo', wlRollover, 'wl-rollover-hint', 'Bisa pakai koma (misal 17.954,2). Pilih -1- jika spidometer sudah reset ke 0.', wlOdoLimit);
      });
    });

    $('form-welcome').addEventListener('submit', async (e) => {
      e.preventDefault();
      const isBlank = wlSetupMode === 'blank';
      const rawOdo = getNumInput('wl-odo');
      const tplId = isBlank ? 'none' : $('wl-template').value;
      const type = getSelectedVehicleType('wl-type', 'wl-type-custom');
      const odo = resolveOdoInput(rawOdo, wlRollover, { odoDisplayMode: 'reset', odoRolloverLimit: wlOdoLimit });
      const username = ($('wl-reg-username') ? $('wl-reg-username').value : '').trim();
      const password = $('wl-reg-password') ? $('wl-reg-password').value : '';
      const vehName = $('wl-name').value.trim();
      const accName = ($('wl-acc-name') && $('wl-acc-name').value.trim()) ? $('wl-acc-name').value.trim() : vehName;

      if (!username || username.length < 3) {
        setWelcomeAuthStatus('wl-reg-status', 'Username minimal 3 karakter.', 'error');
        return;
      }
      if (!password || password.length < 6) {
        setWelcomeAuthStatus('wl-reg-status', 'Password minimal 6 karakter.', 'error');
        return;
      }
      if (!vehName) {
        setWelcomeAuthStatus('wl-reg-status', 'Isi nama kendaraan terlebih dahulu.', 'error');
        return;
      }

      const existingAccs = loadAccounts();
      const duplicateUser = existingAccs.some((a) => a.username && a.username.toLowerCase() === username.toLowerCase());
      if (duplicateUser) {
        setWelcomeAuthStatus('wl-reg-status', `Username "${username}" sudah digunakan di perangkat ini.`, 'error');
        return;
      }

      const submitBtn = $('btn-wl-submit');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Mendaftarkan akun...';
      }
      setWelcomeAuthStatus('wl-reg-status', '');

      const fb = window.ServisInFirebase;
      let fbUser = fb && fb.getState ? fb.getState().user : null;
      let syncedToFirebase = false;

      if (fb && fb.isConfigured() && !fbUser) {
        try {
          const created = await fb.signUpWithUsername(username, password, accName);
          if (created) {
            fbUser = {
              uid: created.uid,
              displayName: accName,
              email: created.email || ''
            };
          }
        } catch (err) {
          const msg = (err && err.message) ? err.message : 'Gagal mendaftarkan akun ke Firebase.';
          if (msg.indexOf('sudah terdaftar') !== -1 || msg.indexOf('belum diaktifkan') !== -1) {
            setWelcomeAuthStatus('wl-reg-status', msg, 'error');
            if (submitBtn) {
              submitBtn.disabled = false;
              submitBtn.textContent = isBlank ? 'Daftar dengan Data Kosong' : 'Daftar & Mulai Gunakan Servis.In';
            }
            return;
          }
        }
      }

      const v = normalizeVehicle({
        id: makeId('veh'),
        profile: {
          type: type,
          name: vehName,
          plateNumber: '-',
          plateStyle: wlPlateStyle,
          year: new Date().getFullYear(),
          currentOdo: odo,
          odoRolloverLimit: wlOdoLimit,
          odoDisplayMode: 'reset',
          dailyKm: 30,
          lastOdoUpdate: today(),
          templateId: isBlank ? 'none' : tplId,
          odoReminder: { enabled: true, value: 1, unit: 'weeks' }
        },
        reminders: isBlank ? [] : buildRemindersFromTemplate(tplId, odo),
        inspections: isBlank ? [] : [
          { id: makeId('insp'), title: 'Tekanan angin & alur ban', sub: '', status: 'ok' },
          { id: makeId('insp'), title: 'Lampu utama, sein & rem', sub: '', status: 'ok' },
          { id: makeId('insp'), title: 'Minyak rem & tuas', sub: '', status: 'ok' }
        ],
        odoLog: isBlank ? (odo > 0 ? [{ date: today(), odo }] : []) : [{ date: today(), odo }]
      });

      const newStore = {
        theme: (store && store.theme) ? store.theme : 'light',
        activeId: v.id,
        vehicles: [v],
        customTemplates: (store && store.customTemplates) ? store.customTemplates : [],
        welcomeSeen: true,
        updatedAt: new Date().toISOString()
      };

      const newAcc = {
        id: 'acc_' + Date.now().toString(36),
        name: accName,
        username: username,
        passwordHash: hashPassword(password),
        googleUid: fbUser ? fbUser.uid : undefined,
        googleEmail: fbUser ? fbUser.email : undefined,
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        vehicleSummary: v.profile.name,
        store: newStore
      };

      existingAccs.push(newAcc);
      saveAccounts(existingAccs);
      setActiveAccountId(newAcc.id);

      store = newStore;
      state = v;
      isLoggedOut = false;
      isBrandNewUser = false;
      save();

      if (fb && fbUser) {
        try {
          await fb.backupStore(store);
          syncedToFirebase = true;
        } catch (err) { /* fallback local */ }
      }

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = isBlank ? 'Daftar dengan Data Kosong' : 'Daftar & Mulai Gunakan Servis.In';
      }

      renderAll();
      closeModal('modal-welcome');
      if (syncedToFirebase) {
        toast(`Akun @${username} terdaftar & tersimpan di Firebase!`);
      } else {
        toast(`Selamat datang, ${accName}! Atur plat nomor & tahun di menu Profil.`);
      }
    });

    // Restore JSON / SI1: pada Welcome Screen
    if ($('btn-wl-pick-json') && $('wl-restore-file')) {
      $('btn-wl-pick-json').addEventListener('click', () => $('wl-restore-file').click());
      $('wl-restore-file').addEventListener('change', (e) => {
        const file = e.target.files[0];
        e.target.value = '';
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          $('wl-restore-json').value = String(reader.result || '');
          toast('File backup siap dipulihkan');
        };
        reader.readAsText(file);
      });
    }
    if ($('btn-wl-restore-apply')) {
      $('btn-wl-restore-apply').addEventListener('click', () => {
        const raw = ($('wl-restore-json').value || '').trim();
        if (!raw) {
          toast('Pilih file backup atau tempel JSON terlebih dahulu');
          return;
        }
        try {
          let importedStore = null;
          if (raw.startsWith('SI1:')) {
            importedStore = decodeSyncCode(raw);
          } else {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.app === 'servis.in' && parsed.store) {
              importedStore = parsed.store;
            }
          }
          if (!importedStore || !Array.isArray(importedStore.vehicles) || !importedStore.vehicles.length) {
            throw new Error('format');
          }
          importedStore.vehicles.forEach(normalizeVehicle);
          if (!importedStore.vehicles.some((v) => v.id === importedStore.activeId)) {
            importedStore.activeId = importedStore.vehicles[0].id;
          }
          importedStore.theme = importedStore.theme === 'dark' ? 'dark' : 'light';
          const firstV = importedStore.vehicles.find((v) => v.id === importedStore.activeId) || importedStore.vehicles[0];
          const customAccName = ($('wl-restore-acc') && $('wl-restore-acc').value.trim()) ? $('wl-restore-acc').value.trim() : (firstV.profile.name || 'Akun Dipulihkan');
          const fb = window.ServisInFirebase;
          const fbUser = fb && fb.getState ? fb.getState().user : null;
          const restoredAcc = {
            id: 'acc_' + Date.now().toString(36),
            name: customAccName,
            googleUid: fbUser ? fbUser.uid : undefined,
            googleEmail: fbUser ? fbUser.email : undefined,
            createdAt: new Date().toISOString(),
            lastLogin: new Date().toISOString(),
            vehicleSummary: `${firstV.profile.name} · ${firstV.profile.plateNumber}`,
            store: importedStore
          };
          const accs = loadAccounts();
          accs.push(restoredAcc);
          saveAccounts(accs);
          setActiveAccountId(restoredAcc.id);
          store = importedStore;
          state = getActive();
          isLoggedOut = false;
          isBrandNewUser = false;
          save();
          applyTheme();
          renderAll();
          closeModal('modal-welcome');
          if (fb && fbUser) {
            fb.backupStore(store).catch(() => {});
          }
          toast(`Data dipulihkan (${store.vehicles.length} kendaraan)`);
        } catch (err) {
          toast('File atau kode backup tidak valid');
        }
      });
    }
    if ($('btn-wl-restore-back')) $('btn-wl-restore-back').addEventListener('click', () => switchWelcomeTab('login'));

    // Welcome Screen Navigation Buttons
    if ($('wtab-btn-login')) $('wtab-btn-login').addEventListener('click', () => switchWelcomeTab('login'));
    if ($('wtab-btn-new')) $('wtab-btn-new').addEventListener('click', () => switchWelcomeTab('new'));
    if ($('btn-welcome-goto-new')) $('btn-welcome-goto-new').addEventListener('click', () => switchWelcomeTab('new'));
    if ($('btn-welcome-back-saved')) $('btn-welcome-back-saved').addEventListener('click', () => switchWelcomeTab('login'));

    // Toggle tampilkan password & lupa password pada Login
    if ($('btn-wl-login-eye') && $('wl-login-pass')) {
      $('btn-wl-login-eye').addEventListener('click', () => {
        const inp = $('wl-login-pass');
        const show = inp.type === 'password';
        inp.type = show ? 'text' : 'password';
        const useEl = $('wl-login-eye-ic') ? $('wl-login-eye-ic').querySelector('use') : null;
        if (useEl) useEl.setAttribute('href', show ? '#i-eye-off' : '#i-eye');
      });
    }
    if ($('btn-wl-forgot-pass')) {
      $('btn-wl-forgot-pass').addEventListener('click', () => {
        if ($('forgot-status-msg')) {
          $('forgot-status-msg').hidden = true;
          $('forgot-status-msg').textContent = '';
        }
        if ($('forgot-email-input')) $('forgot-email-input').value = '';
        openModal('modal-forgot-pass');
      });
    }

    if ($('form-forgot-pass')) {
      $('form-forgot-pass').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fb = window.ServisInFirebase;
        const statusEl = $('forgot-status-msg');
        const btn = $('btn-forgot-submit');
        const email = ($('forgot-email-input') ? $('forgot-email-input').value : '').trim();
        if (!fb || !fb.isConfigured()) {
          if (statusEl) {
            statusEl.hidden = false;
            statusEl.textContent = 'Firebase belum dikonfigurasi.';
          }
          return;
        }
        if (btn) btn.disabled = true;
        try {
          await fb.sendPasswordReset(email);
          if (statusEl) {
            statusEl.hidden = false;
            statusEl.textContent = `Tautan reset password telah dikirim ke ${email}. Periksa kotak masuk atau folder spam.`;
          }
          toast('Email reset password dikirim');
        } catch (err) {
          if (statusEl) {
            statusEl.hidden = false;
            statusEl.textContent = (err && err.message) ? err.message : 'Gagal mengirim email reset.';
          }
        } finally {
          if (btn) btn.disabled = false;
        }
      });
    }

    if ($('btn-dash-fill-plate')) {
      $('btn-dash-fill-plate').addEventListener('click', () => {
        switchTab('tab-profil');
        setTimeout(() => {
          if ($('input-plate-number')) {
            $('input-plate-number').scrollIntoView({ behavior: 'smooth', block: 'center' });
            $('input-plate-number').focus();
          }
        }, 120);
      });
    }

    if ($('btn-dash-dismiss-plate')) {
      $('btn-dash-dismiss-plate').addEventListener('click', () => {
        if (state && state.id) dismissedPlateReminderIds.add(state.id);
        if ($('dash-plate-reminder')) $('dash-plate-reminder').hidden = true;
      });
    }

    // Login menggunakan Username & Password (Firebase + Fallback Lokal)
    if ($('form-wl-login')) {
      $('form-wl-login').addEventListener('submit', async (e) => {
        e.preventDefault();
        const uInput = ($('wl-login-user') ? $('wl-login-user').value : '').trim().toLowerCase();
        const pInput = $('wl-login-pass') ? $('wl-login-pass').value : '';
        if (!uInput || !pInput) {
          setWelcomeAuthStatus('wl-login-status', 'Masukkan username dan password.', 'error');
          return;
        }

        const loginBtn = $('btn-wl-cred-login');
        if (loginBtn) {
          loginBtn.disabled = true;
          loginBtn.textContent = 'Memeriksa...';
        }
        setWelcomeAuthStatus('wl-login-status', '');

        const fb = window.ServisInFirebase;
        if (fb && fb.isConfigured()) {
          try {
            const fbUser = await fb.signInWithUsername(uInput, pInput);
            const meta = await fb.fetchCloudMeta();
            if (meta && meta.exists) {
              const parsed = await fb.restoreStore();
              const s = parsed.store;
              s.vehicles.forEach(normalizeVehicle);
              if (!s.vehicles.some((v) => v.id === s.activeId)) s.activeId = s.vehicles[0].id;
              s.theme = s.theme === 'dark' ? 'dark' : 'light';
              const firstV = s.vehicles.find((v) => v.id === s.activeId) || s.vehicles[0];

              const accs = loadAccounts();
              let targetAcc = accs.find((a) => a.googleUid === fbUser.uid || (a.username && a.username.toLowerCase() === uInput));
              if (!targetAcc) {
                targetAcc = {
                  id: 'acc_' + Date.now().toString(36),
                  name: fbUser.displayName || firstV.profile.name || uInput,
                  username: uInput,
                  passwordHash: hashPassword(pInput),
                  googleUid: fbUser.uid,
                  googleEmail: fbUser.email || '',
                  createdAt: new Date().toISOString(),
                  lastLogin: new Date().toISOString(),
                  vehicleSummary: firstV.profile.name,
                  store: s
                };
                accs.push(targetAcc);
              } else {
                targetAcc.lastLogin = new Date().toISOString();
                targetAcc.googleUid = fbUser.uid;
                targetAcc.store = s;
              }
              saveAccounts(accs);
              setActiveAccountId(targetAcc.id);
              isRestoringFromFirebase = true;
              store = s;
              state = getActive();
              isLoggedOut = false;
              isBrandNewUser = false;
              save();
              isRestoringFromFirebase = false;
              applyTheme();
              renderAll();
              closeModal('modal-welcome');
              if (loginBtn) { loginBtn.disabled = false; loginBtn.textContent = 'Login'; }
              toast(`Selamat datang kembali, ${targetAcc.name}!`);
              return;
            }
          } catch (fbErr) {
            // Lanjut cek akun lokal di bawah jika belum ada / offline
          }
        }

        const accs = loadAccounts();
        const matched = accs.find((a) => (
          (a.username && a.username.toLowerCase() === uInput) ||
          (a.googleEmail && a.googleEmail.toLowerCase() === uInput)
        ));
        if (loginBtn) {
          loginBtn.disabled = false;
          loginBtn.textContent = 'Login';
        }
        if (!matched) {
          setWelcomeAuthStatus('wl-login-status', 'Username tidak ditemukan atau password salah.', 'error');
          return;
        }
        if (matched.passwordHash && matched.passwordHash !== hashPassword(pInput)) {
          setWelcomeAuthStatus('wl-login-status', 'Password salah. Periksa kembali password Anda.', 'error');
          return;
        }
        matched.lastLogin = new Date().toISOString();
        saveAccounts(accs);
        setActiveAccountId(matched.id);
        store = matched.store;
        store.vehicles.forEach(normalizeVehicle);
        state = getActive();
        isLoggedOut = false;
        isBrandNewUser = false;
        closeModal('modal-welcome');
        renderAll();
        toast(`Selamat datang, ${matched.name}!`);
      });
    }

    // Firebase Google Login pada Halaman Awal (Tab Masuk)
    if ($('btn-wl-google-login')) {
      $('btn-wl-google-login').addEventListener('click', async () => {
        const fb = window.ServisInFirebase;
        if (!fb || !fb.isConfigured()) {
          setWelcomeAuthStatus('wl-login-status', 'Firebase belum dikonfigurasi. Lengkapi js/firebase-config.js terlebih dahulu.', 'error');
          return;
        }
        const btn = $('btn-wl-google-login');
        const lbl = $('btn-wl-google-login-label');
        btn.disabled = true;
        if (lbl) lbl.textContent = 'Menghubungkan Google...';
        setWelcomeAuthStatus('wl-login-status', '');

        try {
          const user = await fb.signInWithGoogle();
          if (lbl) lbl.textContent = 'Memeriksa data cloud...';

          const meta = await fb.fetchCloudMeta();
          if (meta && meta.exists) {
            const parsed = await fb.restoreStore();
            const s = parsed.store;
            s.vehicles.forEach(normalizeVehicle);
            if (!s.vehicles.some((v) => v.id === s.activeId)) s.activeId = s.vehicles[0].id;
            s.theme = s.theme === 'dark' ? 'dark' : 'light';
            const firstV = s.vehicles.find((v) => v.id === s.activeId) || s.vehicles[0];

            const accs = loadAccounts();
            let targetAcc = accs.find((a) => a.googleUid === user.uid || (user.email && a.googleEmail === user.email));
            if (!targetAcc) {
              targetAcc = {
                id: 'acc_' + Date.now().toString(36),
                name: user.displayName || firstV.profile.name || 'Akun Google',
                googleUid: user.uid,
                googleEmail: user.email || '',
                createdAt: new Date().toISOString(),
                lastLogin: new Date().toISOString(),
                vehicleSummary: `${firstV.profile.name} · ${firstV.profile.plateNumber}`,
                store: s
              };
              accs.push(targetAcc);
            } else {
              targetAcc.name = user.displayName || targetAcc.name;
              targetAcc.googleUid = user.uid;
              targetAcc.googleEmail = user.email || targetAcc.googleEmail;
              targetAcc.lastLogin = new Date().toISOString();
              targetAcc.vehicleSummary = `${firstV.profile.name} · ${firstV.profile.plateNumber}`;
              targetAcc.store = s;
            }
            saveAccounts(accs);
            setActiveAccountId(targetAcc.id);
            isRestoringFromFirebase = true;
            store = s;
            state = getActive();
            isLoggedOut = false;
            isBrandNewUser = false;
            save();
            isRestoringFromFirebase = false;
            applyTheme();
            renderAll();
            closeModal('modal-welcome');
            toast(`Selamat datang kembali, ${user.displayName || 'Pengguna'}! Data cloud dipulihkan.`);
          } else {
            // Belum ada backup di cloud: cek akun lokal yang cocok, atau arahkan ke tab Daftar
            const accs = loadAccounts();
            const localMatch = accs.find((a) => a.googleUid === user.uid || (user.email && a.googleEmail === user.email));
            if (localMatch) {
              setActiveAccountId(localMatch.id);
              store = localMatch.store;
              store.vehicles.forEach(normalizeVehicle);
              state = getActive();
              isLoggedOut = false;
              isBrandNewUser = false;
              closeModal('modal-welcome');
              renderAll();
              toast(`Masuk sebagai ${localMatch.name}`);
            } else {
              switchWelcomeTab('new');
              syncWelcomeGoogleState();
              setWelcomeAuthStatus('wl-reg-status', `Akun ${user.email || 'Google'} terhubung, namun belum ada data kendaraan di cloud. Lengkapi data kendaraan pertama di bawah.`, 'success');
            }
          }
        } catch (err) {
          setWelcomeAuthStatus('wl-login-status', (err && err.message) ? err.message : 'Gagal masuk dengan Google.', 'error');
        } finally {
          btn.disabled = false;
          if (lbl) lbl.textContent = 'Lanjutkan dengan Google';
        }
      });
    }

    // Firebase Google Daftar / Hubungkan Akun pada Tab Daftar
    async function handleWelcomeGoogleRegister() {
      const fb = window.ServisInFirebase;
      if (!fb || !fb.isConfigured()) {
        setWelcomeAuthStatus('wl-reg-status', 'Firebase belum dikonfigurasi. Lengkapi js/firebase-config.js terlebih dahulu.', 'error');
        return;
      }
      const btn = $('btn-wl-google-register');
      const lbl = $('btn-wl-google-register-label');
      if (btn) btn.disabled = true;
      if (lbl) lbl.textContent = 'Menghubungkan Google...';
      setWelcomeAuthStatus('wl-reg-status', '');

      try {
        const user = await fb.signInWithGoogle();
        wlGoogleLinkedInReg = true;
        syncWelcomeGoogleState();
        setWelcomeAuthStatus('wl-reg-status', `Akun Google ${user.email || ''} berhasil terhubung! Lanjutkan isi data kendaraan di bawah.`, 'success');
      } catch (err) {
        setWelcomeAuthStatus('wl-reg-status', (err && err.message) ? err.message : 'Gagal menghubungkan akun Google.', 'error');
      } finally {
        if (btn) btn.disabled = false;
        if (lbl) lbl.textContent = 'Daftar dengan Google';
      }
    }
    if ($('btn-wl-google-register')) $('btn-wl-google-register').addEventListener('click', handleWelcomeGoogleRegister);
    if ($('btn-wl-google-switch')) $('btn-wl-google-switch').addEventListener('click', handleWelcomeGoogleRegister);

    // Delegasi Aksi Akun Tersimpan (Masuk / Hapus)
    const savedListEl = $('saved-accounts-list');
    if (savedListEl) {
      savedListEl.addEventListener('click', (e) => {
        const enterBtn = e.target.closest('[data-enter-acc]');
        if (enterBtn) {
          const accId = enterBtn.dataset.enterAcc;
          const accs = loadAccounts();
          const targetAcc = accs.find((a) => a.id === accId);
          if (!targetAcc) return;
          setActiveAccountId(accId);
          store = targetAcc.store;
          store.vehicles.forEach(normalizeVehicle);
          state = getActive();
          isLoggedOut = false;
          isBrandNewUser = false;
          closeModal('modal-welcome');
          renderAll();
          toast(`Masuk sebagai ${targetAcc.name}`);
          return;
        }

        const delBtn = e.target.closest('[data-del-acc]');
        if (delBtn) {
          const accId = delBtn.dataset.delAcc;
          const accs = loadAccounts();
          const targetAcc = accs.find((a) => a.id === accId);
          if (!targetAcc) return;
          askConfirm(
            'Hapus Akun',
            `Hapus akun "${targetAcc.name}" beserta datanya dari perangkat ini? Tindakan ini tidak dapat dibatalkan.`,
            'Hapus Akun',
            () => {
              const remaining = accs.filter((a) => a.id !== accId);
              saveAccounts(remaining);
              if (getActiveAccountId() === accId) {
                setActiveAccountId(null);
                isLoggedOut = true;
              }
              renderWelcomeScreen('login');
              toast(`Akun "${targetAcc.name}" telah dihapus.`);
            }
          );
          return;
        }
      });
    }

    if (!splashEl && (isBrandNewUser || isLoggedOut)) {
      renderWelcomeScreen('login');
      openModal('modal-welcome');
    }

    // Confirm Modal Buttons
    $('confirm-cancel').addEventListener('click', () => { confirmCallback = null; closeModal('modal-confirm'); });
    $('confirm-ok').addEventListener('click', () => {
      const cb = confirmCallback;
      confirmCallback = null;
      closeModal('modal-confirm');
      if (typeof cb === 'function') cb();
    });

    // Item Detail Modal Actions
    $('item-actions').addEventListener('click', (e) => {
      const b = e.target.closest('[data-item-act]');
      if (!b) return;
      closeModal('modal-item');
      handleDataAction(b.dataset.itemAct, b.dataset.id);
    });

    // Navigasi Bawah & Shortcut Strip
    document.querySelectorAll('.nav-tab').forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.target)));
    $('strip-urgent-btn').addEventListener('click', () => switchTab('tab-checklist'));
    $('strip-doc-btn').addEventListener('click', () => switchTab('tab-dokumen'));
    $('strip-cost-btn').addEventListener('click', () => switchTab('tab-riwayat'));

    // Tema (Toggle di Profil)
    $('input-dark-mode').addEventListener('change', (e) => {
      store.theme = e.target.checked ? 'dark' : 'light';
      save(); applyTheme();
    });

    // Tentang & Cek Pembaruan GitHub Release
    document.querySelectorAll('[data-open-about]').forEach((b) => b.addEventListener('click', () => openModal('modal-about')));
    $('btn-about-profile').addEventListener('click', () => openModal('modal-about'));
    if ($('btn-check-update')) {
      $('btn-check-update').addEventListener('click', () => { checkGithubUpdate(); });
    }

    // Modal Close
    document.querySelectorAll('[data-close-modal]').forEach((b) => b.addEventListener('click', () => closeModal(b.dataset.closeModal)));
    document.querySelectorAll('.modal-backdrop').forEach((bd) => bd.addEventListener('click', (e) => {
      if (e.target === bd && !bd.hasAttribute('data-static')) closeModal(bd.id);
    }));

    // ---- Multi-Kendaraan & Template ----
    $('header-vehicle-trigger').addEventListener('click', () => { renderVehicleList(); openModal('modal-vehicles'); });
    $('vehicle-list').addEventListener('click', (e) => {
      const b = e.target.closest('[data-switch-vehicle]');
      if (!b) return;
      store.activeId = b.dataset.switchVehicle;
      state = getActive();
      reminderFilter = 'all';
      document.querySelectorAll('#tab-ringkasan .filter-pill').forEach((p) => p.classList.toggle('active', p.dataset.cat === 'all'));
      save(); renderAll(); closeModal('modal-vehicles');
      toast(`Beralih ke ${state.profile.name}`);
    });
    let nvPlateStyle = 'white';
    function updateNvPlatePicker() {
      renderPlatePickerUI(
        'nv-plate-picker',
        nvPlateStyle,
        $('nv-plate') ? $('nv-plate').value : '',
        $('nv-year') ? $('nv-year').value : '',
        (nextStyle) => {
          nvPlateStyle = nextStyle;
          updateNvPlatePicker();
        }
      );
    }
    function refreshNvLimitUI() {
      setOdoLimitTabs('mini-tab-nv-limit', 'nv-limit-custom-wrap', 'nv-odo-limit-custom', nvOdoLimit);
      if ($('nv-rollover-q')) $('nv-rollover-q').textContent = `Lewat ${formatOdoLimitLabel(nvOdoLimit)} km?`;
      updateRolloverPreviewHint('nv-odo', nvRollover, 'nv-rollover-hint', 'Bisa pakai koma (misal 17.954,2).', nvOdoLimit);
    }
    $('btn-add-vehicle').addEventListener('click', () => {
      $('form-add-vehicle').reset();
      $('nv-year').value = new Date().getFullYear();
      setNumInput('nv-odo', 0);
      syncCustomTypeVisibility('nv-type', 'nv-type-custom');
      nvRollover = 0;
      setRolloverTabs('mini-tab-nv-rollover', 0);
      nvPlateStyle = defaultPlateStyleForType($('nv-type').value);
      updateNvPlatePicker();
      populateTemplateSelects($('nv-type').value, $('nv-template'), null, false);
      const tpl = getTemplateById($('nv-template').value);
      if (tpl) $('nv-name').value = tpl.defaultName;
      nvOdoLimit = defaultOdoLimitForVehicle(getSelectedVehicleType('nv-type', 'nv-type-custom'), $('nv-template').value);
      refreshNvLimitUI();
      closeModal('modal-vehicles');
      openModal('modal-add-vehicle');
    });
    $('nv-type').addEventListener('change', () => {
      syncCustomTypeVisibility('nv-type', 'nv-type-custom');
      const nextType = getSelectedVehicleType('nv-type', 'nv-type-custom');
      if (/Listrik|\bEV\b/i.test(nextType)) {
        nvPlateStyle = 'ev_white';
      } else if (nvPlateStyle === 'ev_white') {
        nvPlateStyle = 'white';
      }
      updateNvPlatePicker();
      populateTemplateSelects($('nv-type').value, $('nv-template'), null, false);
      const tpl = getTemplateById($('nv-template').value);
      if (tpl) $('nv-name').value = tpl.defaultName;
      nvOdoLimit = defaultOdoLimitForVehicle(nextType, $('nv-template').value);
      refreshNvLimitUI();
    });
    if ($('nv-plate')) $('nv-plate').addEventListener('input', updateNvPlatePicker);
    if ($('nv-year')) $('nv-year').addEventListener('input', updateNvPlatePicker);
    $('nv-template').addEventListener('change', () => {
      if ($('nv-template').value === '__create_custom__') {
        populateTemplateSelects($('nv-type').value, $('nv-template'), null, false);
        openCustomTemplateModal(null, false, 'add-vehicle');
        return;
      }
      const tpl = getTemplateById($('nv-template').value);
      if (tpl) $('nv-name').value = tpl.defaultName;
      nvOdoLimit = defaultOdoLimitForVehicle(getSelectedVehicleType('nv-type', 'nv-type-custom'), $('nv-template').value);
      refreshNvLimitUI();
    });
    document.querySelectorAll('#mini-tab-nv-limit .mini-tab-btn').forEach((b) => {
      b.addEventListener('click', () => {
        if (b.dataset.odoLimit === 'custom') {
          $('nv-limit-custom-wrap').classList.remove('hidden');
          const cur = getNumInput('nv-odo-limit-custom');
          if (!cur) setNumInput('nv-odo-limit-custom', nvOdoLimit);
          nvOdoLimit = Math.max(1000, getNumInput('nv-odo-limit-custom') || 100000);
          document.querySelectorAll('#mini-tab-nv-limit .mini-tab-btn').forEach((x) => x.classList.toggle('active', x === b));
          if ($('nv-rollover-q')) $('nv-rollover-q').textContent = `Lewat ${formatOdoLimitLabel(nvOdoLimit)} km?`;
          updateRolloverPreviewHint('nv-odo', nvRollover, 'nv-rollover-hint', 'Bisa pakai koma (misal 17.954,2).', nvOdoLimit);
          $('nv-odo-limit-custom').focus();
        } else {
          nvOdoLimit = Number(b.dataset.odoLimit) || 100000;
          refreshNvLimitUI();
        }
      });
    });
    if ($('nv-odo-limit-custom')) {
      $('nv-odo-limit-custom').addEventListener('input', () => {
        nvOdoLimit = Math.max(1000, getNumInput('nv-odo-limit-custom') || 100000);
        if ($('nv-rollover-q')) $('nv-rollover-q').textContent = `Lewat ${formatOdoLimitLabel(nvOdoLimit)} km?`;
        updateRolloverPreviewHint('nv-odo', nvRollover, 'nv-rollover-hint', 'Bisa pakai koma (misal 17.954,2).', nvOdoLimit);
      });
    }
    if ($('nv-odo')) {
      $('nv-odo').addEventListener('input', () => {
        updateRolloverPreviewHint('nv-odo', nvRollover, 'nv-rollover-hint', 'Bisa pakai koma (misal 17.954,2).', nvOdoLimit);
      });
    }
    document.querySelectorAll('#mini-tab-nv-rollover .mini-tab-btn').forEach((b) => {
      b.addEventListener('click', () => {
        nvRollover = Number(b.dataset.rollover) || 0;
        setRolloverTabs('mini-tab-nv-rollover', nvRollover);
        updateRolloverPreviewHint('nv-odo', nvRollover, 'nv-rollover-hint', 'Bisa pakai koma (misal 17.954,2).', nvOdoLimit);
      });
    });
    $('form-add-vehicle').addEventListener('submit', (e) => {
      e.preventDefault();
      const odo = resolveOdoInput(getNumInput('nv-odo'), nvRollover, { odoDisplayMode: 'reset', odoRolloverLimit: nvOdoLimit });
      const tplId = $('nv-template').value;
      const isBlank = !tplId || tplId === 'none';
      const name = $('nv-name').value.trim();
      const rawPlate = $('nv-plate').value.trim().toUpperCase();
      const plate = formatPlateNumber(rawPlate, false) || rawPlate;
      if (!name || !plate) {
        toast('Isi nama kendaraan dan plat nomor terlebih dahulu');
        return;
      }
      const v = normalizeVehicle({
        id: makeId('veh'),
        profile: {
          type: getSelectedVehicleType('nv-type', 'nv-type-custom'), name,
          plateNumber: plate, plateStyle: nvPlateStyle,
          year: Number($('nv-year').value),
          currentOdo: odo, odoRolloverLimit: nvOdoLimit, odoDisplayMode: 'reset', dailyKm: 30, lastOdoUpdate: today(),
          templateId: isBlank ? 'none' : tplId,
          odoReminder: { enabled: true, value: 1, unit: 'weeks' }
        },
        reminders: isBlank ? [] : buildRemindersFromTemplate(tplId, odo),
        inspections: isBlank ? [] : [
          { id: makeId('insp'), title: 'Tekanan angin & alur ban', sub: '', status: 'ok' },
          { id: makeId('insp'), title: 'Lampu utama, sein & rem', sub: '', status: 'ok' },
          { id: makeId('insp'), title: 'Minyak rem & tuas', sub: '', status: 'ok' }
        ],
        odoLog: isBlank ? (odo > 0 ? [{ date: today(), odo }] : []) : [{ date: today(), odo }]
      });
      store.vehicles.push(v);
      store.activeId = v.id;
      state = v;
      save(); renderAll(); closeModal('modal-add-vehicle');
      toast(`${v.profile.name} ditambahkan`);
    });
    $('btn-delete-vehicle').addEventListener('click', () => {
      if (store.vehicles.length <= 1) return;
      askConfirm('Hapus Kendaraan', `Hapus kendaraan "${state.profile.name}" beserta seluruh datanya?`, 'Hapus', () => {
        const removed = state;
        store.vehicles = store.vehicles.filter((v) => v.id !== store.activeId);
        store.activeId = store.vehicles[0].id;
        state = getActive();
        save(); renderAll();
        toast(`"${removed.profile.name}" dihapus`, () => {
          store.vehicles.push(removed);
          store.activeId = removed.id;
          state = removed;
          save(); renderAll();
        });
      });
    });

    // ---- Template Perawatan & Custom Template di Profil ----
    $('apply-template-select').addEventListener('change', () => {
      if ($('apply-template-select').value === '__create_custom__') {
        populateTemplateSelects(state.profile.type, $('apply-template-select'), state.profile.templateId || 'vario-pcx', false);
        renderTemplatePreview();
        openCustomTemplateModal(null, false);
        return;
      }
      renderTemplatePreview();
    });

    $('btn-apply-template').addEventListener('click', () => {
      const tplId = $('apply-template-select').value;
      if (!tplId || tplId === '__create_custom__') return;

      const replaceMode = $('chk-replace-template').checked;
      const updateVName = $('chk-update-vname').checked;

      const prevReminders = JSON.parse(JSON.stringify(state.reminders));
      const prevName = state.profile.name;
      const prevType = state.profile.type;
      const prevTplId = state.profile.templateId || '';

      if (tplId === 'none') {
        if (!replaceMode) {
          toast('Centang opsi "Ganti daftar pengingat" jika ingin mengosongkan');
          return;
        }
        state.reminders = [];
        state.profile.templateId = 'none';
        save(); renderAll();
        toast('Daftar pengingat dikosongkan', () => {
          state.reminders = prevReminders;
          state.profile.templateId = prevTplId;
          save(); renderAll();
        });
        return;
      }

      const tpl = getTemplateById(tplId);
      if (!tpl) return;

      const newItems = buildRemindersFromTemplate(tplId, state.profile.currentOdo);

      if (replaceMode) {
        state.reminders = newItems;
      } else {
        const existingNames = new Set(state.reminders.map((r) => r.name.toLowerCase()));
        newItems.forEach((it) => {
          if (!existingNames.has(it.name.toLowerCase())) {
            state.reminders.push(it);
          }
        });
      }

      state.profile.templateId = tpl.id;
      if (updateVName) {
        state.profile.name = tpl.defaultName || tpl.label;
        state.profile.type = tpl.type || state.profile.type;
      }

      save();
      renderAll();
      $('apply-template-select').value = tpl.id;
      renderTemplatePreview();

      toast(`Template "${tpl.defaultName || tpl.label}" diterapkan (${state.reminders.length} item)`, () => {
        state.reminders = prevReminders;
        state.profile.name = prevName;
        state.profile.type = prevType;
        state.profile.templateId = prevTplId;
        save(); renderAll();
      });
    });

    $('btn-new-custom-tpl').addEventListener('click', () => openCustomTemplateModal(null, false));
    $('btn-save-current-as-tpl').addEventListener('click', () => openCustomTemplateModal(null, true));
    const editTplBtn = $('btn-edit-template') || $('btn-edit-custom-tpl');
    if (editTplBtn) {
      editTplBtn.addEventListener('click', () => {
        const tpl = getTemplateById($('apply-template-select').value);
        if (tpl) {
          openCustomTemplateModal(tpl, false);
        }
      });
    }
    $('btn-del-custom-tpl').addEventListener('click', () => {
      const tpl = getTemplateById($('apply-template-select').value);
      if (!tpl || !String(tpl.id).startsWith('ctpl-')) return;
      askConfirm('Hapus Template Kustom', `Hapus template kustom "${tpl.label}"?`, 'Hapus', () => {
        store.customTemplates = getCustomTemplates().filter((m) => m.id !== tpl.id);
        if (state.profile.templateId === tpl.id) state.profile.templateId = 'vario-pcx';
        save(); renderAll();
        toast(`Template "${tpl.label}" dihapus`, () => {
          store.customTemplates = store.customTemplates || [];
          store.customTemplates.push(tpl);
          state.profile.templateId = tpl.id;
          save(); renderAll();
        });
      });
    });

    $('btn-ctpl-add-row').addEventListener('click', () => {
      $('ctpl-items-list').insertAdjacentHTML('beforeend', createCustomTplRowHTML());
      updateCtplCount();
    });

    $('ctpl-items-list').addEventListener('click', (e) => {
      const delBtn = e.target.closest('[data-ctpl-del]');
      if (!delBtn) return;
      const rows = document.querySelectorAll('#ctpl-items-list [data-ctpl-row]');
      if (rows.length <= 1) {
        toast('Minimal satu item perawatan dalam template');
        return;
      }
      delBtn.closest('[data-ctpl-row]').remove();
      updateCtplCount();
    });

    $('form-custom-template').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = $('ctpl-id').value || makeId('ctpl');
      const name = $('ctpl-name').value.trim() || 'Template Kustom';
      const type = $('ctpl-type').value;
      const rows = [...document.querySelectorAll('#ctpl-items-list [data-ctpl-row]')];
      const items = rows.map((row) => ({
        category: row.querySelector('[data-ctpl-field="category"]').value,
        name: row.querySelector('[data-ctpl-field="name"]').value.trim(),
        intervalKm: Math.max(100, Number(row.querySelector('[data-ctpl-field="intervalKm"]').value) || 3000),
        intervalMonths: Math.max(0.5, Number(row.querySelector('[data-ctpl-field="intervalMonths"]').value) || 3),
        estCost: Math.max(0, Number(row.querySelector('[data-ctpl-field="estCost"]').value) || 0),
        notes: ''
      })).filter((it) => it.name);

      if (!items.length) {
        toast('Tambahkan minimal 1 item perawatan');
        return;
      }

      const tplObj = { id, label: name, defaultName: name, type, items };
      store.customTemplates = store.customTemplates || [];
      const idx = store.customTemplates.findIndex((m) => m.id === id);
      if (idx >= 0) store.customTemplates[idx] = tplObj;
      else store.customTemplates.push(tplObj);

      if (customTplTarget === 'welcome') {
        if (getActiveAccountId()) save();
        $('wl-type').value = type;
        populateTemplateSelects(type, $('wl-template'), id, false);
        $('wl-name').value = name;
        customTplTarget = null;
        closeModal('modal-custom-template');
        toast(`Template kustom "${name}" disimpan!`);
        return;
      }

      if (customTplTarget === 'add-vehicle') {
        if (getActiveAccountId()) save();
        $('nv-type').value = type;
        populateTemplateSelects(type, $('nv-template'), id, false);
        $('nv-name').value = name;
        customTplTarget = null;
        closeModal('modal-custom-template');
        toast(`Template kustom "${name}" disimpan!`);
        return;
      }

      // Langsung terapkan ke kendaraan aktif
      state.profile.templateId = id;
      if (!state.profile.name || state.profile.name === 'Kendaraan') {
        state.profile.name = name;
      }
      state.profile.type = type;

      // Buat pengingat baru dari template kustom dengan mempertahankan progres (lastOdo & lastDate) untuk item yang sudah ada
      const newReminders = buildRemindersFromTemplate(id, state.profile.currentOdo);
      const oldMap = new Map();
      (state.reminders || []).forEach((r) => oldMap.set(r.name.trim().toLowerCase(), r));
      newReminders.forEach((r) => {
        const old = oldMap.get(r.name.trim().toLowerCase());
        if (old) {
          r.lastOdo = old.lastOdo;
          r.lastDate = old.lastDate;
          if (old.notes) r.notes = old.notes;
        }
      });
      state.reminders = newReminders;

      save();
      renderAll();
      $('apply-template-select').value = id;
      renderTemplatePreview();
      customTplTarget = null;
      closeModal('modal-custom-template');
      toast(`Template kustom "${name}" disimpan & diterapkan!`);
    });

    // ---- Odometer ----
    function refreshModalOdoHint() {
      const hintEl = $('modal-odo-hint');
      if (!hintEl) return;
      const raw = getNumInput('modal-input-odo');
      const total = resolveOdoInput(raw, modalRollover);
      if (getOdoDisplayMode() === 'continue') {
        const r = getOdoRolloverCount(total);
        hintEl.textContent = r > 0 ? `Mode Lanjutkan · ${r}x putaran (spidometer: ${odoNum(getOdoMeterValue(total))} km)` : 'Mode Lanjutkan (total kumulatif).';
      } else {
        hintEl.textContent = modalRollover > 0
          ? `Total tercatat: ${odoNum(total)} km (kode -${modalRollover}-)`
          : 'Isi angka sesuai spidometer (bisa pakai koma).';
      }
    }
    function openOdo() {
      modalRollover = getOdoRolloverCount(state.profile.currentOdo);
      setRolloverTabs('mini-tab-modal-rollover', modalRollover);
      if ($('mini-tab-modal-rollover')) {
        $('mini-tab-modal-rollover').hidden = getOdoDisplayMode() === 'continue';
      }
      setNumInput('modal-input-odo', odoInputDisplayVal(state.profile.currentOdo));
      refreshModalOdoHint();
      openModal('modal-odo');
    }
    $('btn-open-odo-modal').addEventListener('click', openOdo);
    $('btn-log-odo').addEventListener('click', openOdo);
    if ($('modal-input-odo')) $('modal-input-odo').addEventListener('input', refreshModalOdoHint);
    document.querySelectorAll('#mini-tab-modal-rollover .mini-tab-btn').forEach((b) => {
      b.addEventListener('click', () => {
        modalRollover = Number(b.dataset.rollover) || 0;
        setRolloverTabs('mini-tab-modal-rollover', modalRollover);
        refreshModalOdoHint();
      });
    });
    document.querySelectorAll('[data-add-km]').forEach((c) => c.addEventListener('click', () => {
      const lim = getOdoRolloverLimit();
      let next = getNumInput('modal-input-odo') + Number(c.dataset.addKm);
      if (getOdoDisplayMode() === 'reset' && next >= lim) {
        modalRollover += Math.floor(next / lim);
        next = Math.round((next % lim) * 10) / 10;
        setRolloverTabs('mini-tab-modal-rollover', modalRollover);
      }
      setNumInput('modal-input-odo', next);
      refreshModalOdoHint();
    }));
    $('form-update-odo').addEventListener('submit', (e) => {
      e.preventDefault();
      const v = resolveOdoInput(getNumInput('modal-input-odo'), modalRollover);
      if (v < state.profile.currentOdo) { toast('Odometer tidak boleh lebih kecil dari sebelumnya'); return; }
      setOdometer(v, today());
      save(); renderAll(); closeModal('modal-odo');
      toast(`Odometer diperbarui: ${formatOdoDisplay(v)} km`);
    });
    $('btn-apply-avg').addEventListener('click', () => {
      const st = computeStats();
      if (st.avg == null) return;
      state.profile.dailyKm = Math.max(1, Math.round(st.avg));
      save(); renderAll();
      toast(`Prediksi memakai ${state.profile.dailyKm} km/hari`);
    });

    // ---- Filter & Pengingat ----
    document.querySelectorAll('#tab-ringkasan .filter-pill').forEach((p) => p.addEventListener('click', () => {
      reminderFilter = p.dataset.cat;
      document.querySelectorAll('#tab-ringkasan .filter-pill').forEach((x) => x.classList.toggle('active', x === p));
      renderRingkasan();
    }));
    let remModalMode = 'interval';
    let remModalCond = 'good';
    function setReminderModalMode(mode, cond = 'good') {
      remModalMode = mode === 'condition' ? 'condition' : 'interval';
      remModalCond = (cond === 'due_soon' || cond === 'overdue') ? cond : 'good';
      const isCond = remModalMode === 'condition';
      document.querySelectorAll('#mini-tab-rem-mode .mini-tab-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.remMode === remModalMode);
      });
      document.querySelectorAll('#mini-tab-rem-condition .mini-tab-btn').forEach((b) => {
        b.classList.toggle('active', b.dataset.remCond === remModalCond);
      });
      if ($('rem-interval-row')) $('rem-interval-row').hidden = isCond;
      if ($('rem-condition-group')) {
        $('rem-condition-group').hidden = !isCond;
        $('rem-condition-group').classList.toggle('hidden', !isCond);
      }
      if ($('rem-last-odo-opt')) $('rem-last-odo-opt').hidden = !isCond;
      if ($('rem-interval-km')) $('rem-interval-km').required = !isCond;
      if ($('rem-interval-months')) $('rem-interval-months').required = !isCond;
      if ($('rem-mode-hint')) {
        $('rem-mode-hint').textContent = isCond
          ? 'Untuk part yang diganti saat rusak/aus (misal shockbreaker, aki, ban). Odometer & interval tidak wajib.'
          : 'Jadwal rutin berdasarkan interval jarak (km) atau bulan.';
      }
    }
    document.querySelectorAll('#mini-tab-rem-mode .mini-tab-btn').forEach((b) => {
      b.addEventListener('click', () => setReminderModalMode(b.dataset.remMode, remModalCond));
    });
    document.querySelectorAll('#mini-tab-rem-condition .mini-tab-btn').forEach((b) => {
      b.addEventListener('click', () => {
        remModalCond = b.dataset.remCond || 'good';
        document.querySelectorAll('#mini-tab-rem-condition .mini-tab-btn').forEach((x) => {
          x.classList.toggle('active', x === b);
        });
      });
    });

    $('btn-add-reminder').addEventListener('click', () => {
      $('modal-reminder-title').textContent = 'Tambah pengingat';
      $('form-reminder').reset();
      $('rem-id').value = '';
      $('rem-category').value = reminderFilter === 'all' ? 'oli' : reminderFilter;
      setReminderModalMode('interval', 'good');
      setNumInput('rem-interval-km', 3000);
      $('rem-interval-months').value = 3;
      setNumInput('rem-last-odo', odoInputDisplayVal(state.profile.currentOdo));
      $('rem-last-date').value = today();
      setNumInput('rem-est-cost', 75000);
      openModal('modal-reminder');
    });
    $('form-reminder').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = $('rem-id').value;
      const isCond = remModalMode === 'condition';
      const rawLastOdo = getNumInput('rem-last-odo');
      const hasLastOdo = String($('rem-last-odo').value || '').trim().length > 0 && rawLastOdo > 0;
      const payload = {
        id: id || makeId('rem'),
        category: $('rem-category').value,
        name: $('rem-name').value.trim(),
        trackingMode: remModalMode,
        conditionStatus: isCond ? remModalCond : 'good',
        intervalKm: isCond ? 0 : Math.max(100, getNumInput('rem-interval-km') || 2000),
        intervalMonths: isCond ? 0 : Math.max(0.5, Number($('rem-interval-months').value) || 1),
        lastOdo: hasLastOdo ? resolveOdoInput(rawLastOdo, getOdoRolloverCount(state.profile.currentOdo)) : 0,
        lastDate: $('rem-last-date').value || today(),
        estCost: getNumInput('rem-est-cost'),
        notes: $('rem-notes').value.trim()
      };
      const i = state.reminders.findIndex((r) => r.id === id);
      if (i >= 0) state.reminders[i] = payload; else state.reminders.push(payload);
      save(); renderAll(); closeModal('modal-reminder');
      toast(i >= 0 ? 'Pengingat diperbarui' : 'Pengingat ditambahkan');
    });

    // Delegated Clicks inside #app-content
    $('app-content').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (btn) {
        e.stopPropagation();
        handleDataAction(btn.dataset.action, btn.dataset.id);
        return;
      }
      const insp = e.target.closest('[data-insp-id]');
      if (insp) {
        const it = state.inspections.find((x) => x.id === insp.dataset.inspId);
        if (it) { it.status = insp.dataset.inspVal; save(); renderChecklist(); }
        return;
      }
      const row = e.target.closest('[data-open-item]');
      if (row) {
        const wrap = row.closest('[data-swipe-row]');
        if (wrap && wrap.classList.contains('swiped')) {
          wrap.classList.remove('swiped');
          return;
        }
        openItemDetail(row.dataset.openItem, row.dataset.id);
      }
    });

    // Selesai Servis Submit
    $('form-complete-service').addEventListener('submit', (e) => {
      e.preventDefault();
      const r = state.reminders.find((x) => x.id === $('comp-rem-id').value);
      if (!r) return;
      const rawCompOdo = getNumInput('comp-odo');
      const odo = rawCompOdo ? resolveOdoInput(rawCompOdo, getOdoRolloverCount(state.profile.currentOdo)) : state.profile.currentOdo;
      const date = $('comp-date').value || today();
      const cost = getNumInput('comp-cost');
      r.lastOdo = odo; r.lastDate = date;
      if (cost > 0) r.estCost = cost;
      if (odo > state.profile.currentOdo) setOdometer(odo, date); else recordOdo(odo, date);
      state.expenses.push({ id: makeId('exp'), title: r.name, category: r.category, cost, date, odo, note: $('comp-note').value.trim() });
      state.selectedChecklistIds = state.selectedChecklistIds.filter((x) => x !== r.id);
      save(); renderAll(); closeModal('modal-complete-service');
      toast(`"${r.name}" tercatat di riwayat`);
    });

    // ---- Cek Part ----
    $('chk-show-all-parts').addEventListener('change', (e) => { showAllParts = e.target.checked; renderChecklist(); });
    $('due-checklist-container').addEventListener('change', (e) => {
      const c = e.target.closest('[data-check-part]'); if (!c) return;
      const set = new Set(state.selectedChecklistIds);
      c.checked ? set.add(c.dataset.checkPart) : set.delete(c.dataset.checkPart);
      state.selectedChecklistIds = Array.from(set);
      save(); renderChecklist();
    });
    $('btn-select-all-due').addEventListener('click', () => {
      const list = evaluated();
      const vis = showAllParts ? list : list.filter((r) => r.status !== 'good');
      const all = vis.every((p) => state.selectedChecklistIds.includes(p.id));
      state.selectedChecklistIds = all ? [] : vis.map((p) => p.id);
      save(); renderChecklist();
    });
    $('btn-complete-checked').addEventListener('click', () => {
      const ids = state.selectedChecklistIds.slice();
      if (!ids.length) return;
      const t = today(), odo = state.profile.currentOdo;
      let n = 0;
      ids.forEach((id) => {
        const r = state.reminders.find((x) => x.id === id);
        if (!r) return;
        r.lastOdo = odo; r.lastDate = t;
        state.expenses.push({ id: makeId('exp'), title: r.name, category: r.category, cost: Number(r.estCost) || 0, date: t, odo, note: 'Dari daftar Cek Part' });
        n++;
      });
      state.selectedChecklistIds = [];
      save(); renderAll(); toast(`${n} part selesai diservis`);
    });
    $('btn-add-inspection').addEventListener('click', () => {
      $('modal-insp-title').textContent = 'Tambah item pemeriksaan';
      $('form-inspection').reset();
      $('insp-id').value = '';
      $('insp-status-input').value = 'ok';
      openModal('modal-inspection');
    });
    $('form-inspection').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = $('insp-id').value;
      const payload = {
        id: id || makeId('insp'),
        title: $('insp-title-input').value.trim(),
        sub: $('insp-sub-input').value.trim(),
        status: $('insp-status-input').value || 'ok'
      };
      const idx = state.inspections.findIndex((x) => x.id === id);
      if (idx >= 0) state.inspections[idx] = payload;
      else state.inspections.push(payload);
      save(); renderChecklist(); closeModal('modal-inspection');
      toast(idx >= 0 ? 'Item pemeriksaan diperbarui' : 'Item pemeriksaan ditambahkan');
    });

    // ---- Riwayat, Filter Pencarian & Tahunan ----
    document.querySelectorAll('.seg').forEach((s) => s.addEventListener('click', () => { riwayatView = s.dataset.seg; renderRiwayat(); }));

    $('input-search').addEventListener('input', (e) => { searchQuery = e.target.value.trim(); renderSearch(); });
    $('btn-clear-search').addEventListener('click', () => { searchQuery = ''; $('input-search').value = ''; renderSearch(); $('input-search').focus(); });
    $('btn-filter-toggle').addEventListener('click', () => {
      $('filter-panel').hidden = !$('filter-panel').hidden;
      renderSearch();
    });
    document.querySelectorAll('[data-scat]').forEach((p) => p.addEventListener('click', () => {
      searchCat = p.dataset.scat;
      document.querySelectorAll('[data-scat]').forEach((x) => x.classList.toggle('active', x === p));
      renderSearch();
    }));
    $('search-range').addEventListener('change', (e) => { searchRange = e.target.value; renderSearch(); });
    $('search-sort').addEventListener('change', (e) => { searchSort = e.target.value; renderSearch(); });
    $('btn-reset-filter').addEventListener('click', () => {
      searchQuery = ''; searchCat = 'all'; searchRange = 'all'; searchSort = 'new';
      $('input-search').value = '';
      $('search-range').value = 'all';
      $('search-sort').value = 'new';
      document.querySelectorAll('[data-scat]').forEach((x) => x.classList.toggle('active', x.dataset.scat === 'all'));
      $('filter-panel').hidden = true;
      renderSearch();
    });

    const shift = (n) => { const d = new Date(viewY, viewM + n, 1); viewY = d.getFullYear(); viewM = d.getMonth(); renderPerawatan(); };
    $('btn-prev-month').addEventListener('click', () => shift(-1));
    $('btn-next-month').addEventListener('click', () => shift(1));
    $('expense-month-badge').addEventListener('click', () => { const n = parseISO(today()); viewY = n.getFullYear(); viewM = n.getMonth(); renderPerawatan(); });

    $('btn-prev-year').addEventListener('click', () => { reportYear--; renderTahunanView(); });
    $('btn-next-year').addEventListener('click', () => { reportYear++; renderTahunanView(); });

    $('btn-add-expense').addEventListener('click', () => {
      $('modal-expense-title').textContent = 'Catat riwayat';
      $('form-expense').reset();
      $('exp-id').value = '';
      const n = parseISO(today());
      $('exp-date').value = viewY === n.getFullYear() && viewM === n.getMonth() ? today() : fmtISO(new Date(viewY, viewM, 15));
      setNumInput('exp-odo', odoInputDisplayVal(state.profile.currentOdo));
      openModal('modal-expense');
    });
    $('form-expense').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = $('exp-id').value;
      const date = $('exp-date').value || today();
      const payload = {
        id: id || makeId('exp'), title: $('exp-title').value.trim(), category: $('exp-category').value,
        cost: getNumInput('exp-cost'), date,
        odo: getNumInput('exp-odo') ? resolveOdoInput(getNumInput('exp-odo'), getOdoRolloverCount(state.profile.currentOdo)) : state.profile.currentOdo, note: $('exp-note').value.trim()
      };
      const i = state.expenses.findIndex((x) => x.id === id);
      if (i >= 0) state.expenses[i] = payload; else state.expenses.push(payload);
      const d = parseISO(date); viewY = d.getFullYear(); viewM = d.getMonth();
      save(); renderAll(); closeModal('modal-expense');
      toast('Riwayat disimpan');
    });

    // ---- Dokumen ----
    $('btn-add-doc').addEventListener('click', () => {
      $('modal-doc-title').textContent = 'Tambah dokumen';
      $('form-doc').reset();
      $('doc-id').value = '';
      $('doc-remind-days').value = 30;
      $('doc-expiry').value = addMonths(today(), 12);
      openModal('modal-doc');
    });
    $('doc-type').addEventListener('change', () => {
      if (!$('doc-id').value) $('doc-name').value = $('doc-type').selectedOptions[0].textContent;
    });
    $('form-doc').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = $('doc-id').value;
      const payload = {
        id: id || makeId('doc'), type: $('doc-type').value, name: $('doc-name').value.trim(),
        expiry: $('doc-expiry').value, remindDays: Math.max(1, Number($('doc-remind-days').value) || 30), notes: $('doc-notes').value.trim()
      };
      const i = state.documents.findIndex((x) => x.id === id);
      if (i >= 0) state.documents[i] = payload; else state.documents.push(payload);
      save(); renderAll(); closeModal('modal-doc');
      toast('Dokumen disimpan');
    });

    // ---- Profil ----
    $('input-vehicle-type').addEventListener('change', () => {
      syncCustomTypeVisibility('input-vehicle-type', 'input-vehicle-type-custom');
      const nextType = getSelectedVehicleType('input-vehicle-type', 'input-vehicle-type-custom');
      if (/Listrik|\bEV\b/i.test(nextType)) {
        profilePlateStyle = 'ev_white';
      } else if (profilePlateStyle === 'ev_white') {
        profilePlateStyle = 'white';
      }
      updateProfilePlatePicker();
    });
    if ($('input-plate-number')) $('input-plate-number').addEventListener('input', updateProfilePlatePicker);
    if ($('input-vehicle-year')) $('input-vehicle-year').addEventListener('input', updateProfilePlatePicker);
    $('form-profile').addEventListener('submit', (e) => {
      e.preventDefault();
      const p = state.profile;
      p.odoRolloverLimit = profileOdoLimit;
      const odo = resolveOdoInput(getNumInput('input-current-odo'), profileRollover, p);
      p.type = getSelectedVehicleType('input-vehicle-type', 'input-vehicle-type-custom');
      p.name = $('input-vehicle-name').value.trim() || 'Kendaraan';
      const rawPlate = $('input-plate-number').value.trim().toUpperCase();
      p.plateNumber = formatPlateNumber(rawPlate, false) || rawPlate;
      p.plateStyle = profilePlateStyle;
      p.year = Number($('input-vehicle-year').value) || p.year;
      const rateVal = Number($('input-daily-km').value) || 30;
      p.dailyKm = profileRateUnit === 'week' ? Math.max(1, Math.round(rateVal / 7)) : Math.max(1, Math.round(rateVal));
      if (odo !== p.currentOdo) setOdometer(odo, today());
      save(); renderAll(); toast('Profil disimpan');
    });

    document.querySelectorAll('#mini-tab-profile-limit .mini-tab-btn').forEach((b) => {
      b.addEventListener('click', () => {
        if (b.dataset.odoLimit === 'custom') {
          $('profile-limit-custom-wrap').classList.remove('hidden');
          const cur = getNumInput('input-odo-limit-custom');
          if (!cur) setNumInput('input-odo-limit-custom', profileOdoLimit);
          profileOdoLimit = Math.max(1000, getNumInput('input-odo-limit-custom') || 100000);
          document.querySelectorAll('#mini-tab-profile-limit .mini-tab-btn').forEach((x) => x.classList.toggle('active', x === b));
          if ($('lbl-profile-odo-display')) $('lbl-profile-odo-display').textContent = `Tampilan ≥ ${formatOdoLimitLabel(profileOdoLimit)} km`;
          $('input-odo-limit-custom').focus();
        } else {
          profileOdoLimit = Number(b.dataset.odoLimit) || 100000;
          state.profile.odoRolloverLimit = profileOdoLimit;
          save(); renderAll();
        }
      });
    });
    if ($('input-odo-limit-custom')) {
      $('input-odo-limit-custom').addEventListener('input', () => {
        profileOdoLimit = Math.max(1000, getNumInput('input-odo-limit-custom') || 100000);
        if ($('lbl-profile-odo-display')) $('lbl-profile-odo-display').textContent = `Tampilan ≥ ${formatOdoLimitLabel(profileOdoLimit)} km`;
      });
    }

    // Mini tab putaran odometer & pilihan tampilan odometer di Profil
    document.querySelectorAll('#mini-tab-profile-rollover .mini-tab-btn').forEach((b) => {
      b.addEventListener('click', () => {
        profileRollover = Number(b.dataset.rollover) || 0;
        setRolloverTabs('mini-tab-profile-rollover', profileRollover);
      });
    });
    document.querySelectorAll('#mini-tab-odo-display .mini-tab-btn').forEach((b) => {
      b.addEventListener('click', () => {
        const mode = b.dataset.odoDisplay === 'continue' ? 'continue' : 'reset';
        if (state.profile.odoDisplayMode === mode) return;
        state.profile.odoDisplayMode = mode;
        save(); renderAll();
        toast(mode === 'continue' ? 'Tampilan odometer: Lanjutkan (total kumulatif)' : 'Tampilan odometer: Mulai dari awal (sesuai spidometer)');
      });
    });

    // Mini tab pilihan rata-rata per hari / per minggu
    document.querySelectorAll('#mini-tab-rate-unit .mini-tab-btn').forEach((b) => {
      b.addEventListener('click', () => setProfileRateUnit(b.dataset.rateUnit));
    });
    $('input-daily-km').addEventListener('input', (e) => {
      updateRateConversionHint(e.target.value);
    });

    // Tombol Logout dari akun
    if ($('btn-logout')) $('btn-logout').addEventListener('click', handleLogout);
    if ($('btn-logout-menu')) $('btn-logout-menu').addEventListener('click', handleLogout);

    $('input-odo-rem-enabled').addEventListener('change', (e) => {
      state.profile.odoReminder.enabled = e.target.checked;
      save(); renderAll();
    });
    document.querySelectorAll('[data-odo-preset]').forEach((c) => c.addEventListener('click', () => {
      const [v, u] = c.dataset.odoPreset.split('-');
      $('input-odo-rem-val').value = v; $('input-odo-rem-unit').value = u;
      state.profile.odoReminder = { enabled: $('input-odo-rem-enabled').checked, value: Number(v), unit: u };
      save(); renderAll();
    }));
    $('btn-save-odo-rem').addEventListener('click', () => {
      state.profile.odoReminder = {
        enabled: $('input-odo-rem-enabled').checked,
        value: Math.max(1, Number($('input-odo-rem-val').value) || 1),
        unit: $('input-odo-rem-unit').value
      };
      save(); renderAll(); toast('Jadwal pengingat disimpan');
    });

    // ---- Sinkronisasi Antar Perangkat ----
    $('btn-sync-new').addEventListener('click', async () => {
      try {
        syncFileHandle = await window.showSaveFilePicker({
          suggestedName: 'servis-in-sync.json',
          types: [{ description: 'JSON Sync File', accept: { 'application/json': ['.json'] } }]
        });
        await writeToSyncFile();
        updateSyncStatusUI();
        toast('File sinkron berhasil dibuat & dihubungkan');
      } catch (e) { /* dibatalkan */ }
    });
    $('btn-sync-pick').addEventListener('click', async () => {
      try {
        const [handle] = await window.showOpenFilePicker({
          types: [{ description: 'JSON Sync File', accept: { 'application/json': ['.json'] } }]
        });
        syncFileHandle = handle;
        await readFromSyncFile();
        updateSyncStatusUI();
      } catch (e) { /* dibatalkan */ }
    });
    $('btn-sync-now').addEventListener('click', async () => {
      try {
        await readFromSyncFile();
      } catch (e) {
        toast('Gagal mengakses file sinkron');
      }
    });
    $('btn-sync-off').addEventListener('click', () => {
      syncFileHandle = null;
      updateSyncStatusUI();
      toast('File sinkron diputuskan');
    });

    $('btn-code-copy').addEventListener('click', async () => {
      try {
        const code = encodeSyncCode();
        await navigator.clipboard.writeText(code);
        toast('Kode sinkron disalin ke clipboard');
      } catch (e) {
        $('code-input').value = encodeSyncCode();
        openModal('modal-code');
      }
    });
    $('btn-code-paste').addEventListener('click', () => {
      $('code-input').value = '';
      openModal('modal-code');
    });
    $('btn-code-apply').addEventListener('click', () => {
      try {
        const importedStore = decodeSyncCode($('code-input').value);
        importedStore.vehicles.forEach(normalizeVehicle);
        if (!importedStore.vehicles.some((v) => v.id === importedStore.activeId)) {
          importedStore.activeId = importedStore.vehicles[0].id;
        }
        store = importedStore;
        state = getActive();
        save(); renderAll(); closeModal('modal-code');
        toast('Data dari kode sinkron berhasil diterapkan');
      } catch (e) {
        toast('Kode sinkron tidak valid');
      }
    });
    if ($('btn-share-backup')) {
      $('btn-share-backup').addEventListener('click', async () => {
        try {
          const json = JSON.stringify({ app: 'servis.in', version: 4, exportedAt: new Date().toISOString(), store }, null, 2);
          const file = new File([json], `servis-in-backup-${today()}.json`, { type: 'application/json' });
          await navigator.share({ title: 'Backup Servis.In', files: [file] });
        } catch (e) { /* dibatalkan */ }
      });
    }

    // ---- Backup, Restore & Reset ----
    $('btn-export-json').addEventListener('click', () => {
      const data = { app: 'servis.in', version: 4, exportedAt: new Date().toISOString(), store };
      download(`servis-in-backup-${today()}.json`, JSON.stringify(data, null, 2), 'application/json');
      toast('Backup berhasil diunduh');
    });
    $('btn-import-json').addEventListener('click', () => $('input-import-file').click());
    $('input-import-file').addEventListener('change', (e) => {
      const file = e.target.files[0];
      e.target.value = '';
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(reader.result);
          const s = data && data.app === 'servis.in' ? data.store : null;
          if (!s || !Array.isArray(s.vehicles) || !s.vehicles.length) throw new Error('format');
          askConfirm('Pulihkan Data Backup', `Pulihkan ${s.vehicles.length} kendaraan dari file backup? Data saat ini akan diganti.`, 'Pulihkan', () => {
            s.vehicles.forEach(normalizeVehicle);
            if (!s.vehicles.some((v) => v.id === s.activeId)) s.activeId = s.vehicles[0].id;
            s.theme = s.theme === 'dark' ? 'dark' : 'light';
            store = s; state = getActive();
            save(); renderAll(); toast('Data berhasil dipulihkan');
          });
        } catch (err) {
          toast('File backup tidak valid');
        }
      };
      reader.readAsText(file);
    });
      if ($('btn-export-ics')) $('btn-export-ics').addEventListener('click', exportAllSchedulesIcs);
      if ($('input-notif-enabled')) {
        $('input-notif-enabled').addEventListener('change', async (e) => {
          if (!('Notification' in window)) { e.target.checked = false; return; }
          if (e.target.checked) {
            let perm = Notification.permission;
            if (perm === 'default') perm = await Notification.requestPermission();
            if (perm === 'granted') {
              store.notifEnabled = true;
              save(); updateNotifUI();
              maybeShowDailyNotification(true);
              toast('Notifikasi pengingat diaktifkan');
            } else {
              store.notifEnabled = false;
              e.target.checked = false;
              save(); updateNotifUI();
              toast(perm === 'denied' ? 'Izin notifikasi ditolak browser' : 'Izin notifikasi dibatalkan');
            }
          } else {
            store.notifEnabled = false;
            save(); updateNotifUI();
            toast('Notifikasi pengingat dinonaktifkan');
          }
        });
      }
      if ($('btn-test-notif')) {
        $('btn-test-notif').addEventListener('click', () => {
          maybeShowDailyNotification(true);
          toast('Notifikasi tes dikirim');
        });
      }
      if ($('btn-export-csv')) {
        $('btn-export-csv').addEventListener('click', () => {
          const q = (v) => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
          const rows = [['Kendaraan', 'Tanggal', 'Kategori', 'Perawatan', 'Biaya', 'Odometer', 'Catatan'].map(q).join(',')];
          store.vehicles.forEach((v) => {
            v.expenses.slice().sort((a, b) => a.date.localeCompare(b.date)).forEach((x) => {
              rows.push([v.profile.name, x.date, (CAT[x.category] || CAT.lainnya).label, x.title, x.cost, x.odo || '', x.note || ''].map(q).join(','));
            });
          });
          download(`servis-in-riwayat-${today()}.csv`, '\ufeff' + rows.join('\r\n'), 'text/csv;charset=utf-8');
          toast('Riwayat diekspor (CSV)');
        });
      }

    $('btn-reset-data').addEventListener('click', () => {
      askConfirm('Hapus Semua Data', 'Hapus seluruh akun, kendaraan, dan riwayat di perangkat ini lalu kembali ke layar awal?', 'Hapus Semua', () => {
        setActiveAccountId(null);
        localStorage.removeItem(ACCOUNTS_KEY);
        localStorage.removeItem(STORE_KEY);
        const v = normalizeVehicle(createBlankPlaceholderVehicle());
        store = {
          theme: store.theme,
          activeId: v.id,
          vehicles: [v],
          customTemplates: []
        };
        state = v;
        isBrandNewUser = true;
        isLoggedOut = false;
        renderAll();
        renderWelcomeScreen('new');
        openModal('modal-welcome');
        toast('Semua data telah dihapus');
      });
    });

    initFirebaseUI();
  }

  function parseFirebaseConfigInput(raw) {
    const text = (raw || '').trim();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch (e) {
      const keys = ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId'];
      const out = {};
      keys.forEach((k) => {
        const m = text.match(new RegExp(`${k}\\s*:\\s*['"\`]([^'"\`]+)['"\`]`));
        if (m) out[k] = m[1];
      });
      return Object.keys(out).length ? out : null;
    }
  }

  function renderFirebaseUI(fbState) {
    if (!fbState) return;
    const configured = fbState.configured;
    const user = fbState.user;

    $('fb-not-configured').hidden = configured;
    $('fb-signed-out').hidden = !configured || !!user;
    $('fb-signed-in').hidden = !configured || !user;

    const statusEl = $('backup-status-short');
    if (statusEl) {
      if (!configured) {
        statusEl.textContent = 'Offline Backup • Cloud belum diatur';
      } else if (user) {
        statusEl.textContent = `Online (${user.email || user.displayName}) & Offline`;
      } else {
        statusEl.textContent = 'Online Firebase & Offline Backup';
      }
    }

    if (user) {
      $('fb-user-name').textContent = user.displayName || 'Pengguna Google';
      $('fb-user-email').textContent = user.email || '-';
      if (user.photoURL) {
        $('fb-user-avatar').src = user.photoURL;
        $('fb-user-avatar').hidden = false;
        $('fb-user-avatar-fallback').hidden = true;
      } else {
        $('fb-user-avatar').hidden = true;
        $('fb-user-avatar-fallback').hidden = false;
      }

      const meta = fbState.cloudMeta;
      if (!meta) {
        $('fb-cloud-meta').textContent = 'Memeriksa data cloud...';
        $('btn-fb-restore').disabled = true;
      } else if (!meta.exists) {
        $('fb-cloud-meta').textContent = 'Belum ada backup di Firebase untuk akun ini.';
        $('btn-fb-restore').disabled = true;
      } else {
        const dt = meta.exportedAt ? new Date(meta.exportedAt) : null;
        const timeText = dt && !isNaN(dt)
          ? dt.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
          : '-';
        const kb = meta.bytes ? (meta.bytes / 1024).toFixed(1) : '0';
        $('fb-cloud-meta').textContent = `Terakhir: ${timeText} • ${meta.vehicleCount} kendaraan (${kb} KB)`;
        $('btn-fb-restore').disabled = false;
      }

      if ($('fb-auto-sync-toggle')) {
        $('fb-auto-sync-toggle').checked = fbState.autoSync !== false;
      }

      const sched = fbState.backupSchedule || 'off';
      document.querySelectorAll('#fb-schedule-control .seg-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.schedule === sched);
      });

      const schedStatus = $('fb-schedule-status');
      if (sched === 'off') {
        schedStatus.textContent = 'Manual';
      } else if (fbState.nextBackupAt && fbState.nextBackupAt <= Date.now()) {
        schedStatus.textContent = 'Siap dijalankan';
      } else if (fbState.nextBackupAt) {
        const nextDt = new Date(fbState.nextBackupAt);
        schedStatus.textContent = 'Berikutnya: ' + nextDt.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
      }
    }

    if (fbState.error) {
      $('fb-error-msg').textContent = fbState.error;
      $('fb-error-msg').hidden = false;
    } else {
      $('fb-error-msg').hidden = true;
    }
  }

  function openFirebaseConfigModal() {
    const fb = window.ServisInFirebase;
    if (!fb) return;
    const cfg = fb.getEffectiveConfig() || {};
    $('fb-cfg-json').value = '';
    $('fb-cfg-apiKey').value = cfg.apiKey || '';
    $('fb-cfg-authDomain').value = cfg.authDomain || '';
    $('fb-cfg-projectId').value = cfg.projectId || '';
    $('fb-cfg-appId').value = cfg.appId || '';
    $('fb-cfg-storageBucket').value = cfg.storageBucket || '';
    $('fb-cfg-messagingSenderId').value = cfg.messagingSenderId || '';
    $('btn-fb-clear-config').hidden = !fb.getState().hasCustomStoredConfig;
    openModal('modal-firebase-config');
  }

  function initFirebaseUI() {
    const fb = window.ServisInFirebase;
    if (!fb) return;

    fb.onChange((fbState) => {
      renderFirebaseUI(fbState);
      if (fbState.user) maybeRunScheduledFirebaseBackup(true);
    });
    fb.init();
    renderFirebaseUI(fb.getState());

    $('btn-fb-open-config').addEventListener('click', openFirebaseConfigModal);
    $('btn-fb-edit-config').addEventListener('click', openFirebaseConfigModal);

    $('fb-cfg-json').addEventListener('input', (e) => {
      const parsed = parseFirebaseConfigInput(e.target.value);
      if (!parsed) return;
      if (parsed.apiKey) $('fb-cfg-apiKey').value = parsed.apiKey;
      if (parsed.authDomain) $('fb-cfg-authDomain').value = parsed.authDomain;
      if (parsed.projectId) $('fb-cfg-projectId').value = parsed.projectId;
      if (parsed.appId) $('fb-cfg-appId').value = parsed.appId;
      if (parsed.storageBucket) $('fb-cfg-storageBucket').value = parsed.storageBucket;
      if (parsed.messagingSenderId) $('fb-cfg-messagingSenderId').value = parsed.messagingSenderId;
    });

    $('form-firebase-config').addEventListener('submit', (e) => {
      e.preventDefault();
      try {
        fb.saveCustomConfig({
          apiKey: $('fb-cfg-apiKey').value,
          authDomain: $('fb-cfg-authDomain').value,
          projectId: $('fb-cfg-projectId').value,
          appId: $('fb-cfg-appId').value,
          storageBucket: $('fb-cfg-storageBucket').value,
          messagingSenderId: $('fb-cfg-messagingSenderId').value
        });
        closeModal('modal-firebase-config');
        toast('Konfigurasi Firebase disimpan');
      } catch (err) {
        toast(err.message || 'Konfigurasi tidak valid');
      }
    });

    $('btn-fb-clear-config').addEventListener('click', () => {
      fb.clearCustomConfig();
      closeModal('modal-firebase-config');
      toast('Konfigurasi Firebase lokal dihapus');
    });

    $('btn-google-signin').addEventListener('click', async () => {
      const btn = $('btn-google-signin');
      btn.disabled = true;
      try {
        await fb.signInWithGoogle();
        toast('Berhasil masuk dengan akun Google');
      } catch (err) {
        toast(err.message || 'Gagal masuk dengan Google');
      } finally {
        btn.disabled = false;
      }
    });

    $('btn-google-signout').addEventListener('click', async () => {
      await fb.signOut();
      toast('Anda telah keluar dari akun Google');
    });

    if ($('fb-auto-sync-toggle')) {
      $('fb-auto-sync-toggle').addEventListener('change', (e) => {
        fb.setAutoSync(Boolean(e.target.checked));
        toast(e.target.checked ? 'Auto-sync perubahan diaktifkan' : 'Auto-sync perubahan dimatikan');
      });
    }

    $('btn-fb-refresh').addEventListener('click', async () => {
      $('fb-cloud-meta').textContent = 'Memeriksa data cloud...';
      await fb.fetchCloudMeta();
      toast('Status backup diperbarui');
    });

    $('btn-fb-backup').addEventListener('click', async () => {
      const btn = $('btn-fb-backup');
      btn.disabled = true;
      try {
        await fb.backupStore(store);
        toast('Data JSON berhasil dibackup ke Firebase');
      } catch (err) {
        toast(err.message || 'Gagal backup ke Firebase');
      } finally {
        btn.disabled = false;
      }
    });

    $('btn-fb-restore').addEventListener('click', async () => {
      const btn = $('btn-fb-restore');
      btn.disabled = true;
      try {
        const parsed = await fb.restoreStore();
        const s = parsed.store;
        const dt = parsed.exportedAt ? new Date(parsed.exportedAt) : null;
        const timeText = dt && !isNaN(dt)
          ? dt.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
          : '-';
        askConfirm(
          'Restore dari Firebase',
          `Pulihkan ${s.vehicles.length} kendaraan dari backup Firebase (${timeText})? Data lokal saat ini akan diganti.`,
          'Pulihkan',
          () => {
            s.vehicles.forEach(normalizeVehicle);
            if (!s.vehicles.some((v) => v.id === s.activeId)) s.activeId = s.vehicles[0].id;
            s.theme = s.theme === 'dark' ? 'dark' : 'light';
            isRestoringFromFirebase = true;
            store = s;
            state = getActive();
            save();
            isRestoringFromFirebase = false;
            renderAll();
            toast('Data berhasil dipulihkan dari Firebase');
          }
        );
      } catch (err) {
        toast(err.message || 'Gagal restore dari Firebase');
      } finally {
        btn.disabled = false;
      }
    });

    document.querySelectorAll('#fb-schedule-control .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const freq = btn.dataset.schedule || 'off';
        fb.setBackupSchedule(freq);
        const labels = {
          off: 'Backup otomatis dimatikan (Manual)',
          daily: 'Jadwal backup Harian diaktifkan',
          weekly: 'Jadwal backup Mingguan diaktifkan',
          monthly: 'Jadwal backup Bulanan diaktifkan'
        };
        toast(labels[freq] || 'Jadwal backup diperbarui');
        if (freq !== 'off') maybeRunScheduledFirebaseBackup(true);
      });
    });

    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        maybeRunScheduledFirebaseBackup(true);
      }
    });
  }

  function parseSemVer(raw) {
    let s = String(raw || '').trim().replace(/^[vV]/, '');
    const plusIdx = s.indexOf('+');
    if (plusIdx >= 0) s = s.slice(0, plusIdx);
    const dashIdx = s.indexOf('-');
    if (dashIdx >= 0) s = s.slice(0, dashIdx);
    const parts = s.split('.');
    return [0, 1, 2].map((i) => {
      const m = String(parts[i] || '').trim().match(/^\d+/);
      return m ? parseInt(m[0], 10) : 0;
    });
  }

  function compareSemVer(a, b) {
    const pa = parseSemVer(a);
    const pb = parseSemVer(b);
    for (let i = 0; i < 3; i++) {
      if (pa[i] !== pb[i]) return pa[i] > pb[i] ? 1 : -1;
    }
    return 0;
  }

  function formatFileSize(bytes) {
    if (!bytes || bytes <= 0) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  function safeHttpsUrl(url, fallback = GITHUB_RELEASES_WEB) {
    const s = String(url || '').trim();
    return s.startsWith('https://') ? s : fallback;
  }

  async function checkGithubUpdate() {
    const btn = $('btn-check-update');
    const box = $('about-update-box');
    if (!btn || !box) return;

    btn.disabled = true;
    box.hidden = false;
    box.className = 'about-update-box';
    box.innerHTML = '<span>Memeriksa pembaruan di GitHub…</span>';

    try {
      const resp = await fetch(GITHUB_RELEASES_API, {
        headers: {
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28'
        }
      });

      if (resp.status === 404) {
        box.className = 'about-update-box';
        box.innerHTML =
          `<div>Belum ada rilis yang dipublikasikan di GitHub Release.</div>` +
          `<div class="about-update-actions"><a class="about-update-secondary" href="${esc(GITHUB_RELEASES_WEB)}" target="_blank" rel="noopener noreferrer">Buka GitHub Releases</a></div>`;
        return;
      }

      if (resp.status === 403) {
        box.className = 'about-update-box is-error';
        box.innerHTML =
          `<div>Batas permintaan GitHub API tercapai. Silakan coba lagi nanti.</div>` +
          `<div class="about-update-actions"><a class="about-update-secondary" href="${esc(GITHUB_RELEASES_WEB)}" target="_blank" rel="noopener noreferrer">Buka GitHub Releases</a></div>`;
        return;
      }

      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }

      const data = await resp.json();
      const rawTag = String(data.tag_name || '').trim();
      const latestVer = rawTag.replace(/^[vV]/, '') || APP_VERSION;
      const releaseName = String(data.name || rawTag || `Servis.In v${latestVer}`).trim();
      const changelog = String(data.body || '').trim();
      const releasePageUrl = safeHttpsUrl(data.html_url, GITHUB_RELEASES_WEB);

      let downloadUrl = releasePageUrl;
      let assetName = '';
      let assetSize = 0;
      if (Array.isArray(data.assets)) {
        const apk = data.assets.find(
          (a) => a && typeof a.name === 'string' && a.name.toLowerCase().endsWith('.apk') && typeof a.browser_download_url === 'string' && a.browser_download_url.startsWith('https://')
        );
        if (apk) {
          assetName = apk.name;
          downloadUrl = apk.browser_download_url;
          assetSize = Number(apk.size) || 0;
        }
      }

      if (compareSemVer(rawTag, APP_VERSION) > 0) {
        const sizeLabel = formatFileSize(assetSize);
        box.className = 'about-update-box is-update';
        box.innerHTML =
          `<div class="about-update-head"><strong>Pembaruan Tersedia</strong><span class="about-update-badge">v${esc(APP_VERSION)} → v${esc(latestVer)}</span></div>` +
          `<div><strong>${esc(releaseName)}</strong></div>` +
          (changelog ? `<div class="about-update-log">${esc(changelog)}</div>` : '') +
          (assetName ? `<div style="font-size:11px;color:var(--text-3);margin-top:4px;">Berkas: ${esc(assetName)}${sizeLabel ? ` (${esc(sizeLabel)})` : ''}</div>` : '') +
          `<div class="about-update-actions">` +
            `<a class="about-update-link" href="${esc(downloadUrl)}" target="_blank" rel="noopener noreferrer">Unduh Pembaruan (.apk)</a>` +
            `<a class="about-update-secondary" href="${esc(releasePageUrl)}" target="_blank" rel="noopener noreferrer">Buka Halaman Release</a>` +
          `</div>`;
      } else {
        box.className = 'about-update-box is-ok';
        box.innerHTML =
          `<div><strong>Aplikasi sudah versi terbaru (v${esc(APP_VERSION)})</strong></div>`;
      }
    } catch (err) {
      box.className = 'about-update-box is-error';
      box.innerHTML =
        `<div>Gagal memeriksa pembaruan dari GitHub. Periksa koneksi internet Anda.</div>` +
        `<div class="about-update-actions"><a class="about-update-secondary" href="${esc(GITHUB_RELEASES_WEB)}" target="_blank" rel="noopener noreferrer">Buka GitHub Releases</a></div>`;
    } finally {
      btn.disabled = false;
    }
  }

  const bootApp = () => { init(); renderAll(); maybeShowDailyNotification(false); };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootApp);
  } else {
    bootApp();
  }
})();
