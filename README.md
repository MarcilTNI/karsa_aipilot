# KasPilot AI — Agen Rekap & Ringkasan Transaksi Harian UMKM

**KasPilot AI** adalah aplikasi web berbasis **Next.js (App Router) + TypeScript + Supabase** yang membantu pelaku UMKM merapikan catatan transaksi harian yang berantakan menjadi rekap keuangan terstruktur melalui alur **AI Agent + Human-in-the-Loop**.

> **Prinsip Utama Sistem:** AI mengerjakan tugas berulang dan administratif (memecah catatan mentah, menyarankan kategori, dan mendeteksi transaksi janggal), perhitungan angka dilakukan secara pasti oleh kode TypeScript, sementara **keputusan validasi dan persetujuan akhir tetap berada di tangan manusia**.

---

## Masalah yang Diselesaikan
1. **Catatan Harian Tidak Terstruktur:** Pelaku UMKM sering mencatat keluar-masuk kas secara acak (di chat, catatan HP, atau buku kas) sehingga sulit direkap cepat.
2. **Risiko Salah Kategori & Salah Hitung:** Mengandalkan LLM murni untuk menjumlahkan nominal rawan halusinasi angka, sedangkan rekap manual memakan waktu.
3. **Deteksi Dini Kebocoran Kas:** Pengeluaran ganda, kenaikan biaya mendadak, atau transaksi ambigu sering terlambat disadari.
4. **Kontrol Penuh Pengguna (*Human-in-the-Loop*):** Pengguna tidak menerima hasil mentah AI begitu saja—setiap kategori dan peringatan wajib ditinjau dan disetujui sebelum dikunci ke database.

---

## Arsitektur Teknis (Jalur 1 — Backend Next.js)

```text
[Input Catatan Harian di UI]
        │
        ▼
[Next.js API Route / Server Action]
        ├──► 1. Agent Parser & Categorizer (LLM JSON Output)
        ├──► 2. Deterministic Calculator (TypeScript Math Engine)
        └──► 3. Agent Auditor (Deteksi Anomali & Ringkasan)
        │
        ▼
[Draft Rekap Disimpan ke Supabase (status: 'pending_review')]
        │
        ▼
[Human-in-the-Loop Workspace di Dashboard]
   • User mengecek item bertanda "Perlu Dicek"
   • User mengedit kategori / nominal / tipe transaksi
   • User menekan "Setujui Rekap"
        │
        ▼
[Supabase PostgreSQL (status: 'approved')]
```

---

## Tech Stack
* **Framework:** Next.js 15 (App Router) + TypeScript
* **Styling & UI:** Tailwind CSS + Lucide Icons + Recharts (opsional untuk visualisasi ringkas)
* **Database:** Supabase (PostgreSQL)
* **AI Integration:** Backend Next.js Route Handlers memanggil LLM API (mis. Gemini Flash / Claude Haiku) dengan *Structured JSON Output*

---

## Struktur Folder yang Direkomendasikan

```text
src/
├── app/
│   ├── api/
│   │   ├── rekap/
│   │   │   ├── analyze/route.ts      # Menjalankan pipeline AI Agent
│   │   │   └── approve/route.ts      # Menyimpan keputusan final manusia
│   ├── history/page.tsx              # Halaman riwayat rekap yang sudah disetujui
│   ├── layout.tsx                    # Root layout dengan navigasi bersih
│   └── page.tsx                      # Dashboard utama (Above-the-fold summary + workspace)
├── components/
│   ├── dashboard/
│   │   ├── SummaryCards.tsx          # 4 kartu metrik utama di baris atas
│   │   ├── TransactionInputPanel.tsx # Form input & tombol contoh data demo
│   │   ├── ReviewTablePanel.tsx      # Tabel interaktif human-in-the-loop
│   │   ├── AuditorInsightCard.tsx    # Kartu peringatan anomali & ringkasan AI
│   │   └── CategoryBreakdownBar.tsx  # Visualisasi proporsi kategori yang bersih
│   └── ui/                           # Komponen atomik (Badge, Button, Card, Modal)
├── lib/
│   ├── agents/
│   │   ├── parserAgent.ts            # Agen 1: Ekstraksi & kategorisasi item
│   │   ├── calculator.ts             # Logika pasti penjumlahan pemasukan/pengeluaran
│   │   └── auditorAgent.ts           # Agen 2: Pemeriksa anomali & penyusun insight
│   ├── supabase/
│   │   ├── client.ts                 # Browser Supabase client
│   │   └── server.ts                 # Server Supabase client
│   └── types/
│       └── transaction.ts            # Definisi tipe TypeScript utama
└── supabase/
    └── schema.sql                    # Skema tabel PostgreSQL
```

---

## Cara Menjalankan Proyek Secara Lokal

1. **Instalasi Dependensi:**
   ```bash
   npm install
   ```

2. **Konfigurasi Environment Variables (`.env.local`):**
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   AI_API_KEY=your_llm_api_key
   ```

3. **Setup Database:**
   Jalankan isi file `supabase/schema.sql` melalui SQL Editor di dashboard Supabase.

4. **Jalankan Server Pengembangan:**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` di browser.