import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { EligibilityBadge } from "@/components/universities/EligibilityBadge";
import { CompareButton } from "@/components/universities/CompareButton";
import { PageHeader, Section, formatDate } from "@/components/ui/PageHeader";
import { getUniversidad, universidades } from "@/lib/data";

export function generateStaticParams() {
  return universidades.map((u) => ({ slug: u.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const u = getUniversidad((await params).slug);
  return { title: u ? u.nombre : "Universidad no encontrada" };
}

function Ext({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary underline-offset-2 hover:underline">
      {children} <ExternalLink size={13} aria-label="(abre otra pestaña)" />
    </a>
  );
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const u = getUniversidad((await params).slug);
  if (!u) notFound();
  const programas = u.referencia_2026.programas;

  return (
    <>
      <PageHeader
        eyebrow={`${u.siglas} · Universidad ${u.gestion === "publica" ? "pública" : "privada"}`}
        title={u.nombre}
        intro={
          <span className="flex flex-wrap items-center gap-2">
            <EligibilityBadge estado={u.elegibilidad.estado} convocatoria={u.elegibilidad.convocatoria} />
            {u.licenciada_sunedu && <span className="rounded-full bg-surface-2 px-2.5 py-0.5 text-xs font-semibold">Licenciada por SUNEDU</span>}
          </span>
        }
      />
      <Section className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <div className="space-y-8">
          <div>
            <h2 className="text-lg font-bold text-navy">Elegibilidad para Beca 18</h2>
            <p className="mt-2 text-sm">{u.elegibilidad.notas}</p>
            {u.referencia_2026.estado === "confirmada" && (
              <p className="mt-2 text-sm">
                <strong>Referencia histórica (2026):</strong> figuró como elegible en la lista de Beca 18-2026 con {programas.length} programas
                {u.referencia_2026.sedes.length ? ` en ${u.referencia_2026.sedes.join(", ")}` : ""}. Esto no garantiza su elegibilidad en 2027.
              </p>
            )}
          </div>

          <div>
            <h2 className="text-lg font-bold text-navy">Carreras registradas ({u.carreras.length})</h2>
            <p className="text-xs text-muted">
              {u.estado_verificacion === "verificado"
                ? "Fuente: web institucional y lista Pronabec 2026."
                : "Puede incluir solo los programas que figuraron en la lista Pronabec 2026; la oferta completa puede ser mayor."}
            </p>
            <ul className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
              {u.carreras.map((c) => (
                <li key={c} className="border-b border-border py-1">
                  {c}
                </li>
              ))}
            </ul>
          </div>

          {programas.length > 0 && (
            <details className="rounded-xl border border-border bg-surface p-4">
              <summary className="cursor-pointer font-semibold">Programas, sedes y modalidad en la lista Beca 18-2026 (histórica)</summary>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left">
                      <th scope="col" className="py-2 pr-3">Programa</th>
                      <th scope="col" className="py-2">Sede (modalidad)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {programas.map((p) => (
                      <tr key={p.carrera + p.detalle} className="border-b border-border align-top">
                        <td className="py-1.5 pr-3">{p.carrera}</td>
                        <td className="py-1.5 text-muted">{p.detalle ?? "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          )}

          {u.requisitos_admision.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-navy">Modalidades de admisión</h2>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {u.requisitos_admision.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <p className="mt-2 text-xs text-muted">Los requisitos y fechas de admisión los fija la universidad. Revísalos en su portal oficial.</p>
            </div>
          )}
          {u.notas && <p className="text-xs text-muted">Notas de verificación: {u.notas}</p>}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <div className="space-y-2 rounded-xl border border-border bg-surface p-4 text-sm">
            <p>
              <strong>Gestión:</strong> {u.gestion === "publica" ? "Pública" : "Privada"}
            </p>
            {u.distrito && (
              <p>
                <strong>Distrito principal:</strong> {u.distrito}
              </p>
            )}
            {u.direccion && (
              <p>
                <strong>Dirección:</strong> {u.direccion}
              </p>
            )}
            {u.sedes.length > 0 && (
              <div>
                <strong>Sedes y campus:</strong>
                <ul className="mt-1 list-disc pl-5">
                  {u.sedes.map((s) => (
                    <li key={s.nombre + s.distrito}>
                      {s.nombre}
                      {s.distrito ? ` (${s.distrito})` : ""}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p>
              <strong>Modalidades de estudio:</strong> {u.modalidades_estudio.join(", ")}
            </p>
            {u.modalidades_estudio.includes("virtual") && <p className="text-xs text-muted">Beca 18 no financia programas a distancia.</p>}
            <p>
              <strong>Costo de admisión:</strong> {u.costo_admision ? u.costo_admision.texto : "No publicado o no verificado"}
            </p>
            {u.contacto?.telefono && (
              <p>
                <strong>Teléfono:</strong> {u.contacto.telefono}
              </p>
            )}
            {u.contacto?.correo && (
              <p>
                <strong>Correo:</strong> {u.contacto.correo}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-2 text-sm">
            {u.web && <Ext href={u.web}>Página institucional</Ext>}
            {u.admision_url && <Ext href={u.admision_url}>Portal de admisión</Ext>}
            <Ext href="https://www.pronabec.gob.pe/beca-18-lista-ies/">Lista oficial de IES elegibles</Ext>
          </div>
          <CompareButton slug={u.slug} />
          <Link href={`/chat?q=${encodeURIComponent(`¿La ${u.siglas} acepta Beca 18?`)}`} className="block text-sm font-semibold text-primary hover:underline">
            Preguntar al tutor por esta universidad →
          </Link>
          <p className="text-xs text-muted">
            Verificado el {formatDate(u.verificado)} · Estado: {u.estado_verificacion}.
          </p>
          <details className="text-xs text-muted">
            <summary className="cursor-pointer">Fuentes ({u.fuentes.length})</summary>
            <ul className="mt-1 space-y-1 break-all">
              {u.fuentes.map((f) => (
                <li key={f}>
                  <a href={f} target="_blank" rel="noopener noreferrer" className="underline">
                    {f}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        </aside>
      </Section>
    </>
  );
}
