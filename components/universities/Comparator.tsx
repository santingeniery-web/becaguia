"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { UniversidadResumen } from "@/lib/data";
import { normalizeText } from "@/lib/retrieval/normalize";
import { EligibilityBadge } from "./EligibilityBadge";

const KEY = "becaguia:comparar";

export function Comparator({ universidades }: { universidades: UniversidadResumen[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const [slugs, setSlugs] = useState<string[]>([]);
  const [carrera, setCarrera] = useState("");

  useEffect(() => {
    const fromUrl = (params.get("u") ?? "").split(",").filter(Boolean);
    let initial = fromUrl;
    if (!initial.length) {
      try {
        initial = JSON.parse(localStorage.getItem(KEY) ?? "[]");
      } catch {}
    }
    setSlugs(initial.filter((s) => universidades.some((u) => u.slug === s)).slice(0, 3));
  }, [params, universidades]);

  function update(next: string[]) {
    const clean = [...new Set(next.filter(Boolean))].slice(0, 3);
    setSlugs(clean);
    try {
      localStorage.setItem(KEY, JSON.stringify(clean));
    } catch {}
    router.replace(clean.length ? `/comparar?u=${clean.join(",")}` : "/comparar", { scroll: false });
  }

  const selected = useMemo(() => slugs.map((s) => universidades.find((u) => u.slug === s)!).filter(Boolean), [slugs, universidades]);
  const matches = (list: string[]) => (carrera ? list.filter((c) => normalizeText(c).includes(normalizeText(carrera))) : []);

  const rows: Array<{ label: string; render: (u: UniversidadResumen) => React.ReactNode }> = [
    {
      label: carrera ? `Carrera «${carrera}»` : "Disponibilidad de carrera",
      render: (u) => {
        if (!carrera) return <span className="text-muted">Escribe una carrera arriba</span>;
        const m = matches(u.carreras);
        const m26 = matches(u.carreras2026);
        return m.length || m26.length ? (
          <span>
            {[...new Set([...m, ...m26])].slice(0, 3).join(", ")}
            <br />
            <span className="text-xs text-muted">{m26.length ? "Figuró en la lista Beca 18-2026" : "No figuró en la lista Beca 18-2026"}</span>
          </span>
        ) : (
          <span className="text-muted">No registrada</span>
        );
      },
    },
    { label: "Gestión", render: (u) => (u.gestion === "publica" ? "Pública" : "Privada") },
    { label: "Distrito principal", render: (u) => u.distrito ?? "—" },
    { label: "Sedes", render: (u) => (u.sedes.length ? u.sedes.map((s) => `${s.nombre}${s.distrito ? ` (${s.distrito})` : ""}`).join("; ") : "—") },
    { label: "Modalidades de estudio", render: (u) => u.modalidades_estudio.join(", ") },
    { label: "Elegibilidad Beca 18-2027", render: (u) => <EligibilityBadge estado={u.elegibilidad.estado} /> },
    { label: "Lista Beca 18-2026 (histórica)", render: (u) => (u.en2026 ? `Figuró (${u.programas2026} programas)` : "No figuró") },
    { label: "Admisión", render: (u) => (u.requisitos_admision.length ? u.requisitos_admision.slice(0, 5).join("; ") : "Ver portal") },
    {
      label: "Enlaces oficiales",
      render: (u) => (
        <span className="flex flex-col gap-1">
          {u.web && (
            <a href={u.web} target="_blank" rel="noopener noreferrer" className="text-primary underline">
              Web
            </a>
          )}
          {u.admision_url && (
            <a href={u.admision_url} target="_blank" rel="noopener noreferrer" className="text-primary underline">
              Admisión
            </a>
          )}
          <Link href={`/universidades/${u.slug}`} className="text-primary underline">
            Ficha BecaGuía
          </Link>
        </span>
      ),
    },
    { label: "Actualización", render: (u) => u.verificado },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-3 rounded-xl border border-border bg-surface p-4 md:grid-cols-4">
        {[0, 1, 2].map((i) => (
          <label key={i} className="text-sm font-semibold">
            Universidad {i + 1}
            <select
              value={slugs[i] ?? ""}
              onChange={(e) => {
                const next = [...slugs];
                next[i] = e.target.value;
                update(next);
              }}
              className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2.5 font-normal"
            >
              <option value="">— Elegir —</option>
              {universidades.map((u) => (
                <option key={u.slug} value={u.slug} disabled={slugs.includes(u.slug) && slugs[i] !== u.slug}>
                  {u.siglas} – {u.nombre}
                </option>
              ))}
            </select>
          </label>
        ))}
        <label className="text-sm font-semibold">
          Carrera a comparar
          <input
            value={carrera}
            onChange={(e) => setCarrera(e.target.value.slice(0, 60))}
            placeholder="Ej.: Arquitectura"
            className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2.5 font-normal"
          />
        </label>
      </div>

      {selected.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border p-6 text-center text-muted">
          Elige hasta tres universidades para compararlas. También puedes añadirlas desde el{" "}
          <Link href="/universidades" className="text-primary underline">
            directorio
          </Link>
          .
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[600px] bg-surface text-sm">
            <caption className="sr-only">Comparación de universidades</caption>
            <thead className="bg-surface-2">
              <tr>
                <th scope="col" className="w-44 p-3 text-left">
                  Criterio
                </th>
                {selected.map((u) => (
                  <th key={u.slug} scope="col" className="p-3 text-left">
                    {u.nombre}
                    <button type="button" onClick={() => update(slugs.filter((s) => s !== u.slug))} className="ml-2 text-xs font-normal text-danger underline">
                      quitar
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-t border-border align-top">
                  <th scope="row" className="p-3 text-left font-semibold">
                    {r.label}
                  </th>
                  {selected.map((u) => (
                    <td key={u.slug} className="p-3">
                      {r.render(u)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-xs text-muted">El comparador no ordena ni califica universidades: muestra datos verificables para que decidas según tus preferencias.</p>
    </div>
  );
}
