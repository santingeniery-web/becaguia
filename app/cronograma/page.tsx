import type { Metadata } from "next";
import { Notice, PageHeader, Section, SourceLine, formatDate } from "@/components/ui/PageHeader";
import { convocatorias, estadoEtapa, TODAY } from "@/lib/data";

export const metadata: Metadata = { title: "Cronograma" };
export const revalidate = 3600;

const LABEL = { pasada: "Concluida", "en-curso": "En curso", proxima: "Próxima", "por-publicar": "Por publicar" };
const STYLE = {
  pasada: "bg-surface-2 text-muted",
  "en-curso": "bg-accent-soft text-accent-strong",
  proxima: "bg-primary-soft text-primary",
  "por-publicar": "bg-warn-soft text-warn",
};

export default function Page() {
  const vigente = convocatorias["beca18-2027"];
  const historica = convocatorias["beca18-2026"];
  return (
    <>
      <PageHeader
        eyebrow="Fechas importantes"
        title="Cronograma de Beca 18"
        intro={`Organizado por convocatoria para no mezclar fechas vigentes con históricas. Estado calculado al ${formatDate(TODAY)}.`}
      />
      <Section className="space-y-10">
        <div>
          <h2 className="text-xl font-bold text-navy">{vigente.nombre} · vigente</h2>
          <ol className="mt-4 space-y-2">
            {vigente.cronograma.map((e) => {
              const st = estadoEtapa(e);
              return (
                <li key={e.id} className="grid gap-1 rounded-xl border border-border bg-surface p-4 sm:grid-cols-[180px_1fr_auto] sm:items-center sm:gap-4">
                  <p className="font-semibold tabular-nums">
                    {e.inicio ? formatDate(e.inicio) : "Por publicar"}
                    {e.fin ? ` – ${formatDate(e.fin)}` : ""}
                  </p>
                  <div>
                    <p className="font-semibold">{e.etapa}</p>
                    <p className="text-sm text-muted">
                      {e.descripcion} {e.nota}
                    </p>
                  </div>
                  <span className={`justify-self-start rounded-full px-2.5 py-0.5 text-xs font-semibold ${STYLE[st]}`}>{LABEL[st]}</span>
                </li>
              );
            })}
          </ol>
          <div className="mt-3 space-y-1">
            <SourceLine url={vigente.cronograma[0].fuente} verificado={vigente.verificado} label="Cronograma de preselección (RDE 182-2026)" />
            <SourceLine url={vigente.bases_url!} verificado={vigente.verificado} label="Cronograma de selección (bases, art. 11.3)" />
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold text-navy">Próxima convocatoria</h2>
          <Notice>
            Al {formatDate(TODAY)} no hay fechas oficiales para la siguiente convocatoria (estudios desde 2028). BecaGuía no las estima. Revisa
            periódicamente el listado de concursos de Pronabec.
          </Notice>
        </div>

        <div>
          <h2 className="text-xl font-bold text-navy">{historica.nombre}</h2>
          <p className="mt-1 text-sm text-muted">{historica.resumen}</p>
          <ul className="mt-3 space-y-2 text-sm">
            {historica.cronograma.map((e) => (
              <li key={e.id} className="rounded-lg border border-border bg-surface p-3">
                <strong>{formatDate(e.inicio)}</strong> · {e.etapa} <span className="text-muted">({e.descripcion})</span>
              </li>
            ))}
          </ul>
        </div>
      </Section>
    </>
  );
}
