import { knowledge, universidades } from "@/lib/data";
import type { KnowledgeRecord, Universidad } from "@/lib/validation/schemas";
import { Bm25Index } from "./bm25";
import { normalizeText, stripAccents } from "./normalize";

const knowledgeIndex = new Bm25Index<KnowledgeRecord>(
  knowledge.map((r) => ({
    item: r,
    fields: [
      { text: r.titulo, weight: 2 },
      { text: r.palabras_clave.join(" "), weight: 3 },
      { text: r.preguntas.join(" "), weight: 2 },
      { text: r.contenido, weight: 1 },
    ],
  })),
);

export function searchKnowledge(query: string, limit = 5) {
  return knowledgeIndex.search(query, limit);
}

const norm = (s: string) => normalizeText(s);
const plain = (s: string) => stripAccents(s.toLowerCase());

const UNIVERSITY_ALIASES: Record<string, string[]> = {
  unmsm: ["san marcos", "unmsm", "decana de america"],
  uni: ["uni", "universidad nacional de ingenieria"],
  unalm: ["agraria", "unalm", "universidad agraria"],
  unfv: ["villarreal", "federico villarreal", "unfv"],
  untels: ["untels", "tecnologica de lima sur"],
  "une-enrique-guzman-y-valle": ["la cantuta", "cantuta", "enrique guzman y valle"],
  "universidad-nacional-de-musica": ["universidad nacional de musica", "conservatorio"],
  pucp: ["pucp", "catolica", "la catolica", "pontificia"],
  upc: ["upc", "ciencias aplicadas"],
  "universidad-de-lima": ["ulima", "universidad de lima", "la de lima"],
  "universidad-del-pacifico": ["pacifico", "universidad del pacifico"],
  upch: ["cayetano", "upch", "cayetano heredia"],
  utec: ["utec", "universidad de ingenieria y tecnologia"],
  usil: ["usil", "san ignacio de loyola", "san ignacio"],
  utp: ["utp", "tecnologica del peru"],
  "universidad-cientifica-del-sur": ["cientifica del sur", "cientifica", "ucsur"],
  usmp: ["usmp", "universidad de san martin de porres", "universidad san martin", "la san martin"],
  urp: ["ricardo palma", "urp"],
  ucss: ["ucss", "catolica sedes sapientiae", "sedes sapientiae"],
  ucv: ["cesar vallejo", "vallejo", "ucv"],
  upn: ["upn", "privada del norte"],
  uarm: ["ruiz de montoya", "uarm"],
  "universidad-autonoma-del-peru": ["autonoma del peru", "autonoma"],
  "universidad-continental-lima": ["continental"],
  ucal: ["ucal", "universidad de ciencias y artes de america latina"],
  uch: ["universidad de ciencias y humanidades"],
  "udep-lima": ["udep", "universidad de piura"],
  "universidad-esan": ["esan"],
  unife: ["unife", "femenina del sagrado corazon"],
  "bausate-y-meza": ["bausate"],
  "le-cordon-bleu": ["cordon bleu"],
  uma: ["maria auxiliadora"],
  "upeu-lima": ["upeu", "peruana union"],
  "norbert-wiener": ["wiener", "norbert wiener"],
  upsjb: ["upsjb", "san juan bautista"],
  "universidad-politecnica-del-peru": ["politecnica del peru"],
  "uss-lima": ["senor de sipan"],
};

const aliasList: Array<{ slug: string; pattern: RegExp; length: number }> = Object.entries(UNIVERSITY_ALIASES).flatMap(([slug, aliases]) =>
  aliases.map((a) => ({ slug, pattern: new RegExp(`\\b${norm(a).replace(/\s+/g, "\\s+")}\\b`), length: a.length })),
);
aliasList.sort((a, b) => b.length - a.length);

