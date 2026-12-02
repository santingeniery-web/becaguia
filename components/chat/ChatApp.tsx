"use client";

import {
  AlertTriangle,
  BookOpenCheck,
  Check,
  Copy,
  Cpu,
  Plus,
  RotateCcw,
  SendHorizontal,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { readEvents, type ChatMode } from "@/lib/chat-protocol";
import type { SourceRef } from "@/lib/validation/schemas";
import { Markdown, isOfficialUrl } from "./Markdown";

interface UiMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  mode?: ChatMode;
  sources?: SourceRef[];
  related?: string[];
  notice?: string;
  status?: "streaming" | "done" | "error";
  error?: string;
  rating?: "up" | "down";
}

const STORAGE_KEY = "becaguia:chat:v1";
const PREF_KEY = "becaguia:modo";
const MAX = 1200;

export const SUGGESTIONS = [
  "¿Puedo acceder a Beca 18?",
  "¿Qué universidades puedo elegir?",
  "¿Cómo consigo mi clasificación socioeconómica?",
  "¿Cuáles son los beneficios?",
  "Quiero estudiar una carrera de ingeniería.",
  "Ayúdame a preparar mi postulación.",
];

const uid = () => Math.random().toString(36).slice(2, 10);

function load(): UiMessage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as UiMessage[];
    return Array.isArray(parsed) ? parsed.filter((m) => m.status !== "streaming").slice(-40) : [];
  } catch {
    return [];
  }
}

