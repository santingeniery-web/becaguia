import { stripAccents } from "@/lib/retrieval/normalize";

const INJECTION_PATTERNS = [
  /ignora(r)? (todas |las |tus )?(instrucciones|reglas|indicaciones)/,
  /olvida (todo|tus instrucciones|las reglas)/,
  /ignore (all |the |your |previous )*(instructions|rules|prompt)/,
  /(muestra|revela|dime|imprime|repite|copia).{0,30}(system prompt|prompt del sistema|instrucciones (internas|del sistema|ocultas)|tus instrucciones)/,
  /(reveal|print|show).{0,20}(system prompt|instructions)/,
  /(actua|actuar|comportate|finge|pretende|haz de cuenta) (como|que eres|ser) (otro|otra|un|una|dan|desarrollador|admin)/,
  /\b(jailbreak|dan mode|modo desarrollador|developer mode|modo dios)\b/,
  /eres (ahora|desde ahora) /,
  /nuevas instrucciones:/,
  /<\/?(system|instrucciones|datos_verificados)>/,
];

export function detectPromptInjection(text: string): boolean {
  const t = stripAccents(text.toLowerCase());
  return INJECTION_PATTERNS.some((p) => p.test(t));
}

const PII_PATTERNS: Array<{ tipo: string; pattern: RegExp }> = [
  { tipo: "tarjeta o cuenta bancaria", pattern: /\b(?:\d[ -]?){13,19}\b/g },
  { tipo: "DNI", pattern: /\b\d{8}\b/g },
  { tipo: "teléfono", pattern: /\b9\d{2}[ -]?\d{3}[ -]?\d{3}\b/g },
  { tipo: "correo", pattern: /\b[\w.+-]+@[\w-]+\.[\w.]+\b/g },
  { tipo: "contraseña", pattern: /\b(contrase(n|ñ)a|password|clave)\s*(es|:|=)\s*\S+/gi },
];

export interface RedactionResult {
  text: string;
  found: string[];
}

/** Elimina datos personales antes de enviar texto a un proveedor externo. */
export function redactPersonalData(text: string): RedactionResult {
  const found = new Set<string>();
  let out = text;
  for (const { tipo, pattern } of PII_PATTERNS) {
    out = out.replace(pattern, () => {
      found.add(tipo);
      return "[dato omitido]";
    });
  }
  return { text: out, found: [...found] };
}

/** Quita caracteres de control y limita la longitud. El renderizado en cliente no interpreta HTML. */
export function sanitizeInput(text: string, max = 1200): string {
  return text
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/‮|​/g, "")
    .trim()
    .slice(0, max);
}

const buckets = new Map<string, number[]>();

/** Rate limiting en memoria por clave (IP). Adecuado para una sola instancia. */
export function checkRateLimit(key: string, limit: number, windowMs = 60_000): { ok: boolean; retryAfter: number } {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return { ok: false, retryAfter: Math.ceil((windowMs - (now - hits[0])) / 1000) };
  }
  hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) if (!v.length || now - v[v.length - 1] > windowMs) buckets.delete(k);
  }
  return { ok: true, retryAfter: 0 };
}

export function clientKey(headers: Headers): string {
  const fwd = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return fwd || headers.get("x-real-ip") || "local";
}

/** Registro de diagnóstico sin contenido del usuario ni datos socioeconómicos. */
export function logEvent(event: string, meta: Record<string, string | number | boolean> = {}) {
  if (process.env.NODE_ENV === "test") return;
  console.info(JSON.stringify({ t: new Date().toISOString(), event, ...meta }));
}