export function findUniversities(text: string): Universidad[] {
  const t = norm(text);
  const found: string[] = [];
  let rest = t;
  for (const { slug, pattern } of aliasList) {
    if (pattern.test(rest)) {
      if (!found.includes(slug)) found.push(slug);
      rest = rest.replace(pattern, " ");
    }
  }
  return found.map((s) => universidades.find((u) => u.slug === s)).filter((u): u is Universidad => !!u);
}

export interface CareerQuery {
  key: string;
  label: string;
  test: (careerPlain: string) => boolean;
}

const CAREERS: Array<CareerQuery & { triggers: RegExp }> = [
  { key: "software", label: "Ingeniería de Software", triggers: /\bsoftware\b/, test: (c) => c.includes("software") },
  { key: "sistemas", label: "Ingeniería de Sistemas e Informática", triggers: /\bsistemas\b|\binformatica\b|\bcomputacion\b|\bcomputadoras\b/, test: (c) => /sistemas|informatica|computacion/.test(c) },
  { key: "ciberseguridad", label: "Ciberseguridad", triggers: /\bciberseguridad\b/, test: (c) => c.includes("ciberseguridad") },
  { key: "datos", label: "Ciencia de Datos", triggers: /\bciencia de datos\b|\bdata\b|\binteligencia artificial\b/, test: (c) => /datos|inteligencia artificial/.test(c) },
  { key: "medicina", label: "Medicina Humana", triggers: /\bmedicina\b(?!\s+veterinaria)/, test: (c) => /^medicina( humana)?$/.test(c) },
  { key: "veterinaria", label: "Medicina Veterinaria", triggers: /\bveterinaria\b/, test: (c) => c.includes("veterinaria") },
  { key: "enfermeria", label: "Enfermería", triggers: /\benfermeria\b/, test: (c) => c.includes("enfermeria") },
  { key: "obstetricia", label: "Obstetricia", triggers: /\bobstetricia\b/, test: (c) => c.includes("obstetricia") },
  { key: "odontologia", label: "Odontología / Estomatología", triggers: /\bodontologia\b|\bestomatologia\b|\bdentista\b/, test: (c) => /odontologia|estomatologia/.test(c) },
  { key: "nutricion", label: "Nutrición", triggers: /\bnutricion\b/, test: (c) => c.includes("nutricion") },
  { key: "psicologia", label: "Psicología", triggers: /\bpsicologia\b/, test: (c) => c.includes("psicologia") },
  { key: "derecho", label: "Derecho", triggers: /\bderecho\b|\babogad[oa]\b/, test: (c) => /^derecho/.test(c) },
  { key: "arquitectura", label: "Arquitectura", triggers: /\barquitectura\b/, test: (c) => c.includes("arquitectura") },
  { key: "civil", label: "Ingeniería Civil", triggers: /\bcivil\b/, test: (c) => c.includes("ingenieria civil") },
  { key: "industrial", label: "Ingeniería Industrial", triggers: /\bindustrial\b/, test: (c) => c.includes("ingenieria industrial") },
  { key: "mecatronica", label: "Ingeniería Mecatrónica", triggers: /\bmecatronica\b/, test: (c) => c.includes("mecatronica") },
  { key: "ambiental", label: "Ingeniería Ambiental", triggers: /\bambiental\b/, test: (c) => c.includes("ambiental") },
  { key: "electronica", label: "Ingeniería Electrónica", triggers: /\belectronica\b/, test: (c) => c.includes("electronica") },
  { key: "contabilidad", label: "Contabilidad", triggers: /\bcontabilidad\b|\bcontador\b/, test: (c) => c.includes("contab") },
  { key: "administracion", label: "Administración", triggers: /\badministracion\b/, test: (c) => c.includes("administracion") },
  { key: "economia", label: "Economía", triggers: /\beconomia\b|\beconomista\b/, test: (c) => /^economia/.test(c) },
  { key: "educacion", label: "Educación", triggers: /\beducacion\b(?! intercultural)|\bprofesor\b|\bdocente\b/, test: (c) => /^educacion/.test(c) },
  { key: "eib", label: "Educación Intercultural Bilingüe", triggers: /\bintercultural bilingue\b/, test: (c) => c.includes("intercultural") },
  { key: "comunicacion", label: "Comunicaciones", triggers: /\bcomunicacion(es)?\b|\bperiodismo\b/, test: (c) => /comunicacion|periodismo/.test(c) },
  { key: "biologia", label: "Biología", triggers: /\bbiologia\b/, test: (c) => c.includes("biologia") },
  { key: "ingenieria", label: "Ingenierías", triggers: /\bingenieria\b/, test: (c) => c.startsWith("ingenieria") },
];

