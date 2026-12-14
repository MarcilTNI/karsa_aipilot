# Panduan Sistem Desain (`design.md`) — KasPilot AI

## 1. Filosofi Visual: Modern, Clean, Tidak Monoton, & Lapang
Antarmuka dirancang sebagai **ruang kerja keuangan modern (Modern Financial Workspace)**—bukan jendela chatbot dan bukan tabel akuntansi kaku yang padat.

* **Anti-Scroll Utama (*Above-the-Fold Priority*):** Informasi paling krusial (Pemasukan, Pengeluaran, Selisih Kas, dan Status Pemeriksaan AI) wajib langsung terlihat di layar pertama tanpa perlu *scroll*.
* **Lapang & Bernapas (*Generous Whitespace*):** Gunakan padding kartu minimal `20px–24px` (`p-5` hingga `p-6`), jarak antar-elemen grid `20px` (`gap-5`), dan lebar kontainer utama hingga `1440px` (`max-w-[1440px]`) agar tampilan terasa lega dan tidak sempit.
* **Tidak Monoton:** Hindari tampilan serba putih datar atau serba abu-abu kusam. Gunakan lapisan permukaan (*surface elevation*) yang halus, aksen warna fungsional yang tegas untuk membedakan peran **AI** vs **Manusia**, serta bilah proporsi kategori visual.

---

## 2. Palet Warna (Light-First Modern Slate & Emerald)

| Peran Warna | Token / Tailwind Class | Kode Hex | Penggunaan |
|---|---|---|---|
| **Canvas Background** | `bg-slate-50` | `#F8FAFC` | Latar belakang utama halaman agar kartu putih terlihat menonjol |
| **Card Surface** | `bg-white` | `#FFFFFF` | Permukaan kartu metrik, panel input, dan tabel kerja |
| **Subtle Border** | `border-slate-200/80` | `#E2E8F0` | Garis tepi tipis 1px yang bersih |
| **Primary Text** | `text-slate-900` | `#0F172A` | Judul, angka nominal utama, teks penting |
| **Secondary Text** | `text-slate-500` | `#64748B` | Label kartu, tanggal, keterangan pendukung |
| **Brand / Primary Action** | `indigo-600` → `indigo-700` | `#4F46E5` | Tombol utama ("Analisis dengan AI", "Setujui Rekap") |
| **AI Indicator Accent** | `violet-50` / `violet-700` | `#7C3AED` | Badge *"Diusulkan AI"* dan kartu insight auditor AI |
| **Income / Approved** | `emerald-50` / `emerald-600` | `#059669` | Angka pemasukan, selisih positif, status *Disetujui* |
| **Expense** | `rose-50` / `rose-600` | `#E11D48` | Angka pengeluaran dan badge keluar |
| **Human Review Warning** | `amber-50` / `amber-600` | `#D97706` | Sorotan lembut untuk item bertanda *"Perlu Dicek Manusia"* |

---

## 3. Tipografi & Hierarki Angka
* **Font Utama:** `Plus Jakarta Sans` atau `Inter` untuk judul dan teks antarmuka.
* **Angka Keuangan:** Gunakan kelas `tabular-nums` (`font-variant-numeric: tabular-nums`) pada seluruh nominal Rupiah agar deretan angka sejajar rapi secara vertikal dan tidak bergeser saat diedit.
* **Skala Ukuran:**
  * Judul Halaman: `20px–24px` (`text-xl font-semibold tracking-tight`)
  * Angka Kartu Metrik Utama: `26px–30px` (`text-2xl lg:text-3xl font-bold tabular-nums`)
  * Judul Panel / Kartu: `15px–16px` (`text-base font-semibold`)
  * Isi Tabel & Form: `14px` (`text-sm`)
  * Badge Status & Label Kecil: `12px` (`text-xs font-medium`)

---

## 4. Struktur Tata Letak Dashboard Utama (1 Layar Tanpa Scroll Panjang)

```text
+-----------------------------------------------------------------------------------+
| TOP BAR: Logo KasPilot AI  |  Badge "AI Agent + Human Review"  |  Tab: Hari Ini | Riwayat |
+-----------------------------------------------------------------------------------+
| BARIS 1 (4 KARTU METRIK UTAMA — LANGSUNG TERLIHAT DI ATAS)                        |
| [ Pemasukan Hari Ini ]  [ Pengeluaran Hari Ini ]  [ Selisih Kas ]  [ Perlu Dicek ]|
+-----------------------------------------------------------------------------------+
| BARIS 2 (TWO-COLUMN SPACIOUS WORKSPACE — RASIO 5 : 7)                             |
|                                                                                   |
| KOLOM KIRI (40% - Input & Auditor AI)    | KOLOM KANAN (60% - Meja Review Manusia)|
| +--------------------------------------+ | +------------------------------------+ |
| | 1. Catatan Transaksi Harian          | | | Tabel Transaksi Terstruktur        | |
| |    [Textarea lapang + Sample Button] | | | - Baris item + Badge Kategori      | |
| |    [Tombol: Proses Agen AI]          | | | - Sorotan Amber jika Perlu Dicek   | |
| +--------------------------------------+ | | - Dropdown Edit Kategori & Nominal | |
| | 2. Catatan Auditor AI & Proporsi     | | +------------------------------------+ |
| |    - Ringkasan singkat & peringatan  | | | STICKY FOOTER ACTION BAR:          | |
| |    - Stacked bar kategori            | | | Status: Menunggu Persetujuan       | |
| +--------------------------------------+ | | [ Setujui & Kunci Rekap Final ]    | |
+------------------------------------------+----------------------------------------+
```

---

## 5. Detail Interaksi Visual (*Micro-Interactions*)
1. **Pembedaan Peran AI vs Manusia yang Jelas:**
   * Setiap baris hasil ekstraksi menampilkan pill kecil `Usulan AI` berwarna ungu lembut (`bg-violet-50 text-violet-700`).
   * Begitu pengguna mengubah kategori atau mencentang item, pill tersebut berubah menjadi `Terverifikasi` berwarna hijau lembut (`bg-emerald-50 text-emerald-700`).
2. **Sorotan Item Ambigu (Tanpa Mengganggu):**
   * Baris yang memiliki `needs_review = true` diberi latar `bg-amber-50/60` dan ikon peringatan kecil di samping keterangannya, disertai penjelasan singkat alasan AI menandainya (misal: *"Nominal terlihat tinggi dibanding item lain"*).
3. **Status Loading AI yang Informatif (Pipeline Step Indicator):**
   * Saat tombol **Proses Agen AI** diklik, tampilkan progres 3 tahap singkat secara berurutan agar juri melihat kerja agen di balik layar:
     1. *Agen Parser membaca & mengelompokkan transaksi...*
     2. *Kalkulator menghitung total & selisih kas...*
     3. *Agen Auditor memeriksa kewajaran pos...*
4. **Empty State yang Mengundang:**
   * Saat dashboard baru dibuka dan belum ada transaksi, kolom kanan menampilkan ilustrasi/kartu panduan 3 langkah singkat serta tombol **"Muat Contoh Catatan Kedai Kopi"** agar pengguna langsung bisa mencoba dalam 1 klik.