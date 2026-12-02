import type { Metadata } from "next";
import { PageHeader, Section, formatDate } from "@/components/ui/PageHeader";
import { CONVOCATORIA_VIGENTE, fuentes } from "@/lib/data";

export const metadata: Metadata = { title: "Fuentes oficiales" };

const TIPO = { bases: "Bases", resolucion: "Resolución", "pagina-oficial": "Página oficial", plataforma: "Plataforma", "lista-oficial": "Lista oficial", universidad: "Universidad", normativa: "Norma" };

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Recursos"
        title="Fuentes oficiales consultadas"
        intro="BecaGuía prioriza las bases y resoluciones oficiales sobre notas de prensa. Indicamos qué fuentes no pudimos abrir para que sepas qué falta verificar."
      />
      <Section className="space-y-8">
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[640px] bg-surface text-sm">
            <caption className="sr-only">Fuentes consultadas</caption>
            <thead className="bg-surface-2 text-left">
              <tr>
                <th scope="col" className="p-3">Fuente</th>
                <th scope="col" className="p-3">Tipo</th>
                <th scope="col" className="p-3">Entidad</th>
                <th scope="col" className="p-3">Verificación</th>
              </tr>
            </thead>
            <tbody>
              {fuentes.map((f) => (
                <tr key={f.id} className="border-t border-border align-top">
                  <td className="p-3">
                    <a href={f.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline-offset-2 hover:underline">
                      {f.titulo}
                    </a>
                    {f.notas && <p className="text-xs text-muted">{f.notas}</p>}
                  </td>
                  <td className="p-3">{TIPO[f.tipo]}</td>
                  <td className="p-3">{f.entidad}</td>
                  <td className="p-3">
                    {formatDate(f.verificado)}
                    <br />
                    <span className={f.accesible ? "text-accent-strong" : "text-warn"}>{f.accesible ? "Leída" : "No se pudo abrir"}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div>
          <h2 className="text-xl font-bold text-navy">Limitaciones informativas conocidas</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {CONVOCATORIA_VIGENTE.limitaciones.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </div>
      </Section>
    </>
  );
}