export function findCareer(text: string): CareerQuery | null {
  const t = norm(text);
  for (const c of CAREERS) if (c.key !== "ingenieria" && c.triggers.test(t)) return c;
  const generic = CAREERS.find((c) => c.key === "ingenieria")!;
  return generic.triggers.test(t) ? generic : null;
}

export function universitiesWithCareer(career: CareerQuery) {
  return universidades
    .map((u) => ({
      u,
      carreras: u.carreras.filter((c) => career.test(plain(c))),
      programas2026: u.referencia_2026.programas.filter((p) => career.test(plain(p.carrera))),
    }))
    .filter((r) => r.carreras.length || r.programas2026.length);
}

const DISTRICTS = [
  ...new Set(universidades.flatMap((u) => [u.distrito, ...u.sedes.map((s) => s.distrito)]).filter((d): d is string => !!d)),
];

export function findDistrict(text: string): string | null {
  const t = norm(text);
  const sorted = [...DISTRICTS].sort((a, b) => b.length - a.length);
  for (const d of sorted) {
    const n = norm(d);
    if (n.length > 3 && new RegExp(`\\b${n.replace(/\s+/g, "\\s+")}\\b`).test(t)) return d;
  }
  if (/\bsurco\b/.test(t)) return "Santiago de Surco";
  if (/\bsjl\b/.test(t)) return "San Juan de Lurigancho";
  if (/\bves\b/.test(t)) return "Villa El Salvador";
  if (/\bcercado\b|\bcentro de lima\b/.test(t)) return "Cercado de Lima";
  return null;
}

export function universitiesInDistrict(district: string) {
  return universidades.filter((u) => u.distrito === district || u.sedes.some((s) => s.distrito === district));
}

const NUMBER_WORDS: Record<string, number> = { un: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10 };

export function findAge(text: string): number | null {
  const t = plain(text);
  const m = t.match(/\b(?:tengo|cumplo|cumpli|soy de|edad(?: de)?:?)\s*(\d{1,2})\b/) ?? t.match(/\b(\d{1,2})\s*anos\b(?!\s+(de|que|atras))/);
  if (!m) return null;
  const n = Number(m[1]);
  if (/\bhace\s+\d{1,2}\s*anos\b/.test(t) && !/tengo|cumplo|edad/.test(t)) return null;
  return n >= 10 && n <= 80 ? n : null;
}

export function findYearsSinceGraduation(text: string): number | null {
  const t = plain(text);
  const m = t.match(/\b(?:termine|acabe|egrese|sali)\b.*?\bhace\s+(\d{1,2}|un|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez)\s+anos?\b/);
  if (!m) {
    const y = t.match(/\b(?:termine|acabe|egrese|sali)\b.*?\b(en\s+)?(20[0-2]\d)\b/);
    return y ? 2026 - Number(y[2]) : null;
  }
  return NUMBER_WORDS[m[1]] ?? Number(m[1]);
}

export type Intent =
  | "saludo"
  | "fuera-dominio"
  | "universidad"
  | "carrera"
  | "distrito"
  | "edad"
  | "egreso"
  | "general";

