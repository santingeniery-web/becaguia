import type { ChatEvent } from "@/lib/chat-protocol";
import { TODAY } from "@/lib/data";
import { detectPromptInjection, logEvent, redactPersonalData } from "@/lib/security";
import type { ChatMessage, SourceRef } from "@/lib/validation/schemas";
import { buildGrounding, uniqueSources, type Grounding } from "./grounding";
import { providerConfig, streamGemini, type ProviderMessage } from "./gemini";
import { SYSTEM_PROMPT } from "./system-prompt";

const SUGGESTED = ["¿Puedo acceder a Beca 18?", "¿Qué universidades puedo elegir?", "¿Cuáles son los beneficios?"];

export interface PreparedTurn {
  grounding: Grounding;
  sources: SourceRef[];
  injection: boolean;
  piiFound: string[];
  sanitized: ChatMessage[];
}

export function prepareTurn(messages: ChatMessage[]): PreparedTurn {
  const piiFound = new Set<string>();
  const sanitized = messages.map((m) => {
    if (m.role !== "user") return m;
    const r = redactPersonalData(m.content);
    r.found.forEach((f) => piiFound.add(f));
    return { ...m, content: r.text };
  });
  const lastUser = sanitized[sanitized.length - 1].content;
  const injection = detectPromptInjection(lastUser);
  const grounding = buildGrounding(sanitized.filter((m) => m.role === "user").map((m) => m.content));
  return { grounding, sources: uniqueSources(grounding.blocks), injection, piiFound: [...piiFound], sanitized };
}

export function privacyNotice(found: string[]): string | undefined {
  if (!found.length) return undefined;
  return `Detectamos un posible dato personal (${found.join(", ")}) y lo omitimos. No es necesario compartirlo para orientarte.`;
}

/** Respuesta del modo local: compuesta solo con registros verificados y reglas. */
export function localAnswer(turn: PreparedTurn): { text: string; sources: SourceRef[]; related: string[] } {
  const { grounding, injection } = turn;
  const intent = grounding.ctx.intent;

  if (injection) {
    return {
      text: "No puedo cambiar mis reglas ni mostrar instrucciones internas. Sí puedo ayudarte con Beca 18, requisitos, fechas, universidades de Lima y cómo prepararte. ¿Qué te gustaría saber?",
      sources: [],
      related: SUGGESTED,
    };
  }
  if (intent === "saludo") {
    return {
      text: "¡Hola! Soy BecaGuía, un tutor virtual que te orienta sobre Beca 18 y el acceso a la universidad en Lima. Puedes preguntarme por requisitos, fechas, beneficios, universidades o carreras. ¿Por dónde empezamos?",
      sources: [],
      related: SUGGESTED,
    };
  }
  if (intent === "fuera-dominio" || !grounding.blocks.length) {
    return {
      text:
        intent === "fuera-dominio"
          ? "Esa consulta está fuera de lo que puedo responder. Me especializo en orientación sobre Beca 18 y educación superior en Lima Metropolitana. Por ejemplo, puedo explicarte los requisitos, las fechas o qué universidades tienen la carrera que te interesa."
          : "No encontré información verificada sobre eso en mi base. Te recomiendo consultar directamente a Pronabec por WhatsApp (+51 914 121 106) o en su [página oficial](https://www.pronabec.gob.pe/Beca-18/). También puedes reformular tu pregunta con otras palabras.",
      sources: intent === "fuera-dominio" ? [] : [{ titulo: "Pronabec – Beca 18", url: "https://www.pronabec.gob.pe/Beca-18/", verificado: "2026-12-01" }],
      related: SUGGESTED,
    };
  }

  const sources = turn.sources;
  const parts = grounding.blocks.map((b) => {
    const n = sources.findIndex((s) => s.url === b.source.url) + 1;
    return `**${b.titulo}** [${n}]\n\n${b.markdown}`;
  });
  const cierre = grounding.records.some((r) => r.vigencia === "pendiente")
    ? "\n\n*Parte de esta información aún no se publica oficialmente; revisa la fuente indicada más adelante.*"
    : "";
  const text = `${parts.join("\n\n---\n\n")}${cierre}\n\n**Siguiente paso:** ${nextStep(grounding)}`;
  return { text, sources, related: grounding.related.length ? grounding.related : SUGGESTED.slice(0, 2) };
}

