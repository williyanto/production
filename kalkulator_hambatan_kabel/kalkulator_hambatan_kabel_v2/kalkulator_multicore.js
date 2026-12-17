/*!
 * kalkulator_multicore.js
 * Add-on untuk Kalkulator Hambatan Kabel:
 *   - Mode Multi Core (pembacaan tambahan + nama tiap core)
 *   - Laporan .pdf (jsPDF + AutoTable, dimuat dari CDN saat dibutuhkan)
 *
 * Membutuhkan kalkulator_common.js (window.KalkulatorHambatan) dan objek
 * hasil KalkulatorHambatan.buatKalkulatorKonduktor(...).
 *
 * Elemen HTML yang dibutuhkan di halaman:
 *   #multiCoreToggle (wrapper checkbox), #multiCoreCheck, #multiCorePanel,
 *   #namaCoreUtama, #bacaCoreUtama, #badgeCoreUtama, #hasilCoreUtama,
 *   #hasilWrapCoreUtama, #ikonCoreUtama, #daftarCore, #tambahCoreBtn,
 *   #ringkasanCore, #laporanPdfBtn, #tipeKabel,
 *   #pembacaanWrap (wadah input PEMBACAAN utama), #pembacaanMultiInfo
 *
 *   Saat Multi Core aktif, input PEMBACAAN utama disembunyikan dan nilainya
 *   dipindah/tersinkron ke pembacaan Core 1 di Daftar Core.
 *
 * Pemakaian:
 *   KalkulatorMultiCore.pasang({
 *       kalkulator: objekKalkulator, standar: 'IEC 60228', aksen: 'emerald',
 *       suhuReferensi: 20, satuanHasil: 'Ω/km', satuanPanjang: 'm'
 *   });
 */
