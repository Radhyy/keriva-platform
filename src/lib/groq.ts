/**
 * Groq API Client with Round-Robin Load Balancing & Automatic Failover
 * --------------------------------------------------------------------
 * Reads `GROQ_API_KEYS` (comma-separated) or `GROQ_API_KEY` from `.env`.
 * - Distributes requests across keys in round-robin order.
 * - If a key fails (401, 403, 429 rate limit, 5xx, or network timeout),
 *   automatically fails over to the next key until all keys are tried.
 */

const GROQ_ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const DEFAULT_MODEL = "openai/gpt-oss-120b";

let roundRobinIndex = 0;

function getGroqApiKeys(): string[] {
  const multi = process.env.GROQ_API_KEYS ?? "";
  const single = process.env.GROQ_API_KEY ?? "";
  const raw = multi || single;

  return raw
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
}

export type GroqMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

type GroqChoice = {
  message?: {
    content?: string | null;
  };
};

type GroqResponse = {
  choices?: GroqChoice[];
};

export async function groqChatJson<T>({
  messages,
  model = DEFAULT_MODEL,
  temperature = 0.3,
}: {
  messages: GroqMessage[];
  model?: string;
  temperature?: number;
}): Promise<{ data: T; keyIndexUsed: number }> {
  const keys = getGroqApiKeys();
  if (keys.length === 0) {
    throw new Error("GROQ_API_KEYS belum diatur di file .env");
  }

  const startIndex = roundRobinIndex % keys.length;
  roundRobinIndex = (roundRobinIndex + 1) % keys.length;

  let lastError: string = "Gagal menghubungi Groq API";

  for (let attempt = 0; attempt < keys.length; attempt++) {
    const keyIdx = (startIndex + attempt) % keys.length;
    const apiKey = keys[keyIdx];

    try {
      const response = await fetch(GROQ_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature,
          response_format: { type: "json_object" },
          messages,
        }),
        signal: AbortSignal.timeout(25000),
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => "");
        lastError = `Key #${keyIdx + 1} HTTP ${response.status}: ${errText.slice(0, 160)}`;
        continue;
      }

      const json = (await response.json()) as GroqResponse;
      const content = json.choices?.[0]?.message?.content;
      if (!content) {
        lastError = `Key #${keyIdx + 1} mengembalikan respons kosong`;
        continue;
      }

      const parsed = JSON.parse(content) as T;
      return { data: parsed, keyIndexUsed: keyIdx + 1 };
    } catch (err) {
      lastError =
        err instanceof Error
          ? `Key #${keyIdx + 1}: ${err.message}`
          : `Key #${keyIdx + 1} error`;
    }
  }

  throw new Error(`Semua ${keys.length} Groq API key gagal: ${lastError}`);
}
