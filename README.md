<div align="center">

# ⚡ Cable Metrics & Multi-Utility Web Suite

### *Pusat Aplikasi Web Terpadu untuk Teknik Kabel, Pengujian Lab, Keuangan, Produktivitas, & Edukasi Anak*

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-2ea44f?style=for-the-badge&logo=githubpages&logoColor=white)](https://williyanto.github.io/production/)
[![Projects](https://img.shields.io/badge/Active_Apps-36+-6366F1?style=for-the-badge&logo=rocket&logoColor=white)](https://williyanto.github.io/production/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Bootstrap 5](https://img.shields.io/badge/Bootstrap-5.3-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)](https://getbootstrap.com/)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

[🌐 Buka Live Hub](https://williyanto.github.io/production/) · [📱 AppHub Launcher](https://williyanto.github.io/production/app_launcher_v20261213.html) · [🗂️ Katalog Proyek](#-katalog-proyek-aktif) · [💻 Cara Pakai](#-cara-penggunaan) · [👨‍💻 Author](#-tentang-penulis)

</div>

---

## 🖼️ Cuplikan Tampilan

<table>
  <tr>
    <td align="center" width="50%">
      <img src="./assets/preview_hub.png" alt="Cable Metrics & Multi-Utility Web Hub" /><br />
      <sub><b>Live Web Hub</b> — Pencarian instan, filter kategori &amp; 36+ aplikasi aktif</sub>
    </td>
    <td align="center" width="50%">
      <img src="./assets/preview_visualizer.png" alt="Visualizer Konstruksi Kabel 2D" /><br />
      <sub><b>Visualizer Konstruksi Kabel 2D</b> — Simulasi penampang &amp; kupasan kabel</sub>
    </td>
  </tr>
</table>

---

## 📌 Tentang Repositori

**`williyanto/production`** adalah hub aplikasi web *client-side* yang dirancang dan dikembangkan oleh **Williyanto Adi**. Repositori ini menghimpun **36+ aplikasi web aktif** tanpa *backend* (berjalan instan di browser dan mendukung penyimpanan lokal `localStorage`) yang mencakup:

- **Kelistrikan & Teknik Kabel** *(IEC 60228, ICEA, AS/NZS 1125, SPLN 41, BS EN 50288-7)*
- **Produksi Kabel & Pengujian Lab** *(Drum Capacity, Roll Weight, IR/Cap/SCR, Withstand, Cold Bending, Heat Shock)*
- **Manajemen Harian & Keuangan** *(Money Lover, Bersih.In, Servis.In, WorkFolio, Berkas.In, AssetPro)*
- **Edukasi Anak Interaktif** *(Dunia Ceria — 18+ mode belajar dengan suara & level kesulitan)*

> 🚀 **Akses langsung tanpa instalasi:** [https://williyanto.github.io/production/](https://williyanto.github.io/production/)

---

## ✨ Fitur Utama Hub (`index.html`)

- **Pencarian Instan & Pintasan**: Cari proyek secepat kilat lewat kotak pencarian atau pintasan **`/`** / **`Ctrl + K`**.
- **Filter Kategori & Status**: Saring aplikasi berdasarkan bidang industri, keuangan, edukasi, atau utilitas harian.
- **Pin Favorit & Riwayat Terakhir**: Tandai aplikasi favorit agar selalu berada di atas dan akses kembali riwayat terakhir dibuka.
- **Mode Gelap / Terang & Grid / List**: Tampilan responsif mobile-first dengan penyimpanan preferensi otomatis di `localStorage`.
- **AppHub Launcher**: Tampilan bergaya *home screen* ponsel untuk mengakses seluruh aplikasi mobile dalam satu layar ([`app_launcher_v20261213.html`](./app_launcher_v20261213.html)).

---

## 🗂️ Katalog Proyek Aktif

<details open>
<summary><b>🔌 1. Kelistrikan & Teknik Kabel</b></summary>

| Proyek | Deskripsi & Standar | File Utama |
| :--- | :--- | :--- |
| **Kalkulator Hambatan Konduktor** | Multi-standar **IEC 60228**, **ICEA**, **AS/NZS**, **SPLN**, dan **BS EN 50288-7** dengan evaluasi margin otomatis. | [`kalkulator_hambatan_kabel/kalkulator_hambatan_kabel_v2/iec_final_v20261217.html`](./kalkulator_hambatan_kabel/kalkulator_hambatan_kabel_v2/iec_final_v20261217.html) |
| **Faktor Koreksi Suhu** | Penyesuaian nilai hambatan konduktor pada berbagai suhu acuan. | [`faktor_koreksi_suhu_v20261115.html`](./faktor_koreksi_suhu_v20261115.html) |
| **Kalkulasi Dimensi Kabel** | Perhitungan dimensi kabel standar PLN & IEC (Open GAP, Overlap Armour, Wire Screen Area, Eccentricity). | [`kalkulasi_dimensi_v20261104.html`](./kalkulasi_dimensi_v20261104.html) |
| **Konversi Kabel mm² ↔ AWG** | Konversi penampang konduktor antara mm² dan standar AWG/kcmil. | [`konversi_mm2_to_awg_v20261001.html`](./konversi_mm2_to_awg_v20261001.html) |
| **Kalkulator Biaya Listrik** | Estimasi konsumsi daya alat elektronik & tagihan listrik harian/bulanan. | [`kalkulator_daya_listrik_v20261007.html`](./kalkulator_daya_listrik_v20261007.html) |

</details>

<details open>
<summary><b>🏭 2. Produksi Kabel & Pengujian Lab</b></summary>

| Proyek | Deskripsi | File Utama |
| :--- | :--- | :--- |
| **Kalkulator Berat Gulungan Kabel** | Hitung berat netto & gross gulungan berdasarkan acuan `kg/1000m`, tare drum, serta estimasi panjang (`m`/`ft`). | [`kalkulator_berat_gulungan_v20261207.html`](./kalkulator_berat_gulungan_v20261207.html) |
| **Kalkulator Drum Kabel** | Estimasi kapasitas panjang kabel pada drum berdasarkan dimensi drum & diameter kabel. | [`kalkulator_drum_kabel_v20261104.html`](./kalkulator_drum_kabel_v20261104.html) |
| **Estimasi Waktu Rewind Kabel** | Kalkulasi durasi proses penggulungan (*rewinding*) & *coiling* produksi. | [`hitung_waktu_rewind_v20261104.html`](./hitung_waktu_rewind_v20261104.html) |
| **Kalkulator Presisi Potongan** | Perhitungan presisi potongan kabel & toleransi scrap. | [`slice_calculation_v20261104.html`](./slice_calculation_v20261104.html) |
| **Kalkulator Berat Kawat (Stranding)** | Perhitungan berat kawat tembaga/aluminium & stranding produksi. | [`wire_weight_calculation_v20261104.html`](./wire_weight_calculation_v20261104.html) |
| **Kalkulator Pengujian Kabel Terpadu** | Pengujian Insulation Resistance (IR), Capacitance, & SCR. | [`kalkulator_ircapscr_v20261109.html`](./kalkulator_ircapscr_v20261109.html) |
| **Kalkulator Spek IR Kabel** | Evaluasi batas kelulusan IR kabel (LSOH, PVC, XLPE) pada suhu operasi & ruang. | [`spek_ir_v20261115.html`](./spek_ir_v20261115.html) |
| **Kalkulator AC Withstand Test** | Perhitungan bertingkat Test Volts (kV) dari tebal isolasi & Avg Stress. | [`kalkulator_withstand_v20261115.html`](./kalkulator_withstand_v20261115.html) |
| **Kapasitas Rak Kabel (Flame Retardant)** | Analisis pembebanan & penataan kabel tahan api pada rak uji. | [`flame_retardant_v20261104.html`](./flame_retardant_v20261104.html) |
| **Uji Bending Mandrel** | Perhitungan diameter mandrel & keliling lap uji tekuk kabel. | [`uji_bending_v20261031.html`](./uji_bending_v20261031.html) |
| **Cold Bending & Heat Shock** | Evaluasi & kalkulator uji ketahanan suhu dingin & kejutan panas. | [`coldbending_heatshock/`](./coldbending_heatshock) |

</details>

<details open>
<summary><b>💰 3. Keuangan, Manajemen, & Produktivitas</b></summary>

| Proyek | Deskripsi | File Utama |
| :--- | :--- | :--- |
| **Money Lover** | Pencatatan keuangan pribadi, dompet, transaksi harian, anggaran, & ekspor/impor JSON/CSV. | [`money_lover/index.html`](./money_lover/index.html) |
| **Bersih.In** | Pengingat kebersihan rumah dengan pengulangan fleksibel, kalender bulanan, statistik, & auto-backup JSON. | [`Bersih.In/index.html`](./Bersih.In/index.html) |
| **WorkFolio** | Timeline rekam jejak kerja, aktivitas harian, ekspor laporan, & pemantauan lembur. | [`WorkFolio/index.html`](./WorkFolio/index.html) |
| **Servis.In** | Pelacak jadwal perawatan & servis kendaraan/peralatan berkala. | [`Servis.In/index.html`](./Servis.In/index.html) |
| **Berkas.In** | Manajemen arsip & berkas fisik terstruktur berdasarkan lemari penyimpanan. | [`Berkas.In/index.html`](./Berkas.In/index.html) |
| **AssetPro – Manajemen Aset** | Pendataan aset dengan Barcode, QR Code, statistik, & ekspor PDF/Excel. | [`manajemen_aset_v20261115.html`](./manajemen_aset_v20261115.html) |
| **RoadTrip Budgeting** | Perencanaan anggaran perjalanan, estimasi jarak, konsumsi BBM, & biaya. | [`trip_planner_v20261117.html`](./trip_planner_v20261117.html) |
| **Alokasi Gaji & Hitung Lembur** | Perencana alokasi gaji (50/30/20) & kalkulator upah lembur. | [`kalkulator_alokasi_gaji_v20261007.html`](./kalkulator_alokasi_gaji_v20261007.html) |

</details>

<details open>
<summary><b>🎮 4. Edukasi, Visualisasi, & Utility</b></summary>

| Proyek | Deskripsi | File Utama |
| :--- | :--- | :--- |
| **Dunia Ceria — Game Edukasi Anak** | 18+ mode belajar interaktif (Mengeja, Suku Kata + Suara, Tambah/Kurang, Balon, Jam, Hari, Posisi) dengan 3 level kesulitan. | [`game_edukasi/index.html`](./game_edukasi/index.html) |
| **Visualizer Konstruksi Kabel** | Simulasi visual 2D penampang & kupasan lapisan kabel (N2XSY, NYFGBY, NYY, FRC, NFA2X). | [`visualizer_konstruksi_kabel_v20261109.html`](./visualizer_konstruksi_kabel_v20261109.html) |
| **Konverter Satuan Teknik** | Konversi panjang, tekanan, massa/gaya, dan suhu presisi tinggi. | [`konverter_satuan_teknik_v20261124.html`](./konverter_satuan_teknik_v20261124.html) |
| **Utility Harian** | Kalkulator Waktu Pro, Persentase Pro, Monitoring BBM, Generator Angka Acak, Pencari Rata-Rata, & Rapihkan Teks. | [`index.html`](./index.html) |

</details>

---

## 🛠️ Teknologi

- **Core**: HTML5, CSS3, Modern ES6+ Vanilla JavaScript
- **Styling**: Tailwind CSS, Bootstrap 5.3, Glassmorphism UI, Responsive Mobile-First Layout
- **Capabilities**: `localStorage` Persistence, JSON/CSV Backup & Restore, Web Speech API (TTS & Voice Recognition), SVG & Canvas Graphics

---

## 💻 Cara Penggunaan

1. **Akses Online (Disarankan)**: Buka langsung melalui GitHub Pages di **[https://williyanto.github.io/production/](https://williyanto.github.io/production/)**.
2. **Jalankan Secara Lokal**:
   ```bash
   git clone https://github.com/williyanto/production.git
   cd production
   ```
   Buka `index.html` langsung di browser atau gunakan *Live Server*.

---

## 👨‍💻 Tentang Penulis

Dikembangkan oleh **Williyanto Adi**

- 🐙 **GitHub**: [@williyanto](https://github.com/williyanto)
- 📧 **Email**: [williyanto.adi@proton.me](mailto:williyanto.adi@proton.me)
- 🌐 **Live Hub**: [williyanto.github.io/production](https://williyanto.github.io/production/)

---

<div align="center">
  <small>© 2026 Williyanto Adi. All rights reserved.</small>
</div>