(function (global) {
    'use strict';

    const KH = global.KalkulatorHambatan;
    const SPEK_KOSONG = ['', '-', '~', 'n/a'];
    const MAKS_CORE = 24;

    const LOKAL_JSPDF = './libs/jspdf.umd.min.js';
    const LOKAL_AUTOTABLE = './libs/jspdf.plugin.autotable.min.js';
    const LOKAL_FONT_REG = './libs/DejaVuSans.ttf';
    const LOKAL_FONT_BOLD = './libs/DejaVuSans-Bold.ttf';

    const URL_JSPDF = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    const URL_AUTOTABLE = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js';
    const URL_FONT_REG = 'https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSans.ttf';
    const URL_FONT_BOLD = 'https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSans-Bold.ttf';

    const WARNA_RGB = {
        emerald: [5, 150, 105], blue: [37, 99, 235], purple: [124, 58, 237],
        orange: [234, 88, 12], cyan: [8, 145, 178], rose: [225, 29, 72], slate: [71, 85, 105], teal: [13, 148, 136]
    };

    const NAMA_PENGHANTAR = {
        CU: 'Tembaga (CU)',
        AL: 'Aluminium (AL)',
        TCU: 'Tembaga Berlapis Timah (TCU)',
        AAAC: 'Aluminium Alloy (AAAC)',
        ACSR: 'Aluminium Steel Reinforced (ACSR)'
    };

    // ------------------------------------------------------------------
    // Pemuat script (lazy) untuk jsPDF
    // ------------------------------------------------------------------
    const cacheScript = {};
    function muatScript(src) {
        if (!cacheScript[src]) {
            cacheScript[src] = new Promise((resolve, reject) => {
                const s = document.createElement('script');
                s.src = src;
                s.async = true;
                s.onload = resolve;
                s.onerror = () => { delete cacheScript[src]; reject(new Error('Gagal memuat ' + src)); };
                document.head.appendChild(s);
            });
        }
        return cacheScript[src];
    }

    let cacheFont = null;
    function arrayBufferKeBase64(buf) {
        const bytes = new Uint8Array(buf);
        const chunks = [];
        for (let i = 0; i < bytes.length; i += 0x8000) {
            chunks.push(String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)));
        }
        return btoa(chunks.join(''));
    }

    async function muatScriptDenganFallback(lokal, cdn) {
        try {
            await muatScript(lokal);
        } catch (e) {
            await muatScript(cdn);
        }
    }

    async function ambilFontPair(urlReg, urlBold) {
        const [resReg, resBold] = await Promise.all([fetch(urlReg), fetch(urlBold)]);
        if (!resReg.ok || !resBold.ok) return null;
        const [bufReg, bufBold] = await Promise.all([resReg.arrayBuffer(), resBold.arrayBuffer()]);
        return {
            reg: arrayBufferKeBase64(bufReg),
            bold: arrayBufferKeBase64(bufBold)
        };
    }

    async function muatFontUnicode() {
        if (cacheFont) return cacheFont;
        try {
            cacheFont = await ambilFontPair(LOKAL_FONT_REG, LOKAL_FONT_BOLD);
            if (cacheFont) return cacheFont;
        } catch (e) {}
        try {
            cacheFont = await ambilFontPair(URL_FONT_REG, URL_FONT_BOLD);
            return cacheFont;
        } catch (e) {
            return null;
        }
    }

    async function muatJsPdf() {
        if (!(global.jspdf && global.jspdf.jsPDF)) await muatScriptDenganFallback(LOKAL_JSPDF, URL_JSPDF);
        if (!(global.jspdf.jsPDF.API && global.jspdf.jsPDF.API.autoTable)) await muatScriptDenganFallback(LOKAL_AUTOTABLE, URL_AUTOTABLE);
        const fontUnicode = await muatFontUnicode();
        return { JsPDF: global.jspdf.jsPDF, fontUnicode };
    }

    /** Fallback bila font Unicode gagal dimuat (font standar PDF tidak mendukung Ω/μ/→). */
    function teksPdf(s) {
        return String(s === undefined || s === null ? '' : s)
            .replace(/Ω/g, 'Ohm')
            .replace(/[\u03BC\u00B5]/g, 'u')
            .replace(/→/g, '->')
            .replace(/≤/g, '<=')
            .replace(/≥/g, '>=')
            .replace(/Δ/g, 'd');
    }

    function duaDigit(n) { return String(n).padStart(2, '0'); }

    // ------------------------------------------------------------------
    // Pemasangan
    // ------------------------------------------------------------------
    function pasang(cfg) {
        const $ = id => document.getElementById(id);
        const kalk = cfg.kalkulator;
        const a = cfg.aksen || 'emerald';
        const standar = cfg.standar || '-';
        const suhuRef = cfg.suhuReferensi || 20;
        const satuanHasil = cfg.satuanHasil || 'Ω/km';
        const satuanPanjang = cfg.satuanPanjang || 'm';
        const storageKey = 'kalkulator_multicore:' + (cfg.idTab || KH.kunciStateTab().split(':')[1]);

        const K = KH.kelasTema(a);
        const semuaKelasHasil = [].concat(K.hasilLulus, K.hasilGagal, K.hasilEstimasi, K.hasilNetral);

        const el = {
            toggle: $('multiCoreToggle'), check: $('multiCoreCheck'), panel: $('multiCorePanel'),
            namaUtama: $('namaCoreUtama'), bacaUtama: $('bacaCoreUtama'),
            badgeUtama: $('badgeCoreUtama'), hasilUtama: $('hasilCoreUtama'),
            hasilWrapUtama: $('hasilWrapCoreUtama'), ikonUtama: $('ikonCoreUtama'),
            pembacaanWrap: $('pembacaanWrap'), pembacaanInfo: $('pembacaanMultiInfo'),
            daftar: $('daftarCore'), tambah: $('tambahCoreBtn'), kosongkanNilaiBtn: $('kosongkanNilaiBtn'),
            ringkasan: $('ringkasanCore'),
            multiUkuranCheck: $('multiUkuranCheck'),
            ukuranWrapUtama: $('ukuranWrapCoreUtama'), ukuranUtama: $('ukuranCoreUtama'), spekUtama: $('spekCoreUtama'),
            pdfBtn: $('laporanPdfBtn'), tipeKabel: $('tipeKabel'),
            tipeKabelCheck: $('tipeKabelCheck'), tipeKabelPanel: $('tipeKabelPanel'),
            identitasCheck: $('identitasCheck'), identitasPanel: $('identitasPanel'),
            noDrum: $('noDrum'), namaProyek: $('namaProyek'),
            penandatanganCheck: $('penandatanganCheck'), penandatanganPanel: $('penandatanganPanel'),
            namaPenguji: $('namaPenguji'), daftarPenguji: $('daftarPenguji'),
            tambahPengujiBtn: $('tambahPengujiBtn'),
            namaPemeriksa: $('namaPemeriksa'), daftarPemeriksa: $('daftarPemeriksa'),
            tambahPemeriksaBtn: $('tambahPemeriksaBtn'),
            pembacaan: $(cfg.idPembacaan || 'pembacaanAlat'), panjang: $('panjang'), suhu: $('suhu'),
            faktorKoreksi: $('faktorKoreksi'), konduktor: $('konduktor'), penampang: $('penampang'),
            spekMax: $('spekMax'), resultTitle: $('resultTitle'), resultUnit: $('resultUnit'),
            hasilBawah: $('hasilKalkulasi'), pesanBawah: $('pesanHasil'),
            kartu: $('resultCard'), statusIcon: $('statusIcon'), hapusBtn: $('hapusBtn')
        };

        const kelasInput = `block px-2 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-lg text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-${a}-500/20 focus:border-${a}-500 transition-all text-xs font-semibold`;
        const kelasStatus = {
            hasil: 'font-mono text-[11px] font-bold',
            ikon: 'w-3 text-center text-xs font-extrabold leading-none',
            lulus: 'text-green-600 dark:text-green-400',
            gagal: 'text-rose-600 dark:text-rose-400',
            netral: 'text-slate-500 dark:text-slate-400',
            kosong: 'text-slate-400 dark:text-slate-500'
        };

        /** @type {{row:HTMLElement, nama:HTMLInputElement, baca:HTMLInputElement, badge:HTMLElement, hasilEl:HTMLElement, hasilWrap:HTMLElement, ikon:HTMLElement, ukuranWrap:HTMLElement, ukuran:HTMLSelectElement, spekEl:HTMLElement}[]} */
        let cores = [];
        let sedangMuat = false;

        // ---------- perhitungan ----------
        const imperial = cfg.basisPanjang === 'ft';
        function multiAktif() { return !!(el.check && el.check.checked); }
        function multiUkuranAktif() { return multiAktif() && !!(el.multiUkuranCheck && el.multiUkuranCheck.checked); }
        function modeHambatan() { return !kalk || !kalk.state || kalk.state.mode !== 'panjang'; }
        function ambilSatuanAktif() {
            if (typeof cfg.ambilSatuan === 'function') return cfg.ambilSatuan() || KH.SATUAN_DEFAULT;
            return (kalk && kalk.state && kalk.state.satuan) || KH.SATUAN_DEFAULT;
        }
        function simbolSatuan() {
            const s = KH.SATUAN_PEMBACAAN[ambilSatuanAktif()];
            return s ? s.simbol : 'mΩ';
        }

        function isiOpsiUkuran(selectEl, nilaiTerpilih) {
            if (!selectEl || !el.penampang) return;
            const target = nilaiTerpilih || selectEl.value || el.penampang.value;
            selectEl.innerHTML = el.penampang.innerHTML;
            if ([...selectEl.options].some(o => o.value === target)) {
                selectEl.value = target;
            } else {
                selectEl.value = el.penampang.value;
            }
        }

        function spekUntukUkuran(penampangVal, k) {
            if (multiUkuranAktif() && typeof cfg.ambilSpek === 'function') {
                const p = penampangVal || el.penampang.value;
                const raw = String(cfg.ambilSpek(el.konduktor.value, p) || '').trim();
                const spek = SPEK_KOSONG.includes(raw) ? NaN : KH.parseAngka(raw);
                return { penampang: p, spekRaw: raw, spek };
            }
            return { penampang: el.penampang.value, spekRaw: k.spekRaw, spek: k.spek };
        }

        function labelPenampang(nilai) {
            if (!el.penampang) return nilai;
            const opt = [...el.penampang.options].find(o => o.value === nilai);
            return opt ? opt.text : `${nilai} mm²`;
        }

        function konteks() {
            let spekRaw = el.spekMax ? String(el.spekMax.value).trim() : '';
            if (!spekRaw && typeof cfg.ambilSpek === 'function') {
                spekRaw = String(cfg.ambilSpek(el.konduktor.value, el.penampang.value) || '').trim();
            }
            const panjangInput = KH.parseAngka(el.panjang.value);
            const spImperial = (imperial && kalk && kalk.state && kalk.state.satuanPanjang === 'meter') ? 'm' : 'ft';
            const panjang = (imperial && spImperial === 'm' && !isNaN(panjangInput))
                ? (panjangInput / 0.3048)
                : panjangInput;
            return {
                panjangInput,
                satuanPanjangInput: imperial ? spImperial : satuanPanjang,
                panjang,
                suhu: KH.parseAngka(el.suhu.value),
                kt: KH.parseAngka(el.faktorKoreksi.value),
                ktRaw: el.faktorKoreksi.value,
                spekRaw,
                spek: SPEK_KOSONG.includes(spekRaw) ? NaN : KH.parseAngka(spekRaw),
                satuan: ambilSatuanAktif()
            };
        }

        function hitungCore(baca, k, spekInfo) {
            const info = spekInfo || { penampang: el.penampang.value, spekRaw: k.spekRaw, spek: k.spek };
            const n = KH.parseAngka(baca);
            if (isNaN(n) || n <= 0) return { status: 'kosong', penampang: info.penampang, spekRaw: info.spekRaw };
            if (!(k.panjang > 0) || isNaN(k.kt)) return { status: 'kurang', nilai: n, penampang: info.penampang, spekRaw: info.spekRaw };
            const hasil = (KH.konversiKeMiliOhm(n, k.satuan) / k.panjang) * k.kt;
            const margin = KH.hitungMargin(hasil, info.spek, 'maks');
            return {
                status: margin ? (margin.lulus ? 'lulus' : 'gagal') : 'netral',
                nilai: n, hasil, margin,
                penampang: info.penampang, spekRaw: info.spekRaw
            };
        }

        /** Tampilkan hasil kalkulasi & ikon ✓ / ✗ di samping kolom pembacaan. */
        function tulisHasilBaris(targetHasil, targetIkon, targetWrap, r) {
            let angka = '---', simbol = '', warna = kelasStatus.kosong, judul = '';
            if (r.status === 'lulus') {
                angka = r.hasil.toFixed(4);
                simbol = '✓';
                warna = kelasStatus.lulus;
                judul = `${angka} ${satuanHasil} · Memenuhi Standar`;
            } else if (r.status === 'gagal') {
                angka = r.hasil.toFixed(4);
                simbol = '✗';
                warna = kelasStatus.gagal;
                judul = `${angka} ${satuanHasil} · Tidak Memenuhi Standar`;
            } else if (r.status === 'netral') {
                angka = r.hasil.toFixed(4);
                warna = kelasStatus.netral;
                judul = `${angka} ${satuanHasil} · Spek. maks tidak berlaku`;
            } else if (r.status === 'kurang') {
                judul = 'Lengkapi panjang & suhu';
            }
            targetHasil.className = `${kelasStatus.hasil} ${warna}`;
            targetHasil.textContent = angka;
            targetIkon.className = `${kelasStatus.ikon} ${warna}`;
            targetIkon.textContent = simbol;
            if (targetWrap) targetWrap.title = judul;
        }

        /** Tampilkan ringkasan Multi Core pada kartu Hasil Kalkulasi bawah (hemat ruang). */
        function tulisRingkasanBawah(daftarHasil) {
            if (cfg.kartuKustom || !el.hasilBawah || !el.kartu || !el.resultTitle) return;
            const marginPanel = $('marginHasil');
            if (marginPanel) marginPanel.classList.add('hidden');
            if (el.resultUnit) el.resultUnit.classList.add('hidden');

            const total = daftarHasil.length;
            const lulus = daftarHasil.filter(h => h.status === 'lulus');
            const gagal = daftarHasil.filter(h => h.status === 'gagal');
            const netral = daftarHasil.filter(h => h.status === 'netral');
            const belum = daftarHasil.filter(h => h.status === 'kosong' || h.status === 'kurang');
            const dinilai = lulus.length + gagal.length;

            el.resultTitle.innerText = 'Ringkasan';
            if (el.resultTitle.parentElement) el.resultTitle.parentElement.classList.remove('mb-1');
            el.hasilBawah.classList.remove(...semuaKelasHasil, 'text-2xl', 'sm:text-3xl', 'text-xl', 'sm:text-2xl');
            el.hasilBawah.classList.add('text-base', 'sm:text-lg');
            if (el.hasilBawah.parentElement) el.hasilBawah.parentElement.classList.remove('py-0.5', 'my-auto');

            let statusKartu = 'netral';
            let kelasAngka = K.hasilNetral;
            let kelasPesan = K.pesanNetral;
            let angkaTeks = '---';
            let pesanTeks = 'Lengkapi parameter dan pembacaan tiap core.';

            if (gagal.length > 0) {
                statusKartu = 'gagal';
                kelasAngka = K.hasilGagal;
                kelasPesan = K.pesanGagal;
                angkaTeks = `${lulus.length} / ${total}`;
                pesanTeks = `Tidak memenuhi: ${gagal.map(h => h.nama).join(', ')}.` +
                    (belum.length ? ` (${belum.length} belum lengkap)` : '');
            } else if (dinilai > 0 && belum.length === 0 && netral.length === 0) {
                statusKartu = 'lulus';
                kelasAngka = K.hasilLulus;
                kelasPesan = K.pesanLulus;
                angkaTeks = `${lulus.length} / ${total}`;
                pesanTeks = 'Semua core memenuhi standar.';
            } else if (dinilai > 0) {
                angkaTeks = `${lulus.length} / ${total}`;
                pesanTeks = `${belum.length} core belum lengkap.`;
            } else if (netral.length > 0) {
                angkaTeks = `${netral.length} / ${total}`;
                pesanTeks = 'Spek. maks tidak berlaku.';
            }

            el.hasilBawah.textContent = angkaTeks;
            el.hasilBawah.classList.add(...kelasAngka);

            el.pesanBawah.className = K.pesanDasar.replace('mt-1', 'mt-0.5').replace('sm:text-xs', '');
            el.pesanBawah.innerText = pesanTeks;
            el.pesanBawah.classList.add(...kelasPesan);

            el.kartu.className = (K.kartu[statusKartu] || K.kartu.netral)
                .replace('px-3.5 py-2 sm:px-4 sm:py-2.5', 'px-3 py-1.5')
                .replace(' my-0.5 ', ' my-0 ')
                .replace(' flex-1', '');
            if (K.ikon[statusKartu]) {
                el.statusIcon.innerHTML = K.ikon[statusKartu];
                el.statusIcon.classList.remove('hidden');
            } else {
                el.statusIcon.innerHTML = '';
                el.statusIcon.classList.add('hidden');
            }
        }

        /** Ketik di pembacaan Core 1 → salin ke input PEMBACAAN utama (dipakai kalkulator utama). */
        function sinkronKeUtama() {
            el.pembacaan.value = el.bacaUtama.value;
            el.pembacaan.dispatchEvent(new Event('input', { bubbles: true }));
        }

        // ---------- tampilan ----------
        function refresh() {
            const hambatan = modeHambatan();
            const multi = multiAktif();

            if (el.toggle) el.toggle.classList.toggle('hidden', !hambatan);
            el.panel.classList.toggle('hidden', !(hambatan && multi));
            if (el.tipeKabelPanel && el.tipeKabelCheck) {
                el.tipeKabelPanel.classList.toggle('hidden', !el.tipeKabelCheck.checked);
            }
            if (el.identitasPanel && el.identitasCheck) {
                el.identitasPanel.classList.toggle('hidden', !el.identitasCheck.checked);
            }
            if (el.penandatanganPanel && el.penandatanganCheck) {
                el.penandatanganPanel.classList.toggle('hidden', !el.penandatanganCheck.checked);
            }

            // Input PEMBACAAN utama dipindah ke Daftar Core saat Multi Core aktif
            const pindah = hambatan && multi;
            if (el.pembacaanWrap) el.pembacaanWrap.classList.toggle('hidden', pindah);
            if (el.pembacaanInfo) el.pembacaanInfo.classList.toggle('hidden', !pindah);
            if (el.bacaUtama.value !== el.pembacaan.value) el.bacaUtama.value = el.pembacaan.value;

            if (el.pdfBtn) {
                el.pdfBtn.disabled = !hambatan;
                el.pdfBtn.classList.toggle('opacity-40', !hambatan);
                el.pdfBtn.classList.toggle('pointer-events-none', !hambatan);
                el.pdfBtn.title = hambatan ? 'Unduh laporan .pdf' : 'Laporan hanya tersedia di mode Hitung Hambatan';
            }

            if (hambatan && !multi && el.resultTitle) {
                el.resultTitle.innerText = 'Hasil Kalkulasi';
            }

            if (!(hambatan && multi)) {
                if (!cfg.kartuKustom) {
                    if (el.resultUnit) el.resultUnit.classList.remove('hidden');
                    if (el.resultTitle && el.resultTitle.parentElement) el.resultTitle.parentElement.classList.add('mb-1');
                    if (el.hasilBawah) {
                        el.hasilBawah.classList.remove('text-base', 'sm:text-lg');
                        el.hasilBawah.classList.add('text-xl', 'sm:text-2xl');
                        if (el.hasilBawah.parentElement) el.hasilBawah.parentElement.classList.add('py-0.5', 'my-auto');
                    }
                }
                return;
            }

            const k = konteks();
            const multiUkuran = multiUkuranAktif();
            const simbol = simbolSatuan();
            const placeholderBaca = KH.SATUAN_PEMBACAAN[k.satuan].placeholder;

            if (el.ukuranWrapUtama) el.ukuranWrapUtama.classList.toggle('hidden', !multiUkuran);
            const spekInfoUtama = spekUntukUkuran(el.ukuranUtama ? el.ukuranUtama.value : '', k);
            if (el.spekUtama) {
                el.spekUtama.textContent = !isNaN(spekInfoUtama.spek) ? `Maks: ${spekInfoUtama.spekRaw}` : 'Maks: -';
            }
            const rUtama = Object.assign({ nama: el.namaUtama.value.trim() || 'Core 1' }, hitungCore(el.pembacaan.value, k, spekInfoUtama));
            const semua = [rUtama];
            el.badgeUtama.textContent = simbol;
            el.bacaUtama.placeholder = placeholderBaca;
            el.namaUtama.placeholder = 'Core 1';
            tulisHasilBaris(el.hasilUtama, el.ikonUtama, el.hasilWrapUtama, rUtama);

            cores.forEach((c, i) => {
                c.nama.placeholder = `Core ${i + 2}`;
                c.badge.textContent = simbol;
                c.baca.placeholder = placeholderBaca;
                if (c.ukuranWrap) c.ukuranWrap.classList.toggle('hidden', !multiUkuran);
                const spekInfo = spekUntukUkuran(c.ukuran ? c.ukuran.value : '', k);
                if (c.spekEl) {
                    c.spekEl.textContent = !isNaN(spekInfo.spek) ? `Maks: ${spekInfo.spekRaw}` : 'Maks: -';
                }
                const r = Object.assign({ nama: c.nama.value.trim() || `Core ${i + 2}` }, hitungCore(c.baca.value, k, spekInfo));
                tulisHasilBaris(c.hasilEl, c.ikon, c.hasilWrap, r);
                semua.push(r);
            });

            tulisRingkasanBawah(semua);

            const dinilai = semua.filter(r => r.status === 'lulus' || r.status === 'gagal');
            const lulus = dinilai.filter(r => r.status === 'lulus').length;
            const total = semua.length;
            if (dinilai.length) {
                const ok = lulus === dinilai.length && dinilai.length === total;
                el.ringkasan.className = 'text-[10px] font-bold ' + (lulus === dinilai.length ? kelasStatus.lulus : kelasStatus.gagal);
                el.ringkasan.textContent = `${lulus}/${total} core memenuhi${ok ? ' ✓' : ''}`;
            } else {
                el.ringkasan.className = 'text-[10px] font-bold text-slate-500 dark:text-slate-400';
                el.ringkasan.textContent = `${total} core`;
            }

            el.tambah.disabled = total >= MAKS_CORE;
            el.tambah.classList.toggle('opacity-40', total >= MAKS_CORE);
        }

        function buatBaris(nama, baca, ukuran) {
            const row = document.createElement('div');
            row.className = 'rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white/70 dark:bg-slate-800/40 p-2 space-y-1.5';
            row.innerHTML =
                '<div class="flex items-center gap-1.5">' +
                `<input data-nama type="text" list="pilihanNamaCore" maxlength="30" placeholder="Nama core" enterkeyhint="next" class="${kelasInput} w-[27%] min-w-0">` +
                '<div class="relative flex-1 min-w-0">' +
                `<input data-baca type="text" inputmode="decimal" enterkeyhint="next" class="${kelasInput} w-full pr-7" placeholder="mili ohm">` +
                '<span data-badge class="absolute inset-y-0 right-0 pr-2 flex items-center text-[10px] font-bold text-slate-400 dark:text-slate-500 pointer-events-none"></span>' +
                '</div>' +
                '<div data-hasil-wrap class="shrink-0 flex items-center justify-end gap-1 px-2 py-1 rounded-lg bg-slate-100/80 dark:bg-slate-800/80 border border-slate-200/70 dark:border-slate-700/70 min-w-[78px]">' +
                `<span data-hasil class="${kelasStatus.hasil} ${kelasStatus.kosong}">---</span>` +
                `<span data-ikon class="${kelasStatus.ikon}"></span>` +
                '</div>' +
                '<button data-hapus type="button" title="Hapus core" class="shrink-0 w-6 h-6 flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 active:scale-95 transition-all">' +
                '<svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>' +
                '</button>' +
                '</div>' +
                '<div data-ukuran-wrap class="hidden flex items-center gap-1.5 pl-0.5">' +
                '<span class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Penampang:</span>' +
                `<select data-ukuran class="px-2 py-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 rounded-lg text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-${a}-500/20 focus:border-${a}-500 text-[11px] font-bold"></select>` +
                '<span data-spek class="ml-auto font-mono text-[10px] font-semibold text-slate-400 dark:text-slate-500"></span>' +
                '</div>';

            const c = {
                row,
                nama: row.querySelector('[data-nama]'),
                baca: row.querySelector('[data-baca]'),
                badge: row.querySelector('[data-badge]'),
                hasilEl: row.querySelector('[data-hasil]'),
                hasilWrap: row.querySelector('[data-hasil-wrap]'),
                ikon: row.querySelector('[data-ikon]'),
                ukuranWrap: row.querySelector('[data-ukuran-wrap]'),
                ukuran: row.querySelector('[data-ukuran]'),
                spekEl: row.querySelector('[data-spek]')
            };
            c.nama.value = nama;
            c.baca.value = baca || '';
            isiOpsiUkuran(c.ukuran, ukuran);
            c.baca.addEventListener('input', KH.sanitasiInputAngka);
            row.querySelector('[data-hapus]').addEventListener('click', () => {
                cores = cores.filter(x => x !== c);
                row.remove();
                refresh();
                simpan();
            });
            el.daftar.appendChild(row);
            cores.push(c);
            return c;
        }

        /** Pengelola daftar nama tambahan (dipakai bersama untuk Penguji & Pemeriksa). */
        function buatPengelolaNama(inputUtama, daftarEl, tambahBtn, label) {
            /** @type {{row:HTMLElement, input:HTMLInputElement}[]} */
            let tambahan = [];

            function perbaruiPlaceholder() {
                tambahan.forEach((item, idx) => { item.input.placeholder = `${label} ${idx + 2}`; });
            }

            function tambahBaris(nama, fokus) {
                if (!daftarEl || tambahan.length >= 5) return;
                const row = document.createElement('div');
                row.className = 'flex items-center gap-1.5';
                row.innerHTML =
                    `<input data-nama-ttd type="text" maxlength="40" placeholder="${label} ${tambahan.length + 2}" class="${kelasInput} flex-1 min-w-0">` +
                    `<button data-hapus-ttd type="button" title="Hapus ${label.toLowerCase()}" class="shrink-0 w-6 h-6 flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 active:scale-95 transition-all">` +
                    '<svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>' +
                    '</button>';
                const item = { row, input: row.querySelector('[data-nama-ttd]') };
                item.input.value = nama || '';
                row.querySelector('[data-hapus-ttd]').addEventListener('click', () => {
                    tambahan = tambahan.filter(x => x !== item);
                    row.remove();
                    perbaruiPlaceholder();
                    simpan();
                });
                daftarEl.appendChild(row);
                tambahan.push(item);
                if (fokus) item.input.focus();
            }

            if (tambahBtn) {
                tambahBtn.addEventListener('click', () => {
                    tambahBaris('', true);
                    simpan();
                });
            }

            return {
                tambahBaris,
                kumpulkan() {
                    const daftar = [];
                    if (inputUtama && inputUtama.value.trim()) daftar.push(inputUtama.value.trim());
                    tambahan.forEach(p => {
                        const v = p.input.value.trim();
                        if (v) daftar.push(v);
                    });
                    return daftar;
                },
                eksporTambahan() { return tambahan.map(p => p.input.value); },
                muatTambahan(arr) {
                    (Array.isArray(arr) ? arr : []).slice(0, 5).forEach(n => tambahBaris(String(n || ''), false));
                },
                reset() {
                    if (inputUtama) inputUtama.value = '';
                    tambahan.forEach(p => p.row.remove());
                    tambahan = [];
                }
            };
        }

        const pengelolaPenguji = buatPengelolaNama(el.namaPenguji, el.daftarPenguji, el.tambahPengujiBtn, 'Nama penguji');
        const pengelolaPemeriksa = buatPengelolaNama(el.namaPemeriksa, el.daftarPemeriksa, el.tambahPemeriksaBtn, 'Nama pemeriksa');

        function tambahCore(fokus) {
            if (cores.length + 1 >= MAKS_CORE) return;
            const c = buatBaris('', '');
            refresh();
            simpan();
            if (fokus) c.baca.focus();
        }

        // ---------- simpan / muat ----------
        function simpan() {
            if (sedangMuat) return;
            KH.simpanState(storageKey, {
                aktif: multiAktif(),
                multiUkuran: !!(el.multiUkuranCheck && el.multiUkuranCheck.checked),
                ukuranUtama: el.ukuranUtama ? el.ukuranUtama.value : '',
                identitasAktif: !!(el.identitasCheck && el.identitasCheck.checked),
                noDrum: el.noDrum ? el.noDrum.value : '',
                namaProyek: el.namaProyek ? el.namaProyek.value : '',
                tipeKabelAktif: !!(el.tipeKabelCheck && el.tipeKabelCheck.checked),
                tipeKabel: el.tipeKabel ? el.tipeKabel.value : '',
                penandatanganAktif: !!(el.penandatanganCheck && el.penandatanganCheck.checked),
                namaPenguji: el.namaPenguji ? el.namaPenguji.value : '',
                pengujiTambahan: pengelolaPenguji.eksporTambahan(),
                namaPemeriksa: el.namaPemeriksa ? el.namaPemeriksa.value : '',
                pemeriksaTambahan: pengelolaPemeriksa.eksporTambahan(),
                catatanTambahan: el.catatanTambahan ? el.catatanTambahan.value : '',
                namaUtama: el.namaUtama.value,
                cores: cores.map(c => ({
                    nama: c.nama.value,
                    baca: c.baca.value,
                    ukuran: c.ukuran ? c.ukuran.value : ''
                }))
            });
        }

        function muat() {
            const s = KH.muatState(storageKey);
            if (!s) return;
            sedangMuat = true;
            try {
                el.check.checked = !!s.aktif;
                if (el.multiUkuranCheck) el.multiUkuranCheck.checked = !!s.multiUkuran;
                isiOpsiUkuran(el.ukuranUtama, s.ukuranUtama);
                if (el.identitasCheck) el.identitasCheck.checked = !!s.identitasAktif;
                if (el.noDrum && typeof s.noDrum === 'string') el.noDrum.value = s.noDrum;
                if (el.namaProyek && typeof s.namaProyek === 'string') el.namaProyek.value = s.namaProyek;
                if (el.tipeKabelCheck) el.tipeKabelCheck.checked = !!s.tipeKabelAktif;
                if (el.tipeKabel && typeof s.tipeKabel === 'string') el.tipeKabel.value = s.tipeKabel;
                if (el.penandatanganCheck) el.penandatanganCheck.checked = !!s.penandatanganAktif;
                if (el.namaPenguji && typeof s.namaPenguji === 'string') el.namaPenguji.value = s.namaPenguji;
                pengelolaPenguji.muatTambahan(s.pengujiTambahan);
                if (el.namaPemeriksa && typeof s.namaPemeriksa === 'string') el.namaPemeriksa.value = s.namaPemeriksa;
                pengelolaPemeriksa.muatTambahan(s.pemeriksaTambahan);
                if (el.catatanTambahan && typeof s.catatanTambahan === 'string') el.catatanTambahan.value = s.catatanTambahan;
                const bersih = (n) => (/^Core \d+$/.test(String(n || '').trim()) ? '' : String(n || ''));
                el.namaUtama.value = bersih(s.namaUtama);
                (Array.isArray(s.cores) ? s.cores : []).slice(0, MAKS_CORE - 1)
                    .forEach(c => buatBaris(bersih(c.nama), String(c.baca || ''), c.ukuran));
            } finally {
                sedangMuat = false;
            }
        }

        function kosongkanNilaiCore() {
            el.bacaUtama.value = '';
            cores.forEach(c => { c.baca.value = ''; });
            sinkronKeUtama();
            refresh();
            simpan();
            el.bacaUtama.focus();
        }

        function resetMultiCore() {
            if (el.noDrum) el.noDrum.value = '';
            if (el.namaProyek) el.namaProyek.value = '';
            if (el.tipeKabel) el.tipeKabel.value = '';
            if (el.catatanTambahan) el.catatanTambahan.value = '';
            pengelolaPenguji.reset();
            pengelolaPemeriksa.reset();
            el.namaUtama.value = '';
            el.bacaUtama.value = '';
            cores.forEach(c => c.row.remove());
            cores = [];
            if (multiAktif()) buatBaris('', '');
            refresh();
            simpan();
        }

        // ---------- laporan PDF ----------
        function kumpulkanData() {
            const k = konteks();
            const multi = multiAktif();
            const multiUkuran = multiUkuranAktif();
            const daftar = [{
                nama: multi ? (el.namaUtama.value.trim() || 'Core 1') : 'Konduktor',
                baca: el.pembacaan.value,
                spekInfo: spekUntukUkuran(el.ukuranUtama ? el.ukuranUtama.value : '', k)
            }];
            if (multi) {
                cores.forEach((c, i) => daftar.push({
                    nama: c.nama.value.trim() || `Core ${i + 2}`,
                    baca: c.baca.value,
                    spekInfo: spekUntukUkuran(c.ukuran ? c.ukuran.value : '', k)
                }));
            }

            const masalah = [];
            if (!(k.panjang > 0)) masalah.push('Panjang kabel belum diisi.');
            if (isNaN(k.suhu)) masalah.push('Suhu belum diisi.');
            else if (isNaN(k.kt)) masalah.push('Faktor koreksi suhu tidak valid.');
            const kosong = daftar.filter(d => !(KH.parseAngka(d.baca) > 0)).map(d => d.nama);
            if (kosong.length) masalah.push('Pembacaan belum diisi: ' + kosong.join(', ') + '.');

            return {
                k, multi, multiUkuran, masalah,
                hasil: daftar.map(d => Object.assign({}, d, hitungCore(d.baca, k, d.spekInfo)))
            };
        }

        async function buatLaporan() {
            if (!modeHambatan()) {
                alert('Laporan PDF hanya tersedia pada mode "Hitung Hambatan".');
                return;
            }
            const data = kumpulkanData();
            if (data.masalah.length) {
                alert('Laporan belum dapat dibuat:\n\n• ' + data.masalah.join('\n• '));
                return;
            }

            const labelAsli = el.pdfBtn ? el.pdfBtn.innerHTML : '';
            if (el.pdfBtn) { el.pdfBtn.disabled = true; el.pdfBtn.innerHTML = '<span class="animate-pulse">…</span>'; }

            try {
                const { JsPDF, fontUnicode } = await muatJsPdf();
                tulisPdf(JsPDF, data, fontUnicode);
            } catch (err) {
                console.error(err);
                alert('Gagal membuat PDF. Pastikan perangkat terhubung ke internet untuk memuat pustaka PDF.');
            } finally {
                if (el.pdfBtn) { el.pdfBtn.disabled = false; el.pdfBtn.innerHTML = labelAsli; }
                refresh();
            }
        }

        function tulisPdf(JsPDF, data, fontUnicode) {
            const { k, hasil, multi, multiUkuran } = data;
            const doc = new JsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
            let fontPdf = 'helvetica';
            if (fontUnicode) {
                doc.addFileToVFS('DejaVuSans.ttf', fontUnicode.reg);
                doc.addFont('DejaVuSans.ttf', 'DejaVuSans', 'normal');
                doc.addFileToVFS('DejaVuSans-Bold.ttf', fontUnicode.bold);
                doc.addFont('DejaVuSans-Bold.ttf', 'DejaVuSans', 'bold');
                fontPdf = 'DejaVuSans';
            }
            const fmtPdf = (s) => (fontUnicode ? String(s === undefined || s === null ? '' : s) : teksPdf(s));

            const W = doc.internal.pageSize.getWidth();
            const H = doc.internal.pageSize.getHeight();
            const M = 9;
            const ABU_HEADER = [241, 245, 249], ABU_LABEL = [248, 250, 252], ABU_GARIS = [203, 213, 225], ABU_GRID = [226, 232, 240];
            const TEKS_GELAP = [15, 23, 42], TEKS_REDUP = [71, 85, 105], ABU = [100, 116, 139];
            const HIJAU = [22, 163, 74], MERAH = [225, 29, 72];

            const now = new Date();
            const tglTeks = `${duaDigit(now.getDate())}/${duaDigit(now.getMonth() + 1)}/${now.getFullYear()} ${duaDigit(now.getHours())}:${duaDigit(now.getMinutes())}`;
            const simbol = simbolSatuan();
            const konduktor = el.konduktor.value;
            const penampangTeks = el.penampang.options[el.penampang.selectedIndex]
                ? el.penampang.options[el.penampang.selectedIndex].text
                : el.penampang.value;
            const identitasAktif = !!(el.identitasCheck && el.identitasCheck.checked);
            const noDrum = (identitasAktif && el.noDrum) ? el.noDrum.value.trim() : '';
            const namaProyek = (identitasAktif && el.namaProyek) ? el.namaProyek.value.trim() : '';
            const tipeKabelAktif = !!(el.tipeKabelCheck && el.tipeKabelCheck.checked);
            const tipeKabel = (tipeKabelAktif && el.tipeKabel) ? el.tipeKabel.value.trim() : '';
            const spekBerlaku = !isNaN(k.spek);
            const satuanH = fmtPdf(satuanHasil);

            // ===== Header =====
            doc.setFillColor(...ABU_HEADER);
            doc.rect(0, 0, W, 24, 'F');
            doc.setDrawColor(...ABU_GARIS);
            doc.setLineWidth(0.4);
            doc.line(0, 24, W, 24);
            doc.setTextColor(...TEKS_REDUP);
            doc.setFont(fontPdf, 'bold');
            doc.setFontSize(8.5);
            doc.text('Quality Department', W - M, 7.5, { align: 'right' });
            doc.setTextColor(...TEKS_GELAP);
            doc.setFont(fontPdf, 'bold');
            doc.setFontSize(14);
            doc.text('LAPORAN PENGUJIAN', W / 2, 11.5, { align: 'center' });
            doc.setTextColor(...TEKS_REDUP);
            doc.setFont(fontPdf, 'bold');
            doc.setFontSize(8.5);
            doc.text('PENGUJIAN HAMBATAN KONDUKTOR KABEL', W / 2, 18.5, { align: 'center' });

            let y = 32;
            const judul = (t) => {
                doc.setTextColor(...TEKS_GELAP);
                doc.setFont(fontPdf, 'bold');
                doc.setFontSize(10.5);
                doc.text(t, M, y);
                const lebarTeks = doc.getTextWidth(t);
                doc.setDrawColor(...TEKS_GELAP);
                doc.setLineWidth(0.45);
                doc.line(M, y + 1.2, M + lebarTeks, y + 1.2);
                y += 3.5;
            };

            const ukuranUnik = multiUkuran
                ? [...new Set(hasil.map(h => labelPenampang(h.penampang)))]
                : [];
            const ukuranGabung = multiUkuran
                ? `${hasil.length} core · Multi Ukuran (${ukuranUnik.join(', ')})`
                : (multi ? `${hasil.length} × ${penampangTeks}` : `1 × ${penampangTeks}`);
            const spekLaporan = multiUkuran
                ? `Sesuai ukuran tiap core @ ${suhuRef} °C`
                : (spekBerlaku ? `${k.spekRaw} ${satuanH} @ ${suhuRef} °C` : 'Tidak berlaku');

            const panjangTeks = (imperial && k.satuanPanjangInput === 'm')
                ? `${KH.fmt(k.panjangInput)} m (${k.panjang.toFixed(2)} ft)`
                : `${KH.fmt(k.panjangInput)} ${k.satuanPanjangInput}`;
            const tambahan = (typeof cfg.tambahanLaporan === 'function') ? cfg.tambahanLaporan() : [];

            // ===== Parameter (ringkas sesuai referensi) =====
            judul('Data Sampel & Parameter Pengujian');
            const pasangParam = [
                ['Tanggal', tglTeks],
                ['Jenis Penghantar', NAMA_PENGHANTAR[konduktor] || konduktor],
                ['Ukuran Kabel', fmtPdf(ukuranGabung)],
                ['Ref. Standard', fmtPdf(`${standar} (@ ${suhuRef} °C)`)],
                ['Suhu Pengukuran', fmtPdf(`${KH.fmt(k.suhu)} °C (kt = ${k.ktRaw})`)],
                ['Panjang', panjangTeks],
                ['Spek. Maksimum', spekLaporan],
                ...(tipeKabelAktif ? [['Tipe Kabel', tipeKabel || '-']] : []),
                ...(noDrum ? [['Nomor Produksi', noDrum]] : []),
                ...(namaProyek ? [['Pelanggan', namaProyek]] : []),
                ...tambahan.map(row => [fmtPdf(row[0]), fmtPdf(row[1])])
            ];
            const barisParam = [];
            for (let i = 0; i < pasangParam.length; i += 2) {
                const kiri = pasangParam[i];
                const kanan = pasangParam[i + 1];
                if (kanan) {
                    barisParam.push([kiri[0], kiri[1], kanan[0], kanan[1]]);
                } else {
                    barisParam.push([kiri[0], { content: kiri[1], colSpan: 3 }]);
                }
            }
            const lebarKonten = W - 2 * M;
            const lebarLabel = 34;
            const lebarNilai = (lebarKonten - 2 * lebarLabel) / 2;
            doc.autoTable({
                startY: y,
                theme: 'grid',
                margin: { left: M, right: M },
                styles: { font: fontPdf, fontSize: 8.5, cellPadding: 2, textColor: TEKS_GELAP, lineColor: ABU_GRID, lineWidth: 0.25 },
                columnStyles: {
                    0: { fontStyle: 'bold', cellWidth: lebarLabel, fillColor: ABU_LABEL },
                    1: { cellWidth: lebarNilai },
                    2: { fontStyle: 'bold', cellWidth: lebarLabel, fillColor: ABU_LABEL },
                    3: { cellWidth: lebarNilai }
                },
                body: barisParam
            });
            y = doc.lastAutoTable.finalY + 7;

            // ===== Hasil =====
            judul('Hasil Pengukuran Hambatan Konduktor');
            const statusTeks = { lulus: 'PASS', gagal: 'FAIL', netral: '-' };
            const kolomKetIdx = multiUkuran ? 7 : 6;
            const headHasil = multiUkuran
                ? [['No', 'Nama Core', 'Penampang', `Pembacaan (${fmtPdf(simbol)})`, `Hasil R${suhuRef} (${satuanH})`, `Spek Maks (${satuanH})`, 'Rasio', 'Keterangan']]
                : [['No', 'Nama Core', `Pembacaan (${fmtPdf(simbol)})`, `Hasil R${suhuRef} (${satuanH})`, `Spek Maks (${satuanH})`, 'Rasio', 'Keterangan']];
            const colStylesHasil = multiUkuran
                ? {
                    0: { halign: 'center', cellWidth: 9 },
                    2: { halign: 'center' },
                    3: { halign: 'right' },
                    4: { halign: 'right', fontStyle: 'bold' },
                    5: { halign: 'right' },
                    6: { halign: 'center' },
                    7: { halign: 'center', fontStyle: 'bold' }
                }
                : {
                    0: { halign: 'center', cellWidth: 9 },
                    2: { halign: 'right' },
                    3: { halign: 'right', fontStyle: 'bold' },
                    4: { halign: 'right' },
                    5: { halign: 'center' },
                    6: { halign: 'center', fontStyle: 'bold' }
                };
            doc.autoTable({
                startY: y,
                theme: 'grid',
                margin: { left: M, right: M },
                headStyles: { font: fontPdf, fillColor: ABU_HEADER, textColor: TEKS_GELAP, fontStyle: 'bold', halign: 'center', valign: 'middle', lineColor: ABU_GARIS, lineWidth: 0.25 },
                styles: { font: fontPdf, fontSize: multiUkuran ? 8 : 8.5, cellPadding: 2, textColor: TEKS_GELAP, lineColor: ABU_GRID, lineWidth: 0.25, valign: 'middle' },
                columnStyles: colStylesHasil,
                head: headHasil,
                body: hasil.map((h, i) => {
                    const spekBaris = h.spekRaw && !SPEK_KOSONG.includes(h.spekRaw) ? h.spekRaw : '-';
                    const dasar = [
                        String(i + 1),
                        h.nama,
                        ...(multiUkuran ? [fmtPdf(labelPenampang(h.penampang))] : []),
                        `${KH.fmt(h.nilai)} ${fmtPdf(simbol)}`,
                        h.hasil.toFixed(4),
                        spekBaris,
                        h.margin ? `${(h.margin.rasio * 100).toFixed(1)}%` : '-',
                        statusTeks[h.status] || '-'
                    ];
                    return dasar;
                }),
                didParseCell: (d) => {
                    if (d.section !== 'body' || d.column.index !== kolomKetIdx) return;
                    const st = hasil[d.row.index].status;
                    d.cell.styles.textColor = st === 'lulus' ? HIJAU : st === 'gagal' ? MERAH : ABU;
                }
            });
            y = doc.lastAutoTable.finalY + 7;

            // ===== Catatan Tambahan (jika diisi) =====
            const catatanTeks = (multi && el.catatanTambahan) ? el.catatanTambahan.value.trim() : '';
            if (catatanTeks) {
                doc.setFont(fontPdf, 'normal');
                doc.setFontSize(8.5);
                const catBaris = doc.splitTextToSize(fmtPdf(catatanTeks), lebarKonten - 8);
                const tinggiCat = 9.5 + catBaris.length * 4;
                if (y + tinggiCat + 24 > H - 20) { doc.addPage(); y = 16; }
                doc.setFillColor(...ABU_LABEL);
                doc.setDrawColor(...ABU_GRID);
                doc.setLineWidth(0.25);
                doc.roundedRect(M, y, lebarKonten, tinggiCat, 1.5, 1.5, 'FD');
                doc.setTextColor(...TEKS_GELAP);
                doc.setFont(fontPdf, 'bold');
                doc.setFontSize(8.5);
                doc.text('Catatan Tambahan', M + 4, y + 5);
                doc.setTextColor(...TEKS_REDUP);
                doc.setFont(fontPdf, 'normal');
                doc.text(catBaris, M + 4, y + 9.8);
                y += tinggiCat + 6;
            }

            // ===== Kesimpulan =====
            const gagal = hasil.filter(h => h.status === 'gagal');
            const netral = hasil.filter(h => h.status === 'netral');
            const lulus = hasil.filter(h => h.status === 'lulus');
            let warnaBox, judulBox, ketBox;
            if (gagal.length) {
                warnaBox = MERAH;
                judulBox = 'TIDAK MEMENUHI STANDAR';
                ketBox = multi
                    ? `${lulus.length} dari ${hasil.length} core memenuhi standar. Core tidak memenuhi: ${gagal.map(h => h.nama).join(', ')}.`
                    : `Hambatan konduktor melebihi spesifikasi maksimum ${standar}.`;
            } else if (netral.length) {
                warnaBox = ABU;
                judulBox = 'TIDAK DAPAT DINILAI';
                ketBox = `Spesifikasi maksimum ${standar} tidak berlaku untuk penghantar/penampang ini.`;
            } else {
                warnaBox = HIJAU;
                judulBox = 'MEMENUHI STANDAR';
                ketBox = multi
                    ? `Seluruh ${hasil.length} core memenuhi spesifikasi maksimum ${standar}.`
                    : `Hambatan konduktor berada di bawah spesifikasi maksimum ${standar}.`;
            }

            if (y + 36 > H - 20) { doc.addPage(); y = 16; }
            judul('Kesimpulan');
            doc.setFont(fontPdf, 'normal');
            doc.setFontSize(8.5);
            const ketBaris = doc.splitTextToSize(fmtPdf(ketBox), lebarKonten - 10);
            const tinggiBox = 13 + ketBaris.length * 4;
            doc.setFillColor(...warnaBox);
            doc.setDrawColor(...warnaBox);
            doc.roundedRect(M, y, lebarKonten, tinggiBox, 1.5, 1.5, 'F');
            doc.setTextColor(255, 255, 255);
            doc.setFont(fontPdf, 'bold');
            doc.setFontSize(12);
            doc.text(judulBox, M + 5, y + 7);
            doc.setFont(fontPdf, 'normal');
            doc.setFontSize(8.5);
            doc.text(ketBaris, M + 5, y + 12.5);
            y += tinggiBox + 6;

            // ===== Catatan rumus =====
            if (y + 20 > H - 20) { doc.addPage(); y = 16; }
            doc.setTextColor(...ABU);
            doc.setFontSize(8);
            doc.setFont(fontPdf, 'normal');
            doc.text(fmtPdf(`Rumus: R${suhuRef} = (R ukur [${simbol}] / Panjang [${satuanPanjang}]) × kt  →  ${satuanHasil} pada ${suhuRef} °C.`), M, y);
            doc.text(fmtPdf(`Status "Memenuhi Standar" jika hasil R${suhuRef} ≤ spesifikasi maksimum.`), M, y + 4.2);
            y += 13;

            // ===== Tanda tangan (simetris & lurus terhadap lebar konten) =====
            const penandatanganAktif = multi && !!(el.penandatanganCheck && el.penandatanganCheck.checked);
            const kolomNama = [
                penandatanganAktif ? pengelolaPenguji.kumpulkan() : [],
                penandatanganAktif ? pengelolaPemeriksa.kumpulkan() : []
            ];
            const maxBaris = Math.max(1, kolomNama[0].length, kolomNama[1].length);
            const jarakGaris = Math.max(22.5, 16 + maxBaris * 4.2);
            if (y + jarakGaris + 12 > H - 15) { doc.addPage(); y = 25; }

            const lebarArea = W - 2 * M;
            const pusatKolom = [M + lebarArea / 4, W - M - lebarArea / 4];
            const setengahGaris = 24;
            doc.setDrawColor(148, 163, 184);
            doc.setLineWidth(0.3);
            ['Diuji oleh,', 'Diperiksa oleh,'].forEach((label, i) => {
                const cx = pusatKolom[i];
                doc.setFont(fontPdf, 'normal');
                doc.setFontSize(9.5);
                doc.setTextColor(30, 41, 59);
                doc.text(label, cx, y, { align: 'center' });
                const daftarNama = kolomNama[i];
                if (daftarNama.length) {
                    doc.setFont(fontPdf, 'bold');
                    doc.setFontSize(daftarNama.length > 2 ? 8.5 : 9.5);
                    daftarNama.forEach((nama, idx) => {
                        const yNama = y + jarakGaris - 2 - (daftarNama.length - 1 - idx) * 4.2;
                        doc.text(fmtPdf(nama), cx, yNama, { align: 'center' });
                    });
                }
                doc.line(cx - setengahGaris, y + jarakGaris, cx + setengahGaris, y + jarakGaris);
            });

            // ===== Footer tiap halaman =====
            const jml = doc.internal.getNumberOfPages();
            for (let p = 1; p <= jml; p++) {
                doc.setPage(p);
                doc.setDrawColor(226, 232, 240);
                doc.setLineWidth(0.3);
                doc.line(M, H - 12, W - M, H - 12);
                doc.setFont(fontPdf, 'normal');
                doc.setFontSize(7.5);
                doc.setTextColor(...ABU);
                doc.text(fmtPdf('Kalkulator Hambatan Konduktor by Williyanto Adi v20261217'), M, H - 7);
                doc.text(`Halaman ${p} dari ${jml}`, W - M, H - 7, { align: 'right' });
            }

            const tag = `${now.getFullYear()}${duaDigit(now.getMonth() + 1)}${duaDigit(now.getDate())}_${duaDigit(now.getHours())}${duaDigit(now.getMinutes())}`;
            const kodeStandar = standar.split(' ')[0].replace(/[^A-Za-z0-9]/g, '');
            doc.save(`Laporan_Hambatan_${kodeStandar}_${konduktor}_${tag}.pdf`);
        }

        // ---------- event ----------
        el.check.addEventListener('change', () => {
            if (el.check.checked && cores.length === 0) buatBaris('', '');
            if (!el.check.checked && kalk && typeof kalk.hitung === 'function') kalk.hitung();
            refresh();
            simpan();
        });
        el.tambah.addEventListener('click', () => tambahCore(true));
        if (el.kosongkanNilaiBtn) el.kosongkanNilaiBtn.addEventListener('click', kosongkanNilaiCore);
        el.bacaUtama.setAttribute('enterkeyhint', 'next');
        el.namaUtama.setAttribute('enterkeyhint', 'next');
        el.bacaUtama.addEventListener('input', (e) => { KH.sanitasiInputAngka(e); sinkronKeUtama(); });
        el.panel.addEventListener('keydown', (e) => {
            const isTab = e.key === 'Tab';
            const isEnter = e.key === 'Enter';
            if ((!isTab && !isEnter) || e.ctrlKey || e.altKey || e.metaKey) return;
            const target = e.target;
            if (target !== el.bacaUtama && !cores.some(c => c.baca === target)) return;
            const daftarBaca = [el.bacaUtama, ...cores.map(c => c.baca)].filter(inp => inp && !inp.disabled);
            const idx = daftarBaca.indexOf(target);
            if (idx === -1) return;
            const nextIdx = (isTab && e.shiftKey) ? idx - 1 : idx + 1;
            if (nextIdx >= 0 && nextIdx < daftarBaca.length) {
                e.preventDefault();
                daftarBaca[nextIdx].focus();
                daftarBaca[nextIdx].select();
            } else if (isEnter) {
                e.preventDefault();
                target.blur();
            }
        });
        el.panel.addEventListener('input', () => simpan());
        el.panel.addEventListener('change', () => { refresh(); simpan(); });
        if (el.multiUkuranCheck) {
            el.multiUkuranCheck.addEventListener('change', () => {
                if (el.multiUkuranCheck.checked) {
                    isiOpsiUkuran(el.ukuranUtama);
                    cores.forEach(c => isiOpsiUkuran(c.ukuran));
                }
                refresh();
                simpan();
            });
        }
        if (el.konduktor) {
            el.konduktor.addEventListener('change', () => {
                isiOpsiUkuran(el.ukuranUtama);
                cores.forEach(c => isiOpsiUkuran(c.ukuran));
                refresh();
            });
        }
        if (el.identitasCheck) {
            el.identitasCheck.addEventListener('change', () => {
                refresh();
                simpan();
                if (el.identitasCheck.checked && el.noDrum) el.noDrum.focus();
            });
        }
        [el.noDrum, el.namaProyek].forEach(inp => inp && inp.addEventListener('input', () => simpan()));
        if (el.tipeKabelCheck) {
            el.tipeKabelCheck.addEventListener('change', () => {
                refresh();
                simpan();
                if (el.tipeKabelCheck.checked && el.tipeKabel) el.tipeKabel.focus();
            });
        }
        if (el.penandatanganCheck) {
            el.penandatanganCheck.addEventListener('change', () => {
                refresh();
                simpan();
                if (el.penandatanganCheck.checked && el.namaPenguji) el.namaPenguji.focus();
            });
        }
        if (el.tipeKabel) el.tipeKabel.addEventListener('input', () => simpan());
        if (el.pdfBtn) el.pdfBtn.addEventListener('click', buatLaporan);
        if (el.hapusBtn) el.hapusBtn.addEventListener('click', resetMultiCore);

        // Semua perubahan input/klik di halaman (setelah handler kalkulator utama jalan)
        document.addEventListener('input', refresh);
        document.addEventListener('change', refresh);
        document.addEventListener('click', refresh);

        // ---------- UI tambahan: preset jumlah core & catatan tambahan PDF ----------
        if (el.tambah && el.tambah.parentElement) {
            const presetBar = document.createElement('div');
            presetBar.className = 'flex items-center gap-1';
            presetBar.innerHTML = `<span class="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mr-1">Preset:</span>` +
                [2, 3, 4, 5].map(n =>
                    `<button type="button" data-preset-core="${n}" class="px-2 py-0.5 rounded-lg border border-${a}-400/50 text-${a}-600 dark:text-${a}-300 text-[10px] font-bold hover:bg-${a}-500/10 active:scale-95 transition-all">${n}C</button>`
                ).join('');
            el.tambah.parentElement.insertAdjacentElement('beforebegin', presetBar);
            presetBar.addEventListener('click', (e) => {
                const btn = e.target.closest('[data-preset-core]');
                if (!btn) return;
                const targetTotal = Math.min(MAKS_CORE, Math.max(2, parseInt(btn.dataset.presetCore, 10) || 2));
                const targetTambahan = targetTotal - 1;
                while (cores.length < targetTambahan) buatBaris('', '');
                while (cores.length > targetTambahan) {
                    const last = cores.pop();
                    if (last) last.row.remove();
                }
                refresh();
                simpan();
                const pertamaKosong = [el.bacaUtama, ...cores.map(c => c.baca)].find(inp => inp && !inp.value.trim());
                if (pertamaKosong) pertamaKosong.focus();
            });
        }
        if (el.panel) {
            const catWrap = document.createElement('div');
            catWrap.className = `pt-1.5 border-t border-${a}-500/15 space-y-1`;
            catWrap.innerHTML =
                `<label for="catatanTambahan" class="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Catatan Tambahan (PDF)</label>` +
                `<input type="text" id="catatanTambahan" maxlength="180" enterkeyhint="done" placeholder="Opsional, misal: Overall OKE" class="${kelasInput} w-full">`;
            el.panel.appendChild(catWrap);
            el.catatanTambahan = catWrap.querySelector('#catatanTambahan');
            el.catatanTambahan.addEventListener('input', () => simpan());
        }

        // ---------- inisialisasi ----------
        isiOpsiUkuran(el.ukuranUtama);
        muat();
        refresh();

        return { refresh, tambahCore, buatLaporan };
    }

    global.KalkulatorMultiCore = { pasang };
})(typeof window !== 'undefined' ? window : globalThis);
