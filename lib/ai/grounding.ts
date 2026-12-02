import { CONVOCATORIA_VIGENTE, TODAY, estadoEtapa, knowledge, proximaEtapa, universidades } from "@/lib/data";
import {
  analyzeConversation,
  searchKnowledge,
  universitiesInDistrict,
  universitiesWithCareer,
  type ConversationContext,
} from "@/lib/retrieval";
import { tokenize } from "@/lib/retrieval/normalize";
import type { KnowledgeRecord, SourceRef, Universidad } from "@/lib/validation/schemas";
import { MODALIDADES } from "@/lib/eligibility/engine";

export interface GroundingBlock {
  titulo: string;
  markdown: string;
  source: SourceRef;
  vigencia?: string;
}

export interface Grounding {
  ctx: ConversationContext;
  blocks: GroundingBlock[];
  related: string[];
  records: KnowledgeRecord[];
}

const BASES = CONVOCATORIA_VIGENTE.bases_url!;
const LISTA_IES = "https://www.pronabec.gob.pe/beca-18-lista-ies/";

const fmt = (iso: string | null) => {
  if (!iso) return "por publicar";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};

function recordBlock(r: KnowledgeRecord): GroundingBlock {
  const etiqueta = r.vigencia === "historico" ? " (convocatoria histórica)" : r.vigencia === "pendiente" ? " (información pendiente de publicación)" : "";
  return {
    titulo: r.titulo + etiqueta,
    markdown: r.contenido,
    source: { titulo: r.fuente, url: r.url, verificado: r.verificado },
    vigencia: r.vigencia,
  };
}

function universityBlock(u: Universidad, ctx: ConversationContext): GroundingBlock {
  const lines: string[] = [];
  lines.push(`**${u.nombre} (${u.siglas})** — universidad ${u.gestion === "publica" ? "pública" : "privada"}${u.distrito ? `, sede principal en ${u.distrito}` : ""}.`);
  lines.push(
    `- **Beca 18-2027:** elegibilidad pendiente de publicación. Pronabec aún no publica la lista de instituciones, sedes y carreras elegibles 2027 (se aprueba antes de la etapa de Selección).`,
  );
  if (u.referencia_2026.estado === "confirmada") {
    lines.push(
      `- **Referencia histórica:** figuró como elegible en la lista de Beca 18-2026 con ${u.referencia_2026.programas.length} programas${u.referencia_2026.sedes.length ? ` (sedes: ${u.referencia_2026.sedes.join(", ")})` : ""}. Esto no garantiza su elegibilidad en 2027.`,
    );
  }
  if (u.gestion === "privada") lines.push("- En 2027, en universidades privadas solo serán elegibles carreras priorizadas y no tradicionales.");
  if (ctx.carrera) {
    const enOferta = u.carreras.filter((c) => ctx.carrera!.test(c.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()));
    const en2026 = u.referencia_2026.programas.filter((p) => ctx.carrera!.test(p.carrera.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()));
    if (enOferta.length || en2026.length) {
      lines.push(`- **${ctx.carrera.label}:** registrada como ${[...new Set([...enOferta, ...en2026.map((p) => p.carrera)])].slice(0, 4).join(", ")}.${en2026.length ? ` Figuró en la lista Beca 18-2026 (${en2026[0].detalle ?? "sede no indicada"}).` : " No figuró en la lista Beca 18-2026."}`);
    } else {
      lines.push(`- **${ctx.carrera.label}:** no aparece en la información registrada de esta universidad (puede estar incompleta; revisa su portal de admisión).`);
    }
  }
  if (u.admision_url) lines.push(`- Admisión: [portal oficial](${u.admision_url}).`);
  lines.push(`- Ficha completa en BecaGuía: [/universidades/${u.slug}](/universidades/${u.slug}).`);
  return { titulo: `Ficha de ${u.siglas}`, markdown: lines.join("\n"), source: { titulo: "Pronabec – Lista de IES elegibles", url: LISTA_IES, verificado: u.verificado } };
}

