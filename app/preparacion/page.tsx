import type { Metadata } from "next";
import { PrepApp } from "@/components/prep/PrepApp";
import { Notice, PageHeader, Section } from "@/components/ui/PageHeader";

export const metadata: Metadata = { title: "Preparación académica" };

export default function Page() {
  return (
    <>
      <PageHeader
        eyebrow="Examen Nacional de Preselección"
        title="Prepárate para el examen"
        intro="El ENP de Beca 18-2027 tuvo 60 preguntas: 30 de competencia matemática y 30 de competencia lectora, sin puntos en contra. Las bases no publican un temario detallado."
      />
      <Section className="space-y-6">
        <Notice tone="warn">
          <strong>Ejercicios de práctica no oficiales.</strong> Los ejercicios de esta página los creó BecaGuía; no provienen de Pronabec ni de
          exámenes reales. Las respuestas de matemática se calculan y verifican con reglas deterministas. Para material oficial, usa{" "}
          <a href="https://www.pronabec.gob.pe/preparate/" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">
            Prepárate de Pronabec
          </a>{" "}
          (exámenes de convocatorias 2023, 2024 y 2025, simulacro web y app).
        </Notice>
        <PrepApp />
      </Section>
    </>
  );
}
