import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader, Section } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Sobre el proyecto" };

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Sobre el proyecto"
        title="BecaGuía: reducir la brecha informativa"
        intro="Un proyecto universitario alineado con el Objetivo de Desarrollo Sostenible 4: Educación de Calidad."
      />
      <Section className="max-w-3xl space-y-6 text-[15px]">
        <p>
          Muchos estudiantes no postulan a Beca 18 o a la universidad no por falta de capacidad, sino por falta de información clara: no saben qué
          es la clasificación socioeconómica, cuándo inscribirse o qué universidades pueden elegir. BecaGuía reúne esa información de fuentes
          oficiales y la explica con lenguaje sencillo.
        </p>
        <div>
          <h2 className="text-lg font-bold text-navy">Qué es y qué no es</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Es un tutor educativo virtual que informa, orienta y acompaña.</li>
            <li>No es Pronabec, el Ministerio de Educación ni una universidad. No adjudica becas ni realiza postulaciones.</li>
            <li>Su evaluación de requisitos es orientativa: nunca equivale a una aprobación oficial.</li>
          </ul>
        </div>
        <div>
          <h2 className="text-lg font-bold text-navy">Cómo se construyó la información</h2>
          <p className="mt-2">
            Cada dato tiene una fuente oficial y una fecha de verificación. Cuando una fuente no pudo consultarse o un dato aún no se publica, se
            indica expresamente. Puedes revisar todas las fuentes en <Link href="/recursos" className="text-primary underline">Fuentes oficiales</Link>.
          </p>
        </div>
        <div>
          <h2 className="text-lg font-bold text-navy">Dos modos de funcionamiento</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>
              <strong>Modo inteligente:</strong> un modelo de lenguaje redacta respuestas naturales usando solo la información verificada que el sistema
              recupera de su base.
            </li>
            <li>
              <strong>Modo local:</strong> funciona sin servicios externos ni costo. Usa reglas y un buscador propio. Es útil y confiable, pero no
              conversa con la misma naturalidad que un modelo generativo.
            </li>
          </ul>
        </div>
        <p className="text-sm text-muted">El logotipo de BecaGuía es original y no utiliza emblemas del Estado ni de instituciones.</p>
      </Section>
    </>
  );
}