function careerBlock(ctx: ConversationContext): GroundingBlock | null {
  if (!ctx.carrera) return null;
  const rows = universitiesWithCareer(ctx.carrera);
  if (!rows.length) {
    return {
      titulo: `Carrera: ${ctx.carrera.label}`,
      markdown: `No se encontró ${ctx.carrera.label} en las ${universidades.length} universidades registradas en BecaGuía. Esto no significa que no exista: la base registra principalmente los programas de la lista Beca 18-2026 y la oferta de algunas universidades.`,
      source: { titulo: "Pronabec – Lista de IES elegibles", url: LISTA_IES, verificado: "2026-12-01" },
    };
  }
  const table = [
    "| Universidad | Gestión | Programa | En lista Beca 18-2026 |",
    "|---|---|---|---|",
    ...rows.slice(0, 12).map(
      (r) =>
        `| [${r.u.siglas}](/universidades/${r.u.slug}) | ${r.u.gestion === "publica" ? "Pública" : "Privada"} | ${(r.carreras[0] ?? r.programas2026[0]?.carrera) || "—"} | ${r.programas2026.length ? "Sí" : "No"} |`,
    ),
  ];
  const extra = rows.length > 12 ? `\n\nY ${rows.length - 12} universidades más en el [directorio](/universidades?carrera=${encodeURIComponent(ctx.carrera.label)}).` : "";
  const nota =
    ctx.carrera.key === "medicina"
      ? "\n\nMedicina Humana es una carrera tradicional: según las bases 2027, en universidades **privadas** solo se financiarán carreras priorizadas y no tradicionales, así que la elegibilidad de Medicina en privadas para 2027 es incierta hasta que salga la lista oficial."
      : "";
  return {
    titulo: `Universidades con ${ctx.carrera.label}`,
    markdown: `${rows.length} universidades de Lima Metropolitana registran ${ctx.carrera.label} o programas afines. La elegibilidad para Beca 18-2027 está **pendiente**; la columna final es solo referencia histórica de 2026.\n\n${table.join("\n")}${extra}${nota}`,
    source: { titulo: "Pronabec – Lista de IES elegibles (2026) y webs institucionales", url: LISTA_IES, verificado: "2026-12-01" },
  };
}

function districtBlock(ctx: ConversationContext): GroundingBlock | null {
  if (!ctx.distrito) return null;
  const list = universitiesInDistrict(ctx.distrito);
  if (!list.length) return null;
  return {
    titulo: `Universidades en ${ctx.distrito}`,
    markdown: `Universidades con sede o campus en **${ctx.distrito}** según la base de BecaGuía:\n\n${list
      .map((u) => `- [${u.nombre}](/universidades/${u.slug}) (${u.gestion === "publica" ? "pública" : "privada"})`)
      .join("\n")}\n\nLa elegibilidad para Beca 18-2027 de todas ellas está pendiente de publicación.`,
    source: { titulo: "Pronabec – Lista de IES elegibles (2026)", url: LISTA_IES, verificado: "2026-12-01" },
  };
}

function ageBlock(edad: number): GroundingBlock {
  const ok = MODALIDADES.filter((m) => m.edadLimite === null || edad < m.edadLimite);
  const no = MODALIDADES.filter((m) => m.edadLimite !== null && edad >= m.edadLimite);
  const borde = MODALIDADES.filter((m) => m.edadLimite !== null && edad === m.edadLimite - 1);
  const lines = [
    `Con **${edad} años** (la edad se cuenta a la fecha de publicación de las bases, octubre de 2026):`,
    no.length ? `- Superarías el límite de: ${no.map((m) => `${m.nombre} (menor de ${m.edadLimite})`).join(", ")}.` : "- No superarías el límite de edad de ninguna modalidad.",
    `- Por edad, podrías explorar: ${ok.map((m) => m.nombre).join(", ")}. Cada una tiene requisitos propios (por ejemplo, ser licenciado del servicio militar o pertenecer a una comunidad nativa).`,
    borde.length ? `- Estás en el límite de ${borde.map((m) => m.nombre).join(", ")}: verifica tu edad exacta a la fecha de publicación de las bases.` : "",
    "- Si acreditas **discapacidad**, no hay límite de edad en ninguna modalidad.",
  ];
  return { titulo: "Edad y modalidades", markdown: lines.filter(Boolean).join("\n"), source: { titulo: "Bases Beca 18-2027, art. 13", url: BASES, verificado: "2026-12-01" } };
}

function egresoBlock(anios: number): GroundingBlock {
  const anio = 2026 - anios;
  const dentro = anio >= 2023;
  return {
    titulo: "Año de egreso",
    markdown: `Si egresaste en ${anio}: ${
      dentro
        ? "estás dentro del rango de egreso que exige la modalidad Ordinaria (2023–2026)."
        : "quedarías fuera del rango de egreso de la Ordinaria (2023–2026), salvo que acredites discapacidad. Las modalidades especiales no tienen ese límite de egreso."
    } Recuerda que además cuentan la edad, el rendimiento y, en la Ordinaria, la clasificación socioeconómica.`,
    source: { titulo: "Bases Beca 18-2027, art. 13", url: BASES, verificado: "2026-12-01" },
  };
}

