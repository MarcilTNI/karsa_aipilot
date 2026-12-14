import type {
  CategoryType,
  TransactionType,
} from "@/src/lib/types/transaction";

export const TRANSACTION_CATEGORIES: readonly CategoryType[] = [
  "Penjualan Produk",
  "Jasa / Layanan",
  "Pemasukan Lainnya",
  "Bahan Baku",
  "Operasional & Utilitas",
  "Kemasan & Perlengkapan",
  "Gaji / Upah",
  "Prive / Pribadi",
  "Lain-lain (Perlu Cek)",
];

export interface ParsedTransactionItem {
  description: string;
  type: TransactionType;
  amount: number;
  suggested_category: CategoryType;
  confidence: number;
  needs_review: boolean;
  review_reason: string | null;
}

export interface ParserAgentOptions {
  apiKey?: string;
  apiUrl?: string;
  model?: string;
  fetchImpl?: typeof fetch;
}

const DEFAULT_API_URL = "https://api.openai.com/v1/chat/completions";
const DEFAULT_MODEL = "gpt-4o-mini";

export function isTransactionCategory(
  value: unknown,
): value is CategoryType {
  return (
    typeof value === "string" &&
    TRANSACTION_CATEGORIES.includes(value as CategoryType)
  );
}

function isParsedTransaction(value: unknown): value is ParsedTransactionItem {
  if (!value || typeof value !== "object") {
    return false;
  }

  const item = value as Record<string, unknown>;
  return (
    typeof item.description === "string" &&
    item.description.trim().length > 0 &&
    (item.type === "income" || item.type === "expense") &&
    typeof item.amount === "number" &&
    Number.isFinite(item.amount) &&
    item.amount >= 0 &&
    isTransactionCategory(item.suggested_category) &&
    typeof item.confidence === "number" &&
    Number.isFinite(item.confidence) &&
    item.confidence >= 0 &&
    item.confidence <= 1 &&
    typeof item.needs_review === "boolean" &&
    (item.review_reason === null ||
      typeof item.review_reason === "string")
  );
}

function extractJsonArray(content: string): unknown {
  const trimmed = content.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced?.[1]?.trim() ?? trimmed;

  try {
    return JSON.parse(candidate);
  } catch {
    const arrayStart = candidate.indexOf("[");
    const arrayEnd = candidate.lastIndexOf("]");
    if (arrayStart === -1 || arrayEnd <= arrayStart) {
      return null;
    }

    try {
      return JSON.parse(candidate.slice(arrayStart, arrayEnd + 1));
    } catch {
      return null;
    }
  }
}

function parseLlmContent(content: string): ParsedTransactionItem[] {
  const parsed = extractJsonArray(content);
  if (
    !Array.isArray(parsed) ||
    !parsed.every(isParsedTransaction)
  ) {
    // Invalid model output is deliberately converted to an empty result.
    // The caller can ask the user to retry instead of accepting malformed data.
    console.warn("Parser Agent: model output was not a valid transaction array.");
    return [];
  }

  return parsed;
}

function getMessageContent(payload: unknown): string {
  if (!payload || typeof payload !== "object") {
    throw new Error("Parser Agent: API response is not an object.");
  }

  const choices = (payload as Record<string, unknown>).choices;
  if (!Array.isArray(choices) || choices.length === 0) {
    throw new Error("Parser Agent: API response has no choices.");
  }

  const message = (choices[0] as Record<string, unknown>)?.message;
  const content = (message as Record<string, unknown>)?.content;
  if (typeof content !== "string") {
    throw new Error("Parser Agent: API response has no text content.");
  }

  return content;
}

/**
 * Agent 1: converts raw notes into strict structured transaction items.
 * It uses an OpenAI-compatible chat-completions endpoint and validates every
 * field before returning data to the deterministic calculator.
 */
export async function parseTransactions(
  rawText: string,
  businessContext = "",
  options: ParserAgentOptions = {},
): Promise<ParsedTransactionItem[]> {
  const apiKey = options.apiKey ?? process.env.AI_API_KEY;
  if (!apiKey) {
    throw new Error("AI_API_KEY is not configured.");
  }

  const apiUrl =
    options.apiUrl ?? process.env.AI_API_URL ?? DEFAULT_API_URL;
  const model =
    options.model ?? process.env.AI_API_MODEL ?? DEFAULT_MODEL;
  const fetchImpl = options.fetchImpl ?? fetch;

  const response = await fetchImpl(apiUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      temperature: 0,
      messages: [
        {
          role: "system",
          content:
            "You parse Indonesian daily transaction notes. Return only a JSON array. " +
            "Use the exact categories provided and keep descriptions concise. " +
            "Use null for review_reason when needs_review is false.",
        },
        {
          role: "user",
          content: JSON.stringify({
            raw_text: rawText,
            business_context: businessContext,
            categories: TRANSACTION_CATEGORIES,
            output_schema: {
              description: "string",
              type: "income | expense",
              amount: "number",
              suggested_category: "exact category from categories",
              confidence: "number from 0 to 1",
              needs_review: "boolean",
              review_reason: "string | null",
            },
          }),
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(
      `Parser Agent: API request failed with status ${response.status}.`,
    );
  }

  const payload: unknown = await response.json();
  return parseLlmContent(getMessageContent(payload));
}

export default parseTransactions;
