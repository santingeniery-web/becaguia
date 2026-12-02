import type { Metadata } from "next";
import { Suspense } from "react";
import { Comparator } from "@/components/universities/Comparator";
import { PageHeader, Section } from "@/components/ui/PageHeader";
import { toSummary, universidades } from "@/lib/data";

export const metadata: Metadata = { title: "Comparar universidades" };

export default function Page() {
  return (
    <>
      <PageHeader eyebrow="Comparador" title="Compara hasta tres universidades" intro="Carrera, sedes, gestión, admisión y estado de elegibilidad, lado a lado." />
      <Section>
        <Suspense fallback={<p className="text-muted">Cargando comparador…</p>}>
          <Comparator universidades={universidades.map(toSummary)} />
        </Suspense>
      </Section>
    </>
  );
}
