# 🧹 Bersih.In — Pengingat & Pelacak Kebersihan Rumah

Dokumentasi terpadu ini menggabungkan spesifikasi desain UI/UX (`Markdown.md`), referensi prompt visual (`Markdown2.md`), serta ringkasan fitur terbaru aplikasi web **Bersih.In**.

---

## 1. Ringkasan Fitur Aplikasi Terbaru

1. **Halaman Awal (Welcome / Onboarding)**:
   - Input **Nama Hunian** & **Nama Panggilan** (default kosong), serta pilihan **Paket Jadwal Awal** (*Lengkap*, *Ringkas*, atau *Kosong*).
   - Opsi **Impor Data JSON** langsung di halaman awal untuk memulihkan data pengguna lama, dan footer `Bersih.In by Williyanto Adi`.
2. **Tab Timeline (`Ringkasan Hari Ini`)**:
   - Format tanggal lengkap (contoh: `Minggu, 6 Desember 2026`), kartu progres harian ringkas, strip **Kesehatan Area** dengan navigasi `<` `>`, filter status (*Hari Ini*, *Terlambat*, *Selesai*, *Semua*), tombol tunda **Besok**, dan kartu **Tips Harian**.
3. **Tab Tugas (`Daftar Tugas`)**:
   - Pencarian tugas, filter kategori dengan navigasi `<` `>`, dan paket **Template** siap pakai.
   - Form Tambah/Edit Tugas mendukung:
     - **Custom Area** saat memilih kategori *Lainnya*.
     - **Pola Pengulangan Fleksibel**: *Interval* (N hari/minggu/bulan), *Hari tertentu dalam seminggu* (Sen–Min), atau *Tanggal tertentu tiap bulan*.
     - **Input Tanggal Mundur** (*Terakhir Dikerjakan*, default hari ini) dan **Riwayat Pengerjaan per Tugas** (dengan opsi hapus entri).
4. **Tab Kalender (`Kalender Bulanan`)**:
   - Tampilan kalender bulanan (mulai Senin) dengan titik status: **Selesai** (hijau), **Jadwal** (biru), dan **Terlambat** (merah), serta daftar tugas saat tanggal diketuk.
5. **Tab Statistik (`Statistik & Tren`)**:
   - Grafik aktivitas bulanan/tahunan, pelacakan *streak* harian, rincian kategori, dan lencana pencapaian.
6. **Notifikasi, Pengaturan, & About**:
   - Ikon lonceng header membuka **Riwayat Notifikasi** (pengingat harian bergantian 6 model otomatis + ringkasan tugas terlewat/jatuh tempo).
   - **Pengaturan**: toggle pengingat harian, pemilih jam `HH:MM`, suara umpan balik, toggle **Mode Gelap**, **Ekspor / Impor JSON**, **Backup Otomatis JSON** (per aktivitas, mingguan, bulanan, atau custom N hari), **Cara Pakai Aplikasi (Tutorial)**, dan tombol **Keluar** (kembali ke halaman awal).
   - Ikon info (`About`) di header menampilkan deskripsi aplikasi beserta info pembuat (`Williyanto Adi` — `williyanto.adi@proton.me`).

---

## 2. Panduan Desain & Spesifikasi UI/UX

Gaya visual: **"Soft Minimalist, High-Density Dashboard"** yang terinspirasi dari aplikasi manajemen utilitas harian.

### A. Layout & Shell Container
- **Mobile-First Container**: Frame mobile shell dengan `max-width: 440px`, tinggi `100dvh` (pada layar desktop tampil di tengah layar dengan `border-radius: 26px`, margin vertikal `10px`, dan `box-shadow: 0 20px 50px rgba(15, 23, 42, 0.14)`).
- **Background Luar**: Warna netral sejuk (`#E5E9F2` pada mode terang / `#090B10` pada mode gelap).
- **Struktur Halaman**:
  1. **Top App Header**: Satu header *sticky* ringkas dengan efek kaca blur (`backdrop-filter: blur(14px)`) saat di-scroll.
  2. **Scrollable App Content**: Scroll halus (`4px`), judul halaman mengikuti aliran scroll agar ruang baca lega.
  3. **Floating Action Button (`+ Tugas`)**: Tombol pill melayang di kanan bawah pada tab **Timeline** dan **Tugas**.
  4. **Floating Bottom Navigation Bar**: Kapsul melayang membulat penuh (`border-radius: 999px`) dengan 5 tab ikon (*Timeline*, *Tugas*, *Kalender*, *Statistik*, *Pengaturan*).

