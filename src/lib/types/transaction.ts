export type CategoryType =
  | "Penjualan Produk"
  | "Jasa / Layanan"
  | "Pemasukan Lainnya"
  | "Bahan Baku"
  | "Operasional & Utilitas"
  | "Kemasan & Perlengkapan"
  | "Gaji / Upah"
  | "Prive / Pribadi"
  | "Lain-lain (Perlu Cek)";

export type TransactionType = "income" | "expense";

export type RecapStatus = "pending_review" | "approved";

export type AuditorSeverity = "low" | "medium" | "high";

export interface TransactionItem {
  id: string;
  recap_id: string;
  description: string;
  type: TransactionType;
  amount: number;
  category: CategoryType;
  ai_suggested_category: CategoryType | null;
  confidence: number;
  needs_review: boolean;
  review_reason: string | null;
  is_verified_by_user: boolean;
  created_at: string;
}

export interface TransactionItemInput {
  id?: string;
  description: string;
  type: TransactionType;
  amount: number;
  category: CategoryType;
  ai_suggested_category?: CategoryType | null;
  confidence?: number;
  needs_review: boolean;
  review_reason?: string | null;
  is_verified_by_user?: boolean;
}

export interface DailyRecap {
  id: string;
  recap_date: string;
  business_name: string;
  raw_input: string;
  total_income: number;
  total_expense: number;
  net_cashflow: number;
  ai_summary: string | null;
  ai_warnings: AuditorWarning[];
  ai_tip: string | null;
  status: RecapStatus;
  approved_at: string | null;
  created_at: string;
  items?: TransactionItem[];
}

export interface AuditorWarning {
  item_index: number;
  severity: AuditorSeverity;
  message: string;
}