function statusBlock(): GroundingBlock {
  const prox = proximaEtapa();
  const enCurso = CONVOCATORIA_VIGENTE.cronograma.find((e) => estadoEtapa(e) === "en-curso");
  return {
    titulo: `Estado del concurso al ${fmt(TODAY)}`,
    markdown: `Convocatoria vigente: Beca 18-2027. Inscripción al ENP cerrada (18/10/2026). ${enCurso ? `Etapa en curso: ${enCurso.etapa} (${fmt(enCurso.inicio)}–${fmt(enCurso.fin)}). ` : ""}${prox && prox !== enCurso ? `Próxima: ${prox.etapa} (${fmt(prox.inicio)}).` : ""}`,
    source: { titulo: "RDE N.° 182-2026 (cronograma)", url: CONVOCATORIA_VIGENTE.cronograma[0].fuente, verificado: "2026-12-01" },
  };
}

const RELATED_BY_CATEGORY: Record<string, string[]> = {
  requisitos: ["¿Qué documentos necesito?", "¿Qué pasa si no soy tercio superior?"],
  beneficios: ["¿Me dan una laptop?", "¿Tengo que devolver el dinero de la beca?"],
  "clasificacion-socioeconomica": ["¿Qué beneficios tiene la Ordinaria?", "¿Puedo acceder a Beca 18?"],
  cronograma: ["¿Cuándo salen los preseleccionados?", "¿Qué hago si no ingresé a la universidad?"],
  universidades: ["¿Qué universidades tienen Ingeniería de Software?", "¿Puedo estudiar Medicina?"],
  examen: ["¿Cómo me preparo para el examen?", "¿Cuándo salen los resultados?"],
  obligaciones: ["¿Qué sucede si desapruebo un curso?", "¿Puedo cambiarme de carrera?"],
  alternativas: ["¿Qué universidades públicas hay en Lima?", "¿Cuándo es la próxima convocatoria?"],
};

export function buildGrounding(userMessages: string[]): Grounding {
  const ctx = analyzeConversation(userMessages);
  const blocks: GroundingBlock[] = [];

  for (const u of ctx.universidades.slice(0, 3)) blocks.push(universityBlock(u, ctx));
  if (!ctx.universidades.length) {
    const c = careerBlock(ctx);
    if (c && (ctx.intent === "carrera" || ctx.intent === "general")) blocks.push(c);
  }
  const d = districtBlock(ctx);
  if (d && !ctx.universidades.length) blocks.push(d);
  if (ctx.edad !== null) blocks.push(ageBlock(ctx.edad));
  if (ctx.aniosEgreso !== null) blocks.push(egresoBlock(ctx.aniosEgreso));

  const hits = ctx.intent === "fuera-dominio" || ctx.intent === "saludo" ? [] : searchKnowledge(ctx.query, 6);
  const top = hits[0]?.score ?? 0;
  const entityBlocks = blocks.length;
  const records = hits
    .filter((h, i) => (i === 0 ? !entityBlocks || h.score >= 3 : h.score >= top * (entityBlocks ? 0.8 : 0.45)))
    .slice(0, entityBlocks ? 1 : 3)
    .map((h) => h.item);
  const lastNorm = ctx.query.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  if (/\bpuedo (postular|acceder|tener|aplicar|ganar|inscribirme)\b|\bme corresponde\b|\btodavia puedo\b/.test(lastNorm) && ctx.intent !== "fuera-dominio") {
    for (const id of ["requisitos-generales", "inscripcion-cerrada-2027"]) {
      const rec = knowledge.find((k) => k.id === id);
      if (rec && !records.some((r) => r.id === id)) records.push(rec);
    }
  }
  const HUB: Record<string, string> = { beneficios: "beneficios-2027", requisitos: "requisitos-generales", modalidad: "modalidades-lista" };
  const hubId = records[0] ? HUB[records[0].categoria] : undefined;
  if (hubId && !records.some((r) => r.id === hubId)) {
    const hub = knowledge.find((k) => k.id === hubId);
    if (hub) records.push(hub);
  }
  for (const r of records) blocks.push(recordBlock(r));

  if (ctx.intent !== "fuera-dominio" && ctx.intent !== "saludo" && records.some((r) => ["cronograma", "postulacion", "convocatoria"].includes(r.categoria))) {
    blocks.push(statusBlock());
  }

  const asked = userMessages.map((m) => new Set(tokenize(m)));
  const similar = (q: string) => {
    const t = tokenize(q);
    return asked.some((s) => t.filter((x) => s.has(x)).length >= Math.max(2, Math.ceil(t.length * 0.6)));
  };
  const related = [...new Set(records.flatMap((r) => RELATED_BY_CATEGORY[r.categoria] ?? []))]
    .filter((q) => !similar(q))
    .slice(0, 3);

  return { ctx, blocks, related, records };
}

export function uniqueSources(blocks: GroundingBlock[]): SourceRef[] {
  const seen = new Set<string>();
  return blocks
    .map((b) => b.source)
    .filter((s) => (seen.has(s.url) ? false : (seen.add(s.url), true)));
}
