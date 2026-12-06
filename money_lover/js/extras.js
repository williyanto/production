/* Fitur Tambahan: Voice NLP, Receipt OCR, CSV Importer, & Cloud/Token Sync */
(function () {
  /* ================= 1. VOICE & INDONESIAN SPOKEN NUMBER PARSER ================= */
  const ONES = {
    nol: 0, kosong: 0, satu: 1, se: 1, dua: 2, tiga: 3, empat: 4,
    lima: 5, enam: 6, tujuh: 7, delapan: 8, sembilan: 9,
  };

  function parseSpokenSegment(words) {
    let total = 0, cur = 0;
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      if (w === 'seratus') cur += 100;
      else if (w === 'seribu') { total += (cur || 1) * 1000; cur = 0; }
      else if (w === 'sejuta') { total += 1000000; cur = 0; }
      else if (w === 'sepuluh') cur += 10;
      else if (w === 'sebelas') cur += 11;
      else if (w === 'setengah') cur += 0.5;
      else if (ONES[w] !== undefined) cur += ONES[w];
      else if (w === 'belas') cur += 10;
      else if (w === 'puluh') cur = (cur || 1) * 10;
      else if (w === 'ratus') cur = (cur || 1) * 100;
      else if (w === 'ribu' || w === 'rb') { total += (cur || 1) * 1000; cur = 0; }
      else if (w === 'juta' || w === 'jt') { total += (cur || 1) * 1000000; cur = 0; }
      else if (/^\d+([.,]\d+)?$/.test(w)) cur += parseFloat(w.replace(',', '.'));
    }
    return Math.round(total + cur);
  }

  function wordsToDigitsID(text) {
    const low = String(text || '').toLowerCase();
    // Cek frasa kata bilangan Bahasa Indonesia
    const numWordRe = /\b((?:nol|kosong|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|seratus|seribu|sejuta|setengah|belas|puluh|ratus|ribu|rb|juta|jt|\d+(?:[.,]\d+)?)(?:\s+(?:nol|kosong|satu|dua|tiga|empat|lima|enam|tujuh|delapan|sembilan|sepuluh|sebelas|seratus|seribu|sejuta|setengah|belas|puluh|ratus|ribu|rb|juta|jt|\d+(?:[.,]\d+)?))*)\b/g;
    let bestAmount = 0;
    let stripped = low;
    const matches = low.match(numWordRe) || [];
    matches.forEach((seg) => {
      const toks = seg.trim().split(/\s+/);
      // Harus mengandung kata angka atau digit
      const val = parseSpokenSegment(toks);
      if (val > bestAmount) {
        bestAmount = val;
        stripped = stripped.replace(seg, ' ').trim();
      }
    });

    // Deteksi dompet
    let walletId = null;
    if (/\b(blu|digital)\b/.test(low)) walletId = 'blu';
    else if (/\bbca\b/.test(low)) walletId = 'bca';
    else if (/\b(cash|tunai|dompet)\b/.test(low)) walletId = 'cash';

    const cleanNote = stripped
      .replace(/\b(pakai|lewat|via|dari|ke|beli|bayar|catat|pengeluaran|pemasukan|rupiah|rp)\b/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    return { amount: bestAmount, walletId, cleanNote };
  }

  function startVoiceRecognition({ onStatus, onResult, onError }) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      if (onError) onError('Browser ini belum mendukung Web Speech API. Ketik manual atau gunakan Chrome/Edge.');
      return null;
    }
    const rec = new SR();
    rec.lang = 'id-ID';
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    let finalTxt = '';
    if (onStatus) onStatus('Mendengarkan… ucapkan transaksi Anda');
    rec.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalTxt += t + ' ';
        else interim += t;
      }
      if (onResult) onResult((finalTxt + interim).trim(), !interim && !!finalTxt);
    };
    rec.onerror = (e) => {
      if (onError) onError('Gagal merekam suara: ' + (e.error || 'tidak diketahui'));
    };
    rec.onend = () => {
      if (finalTxt.trim() && onResult) onResult(finalTxt.trim(), true);
    };
    rec.start();
    return rec;
  }

  /* ================= 2. RECEIPT OCR & PARSER ================= */
  let tesseractLoading = null;
  function loadTesseract() {
    if (window.Tesseract) return Promise.resolve(window.Tesseract);
    if (tesseractLoading) return tesseractLoading;
    tesseractLoading = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
      s.onload = () => resolve(window.Tesseract);
      s.onerror = () => reject(new Error('Gagal memuat mesin OCR (offline atau diblokir)'));
      document.head.appendChild(s);
    });
    return tesseractLoading;
  }

  function parseReceiptText(rawText) {
    const txt = String(rawText || '');
    const lines = txt.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const low = txt.toLowerCase();

    // 1) Deteksi kategori & catatan merchant
    const merchants = [
      ['indomaret', 'indo', 'Indomaret'],
      ['alfamart', 'alfa', 'Alfamart'],
      ['pertamina', 'spbu', 'shell', 'fuel', 'Bensin'],
      ['starbucks', 'kenangan', 'janji jiwa', 'kopi', 'cafe', 'Kafe'],
      ['pln', 'listrik', 'elec', 'Listrik PLN'],
      ['indihome', 'biznet', 'net', 'Internet'],
      ['apotek', 'kimia farma', 'k24', 'health', 'Kesehatan'],
      ['restoran', 'warung', 'mcd', 'kfc', 'hokben', 'resto', 'Restoran'],
      ['shopee', 'shopee', 'Shopee'],
      ['lazada', 'lazada', 'Lazada'],
    ];
    let cat = 'shop', note = lines[0] ? lines[0].slice(0, 40) : 'Struk belanja';
    for (const [kw, cid, label] of merchants) {
      if (low.includes(kw)) { cat = cid; note = label; break; }
    }

    // 2) Cari nominal total (prioritaskan baris TOTAL / GRAND TOTAL / JUMLAH / TAGIHAN)
    const parseNum = (s) => {
      let clean = s.replace(/[^\d.,]/g, '');
      if (!clean) return 0;
      // Format Indonesia 34.500 atau 34.500,00
      if (/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(clean)) {
        clean = clean.replace(/\./g, '').replace(',', '.');
      } else if (/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(clean)) {
        clean = clean.replace(/,/g, '');
      } else {
        clean = clean.replace(/[.,]/g, '');
      }
      return Math.round(parseFloat(clean) || 0);
    };

    let amount = 0;
    for (let i = lines.length - 1; i >= 0; i--) {
      const l = lines[i];
      if (/(grand\s*total|total\s*belanja|total\s*bayar|\btotal\b|jumlah|tagihan)/i.test(l)) {
        const nums = l.match(/(?:rp\.?\s*)?\d[\d.,]{2,}/gi);
        if (nums && nums.length) {
          const v = parseNum(nums[nums.length - 1]);
          if (v >= 500) { amount = v; break; }
        }
      }
    }
    if (!amount) {
      const allNums = (txt.match(/\b\d{1,3}(?:[.,]\d{3})+\b/g) || []).map(parseNum).filter((n) => n >= 500 && n < 1e9);
      if (allNums.length) amount = Math.max(...allNums);
    }

    // 3) Cari tanggal
    let date = null;
    const dm1 = txt.match(/(\d{4})[-/](\d{2})[-/](\d{2})/);
    const dm2 = txt.match(/(\d{2})[-/](\d{2})[-/](\d{4})/);
    if (dm1) date = `${dm1[1]}-${dm1[2]}-${dm1[3]}`;
    else if (dm2) date = `${dm2[3]}-${dm2[2]}-${dm2[1]}`;

    return { amount, cat, note, date, rawText: txt };
  }

  async function scanReceiptImage(dataUrl, onProgress, fallbackText = '') {
    try {
      if (onProgress) onProgress('Memuat mesin OCR…', 15);
      const T = await Promise.race([
        loadTesseract(),
        new Promise((_, rej) => setTimeout(() => rej(new Error('Timeout memuat OCR')), 8000)),
      ]);
      if (onProgress) onProgress('Membaca teks struk…', 40);
      const res = await T.recognize(dataUrl, 'ind+eng', {
        logger: (m) => {
          if (m.status === 'recognizing text' && onProgress) {
            onProgress('Memindai nominal & toko…', 40 + Math.round((m.progress || 0) * 55));
          }
        },
      });
      const parsed = parseReceiptText(res?.data?.text || fallbackText);
      if (!parsed.amount && fallbackText) return parseReceiptText(fallbackText);
      return parsed;
    } catch (err) {
      if (fallbackText) return parseReceiptText(fallbackText);
      throw err;
    }
  }

  function generateSampleReceiptDataUrl() {
    const fallbackText = [
      'INDOMARET POINT',
      'JL. SUDIRMAN NO. 45',
      '07/12/2026 11:20',
      'KOPI SUSU GULA AREN   18.000',
      'ROTI GANDUM           16.500',
      'TOTAL               Rp 34.500',
      'TUNAI               Rp 50.000',
      'KEMBALI             Rp 15.500',
    ].join('\n');
    try {
      const c = document.createElement('canvas');
      c.width = 420; c.height = 360;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = '#111111';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('INDOMARET POINT', 110, 44);
      ctx.font = '15px monospace';
      fallbackText.split('\n').slice(1).forEach((line, idx) => {
        ctx.font = line.startsWith('TOTAL') ? 'bold 17px monospace' : '15px monospace';
        ctx.fillText(line, 28, 86 + idx * 34);
      });
      return { dataUrl: c.toDataURL('image/png'), fallbackText };
    } catch (_) {
      return { dataUrl: '', fallbackText };
    }
  }

  /* ================= 3. CSV / MUTASI BANK PARSER ================= */
  function splitCsvLine(line, sep) {
    const out = [];
    let cur = '', inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
        else inQ = !inQ;
      } else if (ch === sep && !inQ) {
        out.push(cur.trim()); cur = '';
      } else cur += ch;
    }
    out.push(cur.trim());
    return out;
  }

  function normDate(s) {
    s = String(s || '').trim();
    let m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
    if (m) return `${m[1]}-${String(m[2]).padStart(2, '0')}-${String(m[3]).padStart(2, '0')}`;
    m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
    if (m) return `${m[3]}-${String(m[2]).padStart(2, '0')}-${String(m[1]).padStart(2, '0')}`;
    return null;
  }

  function parseCSV(text) {
    const clean = String(text || '').replace(/^\uFEFF/, '');
    const lines = clean.split(/\r?\n/).filter((l) => l.trim());
    if (lines.length < 2) return [];
    const sep = (lines[0].match(/;/g) || []).length > (lines[0].match(/,/g) || []).length ? ';' : ',';
    const headers = splitCsvLine(lines[0], sep).map((h) => h.toLowerCase());

    const idxOf = (kws) => headers.findIndex((h) => kws.some((k) => h.includes(k)));
    const iDate = idxOf(['tanggal', 'date', 'tgl', 'waktu']);
    const iCat = idxOf(['kategori', 'category']);
    const iType = idxOf(['jenis', 'type', 'dk', 'db/cr', 'mutasi']);
    const iAmt = idxOf(['jumlah', 'amount', 'nominal', 'nilai', 'total']);
    const iWal = idxOf(['dompet', 'wallet', 'rekening', 'akun']);
    const iNote = idxOf(['catatan', 'keterangan', 'uraian', 'deskripsi', 'description', 'note', 'memo']);
    const iEx = idxOf(['dikecualikan', 'exclude']);

    const rows = [];
    for (let r = 1; r < lines.length; r++) {
      const cols = splitCsvLine(lines[r], sep);
      const date = normDate(cols[iDate >= 0 ? iDate : 0]);
      if (!date) continue;
      const rawAmt = String(cols[iAmt >= 0 ? iAmt : 1] || '0').replace(/[^\d.,-]/g, '');
      let numStr = rawAmt;
      if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(numStr)) numStr = numStr.replace(/\./g, '').replace(',', '.');
      else numStr = numStr.replace(/,/g, '');
      const signedVal = parseFloat(numStr) || 0;
      const amount = Math.abs(signedVal);
      if (amount <= 0) continue;

      const typeTxt = (cols[iType] || '').toLowerCase();
      let kind = signedVal > 0 ? 'income' : 'expense';
      if (typeTxt.includes('pemasukan') || typeTxt.includes('income') || typeTxt === 'cr' || typeTxt.includes('kredit')) kind = 'income';
      else if (typeTxt.includes('pengeluaran') || typeTxt.includes('expense') || typeTxt === 'db' || typeTxt.includes('debit')) kind = 'expense';

      rows.push({
        date,
        categoryName: cols[iCat] || '',
        kind,
        amount,
        walletName: cols[iWal] || '',
        note: cols[iNote] || '',
        exclude: /^(ya|yes|true|1)$/i.test(cols[iEx] || ''),
      });
    }
    return rows;
  }

  /* ================= 4. CLOUD & PORTABLE SYNC TOKEN ================= */
  function toB64(str) {
    if (typeof TextEncoder !== 'undefined' && typeof btoa !== 'undefined') {
      const bytes = new TextEncoder().encode(str);
      let bin = '';
      bytes.forEach((b) => { bin += String.fromCharCode(b); });
      return btoa(bin);
    }
    return Buffer.from(str, 'utf8').toString('base64');
  }

  function fromB64(b64) {
    if (typeof TextDecoder !== 'undefined' && typeof atob !== 'undefined') {
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder().decode(bytes);
    }
    return Buffer.from(b64, 'base64').toString('utf8');
  }

  function stripHeavyForSync(data) {
    const copy = JSON.parse(JSON.stringify(data));
    copy.transactions = (copy.transactions || []).map((t) => {
      if (t.photo && t.photo.length > 50000) {
        const { photo, ...rest } = t;
        return rest;
      }
      return t;
    });
    return copy;
  }

  function encodeSyncToken(data) {
    const payload = stripHeavyForSync(data);
    return 'MLSYNC1:' + toB64(JSON.stringify(payload));
  }

  function decodeSyncToken(token) {
    const raw = String(token || '').trim();
    if (!raw.startsWith('MLSYNC1:')) throw new Error('Kode sinkronisasi harus diawali MLSYNC1:');
    const json = fromB64(raw.slice(8));
    const parsed = JSON.parse(json);
    if (!Array.isArray(parsed.wallets) || !Array.isArray(parsed.transactions)) {
      throw new Error('Struktur data tidak valid');
    }
    return parsed;
  }

  async function cloudPush(cfg, data) {
    if (!cfg || !cfg.url) throw new Error('Masukkan URL endpoint cloud terlebih dahulu');
    const headers = { 'Content-Type': 'application/json' };
    if (cfg.apiKey) {
      headers['X-Master-Key'] = cfg.apiKey;
      headers['Authorization'] = `Bearer ${cfg.apiKey}`;
      headers['apikey'] = cfg.apiKey;
    }
    const res = await fetch(cfg.url, {
      method: 'PUT',
      headers,
      body: JSON.stringify(stripHeavyForSync(data)),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json().catch(() => ({ ok: true }));
  }

  async function cloudPull(cfg) {
    if (!cfg || !cfg.url) throw new Error('Masukkan URL endpoint cloud terlebih dahulu');
    const headers = {};
    if (cfg.apiKey) {
      headers['X-Master-Key'] = cfg.apiKey;
      headers['Authorization'] = `Bearer ${cfg.apiKey}`;
      headers['apikey'] = cfg.apiKey;
    }
    const res = await fetch(cfg.url, { method: 'GET', headers });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const body = await res.json();
    const candidate = body?.record || body?.data || body;
    if (!Array.isArray(candidate?.wallets) || !Array.isArray(candidate?.transactions)) {
      throw new Error('Respon server bukan format data Money Lover');
    }
    return candidate;
  }

  window.Extras = {
    wordsToDigitsID,
    startVoiceRecognition,
    parseReceiptText,
    scanReceiptImage,
    generateSampleReceiptDataUrl,
    parseCSV,
    encodeSyncToken,
    decodeSyncToken,
    cloudPush,
    cloudPull,
  };
})();
