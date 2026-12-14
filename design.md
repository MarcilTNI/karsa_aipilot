# Design System & UI Specification — KasPilot AI

## 1. Filosofi Desain & Tujuan Revisi
KasPilot AI adalah aplikasi web SaaS rekap kas harian UMKM berbasis *AI Agent + Human-in-the-Loop*. 
Revisi desain ini berfokus murni pada **peningkatan keterbacaan (tipografi & skala), navigasi multi-halaman yang jelas, dan visualisasi tren arus kas bergaya grafik finansial**, tanpa mengubah logika backend, skema database Supabase, maupun alur kerja AI yang sudah berjalan.

- **Prinsip Utama:** Clean Fintech Minimalist, kontras tinggi, hierarki angka tegas, ramah mata saat dibuka pada layar laptop (termasuk resolusi tinggi / *zoom-out* 80%–90%) maupun layar ponsel.
- **Mode Tampilan:** Light mode bersih sebagai default dengan dukungan kontras teks tajam (hindari teks abu-abu pudar yang sulit dibaca).

---

## 2. Sistem Tipografi & Skala Ukuran (Diperbesar & Proporsional)
Gunakan font utama **Plus Jakarta Sans** atau **Inter** dengan fitur `tabular-nums` pada seluruh nominal Rupiah agar deretan angka sejajar vertikal.

- **Page Title (Judul Halaman Utama):** `24px–28px` (`text-2xl` / `text-3xl`), `font-bold`, `tracking-tight`, warna `#0F172A`.
- **Section / Card Title:** `18px` (`text-lg`), `font-semibold`, warna `#0F172A`.
- **KPI Hero Metric (Nominal Kartu Atas):** `28px–32px` (`text-3xl`), `font-extrabold`, `tabular-nums`.
- **Body & Input Text (Catatan & Keterangan Transaksi):** Minimum `15px–16px` (`text-[15px]` / `text-base`), `leading-relaxed`, warna `#1E293B`.
- **Table & Form Controls (Dropdown, Input Nominal):** Minimum `14px` (`text-sm`), tinggi minimum `40px` (`h-10`), dengan padding horizontal cukup agar teks seperti `"Pemasukan"` dan `"Pengeluaran"` **tidak pernah terpotong**.
- **Badges & Helper Text:** Minimum `12px` (`text-xs`), `font-medium` — dilarang memakai ukuran di bawah `12px` (`text-[10px]` / `text-[11px]`).

---

## 3. Palet Warna Semantik
- **Canvas Background:** `#F8FAFC` (`slate-50`)
- **Card Surface:** `#FFFFFF` dengan border halus `#E2E8F0` (`slate-200`) dan shadow lembut (`shadow-xs`).
- **Primary Brand (Indigo/Violet Fintech):** `#4F46E5` (`indigo-600`), hover `#4338CA` (`indigo-700`), soft tint `#EEF2FF` (`indigo-50`).
- **Pemasukan / Positif (Emerald):** Text `#047857` (`emerald-700`), Soft Fill `#ECFDF5` (`emerald-50`), Chart Line `#10B981`.
- **Pengeluaran / Negatif (Rose):** Text `#BE123C` (`rose-700`), Soft Fill `#FFF1F2` (`rose-50`), Chart Line `#F43F5E`.
- **Perlu Dicek / Human-in-the-Loop (Amber):** Text `#B45309` (`amber-700`), Soft Fill `#FFFBEB` (`amber-50`), Border `#FDE68A` (`amber-200`).

---

## 4. Arsitektur Navigasi Aplikasi
Gantikan *header* minimalis dua tombol menjadi struktur navigasi aplikasi yang utuh dan mudah dijangkau:

### A. Desktop: Left Sidebar (`w-64`, fixed/sticky) + Clean Top Context Bar
- **Brand Header di Sidebar:** Logo ikon `KP` + nama **KasPilot AI** + subjudul *"Asisten Kas UMKM"*.
- **Menu Navigasi Utama (dengan ikon jelas & padding nyaman):**
  1. **Workspace Hari Ini** (Aktif default — input catatan, parser AI, tinjauan transaksi, dan persetujuan harian).
  2. **Analisis & Tren Kas** (Halaman/tampilan khusus grafik tren harian/mingguan, perbandingan pemasukan vs pengeluaran, dan distribusi kategori).
  3. **Riwayat Rekap** (Daftar rekap harian yang sudah dikunci beserta status auditnya).
  4. **Pengaturan** (Profil usaha UMKM, daftar kategori kas, ambang batas nominal yang otomatis ditandai *Perlu Dicek*, dan preferensi tampilan).
