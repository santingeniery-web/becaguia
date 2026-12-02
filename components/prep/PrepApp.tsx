"use client";

import { CheckCircle2, Clock, RefreshCw, XCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import practica from "@/data/preparacion/practica.json";
import { generateMath, rng, type Area, type Exercise } from "@/lib/preparacion/generators";

const KEY = "becaguia:preparacion:v1";

interface Intento {
  fecha: string;
  tipo: string;
  correctas: number;
  total: number;
}

function loadIntentos(): Intento[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as Intento[];
  } catch {
    return [];
  }
}

function saveIntento(i: Intento) {
  try {
    localStorage.setItem(KEY, JSON.stringify([...loadIntentos(), i].slice(-50)));
  } catch {}
}

const fixed = (area: "lectora" | "verbal"): Exercise[] =>
  (practica[area] as Array<Omit<Exercise, "area">>).map((e) => ({ ...e, area }));

function pick<T>(arr: T[], n: number, seed: number): T[] {
  const r = rng(seed);
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, n);
}

function buildSet(kind: Area | "simulacro", seed: number): Exercise[] {
  if (kind === "matematico") return generateMath(seed, 5);
  if (kind === "lectora") return pick(fixed("lectora"), 4, seed);
  if (kind === "verbal") return pick(fixed("verbal"), 5, seed);
  return [...generateMath(seed, 4), ...pick(fixed("lectora"), 3, seed), ...pick(fixed("verbal"), 3, seed)];
}

const TABS: Array<{ id: Area | "simulacro" | "plan" | "progreso"; label: string }> = [
  { id: "matematico", label: "Razonamiento matemático" },
  { id: "lectora", label: "Comprensión lectora" },
  { id: "verbal", label: "Razonamiento verbal" },
  { id: "simulacro", label: "Simulacro" },
  { id: "plan", label: "Plan semanal" },
  { id: "progreso", label: "Mi progreso" },
];

