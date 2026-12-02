"use client";

import { AlertTriangle, CheckCircle2, CircleHelp, Compass, Info } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { EligibilityResult } from "@/lib/eligibility/engine";

type Option = [string, string];

const Q: Array<{ name: string; label: string; help?: string; options: Option[] }> = [
  {
    name: "edad",
    label: "¿En qué rango de edad estabas en octubre de 2026?",
    help: "Las bases cuentan la edad a la fecha de su publicación.",
    options: [["menos-16", "Menos de 16"], ["16-17", "16 a 17"], ["18-21", "18 a 21"], ["22-24", "22 a 24"], ["25-30", "25 a 30"], ["31-mas", "31 o más"], ["no-digo", "Prefiero no decir"]],
  },
  {
    name: "escolar",
    label: "¿Cuál es tu situación escolar?",
    options: [["4to", "Cursando 4.° de secundaria"], ["5to", "Cursando 5.° de secundaria (2026)"], ["egresado-2023-2026", "Egresé entre 2023 y 2026"], ["egresado-antes-2023", "Egresé antes de 2023"], ["no-concluyo", "No concluí la secundaria"], ["no-digo", "Prefiero no decir"]],
  },
  {
    name: "rendimiento",
    label: "¿Cómo fue tu rendimiento en tus dos últimos grados concluidos?",
    help: "Tercio superior: el tercio con mejores notas de tu promoción. Medio superior: la mitad con mejores notas.",
    options: [["tercio", "Tercio superior"], ["medio", "Medio superior (no tercio)"], ["promedio-12", "Promedio 12 o más, sin medio superior"], ["debajo", "Promedio menor a 12"], ["no-se", "No lo sé"]],
  },
  {
    name: "cse",
    label: "¿Conoces la clasificación socioeconómica (SISFOH) de tu hogar?",
    options: [["pobreza-extrema", "Pobre extremo"], ["pobreza", "Pobre"], ["no-pobre", "No pobre"], ["sin-cse", "Mi hogar no tiene clasificación"], ["no-se", "No lo sé"]],
  },
  {
    name: "estudiosSuperiores",
    label: "¿Has estudiado alguna vez en una universidad o instituto?",
    options: [["no", "No"], ["si", "Sí"], ["no-digo", "Prefiero no decir"]],
  },
  {
    name: "etapa",
    label: "¿En qué etapa estás?",
    options: [["informandome", "Me estoy informando"], ["inscrito", "Me inscribí al ENP 2027"], ["apto", "Fui declarado apto"], ["rendi-enp", "Rendí el examen"], ["preseleccionado", "Soy preseleccionado"]],
  },
];

const CONDICIONES: Option[] = [
  ["discapacidad", "Tengo una discapacidad acreditable (CONADIS)"],
  ["proteccion", "Estuve bajo protección del Estado (MIMP / juzgado)"],
  ["huallaga", "Estudié en un colegio de la zona del Huallaga"],
  ["vraem", "Estudié en un colegio del VRAEM"],
  ["repared", "Estoy inscrito en el RUV o REBRED (víctimas 1980-2000)"],
  ["cna", "Pertenezco a una comunidad nativa amazónica"],
  ["pa", "Pertenezco al pueblo afroperuano"],
  ["eib", "Domino una lengua originaria y quiero estudiar Educación EIB"],
  ["ffaa", "Soy licenciado del Servicio Militar Voluntario (12 meses o más)"],
];

const RESULT_STYLE: Record<string, { icon: typeof Info; cls: string }> = {
  "Podrías cumplir los requisitos generales": { icon: CheckCircle2, cls: "border-accent bg-accent-soft" },
  "Necesitamos verificar algunos requisitos": { icon: CircleHelp, cls: "border-primary bg-primary-soft" },
  "Existe un posible impedimento": { icon: AlertTriangle, cls: "border-danger bg-danger-soft" },
  "Podrías explorar otra modalidad": { icon: Compass, cls: "border-warn bg-warn-soft" },
  "No hay información suficiente": { icon: Info, cls: "border-border bg-surface-2" },
};

