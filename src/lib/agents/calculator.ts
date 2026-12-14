import type {
  CategoryType,
  TransactionItem,
} from "@/src/lib/types/transaction";

export interface CalculatorResult {
  total_income: number;
  total_expense: number;
  net_cashflow: number;
  category_totals: Partial<Record<CategoryType, number>>;
  flagged_count: number;
}

/**
 * Deterministic calculator for the multi-agent workflow.
 * This step never calls an LLM: all totals are derived directly from the
 * user-reviewed transaction items.
 */
export function calculateTransactions(
  items: readonly Pick<
    TransactionItem,
    "type" | "amount" | "category" | "needs_review"
  >[],
): CalculatorResult {
  const categoryTotals: Partial<Record<CategoryType, number>> = {};
  let totalIncome = 0;
  let totalExpense = 0;
  let flaggedCount = 0;

  for (const item of items) {
    if (item.type === "income") {
      totalIncome += item.amount;
    } else {
      totalExpense += item.amount;
    }

    categoryTotals[item.category] =
      (categoryTotals[item.category] ?? 0) + item.amount;

    if (item.needs_review) {
      flaggedCount += 1;
    }
  }

  return {
    total_income: totalIncome,
    total_expense: totalExpense,
    net_cashflow: totalIncome - totalExpense,
    category_totals: categoryTotals,
    flagged_count: flaggedCount,
  };
}

// Short aliases keep the deterministic step easy to call from API routes and UI.
export const calculateTotals = calculateTransactions;
export const calculate = calculateTransactions;

export default calculateTransactions;