export function ChatApp({ initialQuestion, smartAvailable }: { initialQuestion?: string; smartAvailable: boolean }) {
  const [messages, setMessages] = useState<UiMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [preferLocal, setPreferLocal] = useState(!smartAvailable);
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const initialSent = useRef(false);

  useEffect(() => {
    setMessages(load());
    try {
      if (localStorage.getItem(PREF_KEY) === "local") setPreferLocal(true);
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.filter((m) => m.status !== "streaming").slice(-40)));
    } catch {}
  }, [messages, loaded]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const send = useCallback(
    async (text: string, history?: UiMessage[]) => {
      const question = text.trim().slice(0, MAX);
      if (!question || busy) return;
      const base = history ?? messages;
      const userMsg: UiMessage = { id: uid(), role: "user", content: question, status: "done" };
      const botId = uid();
      const next = [...base, userMsg, { id: botId, role: "assistant" as const, content: "", status: "streaming" as const }];
      setMessages(next);
      setInput("");
      setBusy(true);
      setStatus("BecaGuía está escribiendo una respuesta…");

      const payload = {
        mode: preferLocal ? "local" : "auto",
        messages: [...base, userMsg]
          .filter((m) => m.status !== "error" && m.content)
          .slice(-12)
          .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) })),
      };

      const update = (patch: Partial<UiMessage> | ((m: UiMessage) => Partial<UiMessage>)) =>
        setMessages((prev) => prev.map((m) => (m.id === botId ? { ...m, ...(typeof patch === "function" ? patch(m) : patch) } : m)));

      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
        if (!res.ok || !res.body) {
          const data = await res.json().catch(() => null);
          throw new Error(data?.message ?? "No se pudo obtener una respuesta. Inténtalo de nuevo.");
        }
        for await (const ev of readEvents(res.body)) {
          if (ev.type === "meta") update({ mode: ev.mode, sources: ev.sources, related: ev.related, notice: ev.notice });
          else if (ev.type === "delta") update((m) => ({ content: m.content + ev.text }));
          else if (ev.type === "error") throw new Error(ev.message);
        }
        update({ status: "done" });
        setStatus("Respuesta lista.");
      } catch (err) {
        const aborted = (err as Error).name === "AbortError";
        update({
          status: aborted ? "done" : "error",
          error: aborted ? undefined : (err as Error).message || "Error de conexión.",
        });
        setStatus(aborted ? "Respuesta detenida." : "Hubo un error al responder.");
      } finally {
        setBusy(false);
        abortRef.current = null;
      }
    },
    [busy, messages, preferLocal],
  );

  useEffect(() => {
    if (loaded && initialQuestion && !initialSent.current) {
      initialSent.current = true;
      void send(initialQuestion);
    }
  }, [loaded, initialQuestion, send]);

  function retry(botId: string) {
    const idx = messages.findIndex((m) => m.id === botId);
    const prevUser = [...messages.slice(0, idx)].reverse().find((m) => m.role === "user");
    if (!prevUser) return;
    const cut = messages.slice(0, messages.indexOf(prevUser));
    void send(prevUser.content, cut);
  }

  function rate(id: string, rating: "up" | "down") {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, rating: m.rating === rating ? undefined : rating } : m)));
  }

  async function copy(m: UiMessage) {
    try {
      const refs = m.sources?.length ? "\n\nFuentes:\n" + m.sources.map((s, i) => `[${i + 1}] ${s.titulo} — ${s.url}`).join("\n") : "";
      await navigator.clipboard.writeText(m.content + refs);
      setCopied(m.id);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      setStatus("No se pudo copiar al portapapeles.");
    }
  }

  function newConversation() {
    abortRef.current?.abort();
    setMessages([]);
    inputRef.current?.focus();
  }

  function clearHistory() {
    if (!window.confirm("¿Eliminar todo el historial guardado en este dispositivo? No se puede deshacer.")) return;
    abortRef.current?.abort();
    setMessages([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {}
    setStatus("Historial eliminado de este dispositivo.");
  }

  function toggleMode() {
    const next = !preferLocal;
    setPreferLocal(next);
    try {
      localStorage.setItem(PREF_KEY, next ? "local" : "auto");
    } catch {}
  }

  const empty = messages.length === 0;

  return (
    <div className="mx-auto flex h-[calc(100dvh-4rem)] max-w-4xl flex-col px-3 sm:px-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border py-3">
        <div className="flex items-center gap-2">
          <h1 className="text-base font-bold text-navy sm:text-lg">Tutor virtual</h1>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
              preferLocal ? "bg-warn-soft text-warn" : "bg-accent-soft text-accent-strong"
            }`}
          >
            {preferLocal ? <Cpu size={12} aria-hidden /> : <Sparkles size={12} aria-hidden />}
            {preferLocal ? "Modo local (sin IA generativa)" : "Modo inteligente"}
          </span>
        </div>
        <div className="flex items-center gap-1">
          {smartAvailable && (
            <button type="button" onClick={toggleMode} className="rounded-md px-2 py-1.5 text-xs font-medium text-primary hover:bg-primary-soft">
              {preferLocal ? "Usar modo inteligente" : "Usar modo local"}
            </button>
          )}
          <button
            type="button"
            onClick={newConversation}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-text hover:bg-surface-2"
          >
            <Plus size={14} aria-hidden /> Nueva
          </button>
          <button
            type="button"
            onClick={clearHistory}
            className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-medium text-danger hover:bg-danger-soft"
          >
            <Trash2 size={14} aria-hidden /> Borrar historial
          </button>
        </div>
      </div>

      <div ref={listRef} className="flex-1 overflow-y-auto py-4" role="log" aria-label="Conversación con BecaGuía" aria-live="off">
        {empty && (
          <div className="mx-auto max-w-2xl space-y-5 py-6 text-center animate-fade-up">
            <h2 className="text-2xl font-extrabold text-navy">¡Hola! Soy BecaGuía.</h2>
            <p className="text-muted">
              Te ayudo a entender Beca 18, sus requisitos, fechas y las universidades de Lima. Pregúntame con tus propias
              palabras, como le preguntarías a un orientador.
            </p>
            <ul className="grid gap-2 sm:grid-cols-2">
              {SUGGESTIONS.map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    onClick={() => send(s)}
                    className="w-full rounded-lg border border-border bg-surface px-4 py-3 text-left text-sm font-medium hover:border-primary hover:text-primary"
                  >
                    {s}
                  </button>
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted">
              {preferLocal
                ? "Modo local: las respuestas salen de la base verificada de BecaGuía, sin enviar tus mensajes a terceros."
                : "Modo inteligente: tus mensajes (sin datos personales detectables) se procesan con Google Gemini. Puedes cambiar a modo local cuando quieras."}{" "}
              No escribas tu DNI, contraseñas ni datos bancarios.
            </p>
          </div>
        )}

        <ol className="space-y-4">
          {messages.map((m) => (
            <li key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"} animate-fade-up`}>
              {m.role === "user" ? (
                <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-white dark:text-[#0d1626]">
                  <span className="sr-only">Tú: </span>
                  <p className="whitespace-pre-wrap break-words">{m.content}</p>
                </div>
              ) : (
                <article className="w-full max-w-[92%] rounded-2xl rounded-bl-md border border-border bg-surface px-4 py-3" aria-label="Respuesta de BecaGuía">
                  {m.mode && (
                    <p className="mb-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-muted">
                      {m.mode === "local" ? <Cpu size={11} aria-hidden /> : <Sparkles size={11} aria-hidden />}
                      {m.mode === "local" ? "Respuesta en modo local" : "Respuesta generada con IA a partir de datos verificados"}
                    </p>
                  )}
                  {m.notice && (
                    <p className="mb-2 rounded-md bg-warn-soft px-3 py-2 text-xs text-warn" role="note">
                      {m.notice}
                    </p>
                  )}
                  {m.content ? (
                    <Markdown text={m.content} />
                  ) : m.status === "streaming" ? (
                    <p className="flex items-center gap-1 py-1" aria-label="Generando respuesta">
                      <span className="typing-dot h-2 w-2 rounded-full bg-muted" />
                      <span className="typing-dot h-2 w-2 rounded-full bg-muted [animation-delay:150ms]" />
                      <span className="typing-dot h-2 w-2 rounded-full bg-muted [animation-delay:300ms]" />
                    </p>
                  ) : null}

                  {m.status === "error" && (
                    <div className="mt-2 flex flex-wrap items-center gap-2 rounded-md bg-danger-soft px-3 py-2 text-sm text-danger" role="alert">
                      <AlertTriangle size={16} aria-hidden />
                      <span>{m.error}</span>
                      <button type="button" onClick={() => retry(m.id)} className="ml-auto inline-flex items-center gap-1 font-semibold underline">
                        <RotateCcw size={14} aria-hidden /> Reintentar
                      </button>
                    </div>
                  )}

                  {!!m.sources?.length && m.status !== "streaming" && (
                    <div className="mt-3 border-t border-border pt-2">
                      <p className="mb-1 flex items-center gap-1 text-xs font-semibold text-muted">
                        <BookOpenCheck size={13} aria-hidden /> Fuentes
                      </p>
                      <ol className="space-y-1 text-xs">
                        {m.sources.map((s, i) => (
                          <li key={s.url + i}>
                            <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">
                              [{i + 1}] {s.titulo}
                            </a>
                            {isOfficialUrl(s.url) && <span className="ml-1 font-semibold text-accent-strong">· oficial</span>}
                            {s.verificado && <span className="text-muted"> · verificado {s.verificado}</span>}
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {!!m.related?.length && m.status === "done" && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {m.related.map((q) => (
                        <button
                          key={q}
                          type="button"
                          disabled={busy}
                          onClick={() => send(q)}
                          className="rounded-full border border-border px-3 py-1 text-xs hover:border-primary hover:text-primary disabled:opacity-50"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  )}

                  {m.status === "done" && m.content && (
                    <div className="mt-2 flex items-center gap-1 text-muted">
                      <button type="button" onClick={() => copy(m)} className="rounded p-1.5 hover:bg-surface-2" aria-label="Copiar respuesta">
                        {copied === m.id ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
                      </button>
                      <button
                        type="button"
                        onClick={() => rate(m.id, "up")}
                        aria-pressed={m.rating === "up"}
                        className={`rounded p-1.5 hover:bg-surface-2 ${m.rating === "up" ? "text-accent-strong" : ""}`}
                        aria-label="Respuesta útil"
                      >
                        <ThumbsUp size={15} aria-hidden />
                      </button>
                      <button
                        type="button"
                        onClick={() => rate(m.id, "down")}
                        aria-pressed={m.rating === "down"}
                        className={`rounded p-1.5 hover:bg-surface-2 ${m.rating === "down" ? "text-danger" : ""}`}
                        aria-label="Respuesta poco útil"
                      >
                        <ThumbsDown size={15} aria-hidden />
                      </button>
                      <button type="button" onClick={() => retry(m.id)} disabled={busy} className="rounded p-1.5 hover:bg-surface-2" aria-label="Regenerar respuesta">
                        <RotateCcw size={15} aria-hidden />
                      </button>
                      {m.rating && <span className="text-xs">Gracias, tu valoración se guardó en este dispositivo.</span>}
                    </div>
                  )}
                </article>
              )}
            </li>
          ))}
        </ol>
      </div>

      <p className="sr-only" aria-live="polite">
        {status}
      </p>

      <form
        className="border-t border-border py-3"
        onSubmit={(e) => {
          e.preventDefault();
          void send(input);
        }}
      >
        <label htmlFor="chat-input" className="sr-only">
          Escribe tu pregunta
        </label>
        <div className="flex items-end gap-2 rounded-xl border border-border bg-surface p-2 focus-within:border-primary">
          <textarea
            id="chat-input"
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value.slice(0, MAX))}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send(input);
              }
            }}
            rows={1}
            maxLength={MAX}
            placeholder="Escribe tu pregunta…"
            className="max-h-40 min-h-[44px] flex-1 resize-none bg-transparent px-2 py-2.5 outline-none placeholder:text-muted"
            aria-describedby="chat-help"
          />
          {busy ? (
            <button
              type="button"
              onClick={() => abortRef.current?.abort()}
              className="h-11 rounded-lg border border-border px-3 text-sm font-semibold"
            >
              Detener
            </button>
          ) : (
            <button
              type="submit"
              disabled={!input.trim()}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-primary text-white disabled:opacity-40 dark:text-[#0d1626]"
              aria-label="Enviar pregunta"
            >
              <SendHorizontal size={18} aria-hidden />
            </button>
          )}
        </div>
        <p id="chat-help" className="mt-1 flex justify-between px-1 text-[11px] text-muted">
          <span>Enter para enviar · Shift+Enter para nueva línea · Orientación referencial, no oficial.</span>
          <span aria-hidden>
            {input.length}/{MAX}
          </span>
        </p>
      </form>
    </div>
  );
}
