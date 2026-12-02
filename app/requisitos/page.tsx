import type { Metadata } from "next";
import { EligibilityForm } from "@/components/eligibility/EligibilityForm";
import { Notice, PageHeader, Section, SourceLine } from "@/components/ui/PageHeader";
import { CONVOCATORIA_VIGENTE as C } from "@/lib/data";

export const metadata: Metadata = { title: "Requisitos y modalidades" };

function List({ items }: { items: string[] }) {
  return (
    <ul className="mt-2 list-disc space-y-1.5 pl-5">
      {items.map((i) => (
        <li key={i}>{i}</li>
      ))}
    </ul>
  );
}

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow={C.nombre}
        title="Requisitos, modalidades y beneficios"
        intro={<>Información de las bases oficiales (RDE N.° 175-2026 y modificatorias). Al 1 de diciembre de 2026 la inscripción ya cerró; esta guía también te sirve para preparar la próxima convocatoria, cuyas reglas pueden cambiar.</>}
      />
      <Section className="space-y-10">
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="text-xl font-bold text-navy">Requisitos generales</h2>
            <List items={C.requisitos_generales} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-navy">Rendimiento académico exigido</h2>
            <List items={C.rendimiento_academico} />
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold text-navy">Las 9 modalidades</h2>
          <div className="mt-4 overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[640px] bg-surface text-sm">
              <caption className="sr-only">Modalidades de Beca 18-2027 con límite de edad y rendimiento</caption>
              <thead className="bg-surface-2 text-left">
                <tr>
                  <th scope="col" className="p-3">Modalidad</th>
                  <th scope="col" className="p-3">Para quién</th>
                  <th scope="col" className="p-3">Edad</th>
                  <th scope="col" className="p-3">Rendimiento</th>
                </tr>
              </thead>
              <tbody>
                {C.modalidades.map((m) => (
                  <tr key={m.id} className="border-t border-border align-top">
                    <th scope="row" className="p-3 text-left font-semibold">
                      <a href={`#${m.id}`} className="text-primary hover:underline">
                        {m.nombre}
                      </a>
                    </th>
                    <td className="p-3">{m.dirigida_a}</td>
                    <td className="p-3">{m.edad.regla}</td>
                    <td className="p-3">{m.requisitos[0]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 text-sm text-muted">Quien acredita discapacidad no tiene límite de edad en ninguna modalidad.</p>
        </div>

        <div className="space-y-3">
          {C.modalidades.map((m) => (
            <details key={m.id} id={m.id} className="rounded-xl border border-border bg-surface p-4 [&_summary::-webkit-details-marker]:hidden">
              <summary className="cursor-pointer list-none font-bold text-navy">
                {m.nombre} <span className="font-normal text-muted">— {m.resumen}</span>
              </summary>
              <div className="mt-3 grid gap-4 text-sm md:grid-cols-2">
                <div>
                  <h3 className="font-semibold">Requisitos</h3>
                  <List items={[m.edad.regla, ...(m.edad.excepcion_discapacidad ? [m.edad.excepcion_discapacidad] : []), ...m.requisitos]} />
                  {m.acreditacion.length > 0 && (
                    <>
                      <h3 className="mt-3 font-semibold">Acreditación</h3>
                      <List items={m.acreditacion} />
                    </>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold">Beneficios</h3>
                  <List items={m.beneficios} />
                  {m.restricciones.length > 0 && (
                    <>
                      <h3 className="mt-3 font-semibold">Ten en cuenta</h3>
                      <List items={m.restricciones} />
                    </>
                  )}
                </div>
              </div>
              <div className="mt-3">
                <SourceLine url={m.fuente} verificado={C.verificado} />
              </div>
            </details>
          ))}
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <h2 className="text-xl font-bold text-navy">Beneficios</h2>
            <List items={C.beneficios_generales} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-navy">Impedimentos</h2>
            <List items={C.impedimentos} />
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold text-navy">Documentos</h2>
          <List items={C.documentos} />
        </div>

        <div>
          <h2 className="text-xl font-bold text-navy">Etapas: no son lo mismo</h2>
          <ol className="mt-3 grid gap-3 md:grid-cols-2">
            {C.etapas.map((e, i) => (
              <li key={e.id} className="rounded-xl border border-border bg-surface p-4">
                <p className="font-semibold">
                  {i + 1}. {e.nombre}
                </p>
                <p className="mt-1 text-sm text-muted">{e.significado}</p>
              </li>
            ))}
          </ol>
        </div>

        <div id="evaluador" className="scroll-mt-20 space-y-3">
          <h2 className="text-xl font-bold text-navy">Evaluador orientativo de requisitos</h2>
          <Notice>
            Este evaluador usa reglas fijas basadas en las bases 2027. No es una aprobación oficial ni calcula probabilidades: solo te ayuda a
            saber qué revisar.
          </Notice>
          <EligibilityForm />
        </div>

        <SourceLine url={C.bases_url!} verificado={C.verificado} label="Bases oficiales" />
      </Section>
    </>
  );
}
