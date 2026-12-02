import type { Metadata } from "next";
import Link from "next/link";
import { Notice, PageHeader, Section, SourceLine } from "@/components/ui/PageHeader";
import { oportunidades, universidades } from "@/lib/data";

export const metadata: Metadata = { title: "Oportunidades alternativas" };

const TIPO = { beca: "Beca", credito: "Crédito educativo", apoyo: "Apoyo", preparacion: "Preparación", "universidad-publica": "Universidad pública", "escala-pensiones": "Escala de pensiones" };
const ESTADO = {
  abierta: ["Abierta", "bg-accent-soft text-accent-strong"],
  recurrente: ["Recurrente", "bg-primary-soft text-primary"],
  permanente: ["Disponible", "bg-primary-soft text-primary"],
  cerrada: ["Cerrada", "bg-surface-2 text-muted"],
  "sin-confirmar": ["Sin confirmar", "bg-warn-soft text-warn"],
} as const;

export default function Page() {
  const publicas = universidades.filter((u) => u.gestion === "publica");
  const order = ["abierta", "permanente", "recurrente", "sin-confirmar", "cerrada"];
  const list = [...oportunidades].sort((a, b) => order.indexOf(a.estado) - order.indexOf(b.estado));
  return (
    <>
      <PageHeader
        eyebrow="Alternativas"
        title="Si no puedes acceder a Beca 18"
        intro="Opciones verificadas al 1 de diciembre de 2026. Indicamos claramente cuáles están cerradas para que no pierdas tiempo."
      />
      <Section className="space-y-8">
        <Notice>
          <strong>Beca ≠ crédito.</strong> Una beca cubre costos y no se devuelve (salvo si incumples compromisos, como el Servicio al Perú de
          Beca 18). Un crédito educativo es un préstamo: se devuelve con intereses después de estudiar.
        </Notice>
        <ul className="grid gap-4 md:grid-cols-2">
          {list.map((o) => {
            const [label, cls] = ESTADO[o.estado];
            return (
              <li key={o.id} className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{label}</span>
                  <span className="text-xs font-semibold uppercase text-muted">{TIPO[o.tipo]}</span>
                </div>
                <h2 className="text-lg font-bold text-navy">{o.nombre}</h2>
                <p className="text-sm text-muted">{o.entidad}</p>
                <p className="text-sm">{o.resumen}</p>
                {o.requisitos.length > 0 && (
                  <ul className="list-disc pl-5 text-sm">
                    {o.requisitos.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                )}
                {o.fechas && <p className="text-sm"><strong>Fechas:</strong> {o.fechas}</p>}
                {o.nota && <p className="text-xs text-muted">{o.nota}</p>}
                <div className="mt-auto pt-2">
                  <SourceLine url={o.url} verificado={o.verificado} />
                </div>
              </li>
            );
          })}
        </ul>
        <div>
          <h2 className="text-xl font-bold text-navy">Universidades públicas en Lima Metropolitana</h2>
          <p className="mt-1 text-sm text-muted">En la universidad pública el pregrado es gratuito para estudiantes regulares; se pagan derechos como el examen de admisión.</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {publicas.map((u) => (
              <li key={u.slug}>
                <Link href={`/universidades/${u.slug}`} className="block rounded-lg border border-border bg-surface px-4 py-3 font-semibold hover:border-primary">
                  {u.nombre} <span className="font-normal text-muted">· {u.distrito}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Section>
    </>
  );
}
