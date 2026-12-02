import { runChat } from "@/lib/ai/chat";
import { encodeEvent } from "@/lib/chat-protocol";
import { checkRateLimit, clientKey, logEvent, sanitizeInput } from "@/lib/security";
import { ChatRequestSchema } from "@/lib/validation/schemas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const json = (status: number, code: string, message: string, headers: Record<string, string> = {}) =>
  Response.json({ code, message }, { status, headers });

export async function POST(req: Request) {
  const limit = Number(process.env.CHAT_RATE_LIMIT_PER_MINUTE ?? 60);
  const rl = checkRateLimit(`chat:${clientKey(req.headers)}`, Number.isFinite(limit) && limit > 0 ? limit : 60);
  if (!rl.ok) {
    return json(429, "rate_limit", `Enviaste muchas preguntas seguidas. Espera ${rl.retryAfter} segundos e inténtalo de nuevo.`, {
      "Retry-After": String(rl.retryAfter),
    });
  }

  const length = Number(req.headers.get("content-length") ?? 0);
  if (length > 64_000) return json(413, "invalid", "La conversación es demasiado larga. Inicia una nueva conversación.");

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return json(400, "invalid", "Solicitud no válida.");
  }
  const parsed = ChatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return json(400, "invalid", parsed.error.issues[0]?.message ?? "Solicitud no válida.");
  }
  const messages = parsed.data.messages
    .map((m) => ({ ...m, content: sanitizeInput(m.content, m.role === "user" ? 1200 : 4000) }))
    .filter((m) => m.content.length > 0);
  if (!messages.length || messages[messages.length - 1].role !== "user") return json(400, "invalid", "Escribe una pregunta.");

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const ev of runChat(messages, parsed.data.mode, req.signal)) controller.enqueue(encoder.encode(encodeEvent(ev)));
      } catch (err) {
        logEvent("chat_error", { name: (err as Error).name });
        controller.enqueue(encoder.encode(encodeEvent({ type: "error", code: "server", message: "Ocurrió un error inesperado. Inténtalo de nuevo." })));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store", "x-content-type-options": "nosniff" },
  });
}
