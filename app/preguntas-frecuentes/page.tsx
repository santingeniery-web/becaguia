import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Section, SourceLine } from "@/components/ui/PageHeader";
import { knowledge } from "@/lib/data";

export const metadata: Metadata = { title: "Preguntas frecuentes" };

const GROUPS: Array<{ id: string; titulo: string; categorias: string[] }> = [
  { id: "convocatoria", titulo: "La convocatoria", categorias: ["convocatoria", "cronograma"] },
  { id: "requisitos", titulo: "Requisitos y modalidades", categorias: ["requisitos", "modalidad", "impedimentos", "clasificacion-socioeconomica"] },
  { id: "beneficios", titulo: "Beneficios", categorias: ["beneficios"] },
  { id: "postulacion", titulo: "Postulación, examen y documentos", categorias: ["postulacion", "examen", "documentacion"] },
  { id: "universidades", titulo: "Universidades y carreras", categorias: ["universidades"] },
  { id: "obligaciones", titulo: "Obligaciones del becario", categorias: ["obligaciones"] },
  { id: "otros", titulo: "Alternativas, contacto y privacidad", categorias: ["alternativas", "canales", "preguntas-frecuentes"] },
];

export default function Page() {
  return (
    <>
      <PageHeader eyebrow="Preguntas frecuentes" title="Respuestas claras, con fuente" intro="Cada respuesta indica de dónde viene la información y si corresponde a la convocatoria vigente (2027) o a una anterior." />
      <Section className="space-y-10">
        {GROUPS.map((g) => {
          const items = knowledge.filter((k) => g.categorias.includes(k.categoria));
          if (!items.length) return null;
          return (
            <div key={g.id} id={g.id} className="scroll-mt-20">
              <h2 className="text-xl font-bold text-navy">{g.titulo}</h2>
              <div className="mt-3 space-y-2">
                {items.map((k) => (
                  <details key={k.id} className="rounded-xl border border-border bg-surface p-4">
                    <summary className="cursor-pointer font-semibold">
                      {k.preguntas[0] ?? k.titulo}
                      {k.vigencia === "historico" && <span className="ml-2 rounded bg-surface-2 px-1.5 text-xs font-normal">histórico</span>}
                      {k.vigencia === "pendiente" && <span className="ml-2 rounded bg-warn-soft px-1.5 text-xs font-normal text-warn">pendiente</span>}
                    </summary>
                    <p className="mt-2 text-sm">{k.contenido}</p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <SourceLine url={k.url} verificado={k.verificado} label={k.fuente} />
                      <Link href={`/chat?q=${encodeURIComponent(k.preguntas[0] ?? k.titulo)}`} className="text-xs font-semibold text-primary hover:underline">
                        Profundizar con el tutor →
                      </Link>
                    </div>
                  </details>
                ))}
              </div>
            </div>
          );
        })}
      </Section>
    </>
  );
}
