/**
 * Servis.In — Firebase Auth (Google Sign-In) & Firestore JSON Backup/Restore
 */
(function () {
  const CFG_STORAGE_KEY = 'servis_in_firebase_config_v1';
  const BACKUP_SCHEDULE_KEY = 'servis_in_backup_schedule_v1';
  const LAST_SCHEDULED_KEY = 'servis_in_last_scheduled_backup_v1';
  const AUTO_SYNC_KEY = 'servis_in_auto_sync_v1';

  const SCHEDULE_INTERVALS = {
    daily: 24 * 60 * 60 * 1000,
    weekly: 7 * 24 * 60 * 60 * 1000,
    monthly: 30 * 24 * 60 * 60 * 1000
  };

  let app = null;
  let auth = null;
  let db = null;
  let currentUser = null;
  let lastCloudMeta = null;
  let initError = null;
  let listeners = [];

  function hasValidFields(cfg) {
    return !!(
      cfg &&
      typeof cfg.apiKey === 'string' && cfg.apiKey.trim() &&
      typeof cfg.authDomain === 'string' && cfg.authDomain.trim() &&
      typeof cfg.projectId === 'string' && cfg.projectId.trim() &&
      typeof cfg.appId === 'string' && cfg.appId.trim()
    );
  }

  function getStoredConfig() {
    try {
      const raw = localStorage.getItem(CFG_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return hasValidFields(parsed) ? parsed : null;
    } catch (e) {
      return null;
    }
  }

  function getEffectiveConfig() {
    if (hasValidFields(window.SERVIS_IN_FIREBASE_CONFIG)) {
      return window.SERVIS_IN_FIREBASE_CONFIG;
    }
    return getStoredConfig();
  }

  function isConfigured() {
    return !!getEffectiveConfig();
  }

  function getAutoSync() {
    try {
      const v = localStorage.getItem(AUTO_SYNC_KEY);
      return v === null ? true : v === '1';
    } catch (e) {
      return true;
    }
  }

  function setAutoSync(enabled) {
    try {
      localStorage.setItem(AUTO_SYNC_KEY, enabled ? '1' : '0');
    } catch (e) { /* ignore */ }
    notify();
  }

  function getBackupSchedule() {
    try {
      const v = localStorage.getItem(BACKUP_SCHEDULE_KEY);
      return SCHEDULE_INTERVALS[v] ? v : 'off';
    } catch (e) {
      return 'off';
    }
  }

  function setBackupSchedule(freq) {
    const clean = SCHEDULE_INTERVALS[freq] ? freq : 'off';
    try {
      localStorage.setItem(BACKUP_SCHEDULE_KEY, clean);
    } catch (e) { /* ignore */ }
    notify();
  }

  function getLastScheduledBackupAt() {
    try {
      const raw = localStorage.getItem(LAST_SCHEDULED_KEY);
      const t = raw ? new Date(raw).getTime() : 0;
      return isNaN(t) ? 0 : t;
    } catch (e) {
      return 0;
    }
  }

  function setLastScheduledBackupAt(iso) {
    try {
      localStorage.setItem(LAST_SCHEDULED_KEY, iso || new Date().toISOString());
    } catch (e) { /* ignore */ }
  }

  function getNextScheduledBackupAt() {
    const freq = getBackupSchedule();
    if (freq === 'off') return null;
    const last = getLastScheduledBackupAt();
    if (!last) return Date.now();
    return last + SCHEDULE_INTERVALS[freq];
  }

  function isScheduledBackupDue() {
    const freq = getBackupSchedule();
    if (freq === 'off' || !currentUser || !db) return false;
    const last = getLastScheduledBackupAt();
    if (!last) return true;
    return (Date.now() - last) >= SCHEDULE_INTERVALS[freq];
  }

  function saveCustomConfig(cfg) {
    if (!hasValidFields(cfg)) {
      throw new Error('Konfigurasi Firebase tidak lengkap (butuh apiKey, authDomain, projectId, appId).');
    }
    localStorage.setItem(CFG_STORAGE_KEY, JSON.stringify({
      apiKey: cfg.apiKey.trim(),
      authDomain: cfg.authDomain.trim(),
      projectId: cfg.projectId.trim(),
      storageBucket: (cfg.storageBucket || '').trim(),
      messagingSenderId: (cfg.messagingSenderId || '').trim(),
      appId: cfg.appId.trim()
    }));
    initError = null;
    return init();
  }

  function clearCustomConfig() {
    localStorage.removeItem(CFG_STORAGE_KEY);
    app = null;
    auth = null;
    db = null;
    currentUser = null;
    lastCloudMeta = null;
    initError = null;
    notify();
  }

  function notify() {
    const snapshot = getState();
    listeners.forEach((fn) => {
      try { fn(snapshot); } catch (e) { console.error(e); }
    });
  }

  function onChange(fn) {
    if (typeof fn === 'function') listeners.push(fn);
    return () => { listeners = listeners.filter((x) => x !== fn); };
  }

  function getState() {
    return {
      sdkLoaded: typeof window.firebase !== 'undefined',
      configured: isConfigured(),
      hasCustomStoredConfig: !!getStoredConfig(),
      ready: !!(auth && db),
      user: currentUser,
      cloudMeta: lastCloudMeta,
      autoSync: getAutoSync(),
      backupSchedule: getBackupSchedule(),
      nextBackupAt: getNextScheduledBackupAt(),
      error: initError
    };
  }

  function backupDocRef(uid) {
    return db.collection('users').doc(uid).collection('backups').doc('latest');
  }

  async function fetchCloudMeta() {
    if (!db || !currentUser) {
      lastCloudMeta = null;
      notify();
      return null;
    }
    try {
      const snap = await backupDocRef(currentUser.uid).get();
      if (snap.exists) {
        const d = snap.data() || {};
        lastCloudMeta = {
          exists: true,
          exportedAt: d.exportedAt || null,
          vehicleCount: d.vehicleCount || 0,
          bytes: d.jsonData ? d.jsonData.length : 0,
          email: d.email || currentUser.email || ''
        };
      } else {
        lastCloudMeta = { exists: false };
      }
      initError = null;
    } catch (err) {
      console.error('Firebase fetchCloudMeta error:', err);
      initError = formatFirebaseError(err);
    }
    notify();
    return lastCloudMeta;
  }

  function init() {
    if (typeof window.firebase === 'undefined') {
      initError = 'SDK Firebase gagal dimuat. Periksa koneksi internet Anda.';
      notify();
      return false;
    }
    const cfg = getEffectiveConfig();
    if (!cfg) {
      app = null;
      auth = null;
      db = null;
      currentUser = null;
      lastCloudMeta = null;
      notify();
      return false;
    }

    try {
      if (window.firebase.apps && window.firebase.apps.length > 0) {
        // Re-use existing app if config matches, otherwise delete and re-init
        const existing = window.firebase.apps[0];
        if (existing.options && existing.options.projectId === cfg.projectId && existing.options.apiKey === cfg.apiKey) {
          app = existing;
        } else {
          app = window.firebase.initializeApp(cfg, 'servis-in-' + Date.now());
        }
      } else {
        app = window.firebase.initializeApp(cfg);
      }

      auth = app.auth();
      db = app.firestore();
      initError = null;

      auth.onAuthStateChanged((user) => {
        currentUser = user ? {
          uid: user.uid,
          displayName: user.displayName || 'Pengguna Google',
          email: user.email || '',
          photoURL: user.photoURL || ''
        } : null;
        lastCloudMeta = null;
        notify();
        if (currentUser) {
          fetchCloudMeta();
        }
      });

      notify();
      return true;
    } catch (err) {
      console.error('Firebase init error:', err);
      initError = formatFirebaseError(err);
      notify();
      return false;
    }
  }

  function formatFirebaseError(err) {
    if (!err) return 'Terjadi kesalahan Firebase.';
    const code = err.code || '';
    if (code === 'auth/popup-closed-by-user') return 'Login dibatalkan oleh pengguna.';
    if (code === 'auth/popup-blocked') return 'Popup login diblokir browser. Izinkan popup lalu coba lagi.';
    if (code === 'auth/operation-not-supported-in-this-environment') {
      return 'Login Google membutuhkan protokol http://localhost atau https:// (tidak didukung di file://).';
    }
    if (code === 'auth/unauthorized-domain') {
      return 'Domain ini belum diizinkan di Firebase Console (Authentication -> Settings -> Authorized domains).';
    }
    if (code === 'permission-denied') {
      return 'Akses Firestore ditolak. Pastikan Firestore Rules mengizinkan akses untuk user yang login.';
    }
    if (code === 'auth/email-already-in-use') {
      return 'Username sudah terdaftar di Firebase. Silakan langsung login.';
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
      return 'Username atau password salah.';
    }
    if (code === 'auth/weak-password') {
      return 'Password terlalu lemah (minimal 6 karakter).';
    }
    if (code === 'auth/operation-not-allowed') {
      return 'Login Username/Password belum diaktifkan di Firebase Console (Authentication -> Sign-in method -> Email/Password).';
    }
    if (code === 'unavailable' || code === 'auth/network-request-failed') {
      return 'Tidak dapat terhubung ke Firebase. Periksa koneksi internet Anda.';
    }
    return err.message || 'Terjadi kesalahan Firebase.';
  }

  async function signInWithGoogle() {
    if (!auth) {
      if (!init()) {
        throw new Error(initError || 'Firebase belum dikonfigurasi.');
      }
    }
    const provider = new window.firebase.auth.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      const result = await auth.signInWithPopup(provider);
      if (result && result.user) {
        currentUser = {
          uid: result.user.uid,
          displayName: result.user.displayName || 'Pengguna Google',
          email: result.user.email || '',
          photoURL: result.user.photoURL || ''
        };
      }
      initError = null;
      notify();
      return result.user;
    } catch (err) {
      // Fallback to redirect if popup blocked on mobile/PWA
      if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment')) {
        if (window.location.protocol === 'file:') {
          const msg = formatFirebaseError(err);
          initError = msg;
          notify();
          throw new Error(msg);
        }
      }
      const msg = formatFirebaseError(err);
      initError = msg;
      notify();
      throw new Error(msg);
    }
  }

  function usernameToAuthEmail(username) {
    const clean = String(username || '').trim().toLowerCase().replace(/[^a-z0-9._-]/g, '');
    if (!clean || clean.length < 3) {
      throw new Error('Username minimal 3 karakter (huruf, angka, titik, atau garis bawah).');
    }
    return `${clean}@servis.in`;
  }

  async function signUpWithUsername(username, password, displayName) {
    if (!auth) {
      if (!init()) {
        throw new Error(initError || 'Firebase belum dikonfigurasi.');
      }
    }
    const email = usernameToAuthEmail(username);
    try {
      const result = await auth.createUserWithEmailAndPassword(email, password);
      if (result && result.user) {
        if (displayName) {
          await result.user.updateProfile({ displayName: String(displayName).trim() }).catch(() => {});
        }
        currentUser = {
          uid: result.user.uid,
          displayName: (displayName || username || 'Pengguna').trim(),
          email: result.user.email || email,
          photoURL: result.user.photoURL || ''
        };
      }
      initError = null;
      notify();
      return result.user;
    } catch (err) {
      const msg = formatFirebaseError(err);
      initError = msg;
      notify();
      throw new Error(msg);
    }
  }

  async function signInWithUsername(username, password) {
    if (!auth) {
      if (!init()) {
        throw new Error(initError || 'Firebase belum dikonfigurasi.');
      }
    }
    const raw = String(username || '').trim().toLowerCase();
    const email = raw.includes('@') ? raw : usernameToAuthEmail(raw);
    try {
      const result = await auth.signInWithEmailAndPassword(email, password);
      if (result && result.user) {
        currentUser = {
          uid: result.user.uid,
          displayName: result.user.displayName || raw || 'Pengguna',
          email: result.user.email || email,
          photoURL: result.user.photoURL || ''
        };
      }
      initError = null;
      notify();
      return result.user;
    } catch (err) {
      const msg = formatFirebaseError(err);
      initError = msg;
      notify();
      throw new Error(msg);
    }
  }

  async function sendPasswordReset(usernameOrEmail) {
    if (!auth) {
      if (!init()) {
        throw new Error(initError || 'Firebase belum dikonfigurasi.');
      }
    }
    const raw = String(usernameOrEmail || '').trim().toLowerCase();
    if (!raw || !raw.includes('@')) {
      throw new Error('Reset email hanya berlaku untuk alamat email aktif (mis. Gmail). Jika lupa password username lokal, silakan masuk lewat Google.');
    }
    try {
      await auth.sendPasswordResetEmail(raw);
      return true;
    } catch (err) {
      throw new Error(formatFirebaseError(err));
    }
  }

  async function signOut() {
    if (!auth) return;
    await auth.signOut();
    currentUser = null;
    lastCloudMeta = null;
    initError = null;
    notify();
  }

  async function backupStore(storeObj) {
    if (!db || !currentUser) {
      throw new Error('Silakan masuk dengan akun Google terlebih dahulu.');
    }
    const exportedAt = new Date().toISOString();
    const payload = {
      app: 'servis.in',
      version: 4,
      exportedAt,
      store: storeObj
    };
    const jsonData = JSON.stringify(payload);
    if (jsonData.length > 900000) {
      throw new Error('Ukuran data melebihi batas dokumen Firestore (~900 KB).');
    }

    try {
      await backupDocRef(currentUser.uid).set({
        app: 'servis.in',
        version: 4,
        uid: currentUser.uid,
        email: currentUser.email || '',
        vehicleCount: Array.isArray(storeObj.vehicles) ? storeObj.vehicles.length : 0,
        exportedAt,
        updatedAt: window.firebase.firestore.FieldValue.serverTimestamp(),
        jsonData
      });
      lastCloudMeta = {
        exists: true,
        exportedAt,
        vehicleCount: Array.isArray(storeObj.vehicles) ? storeObj.vehicles.length : 0,
        bytes: jsonData.length,
        email: currentUser.email || ''
      };
      setLastScheduledBackupAt(exportedAt);
      initError = null;
      notify();
      return lastCloudMeta;
    } catch (err) {
      const msg = formatFirebaseError(err);
      initError = msg;
      notify();
      throw new Error(msg);
    }
  }

  async function restoreStore() {
    if (!db || !currentUser) {
      throw new Error('Silakan masuk dengan akun Google terlebih dahulu.');
    }
    try {
      const snap = await backupDocRef(currentUser.uid).get();
      if (!snap.exists) {
        throw new Error('Belum ada data backup di Firebase untuk akun ini.');
      }
      const docData = snap.data() || {};
      if (!docData.jsonData) {
        throw new Error('Format data backup di Firebase tidak valid.');
      }
      const parsed = JSON.parse(docData.jsonData);
      if (!parsed || parsed.app !== 'servis.in' || !parsed.store || !Array.isArray(parsed.store.vehicles) || !parsed.store.vehicles.length) {
        throw new Error('Data JSON di Firebase rusak atau bukan backup Servis.In.');
      }
      lastCloudMeta = {
        exists: true,
        exportedAt: parsed.exportedAt || docData.exportedAt || null,
        vehicleCount: parsed.store.vehicles.length,
        bytes: docData.jsonData.length,
        email: docData.email || currentUser.email || ''
      };
      initError = null;
      notify();
      return parsed;
    } catch (err) {
      const msg = err && err.code ? formatFirebaseError(err) : (err.message || 'Gagal memulihkan data dari Firebase.');
      initError = msg;
      notify();
      throw new Error(msg);
    }
  }

  window.ServisInFirebase = {
    init,
    getState,
    getEffectiveConfig,
    saveCustomConfig,
    clearCustomConfig,
    isConfigured,
    getBackupSchedule,
    setBackupSchedule,
    getAutoSync,
    setAutoSync,
    getNextScheduledBackupAt,
    isScheduledBackupDue,
    signInWithGoogle,
    signUpWithUsername,
    signInWithUsername,
    sendPasswordReset,
    signOut,
    backupStore,
    restoreStore,
    fetchCloudMeta,
    onChange
  };
})();
