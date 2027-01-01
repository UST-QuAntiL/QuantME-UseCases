// Replaces the Mistral client of the generation backend. With GROQ_API_KEY, all requests are sent to
// Groq; otherwise the Mistral API is used as in the evaluation of the paper.
import { Mistral } from "@mistralai/mistralai";
import { mistralApiKey } from "./config";

const groqApiKey = process.env.GROQ_API_KEY;
const groqModel = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
const groqUrl = process.env.GROQ_BASE_URL || "https://api.groq.com/openai/v1";

/** The free plan of Groq allows 8,000 tokens per minute, which the full prompt would exceed. */
export const useCompactPrompt = Boolean(groqApiKey);

const MAX_ATTEMPTS = 6;
/** Longer waiting times indicate that the daily limit is reached. */
const MAX_WAIT_SECONDS = 120;

const sleep = (seconds: number) => new Promise((resolve) => setTimeout(resolve, seconds * 1000));

async function completeWithGroq(request: { messages: any[] }): Promise<any> {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(`${groqUrl}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${groqApiKey}` },
      body: JSON.stringify({
        model: groqModel,
        messages: request.messages,
        temperature: 0,
        max_completion_tokens: 3500,
        ...(groqModel.startsWith("openai/gpt-oss") ? { reasoning_effort: "low" } : {}),
      }),
    });
    if (response.ok) return response.json();

    const body: any = await response.json().catch(() => ({}));
    const message = body?.error?.message ?? response.statusText;
    const retryable = response.status === 429 || response.status >= 500;
    const waitSeconds = Number(response.headers.get("retry-after")) || 5 * attempt;
    if (!retryable || attempt >= MAX_ATTEMPTS || waitSeconds > MAX_WAIT_SECONDS) {
      throw new Error(`Groq API error ${response.status}: ${message}`);
    }
    console.log(`Groq API returned ${response.status}, retrying in ${waitSeconds} s`);
    await sleep(waitSeconds + 1);
  }
}

export const mistral: { chat: { complete: (request: any) => Promise<any> } } = groqApiKey
  ? { chat: { complete: completeWithGroq } }
  : new Mistral({ apiKey: mistralApiKey });

/** The content is either a plain string or a list of content chunks - flatten both to text. */
export function extractText(content: any): string {
  if (!content) return "";
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((c) => (typeof c === "string" ? c : c.text ?? ""))
      .join("");
  }
  return "";
}

/** Strips ``` fences that the model sometimes wraps its QLCM answer in. */
export function stripCodeFences(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed.startsWith("```")) return trimmed;
  return trimmed
    .replace(/^```[a-zA-Z]*\s*\n?/, "")
    .replace(/```\s*$/, "")
    .trim();
}
