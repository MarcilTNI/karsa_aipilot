# Spesifikasi Sistem (`spec.md`) — KasPilot AI

## 1. Tujuan & Batasan Sistem
* **Target Pengguna:** Pemilik UMKM (warung, kedai kopi, toko retail kecil, jasa) yang ingin merekap catatan transaksi harian dengan cepat dan akurat.
* **Batasan Utama (Anti-Hallucination Math):** LLM **dilarang** menghitung total akhir pemasukan, pengeluaran, atau selisih kas. LLM hanya mengekstrak angka per item transaksi, lalu seluruh penjumlahan dihitung ulang oleh fungsi TypeScript deterministik.
* **Checkpoint Wajib Manusia:** Sebuah sesi rekap tidak boleh berstatus `approved` sebelum pengguna menekan tombol konfirmasi di antarmuka web, terutama jika terdapat item dengan flag `needs_review = true`.

---

## 2. Alur Kerja Multi-Step AI Agent

### Langkah 1: Input Catatan Mentah
* Pengguna memasukkan teks bebas berisi daftar transaksi harian (contoh: *"Jual kopi susu 45 gelas 675rb, beli susu UHT 120.000, bayar token listrik 100rb, beli es batu 15rb, ambil kas pribadi 50rb?"*).
* Tersedia tombol **"Isi Contoh Data UMKM"** untuk memudahkan pengujian dan demo presentasi.

### Langkah 2: Agent 1 — Parser & Categorizer (`parserAgent.ts`)
* **Input:** Teks mentah transaksi + konteks jenis usaha (opsional).
* **Tugas:** Memecah kalimat menjadi array objek transaksi terstruktur dalam format JSON ketat.
* **Kategori Standar yang Didukung:**
  * Pemasukan: `Penjualan Produk`, `Jasa / Layanan`, `Pemasukan Lainnya`
  * Pengeluaran: `Bahan Baku`, `Operasional & Utilitas`, `Kemasan & Perlengkapan`, `Gaji / Upah`, `Prive / Pribadi`, `Lain-lain (Perlu Cek)`
* **Output JSON per Item:**
  ```json
  {
    "description": "Beli susu UHT",
    "type": "expense",
    "amount": 120000,
    "suggested_category": "Bahan Baku",
    "confidence": 0.96,
    "needs_review": false,
    "review_reason": null
  }
  ```

### Langkah 3: Deterministic Calculator (`calculator.ts`)
* **Input:** Array item hasil Agent 1 (atau array item yang sudah diedit user).
* **Tugas:** Menghitung secara eksak menggunakan TypeScript:
  * `total_income`: jumlah seluruh item `type === 'income'`
  * `total_expense`: jumlah seluruh item `type === 'expense'`
  * `net_cashflow`: `total_income - total_expense`
  * `category_totals`: agregasi nominal per kategori
  * `flagged_count`: jumlah item dengan `needs_review === true`

### Langkah 4: Agent 2 — Auditor & Insight Generator (`auditorAgent.ts`)
* **Input:** Daftar item terstruktur + hasil perhitungan deterministik.
* **Tugas:** Mengevaluasi kewajaran transaksi tanpa mengubah angka:
  * Menandai item yang ambigu (misalnya transaksi tanpa nominal jelas, kemungkinan ganda, atau pengeluaran pribadi/prive yang tercampur kas usaha).
  * Menyusun 2–3 poin ringkasan evaluasi harian yang singkat dan praktis dalam bahasa Indonesia.
* **Output JSON:**
  ```json
  {
    "summary_text": "Pemasukan hari ini didominasi penjualan produk sebesar Rp675.000 dengan margin kas bersih Rp440.000.",
    "warnings": [
      {
        "item_index": 4,
        "severity": "medium",
        "message": "Terdapat pengambilan kas pribadi (Prive) Rp50.000 — pastikan dipisahkan dari biaya operasional."
      }
    ],
    "actionable_tip": "Catat pengambilan pribadi di pos Prive agar perhitungan laba harian toko tetap akurat."
  }
  ```

### Langkah 5: Human-in-the-Loop Review & Approval
* Pengguna melihat seluruh item di tabel kerja:
  * Dapat mengubah **Kategori** via dropdown.
  * Dapat mengubah **Tipe** (`Pemasukan` / `Pengeluaran`) dan **Nominal**.
  * Dapat menambah item yang terlewat atau menghapus item duplikat.
  * Setiap kali pengguna mengubah data di layar, ringkasan angka di kartu atas langsung terhitung ulang secara instan di sisi klien.
* Pengguna menekan **"Setujui & Simpan Rekap"** → status sesi di Supabase diperbarui dari `pending_review` menjadi `approved`.

---

## 3. Skema Database PostgreSQL (Supabase)

```sql
-- Tabel sesi rekap harian
create table daily_recaps (
  id uuid primary key default gen_random_uuid(),
  recap_date date not null default current_date,
  business_name text default 'Usaha Saya',
  raw_input text not null,
  total_income numeric(14, 2) not null default 0,
  total_expense numeric(14, 2) not null default 0,
  net_cashflow numeric(14, 2) not null default 0,
  ai_summary text,
  ai_warnings jsonb default '[]'::jsonb,
  ai_tip text,
  status text not null default 'pending_review' check (status in ('pending_review', 'approved')),
  approved_at timestamptz,
  created_at timestamptz not null default now()
);

-- Tabel item transaksi terstruktur per sesi rekap
create table transaction_items (
  id uuid primary key default gen_random_uuid(),
  recap_id uuid not null references daily_recaps(id) on delete cascade,
  description text not null,
  type text not null check (type in ('income', 'expense')),
  amount numeric(14, 2) not null default 0,
  category text not null,
  ai_suggested_category text,
  confidence numeric(3, 2) default 1.00,
  needs_review boolean not null default false,
  review_reason text,
  is_verified_by_user boolean not null default false,
  created_at timestamptz not null default now()
);

create index idx_transaction_items_recap_id on transaction_items(recap_id);
create index idx_daily_recaps_status on daily_recaps(status);
```

---

## 4. Kontrak API Backend Next.js

### `POST /api/rekap/analyze`
* **Request Body:** `{ "rawInput": string, "businessName"?: string, "recapDate"?: string }`
* **Proses:** Jalankan `parserAgent` → `calculator` → `auditorAgent` → simpan ke Supabase (`status: 'pending_review'`).
* **Response (`200 OK`):** Mengembalikan objek `recap` lengkap beserta `items` dan metadata peringatan AI.

### `POST /api/rekap/approve`
* **Request Body:** `{ "recapId": string, "items": TransactionItemInput[] }`
* **Proses:** Hitung ulang total akhir di server menggunakan `calculator.ts` (validasi keamanan), perbarui baris di `transaction_items`, dan ubah `daily_recaps.status` menjadi `'approved'`.
* **Response (`200 OK`):** Mengembalikan data rekap final yang sudah disetujui.