const DOMAIN_HINT =
  /\b(beca|pronabec|universidad|carrera|estudiar|postular|examen|requisito|sisfoh|clasificacion|colegio|secundaria|admision|ingresar|ingrese|instituto|matricula|pension|beneficio|alojamiento|laptop|computadora|alimentacion|movilidad|dinero|tercio|modalidad|inscripcion|preseleccion|seleccion|becario|documento|cronograma|fecha|resultado|sibec|enp|preparar|simulacro|credito|educacion|estudios|vraem|huallaga|repared|ffaa|fuerzas armadas|discapacidad|devolver|desaprobar|curso|ciclo|titulo|ule|municipalidad|dni|ingenieria|medicina|software|derecho|psicologia|contacto|whatsapp|telefono)/;

const OFF_TOPIC =
  /\b(futbol|partido|receta|cocinar|clima|horoscopo|chiste|pelicula|serie|novia|novio|enamorad|videojuego|fortnite|minecraft|criptomoneda|bitcoin|apuesta|casino|politica partidaria|elecciones|presidente|cancion|letra de)\b/;

export function detectIntent(text: string, hasEntities: { univ: boolean; career: boolean; district: boolean; age: boolean; egreso: boolean }): Intent {
  const t = norm(text);
  const p = plain(text).trim();
  if (/^(hola|buenas|buenos dias|buenas tardes|buenas noches|hey|que tal|saludos)[\s!.,]*$/.test(p)) return "saludo";
  if (hasEntities.univ) return "universidad";
  if (hasEntities.age) return "edad";
  if (hasEntities.egreso) return "egreso";
  if (hasEntities.district && /universidad|sede|campus|cerca|estudiar|distrito/.test(t)) return "distrito";
  if (hasEntities.career && /(que|cual|cuales|donde|en que).*(universidad|estudiar)|universidad.*(tiene|ofrece|hay)|quiero estudiar|puedo estudiar|carrera de/.test(t)) return "carrera";
  if (OFF_TOPIC.test(t) && !DOMAIN_HINT.test(t)) return "fuera-dominio";
  if (!DOMAIN_HINT.test(t) && !hasEntities.career && !hasEntities.district) return "fuera-dominio";
  if (hasEntities.career) return "carrera";
  return "general";
}

export interface ConversationContext {
  universidades: Universidad[];
  carrera: CareerQuery | null;
  distrito: string | null;
  edad: number | null;
  aniosEgreso: number | null;
  intent: Intent;
  query: string;
}

const FOLLOW_UP = /^(y|e|tambien|y si|y en|y la|y el|y para|y que|y cuanto|y cuando|entonces|osea|ahi|alli|esa|ese|en esa|en ese)\b/;

/** Extrae entidades del último mensaje y hereda las de mensajes previos cuando la pregunta es de seguimiento. */
export function analyzeConversation(userMessages: string[]): ConversationContext {
  const last = userMessages[userMessages.length - 1] ?? "";
  const lastNorm = plain(last).trim();
  const isFollowUp = FOLLOW_UP.test(lastNorm) || lastNorm.split(/\s+/).length <= 5;

  let univ = findUniversities(last);
  let career = findCareer(last);
  const district = findDistrict(last);
  const age = findAge(last);
  const egreso = findYearsSinceGraduation(last);

  if (isFollowUp) {
    const previous = userMessages.slice(-4, -1).reverse();
    for (const prev of previous) {
      if (!career && (univ.length || /carrera|estudiar/.test(lastNorm) || FOLLOW_UP.test(lastNorm))) career = findCareer(prev);
      if (!univ.length && career && FOLLOW_UP.test(lastNorm)) univ = findUniversities(prev);
      if (career && univ.length) break;
    }
  }

  const intent = detectIntent(last, { univ: univ.length > 0, career: !!career, district: !!district, age: age !== null, egreso: egreso !== null });
  const query = isFollowUp && userMessages.length > 1 ? `${userMessages[userMessages.length - 2]} ${last}` : last;
  return { universidades: univ, carrera: career, distrito: district, edad: age, aniosEgreso: egreso, intent, query };
}