- **Status Badge di Top Bar:** Indikator ringkas *"AI Agent + Human Review"* dan tanggal aktif hari ini.

### B. Mobile / Layar Sempit (`< 1024px`)
- Sidebar otomatis berubah menjadi **Top Header + Drawer Menu** atau **Bottom Navigation Bar** 4 menu utama dengan tinggi minimum `60px`.

---

## 5. Komponen Utama & Visualisasi Data (Pengganti Progress Bar Statis)

### 1. Empat Kartu KPI Utama (Top Summary Grid)
Grid 4 kolom (`grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4`):
- **Pemasukan Hari Ini**, **Pengeluaran Hari Ini**, **Selisih Kas**, dan **Item Perlu Dicek**.
- Hilangkan blok latar warna tebal yang menutupi seluruh lebar nominal; ganti dengan **pill indikator perubahan** (misal `+12% vs kemarin`) serta **mini sparkline SVG** halus di sudut kartu agar terlihat modern seperti aplikasi finansial.

### 2. Grafik Pergerakan Arus Kas (Financial Trend Area/Line Chart)
Tambahkan komponen visualisasi grafik tren bergaya *stock/fintech chart* (menggunakan SVG responsif ringan atau `recharts` tanpa membebani performa):
- **Lokasi:** 
  - Ringkasan kompak di bagian atas/bawah *Catatan Auditor AI* (menggantikan atau melengkapi *progress bar* proporsi kategori yang terlalu tipis).
  - Tampilan penuh pada menu **Analisis & Tren Kas**.
- **Tampilan Grafik:**
  - **Area / Line Chart** dengan gradien halus di bawah garis (hijau emerald untuk *Saldo Bersih / Pemasukan*, merah rose untuk *Pengeluaran*).
  - **Sumbu X & Y jelas:** Label tanggal harian (7–14 hari terakhir) dan nominal singkat (`Rp 1jt`, `Rp 2,5jt`).
  - **Interactive Tooltip:** Saat kursor diarahkan ke titik hari tertentu, muncul kartu kecil menampilkan tanggal, total pemasukan, total pengeluaran, dan selisih kas hari tersebut.
  - **Filter Rentang Waktu:** Tombol segmen `7 Hari`, `14 Hari`, `30 Hari`.

### 3. Split Workspace Dua Kolom (`5 : 7` atau `42% : 58%`)
- **Kolom Kiri (Input & Auditor AI):**
  - *Catatan Transaksi Harian:* Textarea lebih lega (`min-h-[160px]`, font `15px`), tombol utama **Analisis dengan AI** tinggi `44px`, dan tombol preset contoh UMKM dengan teks `13px–14px` yang tidak berdesakan.
  - *Catatan Auditor AI:* Menampilkan ringkasan audit, *Tip Tindakan* beraksen indigo, serta breakdown kategori berbentuk list rapi dengan bar proporsi berlabel jelas (bukan bar tipis tanpa angka).
- **Kolom Kanan (Tabel Tinjau Transaksi — Human-in-the-Loop):**
  - Perlebar kolom **Tipe** minimal `135px` dan **Kategori** minimal `185px` agar teks dropdown terbaca utuh.
  - Baris yang memiliki status `Perlu dicek` diberi latar `#FFFBEB` dengan garis aksen kiri `4px` berwarna `#F59E0B` agar langsung mencolok bagi pengguna.
  - Footer tabel tetap (*sticky bottom* di dalam kartu) berisi status rekap dan tombol **Setujui & Kunci Rekap** ukuran besar (`h-11 px-6`).

---

## 6. Batasan Implementasi Styling
- **JANGAN** mengubah nama kolom database, payload API `/api/...`, maupun logika parsing/auditor AI.
- **JANGAN** memakai ukuran font di bawah `12px` di komponen mana pun.
- Pastikan semua state yang sudah ada (loading, error banner, preset demo, edit baris transaksi, tambah baris, hapus baris, kunci rekap) tetap berfungsi 100%.