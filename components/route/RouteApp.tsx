"use client";

import Link from "next/link";
import { CheckCircle2, Circle, ExternalLink, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";

export interface RouteStep {
  id: string;
  titulo: string;
  explicacion: string;
  tareas: string[];
  recursos: Array<{ titulo: string; url: string }>;
  fecha?: string;
  estadoFecha?: "pasada" | "en-curso" | "proxima" | "por-publicar";
}

const KEY = "becaguia:ruta:v1";

const FECHA_STYLE: Record<NonNullable<RouteStep["estadoFecha"]>, string> = {
  pasada: "bg-surface-2 text-muted",
  "en-curso": "bg-accent-soft text-accent-strong",
  proxima: "bg-primary-soft text-primary",
  "por-publicar": "bg-warn-soft text-warn",
};
const FECHA_LABEL = { pasada: "Etapa concluida", "en-curso": "En curso", proxima: "Próxima", "por-publicar": "Fecha por publicar" };

export function RouteApp({ steps, convocatoria }: { steps: RouteStep[]; convocatoria: string }) {
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      setDone(JSON.parse(localStorage.getItem(KEY) ?? "{}"));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(done));
    } catch {}
  }, [done, loaded]);

  const allTasks = steps.flatMap((s) => s.tareas.map((_, i) => `${s.id}:${i}`));
  const completed = allTasks.filter((k) => done[k]).length;
  const pct = allTasks.length ? Math.round((completed / allTasks.length) * 100) : 0;
  const nextStep = steps.find((s) => s.tareas.some((_, i) => !done[`${s.id}:${i}`]));

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <ol className="space-y-4">
        {steps.map((s, n) => {
          const stepDone = s.tareas.every((_, i) => done[`${s.id}:${i}`]);
          return (
            <li key={s.id} id={s.id} className={`rounded-xl border bg-surface p-4 ${nextStep?.id === s.id ? "border-primary" : "border-border"}`}>
              <div className="flex flex-wrap items-center gap-2">
                {stepDone ? <CheckCircle2 className="text-accent-strong" size={20} aria-label="Etapa completada" /> : <Circle className="text-muted" size={20} aria-hidden />}
                <h2 className="font-bold text-navy">
                  {n + 1}. {s.titulo}
                </h2>
                {s.estadoFecha && (
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${FECHA_STYLE[s.estadoFecha]}`}>
                    {FECHA_LABEL[s.estadoFecha]}
                    {s.fecha ? ` · ${s.fecha}` : ""}
                  </span>
                )}
              </div>
              <p className="mt-2 text-sm text-muted">{s.explicacion}</p>
              <ul className="mt-3 space-y-1.5">
                {s.tareas.map((t, i) => {
                  const k = `${s.id}:${i}`;
                  return (
                    <li key={k}>
                      <label className="flex cursor-pointer items-start gap-2 text-sm">
                        <input
                          type="checkbox"
                          checked={!!done[k]}
                          onChange={(e) => setDone((d) => ({ ...d, [k]: e.target.checked }))}
                          className="mt-1 h-4 w-4 accent-[var(--primary)]"
                        />
                        <span className={done[k] ? "text-muted line-through" : ""}>{t}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
              {s.recursos.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                  {s.recursos.map((r) => (
                    <li key={r.url}>
                      {r.url.startsWith("/") ? (
                        <Link href={r.url} className="font-semibold text-primary underline-offset-2 hover:underline">
                          {r.titulo}
                        </Link>
                      ) : (
                        <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary underline-offset-2 hover:underline">
                          {r.titulo} <ExternalLink size={12} aria-label="(abre otra pestaña)" />
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
      <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-sm font-semibold">Tu avance · {convocatoria}</p>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Progreso de la ruta">
            <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-2 text-sm text-muted">
            {completed} de {allTasks.length} tareas ({pct} %). Se guarda solo en este dispositivo.
          </p>
        </div>
        <div className="rounded-xl border border-border bg-surface p-4">
          <p className="text-sm font-semibold">Siguiente acción recomendada</p>
          {nextStep ? (
            <p className="mt-1 text-sm">
              <a href={`#${nextStep.id}`} className="font-semibold text-primary hover:underline">
                {nextStep.titulo}
              </a>
              : {nextStep.tareas.find((_, i) => !done[`${nextStep.id}:${i}`])}
            </p>
          ) : (
            <p className="mt-1 text-sm">Completaste todas las tareas. Revisa periódicamente los canales oficiales.</p>
          )}
          <Link href="/chat" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
            Pregúntale al tutor sobre esta etapa →
          </Link>
        </div>
        <button
          type="button"
          onClick={() => {
            if (window.confirm("¿Reiniciar tu ruta? Se borrará el progreso guardado en este dispositivo.")) setDone({});
          }}
          className="inline-flex items-center gap-1 text-sm font-semibold text-danger"
        >
          <RotateCcw size={14} aria-hidden /> Reiniciar ruta
        </button>
      </aside>
    </div>
  );
}
