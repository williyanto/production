/*!
 * kalkulator_common.js
 * Logika bersama untuk semua halaman Kalkulator Hambatan Kabel
 * (IEC 60228, ICEA S-95-658, AS/NZS 1125, SPLN 41-8, BS EN 50288-7).
 *
 * Isi modul:
 *   - Utilitas angka (parse koma/titik, sanitasi input, format)
 *   - Satuan pembacaan alat (µΩ, mΩ, Ω) + konversi ke mΩ
 *   - Faktor koreksi suhu (tabel standar / rumus (c + Tref) / (c + T))
 *   - Margin terhadap spesifikasi (batas maks / batas min)
 *   - Panel "Margin" (dibuat otomatis via JS)
 *   - Tema gelap/terang
 *   - buatKalkulatorKonduktor(): mesin kalkulator untuk halaman IEC, ICEA, AS/NZS, SPLN
 *
 * Halaman cukup memuat data (tabel koreksi & spesifikasi) lalu memanggil
 * KalkulatorHambatan.buatKalkulatorKonduktor({...}).
 */
(function (global) {
    'use strict';

    // ------------------------------------------------------------------
    // 1. Utilitas angka
    // ------------------------------------------------------------------

    /** Parse angka yang mungkin memakai koma desimal ("0,153" → 0.153). */
    function parseAngka(nilai) {
        if (nilai === null || nilai === undefined) return NaN;
        return parseFloat(String(nilai).trim().replace(',', '.'));
    }

    /** Handler 'input': ubah koma → titik, buang karakter non-angka, sisakan satu titik. */
    function sanitasiInputAngka(event) {
        let val = event.target.value.replace(/,/g, '.');
        const parts = val.split('.');
        if (parts.length > 2) val = parts[0] + '.' + parts.slice(1).join('');
        event.target.value = val.replace(/[^0-9.]/g, '');
    }

    /** Pasang sanitasi angka ke sekumpulan input. */
    function pasangValidasiAngka(inputs) {
        inputs.forEach(el => el && el.addEventListener('input', sanitasiInputAngka));
    }

    /**
     * Format angka untuk ditampilkan.
     * - desimal (number): pakai toFixed(desimal)
     * - tanpa desimal: maksimal 10 digit signifikan, nol di belakang dibuang
     */
    function fmt(n, desimal) {
        if (typeof n !== 'number' || !isFinite(n)) return '-';
        if (typeof desimal === 'number') return n.toFixed(desimal);
        return String(Number(n.toPrecision(10)));
    }

    // ------------------------------------------------------------------
    // 2. Satuan pembacaan alat (urutan: µΩ, mΩ, Ω — default mΩ)
    //    Semua dinormalisasi ke mili-ohm (mΩ):
    //      1 µΩ = 0,001 mΩ | 1 mΩ = 1 mΩ | 1 Ω = 1000 mΩ
    //    Karena 1 mΩ/m = 1 Ω/km, R (Ω/km) = (R_mΩ / panjang_m) × kt
    // ------------------------------------------------------------------

    const SATUAN_PEMBACAAN = {
        uohm: { simbol: 'µΩ', placeholder: 'mikro ohm' },
        mohm: { simbol: 'mΩ', placeholder: 'mili ohm' },
        ohm:  { simbol: 'Ω',  placeholder: 'ohm' }
    };
    const URUTAN_SATUAN = ['uohm', 'mohm', 'ohm'];
    const SATUAN_DEFAULT = 'mohm';

    /** Konversi nilai pembacaan ke mΩ. */
    function konversiKeMiliOhm(nilai, satuan) {
        if (satuan === 'uohm') return nilai / 1000;  // µΩ → mΩ
        if (satuan === 'ohm') return nilai * 1000;   // Ω  → mΩ
        return nilai;                                // mΩ
    }

    // ------------------------------------------------------------------
    // 3. Faktor koreksi suhu
    // ------------------------------------------------------------------

    /**
     * Hitung faktor koreksi suhu.
     * @param {object} o
     *   suhu     : number (°C)
     *   tabel    : object { "28.0": "0.969", ... } atau { "28": "0.969" }
     *   kunci    : 'desimal1' (kunci "28.0") | 'bulat' (kunci "28", hanya suhu bulat)
     *   c        : konstanta material (234.5 tembaga, 228 aluminium)
     *   suhuRef  : suhu referensi standar (20 atau 25)
     * @returns {{nilai:string, angka:number, sumber:'tabel'|'rumus', teks:string}|null}
     */
    function hitungFaktorKoreksi(o) {
        const t = o.suhu;
        if (typeof t !== 'number' || isNaN(t)) return null;

        let key = null;
        if (o.kunci === 'bulat') key = Number.isInteger(t) ? String(t) : null;
        else key = t.toFixed(1);

        if (key !== null && o.tabel && o.tabel[key]) {
            const nilai = o.tabel[key];
            return {
                nilai, angka: parseAngka(nilai), sumber: 'tabel',
                teks: `Tabel standar @ ${fmt(t)} °C → kt = ${nilai}`
            };
        }

        const faktor = (o.c + o.suhuRef) / (o.c + t);
        if (!(faktor > 0)) return null;
        const nilai = faktor.toFixed(4);
        return {
            nilai, angka: parseFloat(nilai), sumber: 'rumus',
            teks: `kt = (${fmt(o.c)} + ${fmt(o.suhuRef)}) ÷ (${fmt(o.c)} + ${fmt(t)}) = ${nilai}`
        };
    }

    // ------------------------------------------------------------------
    // 4. Margin terhadap spesifikasi
    // ------------------------------------------------------------------

    /**
     * @param {number} hasil
     * @param {number} batas
     * @param {'maks'|'min'} jenis  'maks' → lulus jika hasil ≤ batas; 'min' → lulus jika hasil ≥ batas
     * @returns {{lulus:boolean, selisih:number, persen:number, rasio:number, jenis:string}|null}
     *   selisih : |batas − hasil|
     *   persen  : selisih relatif terhadap batas (%), selalu positif
     *   rasio   : hasil / batas
     */
    function hitungMargin(hasil, batas, jenis) {
        if (!isFinite(hasil) || !isFinite(batas) || batas <= 0) return null;
        jenis = jenis || 'maks';
        const lulus = jenis === 'min' ? hasil >= batas : hasil <= batas;
        const selisih = Math.abs(batas - hasil);
        return { lulus, selisih, persen: (selisih / batas) * 100, rasio: hasil / batas, jenis };
    }

    /** Teks margin singkat, contoh: "Margin 8.17% (Δ 0.0125 Ω/km)". */
    function teksMargin(m, satuan, desimal) {
        if (!m) return '';
        const d = fmt(m.selisih, desimal);
        const p = m.persen.toFixed(2);
        const sat = satuan ? ` ${satuan}` : '';
        if (m.jenis === 'min') {
            return m.lulus
                ? `Margin +${p}% (Δ ${d}${sat})`
                : `Kurang ${p}% (Δ ${d}${sat})`;
        }
        return m.lulus
            ? `Margin ${p}% (Δ ${d}${sat})`
            : `Lebih ${p}% (Δ ${d}${sat})`;
    }

    /** Teks margin sangat singkat untuk kotak kecil, contoh "−8.2%" / "+3.1%". */
    function teksMarginRingkas(m) {
        if (!m) return '';
        const p = m.persen.toFixed(1);
        if (m.jenis === 'min') return m.lulus ? `+${p}% di atas min` : `−${p}% di bawah min`;
        return m.lulus ? `${p}% di bawah maks` : `${p}% di atas maks`;
    }

    // ------------------------------------------------------------------
    // 5. Panel UI: Margin (dibuat via JS)
    // ------------------------------------------------------------------

    /**
     * Panel margin (bar + teks) disisipkan sebelum elemen `sebelum` di dalam `wadah`.
     */
    function buatPanelMargin(wadah, sebelum) {
        const el = document.createElement('div');
        el.id = 'marginHasil';
        el.className = 'w-full mt-0.5 hidden';
        el.innerHTML =
            '<div class="relative h-1 w-full rounded-full bg-slate-200/80 dark:bg-slate-700/60 overflow-hidden">' +
            '<div data-bar class="h-full rounded-full transition-all duration-300" style="width:0%"></div>' +
            '</div>' +
            '<p data-teks class="text-[8.5px] sm:text-[9px] font-medium mt-0.5 leading-tight text-slate-500 dark:text-slate-400 truncate"></p>';
        wadah.insertBefore(el, sebelum || null);
        const bar = el.querySelector('[data-bar]');
        const teks = el.querySelector('[data-teks]');

        return {
            elemen: el,
            tampilkan(m, satuan, desimal) {
                if (!m) { this.sembunyikan(); return; }
                // Bar: persentase hasil terhadap batas (maks 100%)
                const lebar = Math.max(0, Math.min(m.rasio, 1)) * 100;
                bar.style.width = lebar.toFixed(1) + '%';
                bar.className = 'h-full rounded-full transition-all duration-300 ' +
                    (m.lulus ? 'bg-emerald-500 dark:bg-emerald-400' : 'bg-rose-500 dark:bg-rose-400');
                teks.textContent = `${teksMargin(m, satuan, desimal)} · ${(m.rasio * 100).toFixed(1)}% batas`;
                teks.className = 'text-[8.5px] sm:text-[9px] font-medium mt-0.5 leading-tight text-slate-500 dark:text-slate-400 truncate';
                el.classList.remove('hidden');
            },
            sembunyikan() {
                el.classList.add('hidden');
                teks.textContent = '';
                bar.style.width = '0%';
            }
        };
    }

    // ------------------------------------------------------------------
    // 6. Penyimpanan state per tab (agar input tidak hilang saat pindah tab)
    // ------------------------------------------------------------------

    function kunciStateTab(namaTab) {
        if (namaTab) return 'kalkulator_state:' + namaTab;
        const path = (global.location && global.location.pathname) ? global.location.pathname : '';
        const file = path.split('/').pop() || 'default';
        return 'kalkulator_state:' + file.replace(/(?:_final)?_v\d+\.html$/i, '');
    }

    function simpanState(kunci, data) {
        try { global.localStorage.setItem(kunci, JSON.stringify(data)); } catch (e) {}
    }

    function muatState(kunci) {
        try {
            const raw = global.localStorage.getItem(kunci);
            return raw ? JSON.parse(raw) : null;
        } catch (e) { return null; }
    }

    function hapusState(kunci) {
        try { global.localStorage.removeItem(kunci); } catch (e) {}
    }

    // ------------------------------------------------------------------
    // 7. Tema gelap/terang & navigasi Tab cepat antar kolom input
    // ------------------------------------------------------------------

    let navigasiTabTerpasang = false;
    function pasangNavigasiTabCepat() {
        if (navigasiTabTerpasang || typeof document === 'undefined') return;
        navigasiTabTerpasang = true;
        const tipeTeks = new Set(['text', 'number', 'search', 'email', 'tel', 'url', '']);
        const bolehFokus = (el) => {
            if (!el || el.disabled || el.readOnly) return false;
            if (el.tagName === 'INPUT') {
                const t = (el.type || 'text').toLowerCase();
                if (!tipeTeks.has(t)) return false;
            } else if (el.tagName !== 'SELECT') {
                return false;
            }
            return el.offsetParent !== null;
        };
        document.addEventListener('keydown', (e) => {
            const isTab = e.key === 'Tab';
            const isEnter = e.key === 'Enter' && e.target && e.target.tagName === 'INPUT';
            if ((!isTab && !isEnter) || e.ctrlKey || e.altKey || e.metaKey || e.defaultPrevented) return;
            if (!bolehFokus(e.target)) return;
            const daftar = [...document.querySelectorAll('input, select')].filter(bolehFokus);
            const idx = daftar.indexOf(e.target);
            if (idx === -1) return;
            const nextIdx = (isTab && e.shiftKey) ? idx - 1 : idx + 1;
            if (nextIdx >= 0 && nextIdx < daftar.length) {
                e.preventDefault();
                daftar[nextIdx].focus();
                if (typeof daftar[nextIdx].select === 'function') daftar[nextIdx].select();
            } else if (isEnter) {
                e.preventDefault();
                e.target.blur();
            }
        });
        document.querySelectorAll('input[type="text"], input[type="number"], input:not([type])').forEach(inp => {
            if (!inp.readOnly && !inp.disabled && !inp.hasAttribute('enterkeyhint')) {
                inp.setAttribute('enterkeyhint', 'next');
            }
        });
    }

    function initTema() {
        pasangNavigasiTabCepat();
        const btn = document.getElementById('theme-toggle');
        const ikonGelap = document.getElementById('theme-toggle-dark-icon');
        const ikonTerang = document.getElementById('theme-toggle-light-icon');
        if (!btn || !ikonGelap || !ikonTerang) return;

        const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        const gelap = localStorage.getItem('color-theme') === 'dark' || (!('color-theme' in localStorage) && prefersDark);

        document.documentElement.classList.toggle('dark', gelap);
        ikonTerang.classList.toggle('hidden', !gelap);
        ikonGelap.classList.toggle('hidden', gelap);

        btn.addEventListener('click', () => {
            const jadiGelap = !document.documentElement.classList.contains('dark');
            document.documentElement.classList.toggle('dark', jadiGelap);
            localStorage.setItem('color-theme', jadiGelap ? 'dark' : 'light');
            ikonTerang.classList.toggle('hidden', !jadiGelap);
            ikonGelap.classList.toggle('hidden', jadiGelap);
        });
    }

    // ------------------------------------------------------------------
    // 7. Kelas Tailwind yang dipakai bersama (berdasarkan warna aksen)
    // ------------------------------------------------------------------

    function kelasTema(a) {
        const kartuDasar = 'transition-all duration-300 rounded-2xl px-3.5 py-2 sm:px-4 sm:py-2.5 text-center relative overflow-hidden my-0.5 flex flex-col justify-between items-center flex-1 min-h-fit';
        const ikonPath = {
            lulus: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
            gagal: 'M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z',
            panjang: 'M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1'
        };
        const ikon = (warna, path) =>
            `<svg class="w-5 h-5 ${warna} mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="${path}" /></svg>`;

        return {
            modeAktif: `flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all duration-200 bg-white dark:bg-slate-700 text-${a}-600 dark:text-${a}-300 shadow-sm border border-slate-200/50 dark:border-slate-600/30`,
            modeNonaktif: 'flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all duration-200 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200',
            satuanAktif: `px-1.5 py-0.5 rounded-md text-[9px] font-extrabold transition-all duration-150 bg-white dark:bg-slate-700 text-${a}-600 dark:text-${a}-300 shadow-sm border border-slate-200/50 dark:border-slate-600/30 leading-none`,
            satuanNonaktif: 'px-1.5 py-0.5 rounded-md text-[9px] font-extrabold transition-all duration-150 text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 leading-none',
            hasilLulus: ['text-green-500'],
            hasilGagal: ['text-red-500'],
            hasilEstimasi: [`text-${a}-600`, `dark:text-${a}-400`],
            hasilNetral: ['text-slate-700', 'dark:text-slate-200'],
            pesanLulus: ['text-green-600', 'dark:text-green-400'],
            pesanGagal: ['text-rose-600', 'dark:text-rose-400'],
            pesanEstimasi: [`text-${a}-600`, `dark:text-${a}-300`],
            pesanNetral: ['text-slate-500', 'dark:text-slate-400'],
            pesanDasar: 'text-center text-[11px] sm:text-xs font-bold leading-snug min-h-0 transition-colors duration-300 mt-0.5',
            kartu: {
                netral: `${kartuDasar} bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700/50`,
                lulus: `${kartuDasar} bg-emerald-500/10 dark:bg-emerald-950/20 border border-emerald-500/30 dark:border-emerald-500/25 shadow-lg shadow-emerald-100/30 dark:shadow-none`,
                gagal: `${kartuDasar} bg-rose-500/10 dark:bg-rose-950/20 border border-rose-500/30 dark:border-rose-500/25 shadow-lg shadow-rose-100/30 dark:shadow-none`,
                estimasi: `${kartuDasar} bg-${a}-500/10 dark:bg-${a}-950/20 border border-${a}-500/30 dark:border-${a}-500/25 shadow-lg shadow-${a}-100/30 dark:shadow-none`
            },
            ikon: {
                lulus: ikon('text-green-500 dark:text-green-400', ikonPath.lulus),
                gagal: ikon('text-rose-500 dark:text-rose-400', ikonPath.gagal),
                estimasi: ikon(`text-${a}-500 dark:text-${a}-400`, ikonPath.panjang)
            }
        };
    }

    // ------------------------------------------------------------------
    // 8. Mesin kalkulator konduktor (IEC, ICEA, AS/NZS, SPLN)
    // ------------------------------------------------------------------

    const SPEK_KOSONG = ['', '-', '~', 'n/a'];
    const FEET_KE_METER = 0.3048;

    /**
     * @param {object} cfg
     *   aksen            : warna Tailwind ('emerald' | 'blue' | 'purple' | 'orange' ...)
     *   suhuReferensi    : 20 (default) atau 25 (ICEA)
     *   tabelKoreksi     : { KONDUKTOR: { kunciSuhu: "faktor" } }
     *   kunciSuhu        : 'desimal1' (default) | 'bulat'
     *   konstantaC       : function(konduktor) → number (default: AL = 228, lainnya 234.5)
     *   ambilSpek        : function(konduktor, penampang) → string spek maks (boleh "-", "~", "n/a")
     *   isiPenampang     : function(konduktor, selectEl) (opsional, untuk opsi penampang dinamis)
     *   onSpekBerubah    : function(konduktor, penampang) (opsional, info tambahan)
     *   pesanSpekTidakBerlaku : string (opsional)
     *   basisPanjang     : 'm' (default, hasil Ω/km) | 'ft' (ICEA, hasil Ω/kft + toggle ft/m)
     */
    function buatKalkulatorKonduktor(cfg) {
        const $ = id => document.getElementById(id);
        const K = kelasTema(cfg.aksen || 'slate');
        const suhuRef = cfg.suhuReferensi || 20;
        const konstantaC = cfg.konstantaC || (k => (k === 'AL' ? 228 : 234.5));
        const imperial = cfg.basisPanjang === 'ft';
        const pesanSpekTidakBerlaku = cfg.pesanSpekTidakBerlaku || 'Spesifikasi maksimum tidak dispesifikasikan untuk ukuran ini.';

        const el = {
            pembacaan: $('pembacaanAlat'), panjang: $('panjang'), suhu: $('suhu'),
            faktorKoreksi: $('faktorKoreksi'), konduktor: $('konduktor'), penampang: $('penampang'),
            spekMax: $('spekMax'), hasil: $('hasilKalkulasi'), pesan: $('pesanHasil'),
            hapusBtn: $('hapusBtn'), labelPembacaan: $('labelPembacaan'), badgeSatuan: $('badgeSatuan'),
            modeHambatanBtn: $('modeHambatanBtn'), modePanjangBtn: $('modePanjangBtn'),
            labelPanjang: $('labelPanjang'), badgePanjang: $('badgePanjang'),
            resultTitle: $('resultTitle'), resultUnit: $('resultUnit'),
            kartu: $('resultCard'), statusIcon: $('statusIcon'),
            satuanBtn: { uohm: $('satuanUohmBtn'), mohm: $('satuanMohmBtn'), ohm: $('satuanOhmBtn') },
            feetBtn: $('satuanFeetBtn'), meterBtn: $('satuanMeterBtn'),
            konversiPanjangInfo: $('konversiPanjangInfo'), konversiPanjangText: $('konversiPanjangText')
        };

        const satuanHasil = imperial
            ? { simbol: 'Ω/kft', label: 'Ohm / Kilo-Feet (Ω/kfeet)', satuanPanjang: 'ft' }
            : { simbol: 'Ω/km', label: 'Ohm / Kilometer (Ω/km)', satuanPanjang: 'm' };

        const state = {
            mode: 'hambatan',
            satuan: SATUAN_DEFAULT,
            satuanPanjang: imperial ? 'feet' : 'meter'  // hanya relevan untuk ICEA
        };

        const panelMargin = buatPanelMargin(el.kartu, el.pesan);

        // ---------- helper tampilan ----------
        const semuaKelasHasil = [].concat(K.hasilLulus, K.hasilGagal, K.hasilEstimasi, K.hasilNetral);

        function setHasil(nilai, kelas) {
            el.hasil.classList.remove(...semuaKelasHasil);
            if ('value' in el.hasil) {
                el.hasil.value = nilai;
            } else {
                el.hasil.textContent = nilai || '---';
            }
            el.hasil.classList.add(...kelas);
        }

        function setPesan(teks, kelas) {
            el.pesan.className = K.pesanDasar;
            el.pesan.innerText = teks || '';
            if (kelas) el.pesan.classList.add(...kelas);
        }

        function setKartu(status) {
            el.kartu.className = K.kartu[status] || K.kartu.netral;
            if (K.ikon[status]) {
                el.statusIcon.innerHTML = K.ikon[status];
                el.statusIcon.classList.remove('hidden');
            } else {
                el.statusIcon.innerHTML = '';
                el.statusIcon.classList.add('hidden');
            }
        }

        function kosongkanHasil() {
            setHasil('', K.hasilNetral);
            setKartu('netral');
            panelMargin.sembunyikan();
        }

        function spekValid(raw) {
            return !SPEK_KOSONG.includes(String(raw).trim());
        }

        // ---------- satuan pembacaan ----------
        function setSatuan(satuan) {
            if (!SATUAN_PEMBACAAN[satuan]) satuan = SATUAN_DEFAULT;
            state.satuan = satuan;
            URUTAN_SATUAN.forEach(k => {
                if (el.satuanBtn[k]) el.satuanBtn[k].className = (k === satuan) ? K.satuanAktif : K.satuanNonaktif;
            });
            const s = SATUAN_PEMBACAAN[satuan];
            el.labelPembacaan.innerHTML = `PEMBACAAN<span class="hidden sm:inline"> (${s.simbol})</span>`;
            el.pembacaan.placeholder = s.placeholder;
            if (el.badgeSatuan) el.badgeSatuan.innerText = s.simbol;
            hitung();
        }

        // ---------- satuan panjang (ICEA: feet / meter) ----------
        function terapkanLabelPanjang() {
            if (state.mode === 'panjang') {
                el.labelPanjang.innerText = `ACUAN (${satuanHasil.simbol})`;
                el.panjang.placeholder = `${satuanHasil.simbol} (Spek)`;
                if (el.badgePanjang) el.badgePanjang.innerText = satuanHasil.simbol;
                el.resultUnit.innerText = (imperial && state.satuanPanjang === 'feet') ? 'Feet (ft)' : 'Meter (m)';
            } else {
                const pakaiFeet = imperial && state.satuanPanjang === 'feet';
                el.labelPanjang.innerText = pakaiFeet ? 'PANJANG (ft)' : 'PANJANG (m)';
                el.panjang.placeholder = pakaiFeet ? 'feet' : 'meter';
                if (el.badgePanjang) el.badgePanjang.innerText = pakaiFeet ? 'ft' : 'm';
                el.resultUnit.innerText = satuanHasil.label;
            }
        }

        function setSatuanPanjang(sp) {
            if (!imperial) return;
            state.satuanPanjang = sp === 'meter' ? 'meter' : 'feet';
            if (el.feetBtn) el.feetBtn.className = state.satuanPanjang === 'feet' ? K.satuanAktif : K.satuanNonaktif;
            if (el.meterBtn) el.meterBtn.className = state.satuanPanjang === 'meter' ? K.satuanAktif : K.satuanNonaktif;
            terapkanLabelPanjang();
            hitung();
        }

        // ---------- mode ----------
        function isiAcuanDariSpek() {
            el.panjang.value = spekValid(el.spekMax.value) ? el.spekMax.value : '';
        }

        function setMode(mode) {
            state.mode = mode === 'panjang' ? 'panjang' : 'hambatan';
            const estimasi = state.mode === 'panjang';
            el.modeHambatanBtn.className = estimasi ? K.modeNonaktif : K.modeAktif;
            el.modePanjangBtn.className = estimasi ? K.modeAktif : K.modeNonaktif;
            el.resultTitle.innerText = estimasi ? 'Estimasi Panjang Kabel' : 'Hasil Kalkulasi';
            if (estimasi) isiAcuanDariSpek();
            else el.panjang.value = '';
            terapkanLabelPanjang();
            hitung();
        }

        // ---------- faktor koreksi ----------
        function updateFaktorKoreksi() {
            const suhu = parseAngka(el.suhu.value);
            const konduktor = el.konduktor.value;
            const kt = hitungFaktorKoreksi({
                suhu,
                tabel: cfg.tabelKoreksi ? cfg.tabelKoreksi[konduktor] : null,
                kunci: cfg.kunciSuhu || 'desimal1',
                c: konstantaC(konduktor),
                suhuRef
            });
            el.faktorKoreksi.value = kt ? kt.nilai : '';
            hitung();
        }

        // ---------- spesifikasi ----------
        function updateSpek() {
            const konduktor = el.konduktor.value;
            const penampang = el.penampang.value;
            const spek = cfg.ambilSpek(konduktor, penampang);
            el.spekMax.value = (spek === undefined || spek === null) ? '' : spek;
            if (typeof cfg.onSpekBerubah === 'function') cfg.onSpekBerubah(konduktor, penampang);
            if (state.mode === 'panjang') isiAcuanDariSpek();
            hitung();
        }

        function updatePenampang() {
            if (typeof cfg.isiPenampang === 'function') cfg.isiPenampang(el.konduktor.value, el.penampang);
        }

        // ---------- inti perhitungan ----------
        function hitung() {
            setPesan('');
            const nilaiBaca = parseAngka(el.pembacaan.value);
            const pembacaan = isNaN(nilaiBaca) ? NaN : konversiKeMiliOhm(nilaiBaca, state.satuan);
            const koreksi = parseAngka(el.faktorKoreksi.value);
            const inputDasarValid = !isNaN(pembacaan) && pembacaan > 0 && !isNaN(koreksi);

            if (el.konversiPanjangInfo) el.konversiPanjangInfo.classList.add('hidden');

            // ===== Mode Estimasi Panjang =====
            if (state.mode === 'panjang') {
                const acuan = parseAngka(el.panjang.value);
                if (!(inputDasarValid && !isNaN(acuan) && acuan > 0)) { kosongkanHasil(); return; }

                // L = (R_mΩ × kt) ÷ acuan   → meter (acuan Ω/km) atau feet (acuan Ω/kft)
                const estimasi = (pembacaan * koreksi) / acuan;

                if (imperial) {
                    const meter = estimasi * FEET_KE_METER;
                    if (state.satuanPanjang === 'meter') {
                        setHasil(meter.toFixed(2), K.hasilEstimasi);
                        setPesan(`Setara dengan ${estimasi.toFixed(2)} Feet (${(meter / 1000).toFixed(3)} km).`, K.pesanEstimasi);
                    } else {
                        setHasil(estimasi.toFixed(2), K.hasilEstimasi);
                        setPesan(`Setara dengan ${meter.toFixed(2)} Meter (${(meter / 1000).toFixed(3)} km).`, K.pesanEstimasi);
                    }
                } else {
                    setHasil(estimasi.toFixed(2), K.hasilEstimasi);
                    setPesan(estimasi >= 1000
                        ? `Setara dengan ${(estimasi / 1000).toFixed(3)} Kilometer (km).`
                        : `Kalkulasi panjang dari acuan ${fmt(acuan)} ${satuanHasil.simbol} pada ${suhuRef}°C.`, K.pesanEstimasi);
                }

                setKartu('estimasi');
                panelMargin.sembunyikan();
                return;
            }

            // ===== Mode Hitung Hambatan =====
            const panjangInput = parseAngka(el.panjang.value);
            let panjang = NaN;            // dalam satuan basis (m, atau ft untuk ICEA)

            if (!isNaN(panjangInput) && panjangInput > 0) {
                if (imperial && state.satuanPanjang === 'meter') {
                    panjang = panjangInput / FEET_KE_METER;
                    if (el.konversiPanjangInfo && el.konversiPanjangText) {
                        el.konversiPanjangText.innerText = `${panjangInput} m = ${panjang.toFixed(2)} ft`;
                        el.konversiPanjangInfo.classList.remove('hidden');
                    }
                } else {
                    panjang = panjangInput;
                    if (imperial && el.konversiPanjangInfo && el.konversiPanjangText) {
                        el.konversiPanjangText.innerText = `${panjangInput} ft = ${(panjangInput * FEET_KE_METER).toFixed(2)} m`;
                        el.konversiPanjangInfo.classList.remove('hidden');
                    }
                }
            }

            if (!(inputDasarValid && !isNaN(panjang) && panjang > 0)) { kosongkanHasil(); return; }

            // R = (R_mΩ ÷ panjang) × kt   → Ω/km (panjang m) atau Ω/kft (panjang ft)
            const hasil = (pembacaan / panjang) * koreksi;
            const spekRaw = String(el.spekMax.value).trim();
            const spek = parseAngka(spekRaw);
            const margin = hitungMargin(hasil, spek, 'maks');

            if (margin) {
                setHasil(hasil.toFixed(4), margin.lulus ? K.hasilLulus : K.hasilGagal);
                setPesan(margin.lulus ? 'Hasil pengujian memenuhi spesifikasi standar.' : 'Hasil pengujian tidak memenuhi spesifikasi standar.',
                    margin.lulus ? K.pesanLulus : K.pesanGagal);
                setKartu(margin.lulus ? 'lulus' : 'gagal');
                panelMargin.tampilkan(margin, satuanHasil.simbol, 4);
            } else {
                setHasil(hasil.toFixed(4), K.hasilNetral);
                setKartu('netral');
                panelMargin.sembunyikan();
                if (spekRaw && !spekValid(spekRaw)) setPesan(pesanSpekTidakBerlaku, K.pesanNetral);
            }
        }

        const storageKey = kunciStateTab(cfg.idTab);
        let sedangMuatState = false;

        function simpan() {
            if (sedangMuatState) return;
            simpanState(storageKey, {
                mode: state.mode,
                satuan: state.satuan,
                satuanPanjang: state.satuanPanjang,
                konduktor: el.konduktor.value,
                penampang: el.penampang.value,
                pembacaan: el.pembacaan.value,
                panjang: el.panjang.value,
                suhu: el.suhu.value
            });
        }

        function muat() {
            const s = muatState(storageKey);
            if (!s) return false;
            sedangMuatState = true;
            try {
                if (s.konduktor && [...el.konduktor.options].some(o => o.value === s.konduktor)) {
                    el.konduktor.value = s.konduktor;
                }
                updatePenampang();
                if (s.penampang && [...el.penampang.options].some(o => o.value === s.penampang)) {
                    el.penampang.value = s.penampang;
                }
                setSatuan(s.satuan || SATUAN_DEFAULT);
                if (imperial) setSatuanPanjang(s.satuanPanjang || 'feet');
                setMode(s.mode === 'panjang' ? 'panjang' : 'hambatan');
                if (typeof s.pembacaan === 'string') el.pembacaan.value = s.pembacaan;
                if (typeof s.suhu === 'string') el.suhu.value = s.suhu;
                updateFaktorKoreksi();
                updateSpek();
                if (typeof s.panjang === 'string') el.panjang.value = s.panjang;
                hitung();
                return true;
            } finally {
                sedangMuatState = false;
            }
        }

        // ---------- reset ----------
        function reset() {
            sedangMuatState = true;
            try {
                el.pembacaan.value = '';
                el.panjang.value = '';
                el.suhu.value = '';
                el.faktorKoreksi.value = '';
                setSatuan(SATUAN_DEFAULT);
                if (imperial) setSatuanPanjang('feet');
                updateFaktorKoreksi();
                if (state.mode === 'panjang') isiAcuanDariSpek();
                hitung();
            } finally {
                sedangMuatState = false;
            }
            hapusState(storageKey);
        }

        // ---------- event ----------
        initTema();
        pasangValidasiAngka([el.pembacaan, el.panjang, el.suhu]);
        el.pembacaan.addEventListener('input', () => { hitung(); simpan(); });
        el.panjang.addEventListener('input', () => { hitung(); simpan(); });
        el.suhu.addEventListener('input', () => { updateFaktorKoreksi(); simpan(); });

        el.modeHambatanBtn.addEventListener('click', () => { setMode('hambatan'); simpan(); });
        el.modePanjangBtn.addEventListener('click', () => { setMode('panjang'); simpan(); });
        URUTAN_SATUAN.forEach(k => el.satuanBtn[k] && el.satuanBtn[k].addEventListener('click', () => { setSatuan(k); simpan(); }));
        if (imperial) {
            if (el.feetBtn) el.feetBtn.addEventListener('click', () => { setSatuanPanjang('feet'); simpan(); });
            if (el.meterBtn) el.meterBtn.addEventListener('click', () => { setSatuanPanjang('meter'); simpan(); });
        }

        el.konduktor.addEventListener('change', () => {
            updatePenampang();
            updateFaktorKoreksi();
            updateSpek();
            simpan();
        });
        el.penampang.addEventListener('change', () => { updateSpek(); simpan(); });
        el.hapusBtn.addEventListener('click', reset);

        // ---------- inisialisasi ----------
        if (!muat()) {
            updatePenampang();
            setSatuan(state.satuan);
            if (imperial) setSatuanPanjang(state.satuanPanjang);
            terapkanLabelPanjang();
            updateFaktorKoreksi();
            updateSpek();
        }

        return { hitung, setSatuan, setMode, setSatuanPanjang, reset, state };
    }

    // ------------------------------------------------------------------
    // Ekspor
    // ------------------------------------------------------------------
    global.KalkulatorHambatan = {
        parseAngka, sanitasiInputAngka, pasangValidasiAngka, fmt,
        SATUAN_PEMBACAAN, URUTAN_SATUAN, SATUAN_DEFAULT, konversiKeMiliOhm,
        hitungFaktorKoreksi, hitungMargin, teksMargin, teksMarginRingkas,
        buatPanelMargin, kunciStateTab, simpanState, muatState, hapusState, initTema, kelasTema,
        buatKalkulatorKonduktor
    };
})(typeof window !== 'undefined' ? window : globalThis);
