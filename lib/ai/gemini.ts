export interface ProviderMessage {
  role: "user" | "assistant";
  content: string;
}

export class ProviderError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

export function providerConfig() {
  const provider = (process.env.AI_PROVIDER ?? "gemini").toLowerCase();
  const key = process.env.GEMINI_API_KEY?.trim();
  return {
    enabled: provider === "gemini" && !!key,
    key,
    model: process.env.GEMINI_MODEL?.trim() || "gemini-flash-lite-latest",
    fallbackModel: process.env.GEMINI_FALLBACK_MODEL?.trim() || "gemini-flash-latest",
  };
}

const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models";

/** Llama a Gemini con streaming SSE y produce fragmentos de texto. */
export async function* streamGemini(opts: {
  system: string;
  messages: ProviderMessage[];
  model: string;
  key: string;
  signal?: AbortSignal;
}): AsyncGenerator<string> {
  const body = {
    systemInstruction: { parts: [{ text: opts.system }] },
    contents: opts.messages.map((m) => ({ role: m.role === "assistant" ? "model" : "user", parts: [{ text: m.content }] })),
    generationConfig: { temperature: 0.1, maxOutputTokens: 1400 },
    safetySettings: [
      { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
      { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
      { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
      { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_MEDIUM_AND_ABOVE" },
    ],
  };
  const timeout = AbortSignal.timeout(30_000);
  const signal = opts.signal ? AbortSignal.any([opts.signal, timeout]) : timeout;
  const res = await fetch(`${ENDPOINT}/${encodeURIComponent(opts.model)}:streamGenerateContent?alt=sse`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": opts.key },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok || !res.body) throw new ProviderError(`Proveedor respondió ${res.status}`, res.status);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let emitted = false;
  let finishReason: string | undefined;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let idx: number;
    while ((idx = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, idx).trim();
      buffer = buffer.slice(idx + 1);
      if (!line.startsWith("data:")) continue;
      const payload = line.slice(5).trim();
      if (!payload) continue;
      let json: {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string; thought?: boolean }> }; finishReason?: string }>;
        promptFeedback?: { blockReason?: string };
      };
      try {
        json = JSON.parse(payload);
      } catch {
        continue;
      }
      if (json.promptFeedback?.blockReason) throw new ProviderError(`Consulta bloqueada (${json.promptFeedback.blockReason})`);
      const candidate = json.candidates?.[0];
      if (candidate?.finishReason) finishReason = candidate.finishReason;
      for (const part of candidate?.content?.parts ?? []) {
        if (part.text && !part.thought) {
          emitted = true;
          yield part.text;
        }
      }
    }
  }
  if (!emitted) throw new ProviderError(`Respuesta vacía del proveedor (${finishReason ?? "sin motivo"})`);
}
