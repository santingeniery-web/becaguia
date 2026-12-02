import type { Metadata } from "next";
import { Suspense } from "react";
import { UniversityExplorer } from "@/components/universities/UniversityExplorer";
import { Notice, PageHeader, Section } from "@/components/ui/PageHeader";
import { toSummary, universidades } from "@/lib/data";

export const metadata: Metadata = { title: "Encuentra tu universidad" };

export default function Page() {
  const carreras = universidades.reduce((n, u) => n + u.carreras.length, 0);
  return (
    <>
      <PageHeader
        eyebrow="Directorio universitario · Lima Metropolitana"
        title="Encuentra tu universidad"
        intro={`${universidades.length} universidades y ${carreras} registros de carreras verificados al 1 de diciembre de 2026.`}
      />
      <Section className="space-y-5">
        <Notice tone="warn">
          <strong>Importante:</strong> Pronabec aún no publica la lista de instituciones, sedes y carreras elegibles de Beca 18-2027, por eso
          todas aparecen como «pendiente». Mostramos la lista de 2026 solo como referencia histórica: en 2027 cambian las reglas (en
          universidades privadas solo serán elegibles carreras priorizadas y no tradicionales). Estar licenciada por SUNEDU no hace a una
          universidad elegible automáticamente.
        </Notice>
        <Suspense fallback={<p className="text-muted">Cargando buscador…</p>}>
          <UniversityExplorer universidades={universidades.map(toSummary)} />
        </Suspense>
      </Section>
    </>
  );
}
