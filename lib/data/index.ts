import { z } from "zod";
import conv2027 from "@/data/convocatorias/beca18-2027.json";
import conv2026 from "@/data/convocatorias/beca18-2026.json";
import registros from "@/data/conocimiento/registros.json";
import universidadesRaw from "@/data/universidades/universidades.json";
import oportunidadesRaw from "@/data/oportunidades/oportunidades.json";
import fuentesRaw from "@/data/fuentes/fuentes.json";
import {
  ConvocatoriaSchema,
  FuenteSchema,
  KnowledgeRecordSchema,
  OportunidadSchema,
  UniversidadSchema,
  type Convocatoria,
  type EtapaCronograma,
} from "@/lib/validation/schemas";

/** Fecha actual en Lima (AAAA-MM-DD). BECAGUIA_TODAY permite fijarla en pruebas. */
export const TODAY = process.env.BECAGUIA_TODAY ?? new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(new Date());
export const DATA_VERIFIED = "2026-12-01";

export const convocatorias = {
  "beca18-2027": ConvocatoriaSchema.parse(conv2027),
  "beca18-2026": ConvocatoriaSchema.parse(conv2026),
} as const;
export const CONVOCATORIA_VIGENTE: Convocatoria = convocatorias["beca18-2027"];

export const knowledge = z.array(KnowledgeRecordSchema).parse(registros);
export const universidades = z
  .array(UniversidadSchema)
  .parse(universidadesRaw)
  .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
export const oportunidades = z.array(OportunidadSchema).parse(oportunidadesRaw);
export const fuentes = z.array(FuenteSchema).parse(fuentesRaw);

/** Versión ligera para enviar al navegador (directorio y comparador). */
export function toSummary(u: (typeof universidades)[number]) {
  return {
    nombre: u.nombre,
    siglas: u.siglas,
    slug: u.slug,
    gestion: u.gestion,
    distrito: u.distrito,
    sedes: u.sedes.map((s) => ({ nombre: s.nombre, distrito: s.distrito })),
    carreras: u.carreras,
    carreras2026: [...new Set(u.referencia_2026.programas.map((p) => p.carrera))],
    modalidades_estudio: u.modalidades_estudio,
    elegibilidad: { estado: u.elegibilidad.estado, convocatoria: u.elegibilidad.convocatoria },
    en2026: u.referencia_2026.estado === "confirmada",
    programas2026: u.referencia_2026.programas.length,
    requisitos_admision: u.requisitos_admision,
    web: u.web,
    admision_url: u.admision_url,
    verificado: u.verificado,
  };
}
export type UniversidadResumen = ReturnType<typeof toSummary>;

export function getUniversidad(slug: string) {
  return universidades.find((u) => u.slug === slug);
}

export type EstadoEtapa = "pasada" | "en-curso" | "proxima" | "por-publicar";

export function estadoEtapa(e: Pick<EtapaCronograma, "inicio" | "fin">, today = TODAY): EstadoEtapa {
  if (!e.inicio) return "por-publicar";
  const end = e.fin ?? e.inicio;
  if (end < today) return "pasada";
  if (e.inicio <= today && today <= end) return "en-curso";
  return "proxima";
}

export function proximaEtapa(conv: Convocatoria = CONVOCATORIA_VIGENTE, today = TODAY) {
  return conv.cronograma.find((e) => e.inicio && estadoEtapa(e, today) !== "pasada");
}
