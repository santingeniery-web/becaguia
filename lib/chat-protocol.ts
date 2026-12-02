import type { SourceRef } from "@/lib/validation/schemas";

export type ChatMode = "inteligente" | "local";

export type ChatEvent =
  | { type: "meta"; mode: ChatMode; sources: SourceRef[]; notice?: string; related?: string[] }
  | { type: "delta"; text: string }
  | { type: "done" }
  | { type: "error"; code: "rate_limit" | "invalid" | "provider" | "server"; message: string };

export function encodeEvent(event: ChatEvent): string {
  return JSON.stringify(event) + "\n";
}

export async function* readEvents(body: ReadableStream<Uint8Array>): AsyncGenerator<ChatEvent> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let idx: number;
    while ((idx = buffer.indexOf("\n")) >= 0) {
      const line = buffer.slice(0, idx).trim();
      buffer = buffer.slice(idx + 1);
      if (line) yield JSON.parse(line) as ChatEvent;
    }
  }
  if (buffer.trim()) yield JSON.parse(buffer) as ChatEvent;
}
