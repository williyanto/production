/* BersihIn Web App — Converted from Flutter Bersih.In */
(() => {
  'use strict';

  const STORAGE_KEYS = {
    tasks: 'bersihin_web_tasks_v1',
    history: 'bersihin_web_history_v1',
    settings: 'bersihin_web_settings_v1',
    notifications: 'bersihin_web_notifications_v1',
    initialized: 'bersihin_web_initialized_v1',
    onboarded: 'bersihin_web_onboarded_v1',
  };

  const CATEGORIES = [
    'Ruang Utama',
    'Kamar Tidur',
    'Kamar Mandi',
    'Dapur',
    'Langit-langit',
    'Jendela',
    'Luar Rumah',
    'Elektronik',
    'Peliharaan',
    'Lainnya',
  ];

  const DAILY_TIPS = [
    {
      title: 'Sirkulasi Udara Segar',
      content: 'Buka jendela rumah selama 15 menit setiap pagi untuk mengganti udara lembap dan mencegah tumbuhnya jamur.',
      category: 'Kesehatan Rumah',
    },
    {
      title: 'Pembersih Alami Kerak',
      content: 'Campuran cuka putih dan baking soda sangat ampuh merontokkan kerak membandel di keran dan nat kamar mandi.',
      category: 'Kamar Mandi',
    },
    {
      title: 'Teknik Menyapu Efektif',
      content: 'Sapu lantai mulai dari sudut ruangan terdalam menuju pintu keluar agar kotoran tidak tercecer kembali.',
      category: 'Teknik Cepat',
    },
    {
      title: 'Kulkas Bebas Bau',
      content: 'Letakkan mangkuk kecil berisi bubuk kopi atau potongan lemon di sudut rak kulkas untuk menyerap bau tak sedap.',
      category: 'Dapur',
    },
    {
      title: 'Perawatan Spons Cuci',
      content: 'Rendam spons cuci piring dalam air mendidih atau ganti setiap 2 minggu agar tidak menjadi sarang bakteri.',
      category: 'Sanitasi',
    },
    {
      title: 'Filter AC Bersih, Listrik Hemat',
      content: 'Mencuci saringan debu AC secara rutin dapat meningkatkan kesejukan udara dan menghemat daya listrik hingga 15%.',
      category: 'Elektronik',
    },
    {
      title: 'Membersihkan Kaca Berkilau',
      content: 'Gunakan kertas koran bekas atau kain mikrofiber saat mengelap kaca agar tidak meninggalkan serat benang.',
      category: 'Jendela',
    },
    {
      title: 'Prinsip 10 Menit Setiap Hari',
      content: 'Membersihkan rumah 10-15 menit setiap hari jauh lebih ringan daripada menumpuknya hingga akhir pekan.',
      category: 'Motivasi',
    },
  ];

  const TEMPLATES = [
    {
      id: 'lebaran_deep_clean',
      name: 'Deep Cleaning Hari Raya',
      description: 'Paket pembersihan menyeluruh untuk menyambut tamu dan keluarga',
      items: [
        { title: 'Cuci Karpet & Sajadah', category: 'Ruang Utama', frequencyValue: 2, frequencyUnit: 'bulan', intervalDays: 60, notes: 'Cuci atau vacuum karpet ruang tamu dan area ibadah' },
        { title: 'Cuci Gorden & Vitrase', category: 'Jendela', frequencyValue: 3, frequencyUnit: 'bulan', intervalDays: 90, notes: 'Lepas gorden dan rendam dengan pewangi' },
        { title: 'Poles & Seka Sofa / Meja', category: 'Ruang Utama', frequencyValue: 1, frequencyUnit: 'bulan', intervalDays: 30, notes: 'Gunakan pembersih khusus bahan kulit/kain sofa' },
        { title: 'Rapikan Lemari Dapur & Toples', category: 'Dapur', frequencyValue: 1, frequencyUnit: 'bulan', intervalDays: 30, notes: 'Tata toples kue dan bersihkan remah-remah di rak' },
      ],
    },
    {
      id: 'hujan_sanitasi',
      name: 'Sanitasi Musim Hujan',
      description: 'Cegah jentik nyamuk, lumut licin, dan jamur dinding lembap',
      items: [
        { title: 'Periksa Genangan & Pot Luar', category: 'Luar Rumah', frequencyValue: 3, frequencyUnit: 'hari', intervalDays: 3, notes: 'Buang genangan air pada alas pot dan barang bekas' },
        { title: 'Sikat Lumut Teras & Carport', category: 'Luar Rumah', frequencyValue: 1, frequencyUnit: 'minggu', intervalDays: 7, notes: 'Gunakan sikat kawat dan karbol agar tidak licin' },
        { title: 'Bersihkan Talang Air Atap', category: 'Langit-langit', frequencyValue: 1, frequencyUnit: 'bulan', intervalDays: 30, notes: 'Angkat daun kering yang menyumbat pipa talang' },
      ],
    },
    {
      id: 'weekend_power',
      name: 'Weekend Quick Cleaning (30 Menit)',
      description: 'Rutinitas cepat akhir pekan agar rumah tetap segar sepanjang minggu',
      items: [
        { title: 'Ganti Sprei & Sarung Bantal', category: 'Kamar Tidur', frequencyValue: 1, frequencyUnit: 'minggu', intervalDays: 7, notes: 'Ganti sprei kasur dan jemur bantal di terik matahari' },
        { title: 'Sikat Wastafel & Kloset Cepat', category: 'Kamar Mandi', frequencyValue: 3, frequencyUnit: 'hari', intervalDays: 3, notes: 'Semprot disinfektan dan sikat ringan 5 menit' },
        { title: 'Kosongkan Seluruh Tempat Sampah', category: 'Ruang Utama', frequencyValue: 2, frequencyUnit: 'hari', intervalDays: 2, notes: 'Ganti kantong kresek dan semprot pewangi ruangan' },
      ],
    },
    {
      id: 'gudang_sortir',
      name: 'Sortir Gudang & Area Tersimpan',
      description: 'Bebaskan rumah dari tumpukan barang yang tidak terpakai',
      items: [
        { title: 'Sortir Kardus & Barang Tak Terpakai', category: 'Lainnya', frequencyValue: 2, frequencyUnit: 'bulan', intervalDays: 60, notes: 'Pisahkan barang untuk didonasikan atau didaur ulang' },
        { title: 'Pasang Kapur Barus & Anti Rayap', category: 'Lainnya', frequencyValue: 1, frequencyUnit: 'bulan', intervalDays: 30, notes: 'Ganti kamper di sudut lemari dan sudut rak gudang' },
      ],
    },
  ];

  const REMINDER_MODELS = [
    'Sudahkah membersihkan rumah hari ini?',
    'Yuk cek jadwal bersih-bersih! Ada tugas yang menunggu hari ini.',
    'Rumah bersih, pikiran tenang. Luangkan 10 menit untuk merapikan area utama!',
    'Waktunya cek area rumah—jangan sampai tugas pembersihan menumpuk ya!',
    'Sedikit demi sedikit setiap hari menjaga rumah tetap sehat dan nyaman.',
    'Pengingat rutin: yuk selesaikan satu tugas kebersihan sekarang!',
  ];

  // Date Utilities
  function startOfDay(d) {
    const dt = new Date(d);
    dt.setHours(0, 0, 0, 0);
    return dt;
  }

  function addDays(d, days) {
    const dt = new Date(d);
    dt.setDate(dt.getDate() + days);
    return dt;
  }

  function isSameDay(a, b) {
    if (!a || !b) return false;
    const da = new Date(a);
    const db = new Date(b);
    return da.getFullYear() === db.getFullYear() &&
      da.getMonth() === db.getMonth() &&
      da.getDate() === db.getDate();
  }

  function daysBetween(fromDate, toDate) {
    const msPerDay = 86400000;
    return Math.round((startOfDay(toDate) - startOfDay(fromDate)) / msPerDay);
  }

  function calcIntervalDays(value, unit) {
    const v = Math.max(1, Number(value) || 1);
    if (unit === 'minggu') return v * 7;
    if (unit === 'bulan') return v * 30;
    return v;
  }

  function formatFrequency(value, unit) {
    if (unit === 'hari') return value === 1 ? 'Setiap hari' : `${value} hari sekali`;
    if (unit === 'minggu') return value === 1 ? '1 minggu sekali' : `${value} minggu sekali`;
    if (unit === 'bulan') return value === 1 ? '1 bulan sekali' : `${value} bulan sekali`;
    return `${value} ${unit} sekali`;
  }

  // ---- Pengulangan fleksibel (interval | hari tertentu | tanggal bulanan) ----
  const WEEKDAY_SHORT = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0]; // Senin ... Minggu

  function getRecurrence(task) {
    const r = task && task.recurrence;
    if (r && r.type === 'weekdays' && Array.isArray(r.weekdays) && r.weekdays.length > 0) {
      return { type: 'weekdays', weekdays: r.weekdays.map(Number) };
    }
    if (r && r.type === 'monthday' && Number(r.monthDay) >= 1) {
      return { type: 'monthday', monthDay: Math.min(31, Math.max(1, Number(r.monthDay))) };
    }
    return { type: 'interval' };
  }

  function recKeyOf(task) {
    return `${JSON.stringify(getRecurrence(task))}|${task.frequencyValue}|${task.frequencyUnit}`;
  }

  function monthDayOn(year, month, day) {
    // month boleh 12 (=Januari tahun berikutnya); tanggal dipotong ke hari terakhir bulan tsb
    const last = new Date(year, month + 1, 0).getDate();
    return new Date(year, month, Math.min(day, last));
  }

  /**
   * Hitung jadwal berikutnya.
   * inclusive=false: tanggal SETELAH fromDate. inclusive=true: boleh fromDate itu sendiri.
   */
  function computeNextDue(task, fromDate, inclusive = false) {
    const rec = getRecurrence(task);
    const from = startOfDay(fromDate);
    if (rec.type === 'weekdays') {
      let d = inclusive ? from : addDays(from, 1);
      for (let i = 0; i < 8; i += 1) {
        if (rec.weekdays.includes(d.getDay())) return d;
        d = addDays(d, 1);
      }
      return d;
    }
    if (rec.type === 'monthday') {
      let cand = monthDayOn(from.getFullYear(), from.getMonth(), rec.monthDay);
      if (inclusive ? cand < from : cand <= from) {
        cand = monthDayOn(from.getFullYear(), from.getMonth() + 1, rec.monthDay);
      }
      return cand;
    }
    return inclusive ? from : startOfDay(addDays(from, Math.max(1, task.intervalDays || 1)));
  }

  function formatTaskFrequency(task) {
    const rec = getRecurrence(task);
    if (rec.type === 'weekdays') {
      if (rec.weekdays.length === 7) return 'Setiap hari';
      const names = WEEKDAY_ORDER.filter((d) => rec.weekdays.includes(d)).map((d) => WEEKDAY_SHORT[d]);
      return `Setiap ${names.join(', ')}`;
    }
    if (rec.type === 'monthday') return `Tgl ${rec.monthDay} tiap bulan`;
    return formatFrequency(task.frequencyValue, task.frequencyUnit);
  }

  function formatIndoDate(date) {
    const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    const d = new Date(date);
    return `${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
  }

  function toDateInputValue(date) {
    if (!date) return '';
    const d = new Date(date);
    if (Number.isNaN(d.getTime())) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function fromDateInputValue(str) {
    if (!str) return null;
    const parts = str.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
    return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0, 0);
  }

  function getDefaultPresets() {
    const today = startOfDay(new Date()).toISOString();
    const yesterday = addDays(new Date(), -1).toISOString();
    const twoDaysAgo = addDays(new Date(), -2).toISOString();
    const inThreeDays = addDays(new Date(), 3).toISOString();
    const inTenDays = addDays(new Date(), 10).toISOString();

    return [
      { id: 'preset_menyapu', title: 'Menyapu Lantai', category: 'Ruang Utama', intervalDays: 1, frequencyUnit: 'hari', frequencyValue: 1, lastCompletedAt: yesterday, nextDueDate: today, notes: 'Membersihkan debu dan remah di lantai ruangan', isPreset: true },
      { id: 'preset_mengepel', title: 'Mengepel Lantai', category: 'Ruang Utama', intervalDays: 3, frequencyUnit: 'hari', frequencyValue: 3, lastCompletedAt: twoDaysAgo, nextDueDate: today, notes: 'Mengepel lantai menggunakan cairan pembersih harum', isPreset: true },
      { id: 'preset_kamar_mandi', title: 'Membersihkan Kamar Mandi', category: 'Kamar Mandi', intervalDays: 7, frequencyUnit: 'minggu', frequencyValue: 1, lastCompletedAt: null, nextDueDate: yesterday, notes: 'Kuras bak/lantai, sikat kloset, dan bersihkan wastafel', isPreset: true },
      { id: 'preset_sarang_laba', title: 'Membersihkan Sarang Laba-laba', category: 'Langit-langit', intervalDays: 30, frequencyUnit: 'bulan', frequencyValue: 1, lastCompletedAt: null, nextDueDate: inThreeDays, notes: 'Bersihkan sudut plafon dan dinding dari sarang laba-laba', isPreset: true },
      { id: 'preset_kaca', title: 'Membersihkan Kaca', category: 'Jendela', intervalDays: 7, frequencyUnit: 'minggu', frequencyValue: 1, lastCompletedAt: null, nextDueDate: today, notes: 'Semprot dan lap kaca jendela serta cermin rumah', isPreset: true },
      { id: 'preset_got', title: 'Membersihkan Got / Selokan', category: 'Luar Rumah', intervalDays: 30, frequencyUnit: 'bulan', frequencyValue: 1, lastCompletedAt: null, nextDueDate: inTenDays, notes: 'Angkat sampah dan lumpur agar aliran selokan lancar', isPreset: true },
      { id: 'preset_aquarium', title: 'Membersihkan Aquarium', category: 'Peliharaan', intervalDays: 14, frequencyUnit: 'minggu', frequencyValue: 2, lastCompletedAt: null, nextDueDate: inThreeDays, notes: 'Ganti sebagian air (water change) dan cuci busa filter', isPreset: true },
      { id: 'preset_ac', title: 'Membersihkan AC', category: 'Elektronik', intervalDays: 90, frequencyUnit: 'bulan', frequencyValue: 3, lastCompletedAt: null, nextDueDate: inTenDays, notes: 'Cuci filter AC atau jadwalkan teknisi servis AC berkala', isPreset: true },
      { id: 'preset_kulkas', title: 'Membersihkan Kulkas', category: 'Dapur', intervalDays: 30, frequencyUnit: 'bulan', frequencyValue: 1, lastCompletedAt: null, nextDueDate: today, notes: 'Buang makanan kadaluarsa dan seka rak-rak kulkas', isPreset: true },
    ];
  }

  function getSeedHistory() {
    const now = new Date();
    return [
      { id: 'h1', taskId: 'preset_menyapu', taskTitle: 'Menyapu Lantai', category: 'Ruang Utama', completedAt: addDays(now, -3).toISOString() },
      { id: 'h2', taskId: 'preset_menyapu', taskTitle: 'Menyapu Lantai', category: 'Ruang Utama', completedAt: addDays(now, -2).toISOString() },
      { id: 'h3', taskId: 'preset_mengepel', taskTitle: 'Mengepel Lantai', category: 'Ruang Utama', completedAt: addDays(now, -2).toISOString() },
      { id: 'h4', taskId: 'preset_menyapu', taskTitle: 'Menyapu Lantai', category: 'Ruang Utama', completedAt: addDays(now, -1).toISOString() },
    ];
  }

  // State
  const state = {
    activeTab: 'timeline',
    timelineFilter: 'today', // today | overdue | completed | all
    tasksCategoryFilter: 'Semua',
    tasksSearch: '',
    houseFilter: 'Semua Area',
    calYear: new Date().getFullYear(),
    calMonth: new Date().getMonth() + 1,
    calSelected: null,
    justReset: false,
    tipIndex: new Date().getDate() % DAILY_TIPS.length,
    statsMode: 'monthly', // monthly | yearly
    statsYear: new Date().getFullYear(),
    statsMonth: new Date().getMonth() + 1,
    tasks: [],
    history: [],
    notifications: [],
    settings: {
      houseName: 'Rumah Utama',
      ownerName: '',
      dailyReminderEnabled: true,
      reminderTime: '07:00',
      soundEnabled: true,
      theme: 'light', // light | dark
      autoBackupEnabled: false,
      autoBackupSchedule: 'activity', // activity | weekly | monthly | custom
      autoBackupCustomDays: 3,
      lastAutoBackupAt: null,
    },
    lastUndoSnapshot: null,
  };

  // Persistence
  function loadState() {
    try {
      const initialized = localStorage.getItem(STORAGE_KEYS.initialized);
      if (!initialized) {
        state.tasks = getDefaultPresets();
        state.history = getSeedHistory();
        localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(state.tasks));
        localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(state.history));
        localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(state.settings));
        localStorage.setItem(STORAGE_KEYS.initialized, '1');
      } else {
        state.tasks = JSON.parse(localStorage.getItem(STORAGE_KEYS.tasks) || '[]');
        state.history = JSON.parse(localStorage.getItem(STORAGE_KEYS.history) || '[]');
        const savedSettings = JSON.parse(localStorage.getItem(STORAGE_KEYS.settings) || '{}');
        state.settings = { ...state.settings, ...savedSettings };
        const rawNotifs = JSON.parse(localStorage.getItem(STORAGE_KEYS.notifications) || '[]');
        if (Array.isArray(rawNotifs)) state.notifications = rawNotifs;
      }
    } catch {
      state.tasks = getDefaultPresets();
      state.history = getSeedHistory();
    }
    syncDailyNotifications();
    applyTheme(state.settings.theme);
  }

  function saveNotifications() {
    localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(state.notifications));
  }

  function syncDailyNotifications() {
    if (!state.settings.dailyReminderEnabled) return;
    const now = new Date();
    const [hh, mm] = (state.settings.reminderTime || '07:00').split(':').map(Number);
    const scheduledToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh || 7, mm || 0, 0, 0);
    if (now >= scheduledToday) {
      const alreadyLoggedToday = state.notifications.some((n) => n.type === 'daily' && isSameDay(n.createdAt, now));
      if (!alreadyLoggedToday) {
        const idx = (now.getDate() + state.notifications.length) % REMINDER_MODELS.length;
        state.notifications.unshift({
          id: `notif_${Date.now()}`,
          type: 'daily',
          title: `Pengingat Harian (${(state.settings.reminderTime || '07:00').slice(0, 5)})`,
          message: REMINDER_MODELS[idx],
          createdAt: scheduledToday.toISOString(),
          read: false,
        });
        state.notifications = state.notifications.slice(0, 30);
        saveNotifications();
      }
    }
  }

  function saveTasks() {
    localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(state.tasks));
  }

  function saveHistory() {
    localStorage.setItem(STORAGE_KEYS.history, JSON.stringify(state.history));
  }

  function saveSettings() {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(state.settings));
  }

  function downloadBackupJson(isAuto = false) {
    const payload = JSON.stringify({ tasks: state.tasks, history: state.history, settings: state.settings }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bersihin-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    state.settings.lastAutoBackupAt = new Date().toISOString();
    saveSettings();
    if (!isAuto) showToast('Backup JSON berhasil diunduh');
  }

  function maybeAutoBackup(isActivity = false) {
    if (!state.settings.autoBackupEnabled) return;
    if (localStorage.getItem(STORAGE_KEYS.onboarded) !== '1') return;
    const sched = state.settings.autoBackupSchedule || 'activity';
    if (sched === 'activity') {
      if (isActivity) downloadBackupJson(true);
      return;
    }
    const interval = sched === 'weekly' ? 7 : sched === 'monthly' ? 30 : Math.max(1, Number(state.settings.autoBackupCustomDays) || 3);
    const last = state.settings.lastAutoBackupAt;
    if (!last || daysBetween(last, new Date()) >= interval) {
      downloadBackupJson(true);
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const sun = document.getElementById('themeIconSun');
    const moon = document.getElementById('themeIconMoon');
    if (sun && moon) {
      sun.classList.toggle('hidden', theme === 'dark');
      moon.classList.toggle('hidden', theme !== 'dark');
    }
  }

  // Task Status Helpers
  function isTaskCompletedToday(task) {
    return task.lastCompletedAt && isSameDay(task.lastCompletedAt, new Date());
  }

  function isTaskOverdue(task) {
    if (isTaskCompletedToday(task)) return false;
    return startOfDay(task.nextDueDate) < startOfDay(new Date());
  }

  function isTaskDueToday(task) {
    if (isTaskCompletedToday(task)) return false;
    return startOfDay(task.nextDueDate) <= startOfDay(new Date());
  }

  function getTaskStatusMeta(task) {
    if (isTaskCompletedToday(task)) {
      return { label: 'Selesai', chipClass: 'chip-success', meterClass: 'success', pct: 100 };
    }
    const diff = daysBetween(new Date(), task.nextDueDate);
    if (diff < 0) {
      return { label: `Terlambat ${Math.abs(diff)} hr`, chipClass: 'chip-danger', meterClass: 'danger', pct: 100 };
    }
    if (diff === 0) {
      return { label: 'Hari ini', chipClass: 'chip-warning', meterClass: 'warning', pct: 85 };
    }
    const pct = Math.max(12, Math.min(90, Math.round((1 - diff / Math.max(1, task.intervalDays)) * 100)));
    return { label: `${diff} hr lagi`, chipClass: 'chip-neutral', meterClass: '', pct };
  }

  function computeStreaks() {
    if (!state.history.length) return { current: 0, best: 0 };
    const daySet = new Set(
      state.history.map((h) => {
        const d = startOfDay(h.completedAt);
        return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
      })
    );
    const sorted = Array.from(daySet)
      .map((s) => {
        const [y, m, d] = s.split('-').map(Number);
        return new Date(y, m - 1, d);
      })
      .sort((a, b) => a - b);

    let best = 0;
    let run = 0;
    for (let i = 0; i < sorted.length; i++) {
      if (i === 0 || daysBetween(sorted[i - 1], sorted[i]) === 1) {
        run += 1;
      } else {
        run = 1;
      }
      if (run > best) best = run;
    }

    const today = startOfDay(new Date());
    const yesterday = addDays(today, -1);
    const lastDay = sorted[sorted.length - 1];
    let current = 0;
    if (isSameDay(lastDay, today) || isSameDay(lastDay, yesterday)) {
      current = 1;
      for (let i = sorted.length - 1; i > 0; i--) {
        if (daysBetween(sorted[i - 1], sorted[i]) === 1) current += 1;
        else break;
      }
    }
    return { current, best };
  }

  function getRoomHealthList() {
    const map = new Map();
    state.tasks.forEach((t) => {
      if (!map.has(t.category)) {
        map.set(t.category, { room: t.category, total: 0, completed: 0, overdue: 0, dueToday: 0 });
      }
      const r = map.get(t.category);
      r.total += 1;
      if (isTaskCompletedToday(t)) r.completed += 1;
      else if (isTaskOverdue(t)) r.overdue += 1;
      else if (isTaskDueToday(t)) r.dueToday += 1;
    });
    return Array.from(map.values()).map((r) => {
      let status = 'clean';
      let label = 'Bersih';
      if (r.overdue > 0) {
        status = 'dirty';
        label = `${r.overdue} terlambat`;
      } else if (r.dueToday > 0) {
        status = 'attention';
        label = `${r.dueToday} hari ini`;
      }
      return { ...r, status, label };
    });
  }

  // Toast
  let toastTimer = null;
  function showToast(message, canUndo = false) {
    const banner = document.getElementById('toastBanner');
    const msgEl = document.getElementById('toastMessage');
    const undoBtn = document.getElementById('toastUndoBtn');
    msgEl.textContent = message;
    undoBtn.classList.toggle('hidden', !canUndo);
    banner.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      banner.classList.remove('show');
    }, 3600);
  }

  // Toggle Task Completion
  function toggleTask(taskId) {
    const idx = state.tasks.findIndex((t) => t.id === taskId);
    if (idx === -1) return;
    const task = state.tasks[idx];
    state.lastUndoSnapshot = {
      tasks: JSON.parse(JSON.stringify(state.tasks)),
      history: JSON.parse(JSON.stringify(state.history)),
    };

    if (isTaskCompletedToday(task)) {
      // Undo today's completion
      task.lastCompletedAt = null;
      task.nextDueDate = computeNextDue(task, new Date(), true).toISOString();
      state.history = state.history.filter(
        (h) => !(h.taskId === task.id && isSameDay(h.completedAt, new Date()))
      );
      saveTasks();
      saveHistory();
      renderAll();
      maybeAutoBackup(true);
      showToast(`Status "${task.title}" dikembalikan`, false);
    } else {
      const now = new Date();
      task.lastCompletedAt = now.toISOString();
      task.nextDueDate = computeNextDue(task, now).toISOString();
      state.history.push({
        id: `rec_${Date.now()}`,
        taskId: task.id,
        taskTitle: task.title,
        category: task.category,
        completedAt: now.toISOString(),
      });
      saveTasks();
      saveHistory();
      renderAll();
      maybeAutoBackup(true);
      showToast(`Tugas ${task.title} selesai ✨`, true);
    }
  }

  function snoozeTask(taskId) {
    const task = state.tasks.find((t) => t.id === taskId);
    if (!task) return;
    state.lastUndoSnapshot = {
      tasks: JSON.parse(JSON.stringify(state.tasks)),
      history: JSON.parse(JSON.stringify(state.history)),
    };
    task.nextDueDate = startOfDay(addDays(new Date(), 1)).toISOString();
    saveTasks();
    renderAll();
    maybeAutoBackup(true);
    showToast(`"${task.title}" ditunda ke besok`, true);
  }

  // Escape HTML
  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // Render Header
  function renderHeader() {
    const streaks = computeStreaks();
    const houseLabel = state.houseFilter === 'Semua Area'
      ? state.settings.houseName
      : `${state.settings.houseName} • ${state.houseFilter}`;
    document.getElementById('headerHouseName').textContent = houseLabel;
    const ownerPrefix = state.settings.ownerName ? `Halo, ${state.settings.ownerName} • ` : '';
    document.getElementById('headerSubtitle').textContent =
      `${ownerPrefix}${state.tasks.length} tugas • ${state.settings.reminderTime}`;
    const streakBtn = document.getElementById('streakBadgeBtn');
    streakBtn.classList.toggle('inactive', streaks.current === 0);
    document.getElementById('headerStreakText').textContent = `${streaks.current} hari`;
    const hasUnread = state.notifications.some((n) => !n.read);
    const hasOverdue = state.tasks.some(isTaskOverdue);
    document.getElementById('notifyDot').classList.toggle('hidden', !(hasUnread || hasOverdue));
  }

  // Task Card HTML
  function renderTaskCard(task, showMeter = false) {
    const done = isTaskCompletedToday(task);
    const due = isTaskDueToday(task);
    const meta = getTaskStatusMeta(task);
    return `
      <article class="task-card ${done ? 'completed' : ''}" data-task-id="${esc(task.id)}">
        <button class="task-check-btn ${done ? 'checked' : ''}" data-action="toggle" data-id="${esc(task.id)}" type="button" aria-label="Tandai ${esc(task.title)}">
          ${done ? '<svg class="icon icon-xs" viewBox="0 0 24 24"><path d="m5 12 5 5L20 7"/></svg>' : ''}
        </button>
        <div class="task-body" data-action="edit" data-id="${esc(task.id)}">
          <div class="task-title-row">
            <span class="task-title">${esc(task.title)}</span>
            <span class="chip ${meta.chipClass}">${esc(meta.label)}</span>
          </div>
          <div class="task-meta-row">
            <span class="chip chip-primary">${esc(task.category)}</span>
            <span class="task-freq">
              <svg class="icon icon-xs" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
              ${esc(formatTaskFrequency(task))}
            </span>
            ${due ? `
              <button class="snooze-btn" data-action="snooze" data-id="${esc(task.id)}" type="button" title="Tunda ke besok">
                <svg class="icon icon-xs" viewBox="0 0 24 24"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>
                Besok
              </button>
            ` : ''}
          </div>
          ${task.notes ? `<p class="task-notes">${esc(task.notes)}</p>` : ''}
          ${showMeter ? `
            <div class="meter-track meter-track-sm">
              <div class="meter-fill ${meta.meterClass}" style="width: ${meta.pct}%"></div>
            </div>
          ` : ''}
        </div>
      </article>
    `;
  }

  // Render Tab 1: Timeline
  function renderTimeline() {
    const container = document.getElementById('view-timeline');
    const scopedTasks = state.houseFilter === 'Semua Area'
      ? state.tasks
      : state.tasks.filter((t) => t.category === state.houseFilter);

    const dueToday = scopedTasks.filter(isTaskDueToday);
    const overdue = scopedTasks.filter(isTaskOverdue);
    const completedToday = scopedTasks.filter(isTaskCompletedToday);
    const totalTodayScope = dueToday.length + completedToday.length;
    const ratePct = totalTodayScope === 0 ? 100 : Math.round((completedToday.length / totalTodayScope) * 100);
    const meterClass = ratePct >= 80 ? 'success' : ratePct >= 40 ? 'warning' : 'danger';

    let list = scopedTasks;
    if (state.timelineFilter === 'today') {
      list = scopedTasks.filter((t) => isTaskDueToday(t) || isTaskCompletedToday(t));
    } else if (state.timelineFilter === 'overdue') {
      list = overdue;
    } else if (state.timelineFilter === 'completed') {
      list = completedToday;
    }

    const rooms = getRoomHealthList();
    const tip = DAILY_TIPS[state.tipIndex % DAILY_TIPS.length];

    container.innerHTML = `
      <div class="page-header-row">
        <div>
          <h1 class="page-title">Ringkasan Hari Ini</h1>
          <p class="page-caption">${esc(formatIndoDate(new Date()))}</p>
        </div>
      </div>

      <!-- High-Density Progress Card -->
      <div class="card card-compact summary-card">
        <div class="summary-top">
          <div>
            <span class="page-caption">Progres Pembersihan</span>
            <div class="summary-stats">
              <span class="summary-big-num">${ratePct}%</span>
              <span class="summary-of">${completedToday.length} dari ${totalTodayScope} selesai</span>
            </div>
          </div>
          <span class="chip ${overdue.length > 0 ? 'chip-danger' : 'chip-success'}">
            ${overdue.length > 0 ? `${overdue.length} Terlambat` : 'On Track'}
          </span>
        </div>
        <div class="meter-track" style="margin-top:8px;">
          <div class="meter-fill ${meterClass}" style="width: ${ratePct}%"></div>
        </div>
        <div class="summary-kpi-grid">
          <div class="kpi-mini">
            <span class="kpi-mini-val">${dueToday.length}</span>
            <span class="kpi-mini-lbl">Jatuh Tempo</span>
          </div>
          <div class="kpi-mini">
            <span class="kpi-mini-val">${overdue.length}</span>
            <span class="kpi-mini-lbl">Terlambat</span>
          </div>
          <div class="kpi-mini">
            <span class="kpi-mini-val">${completedToday.length}</span>
            <span class="kpi-mini-lbl">Selesai Hari Ini</span>
          </div>
        </div>
      </div>

      <!-- Room Health Strip -->
      <div class="section-label-row">
        <span class="section-label">Kesehatan Area</span>
        ${state.houseFilter !== 'Semua Area' ? `<button class="toast-action" id="resetAreaFilterBtn" type="button">Reset</button>` : ''}
      </div>
      <div class="scroll-nav-container">
        <button class="scroll-nav-btn" data-scroll-target="roomHealthScroll" data-scroll-dir="-1" type="button" aria-label="Geser area ke kiri">
          <svg class="icon icon-xs" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>
        </button>
        <div class="h-scroll" id="roomHealthScroll">
          ${rooms.map((r) => `
            <div class="room-pill-card" data-room="${esc(r.room)}">
              <div class="room-pill-head">
                <span class="room-pill-name">${esc(r.room)}</span>
                <span class="room-dot ${r.status}"></span>
              </div>
              <div class="room-pill-meta">${esc(r.label)} • ${r.total} tugas</div>
            </div>
          `).join('')}
        </div>
        <button class="scroll-nav-btn" data-scroll-target="roomHealthScroll" data-scroll-dir="1" type="button" aria-label="Geser area ke kanan">
          <svg class="icon icon-xs" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>
        </button>
      </div>

      <!-- Segmented Filter -->
      <div class="segmented-control" role="tablist" aria-label="Filter timeline">
        <button class="seg-btn ${state.timelineFilter === 'today' ? 'active' : ''}" data-tl-filter="today" type="button">Hari Ini</button>
        <button class="seg-btn ${state.timelineFilter === 'overdue' ? 'active' : ''}" data-tl-filter="overdue" type="button">Terlambat</button>
        <button class="seg-btn ${state.timelineFilter === 'completed' ? 'active' : ''}" data-tl-filter="completed" type="button">Selesai</button>
        <button class="seg-btn ${state.timelineFilter === 'all' ? 'active' : ''}" data-tl-filter="all" type="button">Semua</button>
      </div>

      <!-- Task List -->
      <div class="task-list">
        ${list.length > 0 ? list.map((t) => renderTaskCard(t, false)).join('') : `
          <div class="empty-state">
            <div class="empty-state-title">Tidak ada tugas di filter ini</div>
            <div class="empty-state-sub">Semua area bersih atau coba pilih tab filter lainnya.</div>
          </div>
        `}
      </div>

      <!-- Daily Tip -->
      <div class="tip-card">
        <div class="tip-icon-box" aria-hidden="true">
          <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/></svg>
        </div>
        <div class="tip-body">
          <div class="tip-head">
            <span class="tip-title">${esc(tip.title)}</span>
            <button class="chip chip-primary" id="nextTipBtn" type="button" style="border:none;cursor:pointer;">Tips lain</button>
          </div>
          <p class="tip-text">${esc(tip.content)}</p>
        </div>
      </div>
    `;
  }

  // Render Tab 2: All Tasks
  function renderTasks() {
    const container = document.getElementById('view-tasks');
    const q = state.tasksSearch.trim().toLowerCase();
    const filtered = state.tasks.filter((t) => {
      const catOk = state.tasksCategoryFilter === 'Semua' || t.category === state.tasksCategoryFilter;
      const qOk = !q || t.title.toLowerCase().includes(q) || t.category.toLowerCase().includes(q) || (t.notes || '').toLowerCase().includes(q);
      return catOk && qOk;
    });

    const cats = ['Semua', ...new Set(state.tasks.map((t) => t.category))];

    container.innerHTML = `
      <div class="page-header-row">
        <div>
          <h1 class="page-title">Daftar Tugas</h1>
          <p class="page-caption">${state.tasks.length} jadwal aktif di rumah</p>
        </div>
        <button class="btn-secondary btn-sm" id="openTemplatesBtn" type="button">Template</button>
      </div>

      <div class="field-wrap">
        <span class="field-prefix">
          <svg class="icon icon-sm" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        </span>
        <input class="input-field input-with-prefix" id="taskSearchInput" type="search" placeholder="Cari tugas, ruangan, atau catatan..." value="${esc(state.tasksSearch)}" />
      </div>

      <div class="scroll-nav-container">
        <button class="scroll-nav-btn" data-scroll-target="taskCategoryScroll" data-scroll-dir="-1" type="button" aria-label="Geser kategori ke kiri">
          <svg class="icon icon-xs" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>
        </button>
        <div class="chip-filter-row" id="taskCategoryScroll">
          ${cats.map((c) => `
            <button class="filter-chip ${state.tasksCategoryFilter === c ? 'active' : ''}" data-cat-filter="${esc(c)}" type="button">${esc(c)}</button>
          `).join('')}
        </div>
        <button class="scroll-nav-btn" data-scroll-target="taskCategoryScroll" data-scroll-dir="1" type="button" aria-label="Geser kategori ke kanan">
          <svg class="icon icon-xs" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>
        </button>
      </div>

      <div class="task-list">
        ${filtered.length > 0 ? filtered.map((t) => renderTaskCard(t, true)).join('') : `
          <div class="empty-state">
            <div class="empty-state-title">Tugas tidak ditemukan</div>
            <div class="empty-state-sub">Coba kata kunci lain atau tambahkan tugas kustom baru.</div>
          </div>
        `}
      </div>
    `;
  }

  // Render Tab 3: Statistics
  // ---- Kalender Bulanan ----
  const CAL_WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

  function getCalendarData(year, month) {
    const monthStart = new Date(year, month - 1, 1);
    const monthEnd = new Date(year, month, 0);
    const today = startOfDay(new Date());
    const done = {};
    const due = {};
    const overdue = {};

    state.history.forEach((h) => {
      const d = new Date(h.completedAt);
      if (d.getFullYear() === year && d.getMonth() === month - 1) {
        const key = toDateInputValue(d);
        (done[key] = done[key] || []).push(h);
      }
    });

    state.tasks.forEach((task) => {
      let d = startOfDay(task.nextDueDate);
      let guard = 0;
      while (d <= monthEnd && guard < 800) {
        if (d >= monthStart) {
          const key = toDateInputValue(d);
          if (d < today) {
            if (guard === 0) (overdue[key] = overdue[key] || []).push(task);
          } else {
            (due[key] = due[key] || []).push(task);
          }
        }
        d = computeNextDue(task, d);
        guard += 1;
      }
    });

    return { done, due, overdue, monthStart };
  }

  function renderCalendarCard() {
    const monthsFull = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    const year = state.calYear;
    const month = state.calMonth;
    const mm = String(month).padStart(2, '0');
    const prefix = `${year}-${mm}-`;
    const { done, due, overdue, monthStart } = getCalendarData(year, month);
    const daysInMonth = new Date(year, month, 0).getDate();
    const offset = (monthStart.getDay() + 6) % 7; // minggu dimulai Senin
    const todayKey = toDateInputValue(new Date());
    const defaultKey = todayKey.startsWith(prefix) ? todayKey : null;
    const selectedKey = state.calSelected && state.calSelected.startsWith(prefix) ? state.calSelected : defaultKey;

    let cells = '';
    for (let i = 0; i < offset; i += 1) cells += '<span class="cal-day empty" aria-hidden="true"></span>';
    for (let day = 1; day <= daysInMonth; day += 1) {
      const key = `${prefix}${String(day).padStart(2, '0')}`;
      cells += `
        <button class="cal-day${key === todayKey ? ' today' : ''}${key === selectedKey ? ' selected' : ''}" data-cal-day="${key}" type="button" aria-label="${day} ${monthsFull[month - 1]} ${year}">
          <span class="cal-num">${day}</span>
          <span class="cal-dots">${done[key] ? '<i class="cal-dot done"></i>' : ''}${due[key] ? '<i class="cal-dot due"></i>' : ''}${overdue[key] ? '<i class="cal-dot overdue"></i>' : ''}</span>
        </button>`;
    }

    let detail = '';
    if (selectedKey) {
      const [sy, sm, sd] = selectedKey.split('-').map(Number);
      const selDate = new Date(sy, sm - 1, sd);
      const row = (type, id, title, cat, label) => {
        const exists = state.tasks.some((t) => t.id === id);
        return `
          <div class="cal-item" ${exists ? `data-action="edit" data-id="${esc(id)}"` : ''}>
            <i class="cal-dot ${type}"></i>
            <span class="cal-item-title">${esc(title)}</span>
            <span class="cal-item-state">${label}</span>
            <span class="chip chip-primary">${esc(cat)}</span>
          </div>`;
      };
      const items = [
        ...(done[selectedKey] || []).map((h) => row('done', h.taskId, h.taskTitle, h.category, 'Selesai')),
        ...(overdue[selectedKey] || []).map((t) => row('overdue', t.id, t.title, t.category, 'Terlambat')),
        ...(due[selectedKey] || []).map((t) => row('due', t.id, t.title, t.category, 'Jadwal')),
      ];
      detail = `
        <div class="cal-detail">
          <div class="cal-detail-title">${esc(formatIndoDate(selDate))}</div>
          ${items.length > 0 ? `<div class="cal-list">${items.join('')}</div>` : '<div class="page-caption">Tidak ada tugas pada tanggal ini.</div>'}
        </div>`;
    }

    return `
      <div class="card">
        <div class="section-label-row" style="margin-top:0;margin-bottom:6px;">
          <span class="card-title">Kalender Bulanan</span>
          <button class="chip chip-primary" data-cal-today type="button" style="border:none;cursor:pointer;">Hari ini</button>
        </div>
        <div class="cal-nav">
          <button class="icon-btn" data-cal-nav="-1" type="button" aria-label="Bulan sebelumnya">
            <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <span class="cal-month-label">${monthsFull[month - 1]} ${year}</span>
          <button class="icon-btn" data-cal-nav="1" type="button" aria-label="Bulan berikutnya">
            <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>
          </button>
        </div>
        <div class="cal-grid cal-head">${CAL_WEEKDAYS.map((d) => `<span>${d}</span>`).join('')}</div>
        <div class="cal-grid">${cells}</div>
        <div class="cal-legend">
          <span><i class="cal-dot done"></i>Selesai</span>
          <span><i class="cal-dot due"></i>Jadwal</span>
          <span><i class="cal-dot overdue"></i>Terlambat</span>
        </div>
        ${detail}
      </div>`;
  }

  function renderCalendar() {
    const container = document.getElementById('view-calendar');
    if (!container) return;
    container.innerHTML = `
      <div class="page-header-row">
        <div>
          <h1 class="page-title">Kalender</h1>
          <p class="page-caption">Jadwal pembersihan dan riwayat selesai</p>
        </div>
      </div>
      ${renderCalendarCard()}
    `;
  }

  function renderStats() {
    const container = document.getElementById('view-stats');
    const streaks = computeStreaks();
    const monthsFull = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    const monthsShort = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

    const periodHistory = state.history.filter((h) => {
      const d = new Date(h.completedAt);
      if (state.statsMode === 'monthly') {
        return d.getFullYear() === state.statsYear && (d.getMonth() + 1) === state.statsMonth;
      }
      return d.getFullYear() === state.statsYear;
    });

    // Bar chart data
    let bars = [];
    if (state.statsMode === 'monthly') {
      // Group into 6 buckets of ~5 days for clean mobile high-density chart
      const daysInMonth = new Date(state.statsYear, state.statsMonth, 0).getDate();
      const buckets = [
        { label: '1-5', count: 0 },
        { label: '6-10', count: 0 },
        { label: '11-15', count: 0 },
        { label: '16-20', count: 0 },
        { label: '21-25', count: 0 },
        { label: `26-${daysInMonth}`, count: 0 },
      ];
      periodHistory.forEach((h) => {
        const day = new Date(h.completedAt).getDate();
        const idx = Math.min(5, Math.floor((day - 1) / 5));
        buckets[idx].count += 1;
      });
      bars = buckets;
    } else {
      bars = monthsShort.map((m, idx) => ({
        label: m,
        count: periodHistory.filter((h) => new Date(h.completedAt).getMonth() === idx).length,
      }));
    }
    const maxBar = Math.max(1, ...bars.map((b) => b.count));

    // Category Breakdown
    const catCounts = {};
    periodHistory.forEach((h) => {
      catCounts[h.category] = (catCounts[h.category] || 0) + 1;
    });
    const catEntries = Object.entries(catCounts).sort((a, b) => b[1] - a[1]);

    // Badges
    const totalAll = state.history.length;
    const customCount = state.tasks.filter((t) => !t.isPreset).length;
    const badges = [
      { title: 'Pemula Rajin 🥉', desc: 'Streak 3 hari berturut-turut', cur: streaks.best, target: 3 },
      { title: 'Pahlawan Kebersihan 🥈', desc: 'Streak 7 hari berturut-turut', cur: streaks.best, target: 7 },
      { title: 'Langkah Awal ✨', desc: 'Selesaikan 10 tugas', cur: totalAll, target: 10 },
      { title: 'Perencana Teladan 📋', desc: 'Tambah 3 tugas kustom', cur: customCount, target: 3 },
    ];

    container.innerHTML = `
      <div class="page-header-row">
        <div>
          <h1 class="page-title">Statistik & Tren</h1>
          <p class="page-caption">Pantau konsistensi kebersihan rumah</p>
        </div>
      </div>

      <div class="segmented-control">
        <button class="seg-btn ${state.statsMode === 'monthly' ? 'active' : ''}" data-stats-mode="monthly" type="button">Bulanan</button>
        <button class="seg-btn ${state.statsMode === 'yearly' ? 'active' : ''}" data-stats-mode="yearly" type="button">Tahunan</button>
      </div>

      <div class="period-nav">
        <button class="icon-btn" id="prevPeriodBtn" type="button" aria-label="Periode sebelumnya">
          <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="m15 18-6-6 6-6"/></svg>
        </button>
        <span class="period-label">
          ${state.statsMode === 'monthly' ? `${monthsFull[state.statsMonth - 1]} ${state.statsYear}` : `Tahun ${state.statsYear}`}
        </span>
        <button class="icon-btn" id="nextPeriodBtn" type="button" aria-label="Periode berikutnya">
          <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="m9 18 6-6-6-6"/></svg>
        </button>
      </div>

      <div class="metric-grid-2">
        <div class="metric-card">
          <span class="metric-lbl">Selesai Periode Ini</span>
          <span class="metric-val">${periodHistory.length}</span>
        </div>
        <div class="metric-card">
          <span class="metric-lbl">Total Sepanjang Masa</span>
          <span class="metric-val">${totalAll}</span>
        </div>
        <div class="metric-card">
          <span class="metric-lbl">Streak Aktif</span>
          <span class="metric-val">${streaks.current} hari</span>
        </div>
        <div class="metric-card">
          <span class="metric-lbl">Rekor Streak</span>
          <span class="metric-val">${streaks.best} hari</span>
        </div>
      </div>

      <!-- Bar Chart Card -->
      <div class="card">
        <div class="section-label-row" style="margin-top:0;">
          <span class="card-title">Aktivitas Pembersihan</span>
          <span class="chip chip-primary">${periodHistory.length} aktivitas</span>
        </div>
        <div class="chart-bars">
          ${bars.map((b) => {
            const hPct = b.count === 0 ? 6 : Math.max(14, Math.round((b.count / maxBar) * 100));
            return `
              <div class="chart-col" title="${b.label}: ${b.count} tugas">
                <div class="chart-bar ${b.count > 0 ? 'has-val' : ''}" style="height: ${hPct}%"></div>
                <span class="chart-col-lbl">${esc(b.label)}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Category Breakdown -->
      <div class="card">
        <span class="card-title">Distribusi Area</span>
        ${catEntries.length > 0 ? catEntries.map(([cat, count]) => {
          const pct = Math.round((count / periodHistory.length) * 100);
          return `
            <div style="margin-top:10px;">
              <div style="display:flex;justify-content:space-between;font-size:12px;">
                <span style="font-weight:600;">${esc(cat)}</span>
                <span style="color:var(--text-muted);">${count} (${pct}%)</span>
              </div>
              <div class="meter-track meter-track-sm">
                <div class="meter-fill" style="width:${pct}%"></div>
              </div>
            </div>
          `;
        }).join('') : '<p class="page-caption" style="margin-top:8px;">Belum ada catatan selesai pada periode ini.</p>'}
      </div>

      <!-- Badges -->
      <div class="section-label-row">
        <span class="section-label">Lencana Pencapaian</span>
      </div>
      <div class="badge-grid">
        ${badges.map((b) => {
          const unlocked = b.cur >= b.target;
          const pct = Math.min(100, Math.round((b.cur / b.target) * 100));
          return `
            <div class="badge-card ${unlocked ? '' : 'locked'}">
              <div class="badge-head">
                <span class="badge-title">${esc(b.title)}</span>
                <span class="chip ${unlocked ? 'chip-success' : 'chip-neutral'}">${Math.min(b.cur, b.target)}/${b.target}</span>
              </div>
              <p class="badge-desc">${esc(b.desc)}</p>
              <div class="meter-track meter-track-sm">
                <div class="meter-fill ${unlocked ? 'success' : ''}" style="width:${pct}%"></div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  // Render Tab 4: Settings
  function renderSettings() {
    const container = document.getElementById('view-settings');
    container.innerHTML = `
      <div class="page-header-row">
        <div>
          <h1 class="page-title">Pengaturan</h1>
          <p class="page-caption">Preferensi pengingat, tema, dan data</p>
        </div>
      </div>

      <div class="card">
        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-name">Pengingat Harian</span>
            <span class="setting-desc">Notifikasi cek kebersihan rumah setiap hari</span>
          </div>
          <label class="switch">
            <input type="checkbox" id="settingReminderToggle" ${state.settings.dailyReminderEnabled ? 'checked' : ''} />
            <span class="slider"></span>
          </label>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-name">Jam Pengingat</span>
            <span class="setting-desc">Waktu notifikasi harian dikirim</span>
          </div>
          ${(() => {
            const [curH, curM] = (state.settings.reminderTime || '07:00').slice(0, 5).split(':');
            const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
            const mins = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));
            return `
              <div class="time-pill-box">
                <svg class="icon icon-xs time-pill-icon" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/></svg>
                <select class="time-select" id="settingReminderHour" aria-label="Jam pengingat">
                  ${hours.map((h) => `<option value="${h}" ${curH === h ? 'selected' : ''}>${h}</option>`).join('')}
                </select>
                <span class="time-sep">:</span>
                <select class="time-select" id="settingReminderMinute" aria-label="Menit pengingat">
                  ${mins.map((m) => `<option value="${m}" ${curM === m ? 'selected' : ''}>${m}</option>`).join('')}
                </select>
              </div>
            `;
          })()}
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-name">Suara Umpan Balik</span>
            <span class="setting-desc">Efek suara saat tugas diselesaikan</span>
          </div>
          <label class="switch">
            <input type="checkbox" id="settingSoundToggle" ${state.settings.soundEnabled ? 'checked' : ''} />
            <span class="slider"></span>
          </label>
        </div>

        <div class="setting-row">
          <div class="setting-info">
            <span class="setting-name">Mode Gelap</span>
            <span class="setting-desc">Ubah tampilan antara mode terang dan gelap</span>
          </div>
          <label class="switch">
            <input type="checkbox" id="settingThemeToggle" ${state.settings.theme === 'dark' ? 'checked' : ''} />
            <span class="slider"></span>
          </label>
        </div>
      </div>

      <div class="card" style="display:flex;flex-direction:column;gap:8px;">
        <span class="card-title">Cadangkan & Data</span>
        <div class="form-row-2">
          <button class="btn-secondary" id="exportBackupBtn" type="button" style="padding:9px 10px;font-size:12.5px;">Ekspor JSON</button>
          <button class="btn-secondary" id="importBackupBtn" type="button" style="padding:9px 10px;font-size:12.5px;">Impor JSON</button>
        </div>
        <input type="file" id="importBackupInput" accept="application/json,.json" class="hidden" />

        <div class="setting-row" style="padding-top:6px;">
          <div class="setting-info">
            <span class="setting-name">Backup Otomatis JSON</span>
            <span class="setting-desc">${state.settings.autoBackupEnabled ? 'Otomatis unduh backup sesuai jadwal' : 'Mode manual (unduh lewat tombol Ekspor)'}</span>
          </div>
          <label class="switch">
            <input type="checkbox" id="settingAutoBackupToggle" ${state.settings.autoBackupEnabled ? 'checked' : ''} />
            <span class="slider"></span>
          </label>
        </div>

        <div class="${state.settings.autoBackupEnabled ? '' : 'hidden'}" id="autoBackupOptions" style="display:flex;flex-direction:column;gap:8px;">
          <div class="input-group">
            <label class="input-label" for="settingAutoBackupSchedule">Jadwal Backup Otomatis</label>
            <select class="select-field" id="settingAutoBackupSchedule">
              <option value="activity" ${state.settings.autoBackupSchedule === 'activity' ? 'selected' : ''}>Setiap ada aktivitas</option>
              <option value="weekly" ${state.settings.autoBackupSchedule === 'weekly' ? 'selected' : ''}>Mingguan (7 hari)</option>
              <option value="monthly" ${state.settings.autoBackupSchedule === 'monthly' ? 'selected' : ''}>Bulanan (30 hari)</option>
              <option value="custom" ${state.settings.autoBackupSchedule === 'custom' ? 'selected' : ''}>Custom (setiap N hari)</option>
            </select>
          </div>
          <div class="input-group ${state.settings.autoBackupSchedule === 'custom' ? '' : 'hidden'}" id="autoBackupCustomGroup">
            <label class="input-label" for="settingAutoBackupCustomDays">Interval Backup (Hari)</label>
            <input class="input-field" id="settingAutoBackupCustomDays" type="number" min="1" max="365" value="${esc(state.settings.autoBackupCustomDays || 3)}" />
          </div>
          ${state.settings.lastAutoBackupAt ? `<span class="page-caption">Backup terakhir: ${esc(formatIndoDate(state.settings.lastAutoBackupAt))}</span>` : ''}
        </div>

        <button class="btn-secondary btn-danger-ghost" id="resetDataBtn" type="button">Reset ke Jadwal Bawaan</button>
        <button class="btn-secondary" id="openGuideBtn" type="button">Cara Pakai Aplikasi (Tutorial)</button>
        <button class="btn-secondary" id="exitAppBtn" type="button">Keluar</button>
      </div>
    `;
  }

  function renderAll() {
    renderHeader();
    renderTimeline();
    renderTasks();
    renderCalendar();
    renderStats();
    renderSettings();
  }

  // Bottom Sheet Helpers
  function openSheet(title, bodyHtml) {
    document.getElementById('sheetTitle').textContent = title;
    document.getElementById('sheetBody').innerHTML = bodyHtml;
    document.getElementById('sheetBackdrop').classList.add('open');
  }

  function closeSheet() {
    document.getElementById('sheetBackdrop').classList.remove('open');
  }

  function openTaskFormSheet(taskId = null) {
    const task = taskId ? state.tasks.find((t) => t.id === taskId) : null;
    const title = task ? 'Edit Tugas' : 'Tambah Tugas Kustom';
    const isCustomCategory = Boolean(task && !CATEGORIES.includes(task.category));
    const selectedCategory = task ? (isCustomCategory ? 'Lainnya' : task.category) : CATEGORIES[0];
    const taskRec = task ? getRecurrence(task) : { type: 'interval' };
    const recWeekdays = taskRec.type === 'weekdays' ? taskRec.weekdays : [new Date().getDay()];
    const recMonthDay = taskRec.type === 'monthday' ? taskRec.monthDay : new Date().getDate();
    openSheet(title, `
      <form id="taskForm" data-edit-id="${esc(task ? task.id : '')}" style="display:flex;flex-direction:column;gap:12px;">
        <div class="input-group">
          <label class="input-label" for="tfTitle">Nama Tugas</label>
          <input class="input-field" id="tfTitle" required placeholder="Misal: Cuci gorden ruang tamu" value="${esc(task ? task.title : '')}" />
        </div>

        <div class="input-group">
          <label class="input-label" for="tfCategory">Area / Kategori</label>
          <select class="select-field" id="tfCategory">
            ${CATEGORIES.map((c) => `<option value="${esc(c)}" ${selectedCategory === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
          </select>
        </div>

        <div class="input-group ${selectedCategory === 'Lainnya' ? '' : 'hidden'}" id="tfCustomCategoryGroup">
          <label class="input-label" for="tfCustomCategory">Nama Area Kustom (Opsional)</label>
          <input class="input-field" id="tfCustomCategory" placeholder="Misal: Balkon, Garasi, Teras..." value="${esc(isCustomCategory ? task.category : '')}" />
        </div>

        <div class="input-group">
          <label class="input-label" for="tfRecType">Pola Pengulangan</label>
          <select class="select-field" id="tfRecType">
            <option value="interval" ${taskRec.type === 'interval' ? 'selected' : ''}>Setiap beberapa hari / minggu / bulan</option>
            <option value="weekdays" ${taskRec.type === 'weekdays' ? 'selected' : ''}>Hari tertentu dalam seminggu</option>
            <option value="monthday" ${taskRec.type === 'monthday' ? 'selected' : ''}>Tanggal tertentu tiap bulan</option>
          </select>
        </div>

        <div class="form-row-2 ${taskRec.type === 'interval' ? '' : 'hidden'}" id="tfIntervalGroup">
          <div class="input-group">
            <label class="input-label" for="tfFreqVal">Setiap</label>
            <div class="field-wrap">
              <input class="input-field input-with-suffix" id="tfFreqVal" type="number" min="1" max="365" required value="${task ? task.frequencyValue : 1}" />
              <span class="field-suffix-badge" id="tfUnitBadge">${esc(task ? task.frequencyUnit : 'hari')}</span>
            </div>
          </div>
          <div class="input-group">
            <label class="input-label" for="tfFreqUnit">Satuan</label>
            <select class="select-field" id="tfFreqUnit">
              <option value="hari" ${!task || task.frequencyUnit === 'hari' ? 'selected' : ''}>Hari</option>
              <option value="minggu" ${task && task.frequencyUnit === 'minggu' ? 'selected' : ''}>Minggu</option>
              <option value="bulan" ${task && task.frequencyUnit === 'bulan' ? 'selected' : ''}>Bulan</option>
            </select>
          </div>
        </div>

        <div class="input-group ${taskRec.type === 'weekdays' ? '' : 'hidden'}" id="tfWeekdayGroup">
          <label class="input-label">Ulangi pada hari</label>
          <div class="weekday-row">
            ${WEEKDAY_ORDER.map((d) => `
              <label class="wd-chip">
                <input type="checkbox" class="tf-wd" value="${d}" ${recWeekdays.includes(d) ? 'checked' : ''} />
                <span>${WEEKDAY_SHORT[d]}</span>
              </label>
            `).join('')}
          </div>
        </div>

        <div class="input-group ${taskRec.type === 'monthday' ? '' : 'hidden'}" id="tfMonthDayGroup">
          <label class="input-label" for="tfMonthDay">Tanggal tiap bulan</label>
          <input class="input-field" id="tfMonthDay" type="number" min="1" max="31" value="${esc(recMonthDay)}" />
          <span style="font-size:11px;color:var(--text-muted);">Jika bulan lebih pendek, dipakai tanggal terakhir bulan tersebut.</span>
        </div>

        <div class="input-group">
          <label class="input-label" for="tfLastDone">Terakhir Dikerjakan (Opsional)</label>
          <input class="input-field" id="tfLastDone" type="date" value="${esc(task && task.lastCompletedAt ? toDateInputValue(task.lastCompletedAt) : toDateInputValue(new Date()))}" />
          <span id="tfNextDueHint" style="font-size:11px;color:var(--text-muted);"></span>
        </div>

        <div class="input-group">
          <label class="input-label" for="tfNotes">Catatan Tambahan (Opsional)</label>
          <textarea class="textarea-field" id="tfNotes" rows="2" placeholder="Detail langkah atau alat yang dibutuhkan...">${esc(task ? task.notes || '' : '')}</textarea>
        </div>

        ${task ? (() => {
          const taskHistory = state.history
            .filter((h) => h.taskId === task.id)
            .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));
          return `
            <div class="task-history-box">
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <span class="input-label">Riwayat Pengerjaan</span>
                <span class="chip chip-neutral">${taskHistory.length}x</span>
              </div>
              ${taskHistory.length > 0 ? `
                <div class="task-history-list" id="tfHistoryList">
                  ${taskHistory.map((h) => `
                    <div class="task-history-item" data-history-id="${esc(h.id)}">
                      <span>${esc(formatIndoDate(h.completedAt))}</span>
                      <button class="task-history-del" data-del-history="${esc(h.id)}" type="button" aria-label="Hapus riwayat" title="Hapus riwayat">&times;</button>
                    </div>
                  `).join('')}
                </div>
              ` : '<div class="page-caption">Belum ada riwayat pengerjaan.</div>'}
            </div>
          `;
        })() : ''}

        <div class="sheet-footer">
          <button class="btn-primary" type="submit">${task ? 'Simpan Perubahan' : 'Tambahkan Tugas'}</button>
          ${task ? `<button class="btn-secondary btn-danger-ghost" id="deleteTaskBtn" data-id="${esc(task.id)}" type="button">Hapus Tugas</button>` : ''}
          <button class="btn-secondary" id="cancelSheetBtn" type="button">Batal</button>
        </div>
      </form>
    `);

    const catSel = document.getElementById('tfCategory');
    const customCatGroup = document.getElementById('tfCustomCategoryGroup');
    const customCatInput = document.getElementById('tfCustomCategory');
    catSel.addEventListener('change', () => {
      const isOther = catSel.value === 'Lainnya';
      customCatGroup.classList.toggle('hidden', !isOther);
      if (isOther) customCatInput.focus();
    });

    const unitSel = document.getElementById('tfFreqUnit');
    const unitBadge = document.getElementById('tfUnitBadge');
    const freqValInput = document.getElementById('tfFreqVal');
    const lastDoneInput = document.getElementById('tfLastDone');
    const nextDueHint = document.getElementById('tfNextDueHint');
    const recTypeSel = document.getElementById('tfRecType');
    const intervalGroup = document.getElementById('tfIntervalGroup');
    const weekdayGroup = document.getElementById('tfWeekdayGroup');
    const monthDayGroup = document.getElementById('tfMonthDayGroup');
    const monthDayInput = document.getElementById('tfMonthDay');

    function readRecurrenceForm() {
      const type = recTypeSel.value;
      const freqVal = Math.max(1, parseInt(freqValInput.value, 10) || 1);
      const freqUnit = unitSel.value;
      if (type === 'weekdays') {
        const days = Array.from(document.querySelectorAll('.tf-wd:checked')).map((i) => Number(i.value));
        return {
          recurrence: { type, weekdays: days },
          intervalDays: Math.max(1, Math.round(7 / Math.max(1, days.length))),
          freqVal,
          freqUnit,
        };
      }
      if (type === 'monthday') {
        const md = Math.min(31, Math.max(1, parseInt(monthDayInput.value, 10) || 1));
        return { recurrence: { type, monthDay: md }, intervalDays: 30, freqVal, freqUnit };
      }
      return { recurrence: { type: 'interval' }, intervalDays: calcIntervalDays(freqVal, freqUnit), freqVal, freqUnit };
    }

    function updateNextDueHint() {
      const rf = readRecurrenceForm();
      if (rf.recurrence.type === 'weekdays' && rf.recurrence.weekdays.length === 0) {
        nextDueHint.textContent = 'Pilih minimal satu hari pengulangan.';
        return;
      }
      const pseudo = { recurrence: rf.recurrence, intervalDays: rf.intervalDays };
      const doneDate = fromDateInputValue(lastDoneInput.value);
      const nextDue = doneDate ? computeNextDue(pseudo, doneDate) : computeNextDue(pseudo, new Date(), true);
      nextDueHint.textContent = `Jadwal berikutnya: ${formatIndoDate(nextDue)}`;
    }

    recTypeSel.addEventListener('change', () => {
      intervalGroup.classList.toggle('hidden', recTypeSel.value !== 'interval');
      weekdayGroup.classList.toggle('hidden', recTypeSel.value !== 'weekdays');
      monthDayGroup.classList.toggle('hidden', recTypeSel.value !== 'monthday');
      updateNextDueHint();
    });
    weekdayGroup.addEventListener('change', updateNextDueHint);
    monthDayInput.addEventListener('input', updateNextDueHint);
    unitSel.addEventListener('change', () => {
      unitBadge.textContent = unitSel.value;
      updateNextDueHint();
    });
    freqValInput.addEventListener('input', updateNextDueHint);
    lastDoneInput.addEventListener('change', updateNextDueHint);
    updateNextDueHint();

    document.getElementById('cancelSheetBtn').addEventListener('click', closeSheet);

    const delBtn = document.getElementById('deleteTaskBtn');
    if (delBtn) {
      delBtn.addEventListener('click', () => {
        state.tasks = state.tasks.filter((t) => t.id !== task.id);
        saveTasks();
        closeSheet();
        renderAll();
        maybeAutoBackup(true);
        showToast(`Tugas "${task.title}" dihapus`);
      });
    }

    const histList = document.getElementById('tfHistoryList');
    if (histList && task) {
      histList.addEventListener('click', (e) => {
        const delHistBtn = e.target.closest('[data-del-history]');
        if (!delHistBtn) return;
        const hId = delHistBtn.dataset.delHistory;
        state.history = state.history.filter((h) => h.id !== hId);
        const remaining = state.history
          .filter((h) => h.taskId === task.id)
          .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt));
        if (remaining.length > 0) {
          task.lastCompletedAt = remaining[0].completedAt;
          task.nextDueDate = computeNextDue(task, remaining[0].completedAt).toISOString();
        } else {
          task.lastCompletedAt = null;
          task.nextDueDate = computeNextDue(task, new Date(), true).toISOString();
        }
        saveHistory();
        saveTasks();
        renderAll();
        maybeAutoBackup(true);
        openTaskFormSheet(task.id);
        showToast('Riwayat pengerjaan dihapus');
      });
    }

    document.getElementById('taskForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const titleVal = document.getElementById('tfTitle').value.trim();
      const rawCat = document.getElementById('tfCategory').value;
      const customCat = document.getElementById('tfCustomCategory').value.trim();
      const categoryVal = rawCat === 'Lainnya' ? (customCat || 'Lainnya') : rawCat;
      const rf = readRecurrenceForm();
      const freqVal = rf.freqVal;
      const freqUnit = rf.freqUnit;
      const notesVal = document.getElementById('tfNotes').value.trim();
      const lastDoneRaw = document.getElementById('tfLastDone').value;
      const doneDate = fromDateInputValue(lastDoneRaw);
      const intervalDays = rf.intervalDays;

      if (!titleVal) return;
      if (rf.recurrence.type === 'weekdays' && rf.recurrence.weekdays.length === 0) {
        showToast('Pilih minimal satu hari pengulangan');
        return;
      }

      if (task) {
        const prevDay = task.lastCompletedAt ? toDateInputValue(task.lastCompletedAt) : '';
        const prevRecKey = recKeyOf(task);
        task.title = titleVal;
        task.category = categoryVal;
        task.frequencyValue = freqVal;
        task.frequencyUnit = freqUnit;
        task.intervalDays = intervalDays;
        task.notes = notesVal;
        task.recurrence = rf.recurrence;
        const recChanged = prevRecKey !== recKeyOf(task);

        if (doneDate) {
          task.lastCompletedAt = doneDate.toISOString();
          task.nextDueDate = computeNextDue(task, doneDate).toISOString();
          if (lastDoneRaw !== prevDay) {
            const existsInHistory = state.history.some(
              (h) => h.taskId === task.id && isSameDay(h.completedAt, doneDate)
            );
            if (!existsInHistory) {
              state.history.push({
                id: `rec_${Date.now()}`,
                taskId: task.id,
                taskTitle: titleVal,
                category: categoryVal,
                completedAt: doneDate.toISOString(),
              });
              saveHistory();
            }
          }
        } else if (prevDay || recChanged) {
          task.lastCompletedAt = null;
          task.nextDueDate = computeNextDue(task, new Date(), true).toISOString();
        }
      } else {
        const newId = `custom_${Date.now()}`;
        state.tasks.unshift({
          id: newId,
          title: titleVal,
          category: categoryVal,
          intervalDays,
          recurrence: rf.recurrence,
          frequencyUnit: freqUnit,
          frequencyValue: freqVal,
          lastCompletedAt: doneDate ? doneDate.toISOString() : null,
          nextDueDate: (doneDate
            ? computeNextDue({ recurrence: rf.recurrence, intervalDays }, doneDate)
            : computeNextDue({ recurrence: rf.recurrence, intervalDays }, new Date(), true)
          ).toISOString(),
          notes: notesVal,
          isPreset: false,
        });
        if (doneDate) {
          state.history.push({
            id: `rec_${Date.now()}`,
            taskId: newId,
            taskTitle: titleVal,
            category: categoryVal,
            completedAt: doneDate.toISOString(),
          });
          saveHistory();
        }
      }

      saveTasks();
      closeSheet();
      renderAll();
      maybeAutoBackup(true);
      showToast(task ? 'Perubahan disimpan' : `Tugas "${titleVal}" ditambahkan ✨`);
    });
  }

  function openTemplatesSheet() {
    openSheet('Paket Template Pembersihan', `
      <p class="page-caption">Pilih paket untuk menambahkan beberapa jadwal sekaligus.</p>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${TEMPLATES.map((tpl) => `
          <div class="card card-compact">
            <div class="summary-top">
              <div>
                <div class="card-title">${esc(tpl.name)}</div>
                <p class="page-caption" style="margin-top:2px;">${esc(tpl.description)}</p>
              </div>
              <span class="chip chip-primary">${tpl.items.length} tugas</span>
            </div>
            <button class="btn-secondary btn-sm apply-tpl-btn" data-tpl-id="${esc(tpl.id)}" type="button" style="margin-top:10px;width:100%;">
              Terapkan Paket
            </button>
          </div>
        `).join('')}
      </div>
    `);

    document.querySelectorAll('.apply-tpl-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tpl = TEMPLATES.find((t) => t.id === btn.dataset.tplId);
        if (!tpl) return;
        let added = 0;
        tpl.items.forEach((item) => {
          const exists = state.tasks.some((t) => t.title.toLowerCase() === item.title.toLowerCase());
          if (!exists) {
            state.tasks.push({
              id: `tpl_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
              title: item.title,
              category: item.category,
              intervalDays: item.intervalDays,
              frequencyUnit: item.frequencyUnit,
              frequencyValue: item.frequencyValue,
              lastCompletedAt: null,
              nextDueDate: startOfDay(new Date()).toISOString(),
              notes: item.notes,
              isPreset: false,
            });
            added += 1;
          }
        });
        saveTasks();
        closeSheet();
        renderAll();
        showToast(added > 0 ? `${added} tugas dari "${tpl.name}" ditambahkan` : 'Semua tugas paket sudah ada');
      });
    });
  }

  function openNotificationsSheet() {
    syncDailyNotifications();
    const overdueTasks = state.tasks.filter(isTaskOverdue);
    const dueTodayTasks = state.tasks.filter((t) => isTaskDueToday(t) && !isTaskOverdue(t));

    openSheet('Riwayat Notifikasi', `
      <div style="display:flex;flex-direction:column;gap:12px;">
        ${(overdueTasks.length > 0 || dueTodayTasks.length > 0) ? `
          <div class="notif-item unread">
            <span class="notif-dot-badge ${overdueTasks.length > 0 ? 'danger' : ''}"></span>
            <div style="flex:1;min-width:0;">
              <div style="font-weight:700;font-size:12.5px;color:var(--text-primary);">
                ${overdueTasks.length > 0 ? `${overdueTasks.length} Tugas Terlewat` : 'Tugas Hari Ini'}
              </div>
              <div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">
                ${overdueTasks.length > 0 ? `Terlewat: ${esc(overdueTasks.map((t) => t.title).slice(0, 3).join(', '))}${overdueTasks.length > 3 ? '…' : ''}. ` : ''}
                ${dueTodayTasks.length > 0 ? `${dueTodayTasks.length} tugas jatuh tempo hari ini.` : ''}
              </div>
            </div>
          </div>
        ` : ''}

        <div class="notif-list" id="notifHistoryList">
          ${state.notifications.length > 0 ? state.notifications.map((n) => `
            <div class="notif-item ${n.read ? '' : 'unread'}">
              <span class="notif-dot-badge ${n.read ? 'read' : ''}"></span>
              <div style="flex:1;min-width:0;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                  <span style="font-weight:700;font-size:12px;color:var(--text-primary);">${esc(n.title)}</span>
                  <span style="font-size:10.5px;color:var(--text-muted);">${esc(formatIndoDate(n.createdAt))}</span>
                </div>
                <div style="font-size:12px;color:var(--text-secondary);margin-top:2px;">${esc(n.message)}</div>
              </div>
            </div>
          `).join('') : '<div class="empty-state"><div class="empty-state-title">Belum ada riwayat notifikasi</div><div class="empty-state-sub">Notifikasi pengingat harian yang muncul atau terlewat akan tercatat di sini.</div></div>'}
        </div>

        <div class="sheet-footer">
          ${state.notifications.length > 0 ? '<button class="btn-secondary" id="clearNotifHistoryBtn" type="button">Bersihkan Riwayat</button>' : ''}
          <button class="btn-primary" id="closeNotifBtn" type="button">Tutup</button>
        </div>
      </div>
    `);

    if (state.notifications.some((n) => !n.read)) {
      state.notifications.forEach((n) => { n.read = true; });
      saveNotifications();
      renderHeader();
    }

    document.getElementById('closeNotifBtn').addEventListener('click', closeSheet);

    const clearBtn = document.getElementById('clearNotifHistoryBtn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        state.notifications = [];
        saveNotifications();
        renderHeader();
        openNotificationsSheet();
        showToast('Riwayat notifikasi dibersihkan');
      });
    }
  }

  function openGuideSheet() {
    openSheet('Cara Pakai Bersih.In', `
      <div style="display:flex;flex-direction:column;gap:10px;">
        <div class="card card-compact" style="display:flex;flex-direction:column;gap:4px;">
          <div style="font-weight:700;font-size:12.5px;color:var(--accent);">1. Tambah &amp; Atur Jadwal Tugas</div>
          <div style="font-size:12px;line-height:1.48;color:var(--text-secondary);">
            Tekan tombol <strong>+ Tugas</strong> di pojok kanan bawah atau gunakan <strong>Template</strong> di tab <strong>Tugas</strong>. Anda dapat memilih pola <em>Interval</em> (tiap beberapa hari/minggu/bulan), <em>Hari tertentu</em> (mis. tiap Sabtu), atau <em>Tanggal bulanan</em>.
          </div>
        </div>

        <div class="card card-compact" style="display:flex;flex-direction:column;gap:4px;">
          <div style="font-weight:700;font-size:12.5px;color:var(--accent);">2. Catat Tanggal Mundur (Jika Lupa Input)</div>
          <div style="font-size:12px;line-height:1.48;color:var(--text-secondary);">
            Ketuk kartu tugas untuk mengedit, lalu pilih tanggal pada kolom <strong>Terakhir Dikerjakan</strong>. Jadwal berikutnya akan otomatis dihitung dari tanggal tersebut.
          </div>
        </div>

        <div class="card card-compact" style="display:flex;flex-direction:column;gap:4px;">
          <div style="font-weight:700;font-size:12.5px;color:var(--accent);">3. Tandai Selesai atau Tunda Besok</div>
          <div style="font-size:12px;line-height:1.48;color:var(--text-secondary);">
            Ketuk kotak centang di sebelah kiri tugas untuk menandai selesai (bisa dibatalkan lewat tombol <strong>Urungkan</strong>). Gunakan tombol <strong>Besok</strong> jika tugas hari ini ingin ditunda 1 hari.
          </div>
        </div>

        <div class="card card-compact" style="display:flex;flex-direction:column;gap:4px;">
          <div style="font-weight:700;font-size:12.5px;color:var(--accent);">4. Pantau Kalender, Statistik &amp; Notifikasi</div>
          <div style="font-size:12px;line-height:1.48;color:var(--text-secondary);">
            Buka tab <strong>Kalender</strong> untuk melihat jadwal per tanggal (hijau: selesai, biru: jadwal, merah: terlambat), tab <strong>Statistik</strong> untuk streak &amp; tren, serta ikon <strong>Lonceng</strong> di atas untuk riwayat pengingat.
          </div>
        </div>

        <div class="card card-compact" style="display:flex;flex-direction:column;gap:4px;">
          <div style="font-weight:700;font-size:12.5px;color:var(--accent);">5. Cadangkan &amp; Pulihkan Data JSON</div>
          <div style="font-size:12px;line-height:1.48;color:var(--text-secondary);">
            Karena data disimpan lokal di browser, aktifkan <strong>Backup Otomatis JSON</strong> atau gunakan <strong>Ekspor / Impor JSON</strong> di Pengaturan agar data aman saat ganti perangkat.
          </div>
        </div>

        <div class="sheet-footer">
          <button class="btn-primary" id="closeGuideBtn" type="button">Mengerti</button>
        </div>
      </div>
    `);
    document.getElementById('closeGuideBtn').addEventListener('click', closeSheet);
  }

  function openAboutSheet() {
    openSheet('Tentang Bersih.In', `
      <div style="display:flex;flex-direction:column;gap:8px;">
        <div class="card card-compact" style="display:flex;align-items:center;gap:10px;padding:10px 12px;">
          <div class="header-avatar" style="width:36px;height:36px;border-radius:10px;flex-shrink:0;">
            <svg class="icon icon-sm" viewBox="0 0 24 24"><path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/><path d="M9 21v-6h6v6"/></svg>
          </div>
          <div>
            <div style="font-weight:700;font-size:14px;line-height:1.2;">Bersih.In</div>
            <div class="page-caption" style="font-size:11.5px;">Pengingat &amp; Pelacak Kebersihan Rumah</div>
          </div>
        </div>

        <p style="font-size:12px;line-height:1.45;color:var(--text-secondary);margin:0;">
          <strong>Bersih.In</strong> membantu menjadwalkan dan memantau rutinitas kebersihan rumah (harian, mingguan, bulanan) agar setiap area tetap bersih dan nyaman.
        </p>

        <div class="card card-compact" style="display:flex;flex-direction:column;gap:5px;padding:9px 12px;">
          <div style="font-weight:700;font-size:12px;color:var(--text-primary);">Fitur Utama</div>
          <ul style="margin:0;padding-left:16px;font-size:11.5px;line-height:1.42;color:var(--text-secondary);display:flex;flex-direction:column;gap:2px;">
            <li><strong>Timeline &amp; Filter Area</strong>: pantau tugas harian, terlambat, atau per ruangan.</li>
            <li><strong>Tanggal Fleksibel &amp; Tunda</strong>: catat tanggal mundur atau tunda ke besok.</li>
            <li><strong>Statistik &amp; Riwayat</strong>: lacak streak harian, lencana, dan riwayat tugas.</li>
            <li><strong>Multi-Profil &amp; Backup</strong>: dukung banyak area, pengingat, serta ekspor/impor JSON.</li>
          </ul>
        </div>

        <div class="card card-compact" style="text-align:center;font-size:11.5px;line-height:1.5;color:var(--text-secondary);padding:8px 12px;">
          <div><strong>Dibuat oleh :</strong> Williyanto Adi</div>
          <div><strong>Email :</strong> <a href="mailto:williyanto.adi@proton.me" style="color:var(--accent);text-decoration:none;font-weight:600;">williyanto.adi@proton.me</a></div>
        </div>

        <div class="sheet-footer" style="margin-top:2px;">
          <button class="btn-primary" id="closeAboutBtn" type="button" style="padding:9px 14px;">Tutup</button>
        </div>
      </div>
    `);
    document.getElementById('closeAboutBtn').addEventListener('click', closeSheet);
  }

  function openHouseSwitcherSheet() {
    const rooms = ['Semua Area', ...new Set(state.tasks.map((t) => t.category))];
    openSheet('Pilih Area / Profil Rumah', `
      <div class="input-group">
        <label class="input-label" for="houseNameInput">Nama Hunian</label>
        <div style="display:flex;gap:8px;">
          <input class="input-field" id="houseNameInput" value="${esc(state.settings.houseName)}" />
          <button class="btn-primary btn-sm" id="saveHouseNameBtn" type="button">Simpan</button>
        </div>
      </div>
      <div class="section-label-row">
        <span class="section-label">Filter Area di Timeline</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:6px;">
        ${rooms.map((r) => `
          <button class="btn-secondary switch-area-btn" data-area="${esc(r)}" type="button" style="justify-content:space-between;${state.houseFilter === r ? 'border-color:var(--accent);color:var(--accent);background:var(--accent-soft);' : ''}">
            <span>${esc(r)}</span>
            <span>${state.houseFilter === r ? 'Aktif' : ''}</span>
          </button>
        `).join('')}
      </div>
    `);

    document.getElementById('saveHouseNameBtn').addEventListener('click', () => {
      const val = document.getElementById('houseNameInput').value.trim();
      if (val) {
        state.settings.houseName = val;
        saveSettings();
        renderHeader();
        showToast('Nama hunian diperbarui');
      }
    });

    document.querySelectorAll('.switch-area-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.houseFilter = btn.dataset.area;
        closeSheet();
        renderAll();
      });
    });
  }

  function importBackupFile(file, inputEl, onSuccess) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (!parsed || !Array.isArray(parsed.tasks)) {
          showToast('Format file JSON tidak valid');
          return;
        }
        state.tasks = parsed.tasks;
        if (Array.isArray(parsed.history)) state.history = parsed.history;
        if (parsed.settings && typeof parsed.settings === 'object') {
          state.settings = { ...state.settings, ...parsed.settings };
        }
        applyTheme(state.settings.theme);
        saveTasks();
        saveHistory();
        saveSettings();
        localStorage.setItem(STORAGE_KEYS.initialized, '1');
        localStorage.setItem(STORAGE_KEYS.onboarded, '1');
        if (onSuccess) onSuccess();
        renderAll();
        showToast('Data backup berhasil dipulihkan ✨');
      } catch {
        showToast('Gagal membaca file JSON');
      } finally {
        if (inputEl) inputEl.value = '';
      }
    };
    reader.readAsText(file);
  }

  function exitApp() {
    localStorage.removeItem(STORAGE_KEYS.onboarded);
    initWelcomeScreen();
  }

  function initWelcomeScreen() {
    const overlay = document.getElementById('welcomeOverlay');
    if (!overlay) return;
    const isOnboarded = localStorage.getItem(STORAGE_KEYS.onboarded) === '1';
    if (isOnboarded) {
      overlay.classList.add('hidden');
      return;
    }

    const houseInput = document.getElementById('welcomeHouseName');
    const ownerInput = document.getElementById('welcomeOwnerName');
    if (houseInput) houseInput.value = '';
    if (ownerInput) ownerInput.value = '';

    overlay.classList.remove('hidden');

    const form = document.getElementById('welcomeForm');
    if (form && !form.dataset.bound) {
      form.dataset.bound = '1';
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const houseName = (houseInput ? houseInput.value.trim() : '') || 'Rumah Utama';
        const ownerName = ownerInput ? ownerInput.value.trim() : '';
        const packEl = form.querySelector('input[name="welcomePack"]:checked');
        const pack = packEl ? packEl.value : 'full';

        const alreadyInitialized = localStorage.getItem(STORAGE_KEYS.initialized) === '1' && !state.justReset;
        state.justReset = false;
        state.settings.houseName = houseName;
        state.settings.ownerName = ownerName;

        if (!alreadyInitialized) {
          if (pack === 'compact') {
            const coreIds = new Set(['preset_menyapu', 'preset_mengepel', 'preset_kamar_mandi', 'preset_kaca']);
            state.tasks = getDefaultPresets().filter((t) => coreIds.has(t.id));
          } else if (pack === 'empty') {
            state.tasks = [];
            state.history = [];
          } else {
            state.tasks = getDefaultPresets();
          }
          saveTasks();
          saveHistory();
          localStorage.setItem(STORAGE_KEYS.initialized, '1');
        }

        saveSettings();
        localStorage.setItem(STORAGE_KEYS.onboarded, '1');
        overlay.classList.add('hidden');
        renderAll();
        showToast(ownerName ? `Selamat datang, ${ownerName}! ✨` : 'Selamat datang di Bersih.In! ✨');
      });
    }

    const welcomeImportBtn = document.getElementById('welcomeImportBtn');
    const welcomeImportInput = document.getElementById('welcomeImportInput');
    if (welcomeImportBtn && welcomeImportInput && !welcomeImportBtn.dataset.bound) {
      welcomeImportBtn.dataset.bound = '1';
      welcomeImportBtn.addEventListener('click', () => welcomeImportInput.click());
      welcomeImportInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        importBackupFile(file, e.target, () => overlay.classList.add('hidden'));
      });
    }
  }

  // Global Event Delegation
  function bindEvents() {
    // Bottom Navigation
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        state.activeTab = tab;
        document.querySelectorAll('.nav-item').forEach((n) => n.classList.toggle('active', n.dataset.tab === tab));
        document.querySelectorAll('.tab-view').forEach((v) => v.classList.toggle('active', v.id === `view-${tab}`));
        document.getElementById('appContent').scrollTop = 0;
        document.getElementById('appShell').classList.remove('is-scrolled');
        const fab = document.getElementById('fabAddTaskBtn');
        if (fab) fab.classList.toggle('hidden', tab !== 'timeline' && tab !== 'tasks');
      });
    });

    // Header actions
    document.getElementById('headerSwitcherBtn').addEventListener('click', openHouseSwitcherSheet);

    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
      applyTheme(state.settings.theme);
      saveSettings();
      renderSettings();
    });

    document.getElementById('notifyTestBtn').addEventListener('click', openNotificationsSheet);

    document.getElementById('aboutBtn').addEventListener('click', openAboutSheet);

    const fabAddBtn = document.getElementById('fabAddTaskBtn');
    if (fabAddBtn) {
      fabAddBtn.addEventListener('click', () => openTaskFormSheet());
    }

    document.getElementById('streakBadgeBtn').addEventListener('click', () => {
      document.querySelector('.nav-item[data-tab="stats"]').click();
    });

    // Toast Undo
    document.getElementById('toastUndoBtn').addEventListener('click', () => {
      if (!state.lastUndoSnapshot) return;
      state.tasks = state.lastUndoSnapshot.tasks;
      state.history = state.lastUndoSnapshot.history;
      state.lastUndoSnapshot = null;
      saveTasks();
      saveHistory();
      renderAll();
      showToast('Aksi dibatalkan');
    });

    // Sheet close
    document.getElementById('sheetCloseBtn').addEventListener('click', closeSheet);
    document.getElementById('sheetBackdrop').addEventListener('click', (e) => {
      if (e.target.id === 'sheetBackdrop') closeSheet();
    });

    // Delegated clicks inside appContent
    const content = document.getElementById('appContent');
    const shell = document.getElementById('appShell');
    content.addEventListener('scroll', () => {
      shell.classList.toggle('is-scrolled', content.scrollTop > 6);
    }, { passive: true });
    content.addEventListener('click', (e) => {
      const calNav = e.target.closest('[data-cal-nav]');
      if (calNav) {
        let m = state.calMonth + Number(calNav.dataset.calNav);
        let y = state.calYear;
        if (m < 1) { m = 12; y -= 1; } else if (m > 12) { m = 1; y += 1; }
        state.calMonth = m;
        state.calYear = y;
        state.calSelected = null;
        renderCalendar();
        return;
      }

      if (e.target.closest('[data-cal-today]')) {
        const now = new Date();
        state.calYear = now.getFullYear();
        state.calMonth = now.getMonth() + 1;
        state.calSelected = toDateInputValue(now);
        renderCalendar();
        return;
      }

      const calDay = e.target.closest('[data-cal-day]');
      if (calDay) {
        state.calSelected = calDay.dataset.calDay;
        renderCalendar();
        return;
      }

      const scrollBtn = e.target.closest('[data-scroll-target]');
      if (scrollBtn) {
        const targetEl = document.getElementById(scrollBtn.dataset.scrollTarget);
        if (targetEl) {
          const dir = Number(scrollBtn.dataset.scrollDir) || 1;
          targetEl.scrollBy({ left: dir * 180, behavior: 'smooth' });
        }
        return;
      }

      const snoozeBtn = e.target.closest('[data-action="snooze"]');
      if (snoozeBtn) {
        snoozeTask(snoozeBtn.dataset.id);
        return;
      }

      const toggleBtn = e.target.closest('[data-action="toggle"]');
      if (toggleBtn) {
        toggleTask(toggleBtn.dataset.id);
        return;
      }

      const editBody = e.target.closest('[data-action="edit"]');
      if (editBody) {
        openTaskFormSheet(editBody.dataset.id);
        return;
      }

      const tlFilter = e.target.closest('[data-tl-filter]');
      if (tlFilter) {
        state.timelineFilter = tlFilter.dataset.tlFilter;
        renderTimeline();
        return;
      }

      const roomCard = e.target.closest('[data-room]');
      if (roomCard) {
        state.houseFilter = roomCard.dataset.room;
        renderAll();
        return;
      }

      if (e.target.closest('#resetAreaFilterBtn')) {
        state.houseFilter = 'Semua Area';
        renderAll();
        return;
      }

      if (e.target.closest('#nextTipBtn')) {
        state.tipIndex = (state.tipIndex + 1) % DAILY_TIPS.length;
        renderTimeline();
        return;
      }

      if (e.target.closest('#openTemplatesBtn')) {
        openTemplatesSheet();
        return;
      }

      const catFilter = e.target.closest('[data-cat-filter]');
      if (catFilter) {
        state.tasksCategoryFilter = catFilter.dataset.catFilter;
        renderTasks();
        return;
      }

      const statsMode = e.target.closest('[data-stats-mode]');
      if (statsMode) {
        state.statsMode = statsMode.dataset.statsMode;
        renderStats();
        return;
      }

      if (e.target.closest('#prevPeriodBtn')) {
        if (state.statsMode === 'monthly') {
          if (state.statsMonth === 1) {
            state.statsMonth = 12;
            state.statsYear -= 1;
          } else {
            state.statsMonth -= 1;
          }
        } else {
          state.statsYear -= 1;
        }
        renderStats();
        return;
      }

      if (e.target.closest('#nextPeriodBtn')) {
        const now = new Date();
        if (state.statsMode === 'monthly') {
          if (state.statsYear === now.getFullYear() && state.statsMonth >= now.getMonth() + 1) return;
          if (state.statsMonth === 12) {
            state.statsMonth = 1;
            state.statsYear += 1;
          } else {
            state.statsMonth += 1;
          }
        } else {
          if (state.statsYear >= now.getFullYear()) return;
          state.statsYear += 1;
        }
        renderStats();
        return;
      }

      if (e.target.closest('#exportBackupBtn')) {
        downloadBackupJson(false);
        return;
      }

      if (e.target.closest('#importBackupBtn')) {
        const fileInput = document.getElementById('importBackupInput');
        if (fileInput) fileInput.click();
        return;
      }

      if (e.target.closest('#openGuideBtn')) {
        openGuideSheet();
        return;
      }

      if (e.target.closest('#exitAppBtn')) {
        exitApp();
        return;
      }

      if (e.target.closest('#resetDataBtn')) {
        localStorage.removeItem(STORAGE_KEYS.initialized);
        localStorage.removeItem(STORAGE_KEYS.notifications);
        localStorage.removeItem(STORAGE_KEYS.onboarded);
        localStorage.removeItem(STORAGE_KEYS.settings);
        state.notifications = [];
        state.houseFilter = 'Semua Area';
        state.justReset = true;
        state.settings = {
          houseName: 'Rumah Utama',
          ownerName: '',
          dailyReminderEnabled: true,
          reminderTime: '07:00',
          soundEnabled: true,
          theme: state.settings.theme,
          autoBackupEnabled: false,
          autoBackupSchedule: 'activity',
          autoBackupCustomDays: 3,
          lastAutoBackupAt: null,
        };
        loadState();
        renderAll();
        initWelcomeScreen();
        showToast('Data dikembalikan ke jadwal bawaan');
      }
    });

    content.addEventListener('input', (e) => {
      if (e.target.id === 'taskSearchInput') {
        state.tasksSearch = e.target.value;
        const caret = e.target.selectionStart;
        renderTasks();
        const input = document.getElementById('taskSearchInput');
        if (input) {
          input.focus();
          input.setSelectionRange(caret, caret);
        }
      }
    });

    content.addEventListener('change', (e) => {
      if (e.target.id === 'settingReminderToggle') {
        state.settings.dailyReminderEnabled = e.target.checked;
        saveSettings();
        renderHeader();
        showToast(e.target.checked ? 'Pengingat harian diaktifkan' : 'Pengingat harian dimatikan');
      } else if (e.target.id === 'settingReminderHour' || e.target.id === 'settingReminderMinute') {
        const hEl = document.getElementById('settingReminderHour');
        const mEl = document.getElementById('settingReminderMinute');
        state.settings.reminderTime = `${hEl ? hEl.value : '07'}:${mEl ? mEl.value : '00'}`;
        saveSettings();
        renderHeader();
        showToast(`Jam pengingat diubah ke ${state.settings.reminderTime}`);
      } else if (e.target.id === 'settingThemeToggle') {
        state.settings.theme = e.target.checked ? 'dark' : 'light';
        applyTheme(state.settings.theme);
        saveSettings();
      } else if (e.target.id === 'settingSoundToggle') {
        state.settings.soundEnabled = e.target.checked;
        saveSettings();
      } else if (e.target.id === 'settingAutoBackupToggle') {
        state.settings.autoBackupEnabled = e.target.checked;
        saveSettings();
        renderSettings();
        showToast(e.target.checked ? 'Backup otomatis diaktifkan' : 'Mode backup manual diaktifkan');
      } else if (e.target.id === 'settingAutoBackupSchedule') {
        state.settings.autoBackupSchedule = e.target.value;
        saveSettings();
        renderSettings();
      } else if (e.target.id === 'settingAutoBackupCustomDays') {
        state.settings.autoBackupCustomDays = Math.max(1, Math.min(365, parseInt(e.target.value, 10) || 3));
        saveSettings();
        renderSettings();
      } else if (e.target.id === 'importBackupInput') {
        const file = e.target.files && e.target.files[0];
        importBackupFile(file, e.target);
      }
    });
  }

  // Init
  loadState();
  bindEvents();
  renderAll();
  initWelcomeScreen();
  maybeAutoBackup(false);
})();