function Quiz({ kind, timed }: { kind: Area | "simulacro"; timed?: boolean }) {
  const [seed, setSeed] = useState(() => 1);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [seconds, setSeconds] = useState(15 * 60);
  const items = useMemo(() => buildSet(kind, seed), [kind, seed]);

  useEffect(() => setSeed(Math.floor(Math.random() * 1e6)), [kind]);

  useEffect(() => {
    if (!timed || submitted) return;
    const t = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [timed, submitted]);

  useEffect(() => {
    if (timed && seconds === 0 && !submitted) finish();
  });

  function finish() {
    const correctas = items.filter((e) => answers[e.id] === e.correcta).length;
    saveIntento({ fecha: new Date().toISOString().slice(0, 10), tipo: TABS.find((t) => t.id === kind)?.label ?? kind, correctas, total: items.length });
    setSubmitted(true);
  }

  function restart() {
    setSeed(Math.floor(Math.random() * 1e6));
    setAnswers({});
    setSubmitted(false);
    setSeconds(15 * 60);
  }

  const correctas = items.filter((e) => answers[e.id] === e.correcta).length;

  return (
    <div className="space-y-4">
      {timed && (
        <p className="flex items-center gap-2 text-sm font-semibold text-navy" aria-live="off">
          <Clock size={16} aria-hidden /> Tiempo restante: {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
          <span className="font-normal text-muted">(referencial; no replica la duración del examen oficial)</span>
        </p>
      )}
      <ol className="space-y-4">
        {items.map((ex, n) => (
          <li key={ex.id} className="rounded-xl border border-border bg-surface p-4">
            <fieldset>
              <legend className="mb-2 font-semibold">
                <span className="mr-2 text-xs font-medium uppercase text-muted">
                  {n + 1}. {ex.tema}
                </span>
                <br />
                {ex.enunciado}
              </legend>
              {ex.texto && <p className="mb-3 rounded-lg bg-surface-2 p-3 text-sm">{ex.texto}</p>}
              <div className="grid gap-2 sm:grid-cols-2">
                {ex.opciones.map((op, i) => {
                  const chosen = answers[ex.id] === i;
                  const state = submitted ? (i === ex.correcta ? "ok" : chosen ? "bad" : "") : "";
                  return (
                    <label
                      key={i}
                      className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                        state === "ok"
                          ? "border-accent bg-accent-soft"
                          : state === "bad"
                            ? "border-danger bg-danger-soft"
                            : chosen
                              ? "border-primary bg-primary-soft"
                              : "border-border"
                      }`}
                    >
                      <input
                        type="radio"
                        name={ex.id}
                        checked={chosen}
                        disabled={submitted}
                        onChange={() => setAnswers((a) => ({ ...a, [ex.id]: i }))}
                        className="accent-[var(--primary)]"
                      />
                      <span>
                        {String.fromCharCode(65 + i)}) {op}
                      </span>
                      {state === "ok" && <CheckCircle2 size={16} className="ml-auto text-accent-strong" aria-label="Respuesta correcta" />}
                      {state === "bad" && <XCircle size={16} className="ml-auto text-danger" aria-label="Respuesta incorrecta" />}
                    </label>
                  );
                })}
              </div>
              {submitted && (
                <details className="mt-3 text-sm" open={answers[ex.id] !== ex.correcta}>
                  <summary className="cursor-pointer font-semibold text-primary">Solución paso a paso</summary>
                  <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted">
                    {ex.pasos.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ol>
                </details>
              )}
            </fieldset>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-3">
        {!submitted ? (
          <button type="button" onClick={finish} className="rounded-lg bg-primary px-5 py-2.5 font-semibold text-white dark:text-[#0d1626]">
            Revisar respuestas
          </button>
        ) : (
          <>
            <p className="font-semibold" role="status">
              Resultado: {correctas} de {items.length} correctas.
            </p>
            <button type="button" onClick={restart} className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 font-semibold">
              <RefreshCw size={16} aria-hidden /> Nuevos ejercicios
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function Plan() {
  const [semanas, setSemanas] = useState(8);
  const [horas, setHoras] = useState(6);
  const temas = [
    "Diagnóstico: un simulacro corto y anota tus temas débiles",
    "Porcentajes, fracciones y regla de tres",
    "Ecuaciones y problemas de edades",
    "Sucesiones y razonamiento lógico",
    "Comprensión lectora: idea principal e inferencias",
    "Razonamiento verbal: sinónimos, antónimos, analogías",
    "Conectores, oraciones incompletas y plan de redacción",
    "Simulacro completo y repaso de errores",
  ];
  const plan = Array.from({ length: semanas }, (_, i) => temas[i % temas.length]);
  const mat = Math.round(horas * 0.45);
  const lec = Math.round(horas * 0.3);
  const ver = Math.max(0, horas - mat - lec);
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold">
          Semanas disponibles: {semanas}
          <input type="range" min={2} max={16} value={semanas} onChange={(e) => setSemanas(Number(e.target.value))} className="mt-2 w-full" />
        </label>
        <label className="block text-sm font-semibold">
          Horas por semana: {horas}
          <input type="range" min={2} max={20} value={horas} onChange={(e) => setHoras(Number(e.target.value))} className="mt-2 w-full" />
        </label>
      </div>
      <p className="text-sm text-muted">
        Distribución sugerida por semana: {mat} h de razonamiento matemático, {lec} h de comprensión lectora y {ver} h de
        razonamiento verbal. Ajusta según tus resultados del diagnóstico. Consulta el temario oficial vigente en Pronabec.
      </p>
      <ol className="grid gap-2 sm:grid-cols-2">
        {plan.map((t, i) => (
          <li key={i} className="rounded-lg border border-border bg-surface p-3 text-sm">
            <span className="font-semibold text-primary">Semana {i + 1}:</span> {t}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Progreso() {
  const [items, setItems] = useState<Intento[]>([]);
  useEffect(() => setItems(loadIntentos()), []);
  if (!items.length) return <p className="text-muted">Aún no hay intentos registrados en este dispositivo.</p>;
  return (
    <div className="space-y-3">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <caption className="sr-only">Historial de práctica</caption>
          <thead>
            <tr className="border-b border-border text-left">
              <th className="py-2 pr-3">Fecha</th>
              <th className="py-2 pr-3">Práctica</th>
              <th className="py-2">Resultado</th>
            </tr>
          </thead>
          <tbody>
            {[...items].reverse().map((i, n) => (
              <tr key={n} className="border-b border-border">
                <td className="py-2 pr-3">{i.fecha}</td>
                <td className="py-2 pr-3">{i.tipo}</td>
                <td className="py-2">
                  {i.correctas}/{i.total}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button
        type="button"
        onClick={() => {
          try {
            localStorage.removeItem(KEY);
          } catch {}
          setItems([]);
        }}
        className="text-sm font-semibold text-danger underline"
      >
        Borrar mi progreso
      </button>
    </div>
  );
}

export function PrepApp() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("matematico");
  return (
    <div className="space-y-5">
      <div role="tablist" aria-label="Secciones de preparación" className="flex gap-2 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            onClick={() => setTab(t.id)}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold ${
              tab === t.id ? "bg-primary text-white dark:text-[#0d1626]" : "border border-border bg-surface text-text"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === "plan" ? <Plan /> : tab === "progreso" ? <Progreso /> : <Quiz key={tab} kind={tab} timed={tab === "simulacro"} />}
      </div>
    </div>
  );
}
