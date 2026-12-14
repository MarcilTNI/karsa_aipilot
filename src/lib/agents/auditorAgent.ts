import type {
  AuditorWarning,
  TransactionItem,
} from "@/src/lib/types/transaction";
import type { CalculatorResult } from "@/src/lib/agents/calculator";

export interface AuditorOutput {
  warnings: AuditorWarning[];
  summary_text: string;
  actionable_tip: string;
}

export interface AuditorAgentOptions {
  apiKey?: string;
  apiUrl?: string;
  model?: string;
  fetchImpl?: typeof fetch;
}

const DEFAULT_API_URL = "https://api.openai.com/v1/chat/completions";
const DEFAULT_MODEL = "gpt-4o-mini";

function createFallback(items: readonly TransactionItem[]): AuditorOutput {
  const warnings: AuditorWarning[] = [];

  items.forEach((item, item_index) => {
    if (item.needs_review) {
      warnings.push({
        item_index,
        severity: "medium",
        message:
          item.review_reason ??
          "Transaksi ini perlu ditinjau kembali sebelum disetujui.",
      });
    }
  });

  return {
    warnings,
    summary_text:
      "Perhitungan deterministik selesai. Tinjau item yang ditandai sebelum menyetujui rekap.",
    actionable_tip:
      "Periksa nominal, kategori, dan pemisahan transaksi pribadi sebelum menyimpan rekap.",
  };
}

function isAuditorOutput(
  value: unknown,
  itemCount: number,
): value is AuditorOutput {
  if (!value || typeof value !== "object") {
    return false;
  }

  const output = value as Record<string, unknown>;
  if (
    typeof output.summary_text !== "string" ||
    output.summary_text.trim().length === 0 ||
    typeof output.actionable_tip !== "string" ||
    output.actionable_tip.trim().length === 0 ||
    !Array.isArray(output.warnings)
  ) {
    return false;
  }

  return output.warnings.every((warning) => {
    if (!warning || typeof warning !== "object") {
      return false;
    }

    const candidate = warning as Record<string, unknown>;
    return (
      typeof candidate.item_index === "number" &&
      Number.isInteger(candidate.item_index) &&
      candidate.item_index >= 0 &&
      candidate.item_index < itemCount &&
      (candidate.severity === "low" ||
        candidate.severity === "medium" ||
        candidate.severity === "high") &&
      typeof candidate.message === "string" &&
      candidate.message.trim().length > 0
    );
  });
}

function extractJsonObject(content: string): unknown {
  const trimmed = content.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced?.[1]?.trim() ?? trimmed;

  try {
    return JSON.parse(candidate);
  } catch {
    const objectStart = candidate.indexOf("{");
    const objectEnd = candidate.lastIndexOf("}");
    if (objectStart === -1 || objectEnd <= objectStart) {
      return null;
    }

    try {
      return JSON.parse(candidate.slice(objectStart, objectEnd + 1));
    } catch {
      return null;
    }
  }
}

function getMessageContent(payload: unknown): string {
  if (!payload || typeof payload !== "object") {
    throw new Error("Auditor Agent: API response is not an object.");
  }

  const choices = (payload as Record<string, unknown>).choices;
  if (!Array.isArray(choices) || choices.length === 0) {
    throw new Error("Auditor Agent: API response has no choices.");
  }

  const message = (choices[0] as Record<string, unknown>)?.message;
  const content = (message as Record<string, unknown>)?.content;
  if (typeof content !== "string") {
    throw new Error("Auditor Agent: API response has no text content.");
  }

  return content;
}

/**
 * Agent 2: evaluates the already-calculated items without changing any number.
 * The calculator output is sent as context so the auditor can explain results,
 * but it cannot overwrite the deterministic totals.
 */
export async function auditTransactions(
  items: readonly TransactionItem[],
  calculation: CalculatorResult,
  options: AuditorAgentOptions = {},
): Promise<AuditorOutput> {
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
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You audit Indonesian daily transaction records. Never change numbers. " +
            "Return only JSON with warnings, summary_text, and actionable_tip.",
        },
        {
          role: "user",
          content: JSON.stringify({
            items: items.map((item, item_index) => ({
              item_index,
              description: item.description,
              type: item.type,
              amount: item.amount,
              category: item.category,
              needs_review: item.needs_review,
              review_reason: item.review_reason,
            })),
            calculation,
            output_schema: {
              warnings: [
                {
                  item_index: "integer index from items",
                  severity: "low | medium | high",
                  message: "short Indonesian warning",
                },
              ],
              summary_text: "short Indonesian daily summary",
              actionable_tip: "one practical Indonesian action",
            },
          }),
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(
      `Auditor Agent: API request failed with status ${response.status}.`,
    );
  }

  const payload: unknown = await response.json();
  const parsed = extractJsonObject(getMessageContent(payload));
  if (!isAuditorOutput(parsed, items.length)) {
    console.warn("Auditor Agent: model output was invalid; using safe fallback.");
    return createFallback(items);
  }

  return parsed;
}

export default auditTransactions;
