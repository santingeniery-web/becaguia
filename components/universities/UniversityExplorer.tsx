"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Building2, GitCompareArrows, MapPin, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { UniversidadResumen as Universidad } from "@/lib/data";
import { normalizeText } from "@/lib/retrieval/normalize";
import { EligibilityBadge } from "./EligibilityBadge";

const COMPARE_KEY = "becaguia:comparar";

export function useCompare() {
  const [list, setList] = useState<string[]>([]);
  useEffect(() => {
    try {
      setList(JSON.parse(localStorage.getItem(COMPARE_KEY) ?? "[]"));
    } catch {}
  }, []);
  function save(next: string[]) {
    setList(next);
    try {
      localStorage.setItem(COMPARE_KEY, JSON.stringify(next));
    } catch {}
  }
  return {
    list,
    toggle: (slug: string) => save(list.includes(slug) ? list.filter((s) => s !== slug) : list.length >= 3 ? list : [...list, slug]),
    clear: () => save([]),
  };
}

function matches(hay: string, needle: string) {
  return normalizeText(hay).includes(normalizeText(needle));
}

export function UniversityExplorer({ universidades }: { universidades: Universidad[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [carrera, setCarrera] = useState(params.get("carrera") ?? "");
  const [gestion, setGestion] = useState(params.get("gestion") ?? "");
  const [distrito, setDistrito] = useState(params.get("distrito") ?? "");
  const [modalidad, setModalidad] = useState(params.get("modalidad") ?? "");
  const [estado, setEstado] = useState(params.get("estado") ?? "");
  const [convocatoria, setConvocatoria] = useState(params.get("ref2026") ?? "");
  const compare = useCompare();

  const distritos = useMemo(
    () =>
      [...new Set(universidades.flatMap((u) => [u.distrito, ...u.sedes.map((s) => s.distrito)]).filter(Boolean) as string[])].sort((a, b) =>
        a.localeCompare(b, "es"),
      ),
    [universidades],
  );
  const modalidades = useMemo(() => [...new Set(universidades.flatMap((u) => u.modalidades_estudio))].sort(), [universidades]);

  const results = useMemo(
    () =>
      universidades.filter((u) => {
        if (q && !matches(`${u.nombre} ${u.siglas} ${u.sedes.map((s) => s.nombre).join(" ")}`, q)) return false;
        if (carrera && ![...u.carreras, ...u.carreras2026].some((c) => matches(c, carrera))) return false;
        if (gestion && u.gestion !== gestion) return false;
        if (distrito && u.distrito !== distrito && !u.sedes.some((s) => s.distrito === distrito)) return false;
        if (modalidad && !u.modalidades_estudio.includes(modalidad)) return false;
        if (estado && u.elegibilidad.estado !== estado) return false;
        if (convocatoria && !u.en2026) return false;
        return true;
      }),
    [universidades, q, carrera, gestion, distrito, modalidad, estado, convocatoria],
  );

  useEffect(() => {
    const sp = new URLSearchParams();
    Object.entries({ q, carrera, gestion, distrito, modalidad, estado, ref2026: convocatoria }).forEach(([k, v]) => v && sp.set(k, v));
    const qs = sp.toString();
    router.replace(qs ? `/universidades?${qs}` : "/universidades", { scroll: false });
  }, [q, carrera, gestion, distrito, modalidad, estado, convocatoria, router]);

  const anyFilter = q || carrera || gestion || distrito || modalidad || estado || convocatoria;
  const select = "w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm";

  return (
    <div className="space-y-5">
      <form role="search" onSubmit={(e) => e.preventDefault()} className="grid gap-3 rounded-xl border border-border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm font-semibold sm:col-span-2">
          Universidad o sede
          <span className="mt-1 flex items-center gap-2 rounded-lg border border-border px-3">
            <Search size={16} aria-hidden className="text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ej.: San Marcos, UPC, UNI" className="w-full bg-transparent py-2.5 font-normal outline-none" />
          </span>
        </label>
        <label className="text-sm font-semibold sm:col-span-2">
          Carrera
          <input value={carrera} onChange={(e) => setCarrera(e.target.value)} placeholder="Ej.: Ingeniería de Software, Medicina" className={`${select} mt-1 font-normal`} />
        </label>
        <label className="text-sm font-semibold">
          Gestión
          <select value={gestion} onChange={(e) => setGestion(e.target.value)} className={`${select} mt-1 font-normal`}>
            <option value="">Todas</option>
            <option value="publica">Pública</option>
            <option value="privada">Privada</option>
          </select>
        </label>
        <label className="text-sm font-semibold">
          Distrito (sede o campus)
          <select value={distrito} onChange={(e) => setDistrito(e.target.value)} className={`${select} mt-1 font-normal`}>
            <option value="">Todos</option>
            {distritos.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Modalidad de estudios
          <select value={modalidad} onChange={(e) => setModalidad(e.target.value)} className={`${select} mt-1 font-normal`}>
            <option value="">Todas</option>
            {modalidades.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        <label className="text-sm font-semibold">
          Elegibilidad Beca 18
          <select value={estado} onChange={(e) => setEstado(e.target.value)} className={`${select} mt-1 font-normal`}>
            <option value="">Cualquiera</option>
            <option value="confirmada">Confirmada</option>
            <option value="no_elegible">No elegible (lista consultada)</option>
            <option value="pendiente">Pendiente de publicación</option>
            <option value="insuficiente">Información insuficiente</option>
          </select>
        </label>
        <label className="flex items-center gap-2 self-end pb-2.5 text-sm font-semibold">
          <input
            type="checkbox"
            checked={!!convocatoria}
            onChange={(e) => setConvocatoria(e.target.checked ? "1" : "")}
            className="h-4 w-4 accent-[var(--primary)]"
          />
          Figuró en la lista Beca 18-2026 (histórica)
        </label>
        {anyFilter && (
          <button
            type="button"
            onClick={() => {
              setQ("");
              setCarrera("");
              setGestion("");
              setDistrito("");
              setModalidad("");
              setEstado("");
              setConvocatoria("");
            }}
            className="inline-flex items-center gap-1 self-end justify-self-start text-sm font-semibold text-primary"
          >
            <X size={14} aria-hidden /> Limpiar filtros
          </button>
        )}
      </form>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted" role="status">
          {results.length} {results.length === 1 ? "universidad encontrada" : "universidades encontradas"}. Orden alfabético; BecaGuía no
          clasifica universidades como mejores o peores.
        </p>
        {compare.list.length > 0 && (
          <Link
            href={`/comparar?u=${compare.list.join(",")}`}
            className="inline-flex items-center gap-2 rounded-lg bg-navy px-4 py-2 text-sm font-semibold text-white dark:text-[#0d1626]"
          >
            <GitCompareArrows size={16} aria-hidden /> Comparar ({compare.list.length}/3)
          </Link>
        )}
      </div>

      <ul className="grid gap-3 md:grid-cols-2">
        {results.map((u) => {
          const selected = compare.list.includes(u.slug);
          const carreraMatch = carrera
            ? [...new Set([...u.carreras, ...u.carreras2026])].filter((c) => matches(c, carrera)).slice(0, 4)
            : [];
          return (
            <li key={u.slug} className="flex flex-col gap-3 rounded-xl border border-border bg-surface p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-bold text-navy">
                    <Link href={`/universidades/${u.slug}`} className="hover:underline">
                      {u.nombre}
                    </Link>
                  </h2>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-muted">
                    <span className="inline-flex items-center gap-1">
                      <Building2 size={14} aria-hidden /> {u.siglas} · {u.gestion === "publica" ? "Pública" : "Privada"}
                    </span>
                    {u.distrito && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={14} aria-hidden /> {u.distrito}
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <div className="space-y-1">
                <EligibilityBadge estado={u.elegibilidad.estado} convocatoria={u.elegibilidad.convocatoria} />
                {u.en2026 && (
                  <p className="text-xs text-muted">
                    Referencia histórica: figuró en la lista Beca 18-2026 con {u.programas2026} programas.
                  </p>
                )}
              </div>
              {carreraMatch.length > 0 && (
                <p className="text-sm">
                  <span className="font-semibold">Coincidencias de carrera:</span> {carreraMatch.join(" · ")}
                </p>
              )}
              <div className="mt-auto flex flex-wrap gap-2">
                <Link href={`/universidades/${u.slug}`} className="rounded-lg border border-border px-3 py-2 text-sm font-semibold hover:border-primary">
                  Ver ficha
                </Link>
                <button
                  type="button"
                  onClick={() => compare.toggle(u.slug)}
                  aria-pressed={selected}
                  disabled={!selected && compare.list.length >= 3}
                  className={`rounded-lg px-3 py-2 text-sm font-semibold disabled:opacity-40 ${
                    selected ? "bg-primary-soft text-primary" : "border border-border"
                  }`}
                >
                  {selected ? "Quitar de comparación" : "Añadir a comparar"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {results.length === 0 && (
        <p className="rounded-xl border border-dashed border-border p-6 text-center text-muted">
          No hay universidades que coincidan con esos filtros en nuestra base verificada. Prueba con otra carrera o quita algún filtro.
        </p>
      )}
    </div>
  );
}