### B. Palet Warna & Design Tokens
Dual theme (**Light Mode** default & **Dark Mode**) dengan aksen *Soft Tint* untuk badge dan status:

- **Light Theme**:
  - Background Shell: `#F3F5F9`
  - Background Card/Surface: `#FFFFFF`
  - Background Alt / Track / Inset: `#EBF0F7`
  - Teks Utama: `#111827` | Sekunder: `#374151` | Muted: `#5B667A`
  - Border: `#E2E8F0` (`1px`)
  - Aksen Primer (Biru Modern): `#4F6EF7` (Soft Tint: `#E8EEFF`)
  - Sukses: `#168A5B` (Soft Tint: `#E3F6ED`)
  - Peringatan: `#C87A0A` (Soft Tint: `#FEF3DF`)
  - Bahaya: `#D63D32` (Soft Tint: `#FDECEB`)
- **Dark Theme**:
  - Background Shell: `#11141B`
  - Background Card/Surface: `#191E28`
  - Background Alt / Inset: `#232A36`
  - Teks Utama: `#F1F5F9` | Sekunder: `#CBD5E1` | Muted: `#94A3B8`
  - Border: `#28303F`
  - Aksen Primer: `#839DFF` (Soft Tint: `rgba(131, 157, 255, 0.15)`)
  - Sukses: `#4DD499` | Warning: `#F5B851` | Danger: `#F4837B`

### C. Tipografi & Ikonografi
- **Font**: `'Inter', sans-serif`, ukuran base `13.5px`, `line-height: 1.42`.
- **Hierarki Teks**:
  - Judul Halaman: `18px–20px` Bold, `letter-spacing: -0.01em`
  - Judul Kartu: `14px–15px` Semi-bold
  - Body / Label: `12.5px–13.5px` Medium
  - Caption / Metadata: `10.5px–11.5px` Regular/Medium
- **Ikonografi**: Ikon outline bergaya Tabler/Lucide/Feather (`stroke-width: 1.85px`, ujung membulat).

### D. Komponen Khas (Signature Components)
1. **Header Profil / Switcher**: Avatar kotak membulat (`border-radius: 10px`) dengan ikon rumah di kiri, teks 2 baris (nama hunian + sapaan/ringkasan) dengan panah dropdown, serta chip streak, tombol tema, riwayat notifikasi, dan about di kanan.
2. **Ringkasan Tinggi (High-Density Cards)**: Kartu ringkas (`border-radius: 14px–18px`, border `1px`), meter bar progres (`4px–6px`), dan chip kategori pastel (`border-radius: 99px`).
3. **Segmented Control / Mini Tab (Pill Style)**: Kontainer kapsul `--bg-alt` dengan padding `3px` dan tab aktif berlatar surface.
4. **Formulir & Kontrol Input**: Input field bersih dengan padding `8px–10px`, suffix/prefix terintegrasi, dan pemilih waktu `HH:MM`.
5. **Modal / Bottom Sheet**: Slide-up bottom sheet (`border-radius: 20px 20px 0 0`) dengan scrim `rgba(15, 23, 42, 0.45)`, tombol aksi utama full-width modern, dan tombol sekunder outline/ghost.

---

## 3. Referensi Prompt Visual AI (Design Inspiration)

```text
Mobile app UI UX design, high-density vehicle maintenance and service tracker dashboard, soft minimalist design style, soft periwinkle blue primary accent #4F6EF7 with pastel status badges, clean white cards with subtle borders on cool grey-blue background, elegant Inter typography, bottom navigation bar, card meters and odometer tracking pills, light mode, Dribbble trending, Figma presentation, 8k resolution, crisp clean modern UI --ar 9:16 --v 6.1
```