export function EligibilityForm() {
  const [values, setValues] = useState<Record<string, string>>({ estudiosSuperiores: "no-digo", etapa: "informandome" });
  const [condiciones, setCondiciones] = useState<string[]>([]);
  const [carrera, setCarrera] = useState("");
  const [result, setResult] = useState<EligibilityResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const missing = Q.filter((q) => !values[q.name]).map((q) => q.label);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (missing.length) {
      setError(`Responde todas las preguntas (faltan ${missing.length}).`);
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/eligibility", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...values, condiciones, carrera: carrera.trim() || undefined }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? "No se pudo evaluar.");
      setResult(data as EligibilityResult);
      requestAnimationFrame(() => document.getElementById("resultado-evaluacion")?.focus());
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const style = result ? RESULT_STYLE[result.resultado] : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
      <form onSubmit={submit} className="space-y-5 rounded-xl border border-border bg-surface p-5" noValidate>
        <p className="text-sm text-muted">No pedimos nombre, DNI ni datos de tu hogar. Las respuestas no se guardan.</p>
        {Q.map((q) => (
          <fieldset key={q.name}>
            <legend className="font-semibold">{q.label}</legend>
            {q.help && <p className="text-xs text-muted">{q.help}</p>}
            <div className="mt-2 flex flex-wrap gap-2">
              {q.options.map(([value, label]) => (
                <label
                  key={value}
                  className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-[var(--focus)] ${
                    values[q.name] === value ? "border-primary bg-primary-soft text-primary" : "border-border"
                  }`}
                >
                  <input
                    type="radio"
                    name={q.name}
                    value={value}
                    checked={values[q.name] === value}
                    onChange={() => setValues((v) => ({ ...v, [q.name]: value }))}
                    className="sr-only"
                  />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <fieldset>
          <legend className="font-semibold">¿Alguna de estas situaciones aplica a ti? (opcional)</legend>
          <p className="text-xs text-muted">Solo sirve para revisar modalidades especiales. Puedes dejarlo en blanco.</p>
          <div className="mt-2 grid gap-1.5">
            {CONDICIONES.map(([value, label]) => (
              <label key={value} className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={condiciones.includes(value)}
                  onChange={(e) => setCondiciones((c) => (e.target.checked ? [...c, value] : c.filter((x) => x !== value)))}
                  className="mt-1 h-4 w-4 accent-[var(--primary)]"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="block font-semibold">
          Carrera de interés (opcional)
          <input
            value={carrera}
            onChange={(e) => setCarrera(e.target.value.slice(0, 80))}
            placeholder="Ej.: Ingeniería de Software"
            className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2.5 font-normal"
          />
        </label>
        {error && (
          <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}
        <button type="submit" disabled={loading} className="w-full rounded-lg bg-primary px-5 py-3 font-semibold text-white disabled:opacity-60 dark:text-[#0d1626]">
          {loading ? "Evaluando…" : "Ver mi orientación"}
        </button>
      </form>

      <div aria-live="polite">
        {result && style ? (
          <section id="resultado-evaluacion" tabIndex={-1} className={`space-y-4 rounded-xl border-2 p-5 outline-none ${style.cls}`}>
            <h3 className="flex items-center gap-2 text-lg font-bold text-navy">
              <style.icon size={22} aria-hidden /> {result.resultado}
            </h3>
            {result.resumen && <p>{result.resumen}</p>}
            <div>
              <h4 className="font-semibold">Por qué</h4>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
                {result.explicacion.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold">Tu ruta de acción</h4>
              <ol className="mt-1 list-decimal space-y-1 pl-5 text-sm">
                {result.ruta.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ol>
            </div>
            <ul className="space-y-1 text-xs text-muted">
              {result.avisos.map((a) => (
                <li key={a}>• {a}</li>
              ))}
              <li>
                • Reglas {result.version}.{" "}
                <a href={result.fuente} target="_blank" rel="noopener noreferrer" className="text-primary underline">
                  Bases oficiales
                </a>
              </li>
            </ul>
            <div className="flex flex-wrap gap-3 text-sm font-semibold">
              <Link href="/mi-ruta" className="text-primary underline">
                Ir a Mi ruta
              </Link>
              <Link href="/chat" className="text-primary underline">
                Preguntar al tutor
              </Link>
              <Link href="/oportunidades" className="text-primary underline">
                Ver alternativas
              </Link>
            </div>
          </section>
        ) : (
          <div className="rounded-xl border border-dashed border-border p-6 text-sm text-muted">
            Responde las preguntas para recibir una orientación. Los resultados posibles son: podrías cumplir los requisitos generales,
            necesitamos verificar algunos requisitos, existe un posible impedimento, podrías explorar otra modalidad o no hay información
            suficiente. Nunca usamos porcentajes de probabilidad.
          </div>
        )}
      </div>
    </div>
  );
}