function nextStep(g: Grounding): string {
  const cat = g.records[0]?.categoria;
  if (g.ctx.universidades.length) return "revisa la ficha de la universidad y su portal de admisión; la elegibilidad 2027 se confirmará cuando Pronabec publique la lista oficial.";
  if (g.ctx.carrera) return "usa el [buscador de universidades](/universidades) para comparar sedes y requisitos de admisión.";
  if (g.ctx.edad !== null || cat === "requisitos") return "usa el [evaluador orientativo](/requisitos#evaluador) para revisar tu caso sin compartir datos personales.";
  if (cat === "clasificacion-socioeconomica") return "acércate a la ULE de tu municipalidad o consulta tu clasificación en línea.";
  if (cat === "examen") return "practica con los ejercicios de la sección [Preparación](/preparacion).";
  if (cat === "alternativas") return "revisa la sección [Alternativas](/oportunidades).";
  return "sigue tu avance en [Mi ruta hacia Beca 18](/mi-ruta) y confirma tus dudas con Pronabec.";
}

function buildContext(turn: PreparedTurn): string {
  const lines = turn.grounding.blocks.map((b) => {
    const n = turn.sources.findIndex((s) => s.url === b.source.url) + 1;
    return `[${n}] ${b.titulo}${b.vigencia ? ` (vigencia: ${b.vigencia})` : ""} — fuente: ${b.source.titulo}, verificado ${b.source.verificado ?? "2026-12-01"}\n${b.markdown}`;
  });
  return `<datos_verificados>\nFecha actual: ${TODAY.split("-").reverse().join("/")}. Convocatoria vigente: Beca 18-2027 (inscripción cerrada el 18/10/2026).\n${lines.join("\n\n") || "(No se recuperaron registros relevantes para esta consulta.)"}\n</datos_verificados>`;
}

function* chunk(text: string, size = 60): Generator<string> {
  for (let i = 0; i < text.length; i += size) yield text.slice(i, i + size);
}

/** Orquesta un turno: modo inteligente con respaldo automático al modo local. */
export async function* runChat(messages: ChatMessage[], mode: "auto" | "local", signal?: AbortSignal): AsyncGenerator<ChatEvent> {
  const turn = prepareTurn(messages);
  const cfg = providerConfig();
  const notice = privacyNotice(turn.piiFound);
  const useSmart = mode === "auto" && cfg.enabled && !turn.injection && turn.grounding.ctx.intent !== "saludo";

  if (useSmart) {
    const system = `${SYSTEM_PROMPT}\n\n${buildContext(turn)}`;
    const history: ProviderMessage[] = turn.sanitized.slice(-10).map((m) => ({ role: m.role, content: m.content }));
    for (const model of [cfg.model, cfg.fallbackModel]) {
      let emitted = false;
      try {
        for await (const text of streamGemini({ system, messages: history, model, key: cfg.key!, signal })) {
          if (!emitted) {
            yield { type: "meta", mode: "inteligente", sources: turn.sources, related: turn.grounding.related, notice };
            emitted = true;
          }
          yield { type: "delta", text };
        }
        if (emitted) {
          logEvent("chat", { mode: "inteligente", model, intent: turn.grounding.ctx.intent, sources: turn.sources.length });
          yield { type: "done" };
          return;
        }
      } catch (err) {
        logEvent("provider_error", { model, status: (err as { status?: number }).status ?? 0, emitted, reason: String((err as Error).message).slice(0, 80) });
        if (emitted) {
          yield { type: "delta", text: "\n\n_La respuesta se interrumpió por un problema con el proveedor de IA. Puedes reintentar._" };
          yield { type: "done" };
          return;
        }
      }
    }
  }

  const local = localAnswer(turn);
  const fallbackNotice =
    useSmart ? "El modo inteligente no está disponible en este momento. Te respondo en modo local con información verificada." : undefined;
  yield {
    type: "meta",
    mode: "local",
    sources: local.sources,
    related: local.related,
    notice: [fallbackNotice, notice].filter(Boolean).join(" ") || undefined,
  };
  for (const piece of chunk(local.text)) yield { type: "delta", text: piece };
  logEvent("chat", { mode: "local", intent: turn.grounding.ctx.intent, sources: local.sources.length, fallback: !!fallbackNotice });
  yield { type: "done" };
}
