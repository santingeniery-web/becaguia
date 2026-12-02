import { z } from "zod";

/**
 * Evaluador orientativo de requisitos. Reglas deterministas y versionadas, basadas en las
 * bases de Beca 18-2027 (RDE N.° 175-2026, art. 13 y Anexo 14). No es una aprobación oficial.
 */
export const RULES_VERSION = "beca18-2027@2026-12-01";
export const RULES_SOURCE =
  "https://cdn.www.gob.pe/uploads/document/file/10770730/8704555-rde1752026_basesbeca182027-1635-09102026-093719.pdf?v=1791600160";

export const EligibilityInputSchema = z.object({
  edad: z.enum(["menos-16", "16-17", "18-21", "22-24", "25-30", "31-mas", "no-digo"]),
  escolar: z.enum(["4to", "5to", "egresado-2023-2026", "egresado-antes-2023", "no-concluyo", "no-digo"]),
  rendimiento: z.enum(["tercio", "medio", "promedio-12", "debajo", "no-se"]),
  cse: z.enum(["pobreza-extrema", "pobreza", "no-pobre", "sin-cse", "no-se"]),
  condiciones: z
    .array(z.enum(["discapacidad", "proteccion", "huallaga", "vraem", "repared", "cna", "pa", "eib", "ffaa"]))
    .max(9)
    .default([]),
  estudiosSuperiores: z.enum(["no", "si", "no-digo"]).default("no-digo"),
  etapa: z.enum(["informandome", "inscrito", "apto", "rendi-enp", "preseleccionado"]).default("informandome"),
  carrera: z.string().max(80).optional(),
  distrito: z.string().max(60).optional(),
});
export type EligibilityInput = z.infer<typeof EligibilityInputSchema>;

export type Resultado =
  | "Podrías cumplir los requisitos generales"
  | "Necesitamos verificar algunos requisitos"
  | "Existe un posible impedimento"
  | "Podrías explorar otra modalidad"
  | "No hay información suficiente";

type Estado = "ok" | "verificar" | "no";

interface ModalidadRegla {
  id: string;
  nombre: string;
  edadLimite: number | null;
  rendimiento: "tercio" | "medio" | "promedio-12";
  requiereCse: boolean;
  egresoMaxAnios: boolean;
  condicion: string | null;
}

export const MODALIDADES: ModalidadRegla[] = [
  { id: "ordinaria", nombre: "Beca 18 Ordinaria", edadLimite: 22, rendimiento: "tercio", requiereCse: true, egresoMaxAnios: true, condicion: null },
  { id: "proteccion", nombre: "Beca Protección", edadLimite: 22, rendimiento: "medio", requiereCse: false, egresoMaxAnios: false, condicion: "proteccion" },
  { id: "huallaga", nombre: "Beca Huallaga", edadLimite: 22, rendimiento: "tercio", requiereCse: false, egresoMaxAnios: false, condicion: "huallaga" },
  { id: "vraem", nombre: "Beca VRAEM", edadLimite: 22, rendimiento: "tercio", requiereCse: false, egresoMaxAnios: false, condicion: "vraem" },
  { id: "ffaa", nombre: "Beca Fuerzas Armadas", edadLimite: 31, rendimiento: "medio", requiereCse: false, egresoMaxAnios: false, condicion: "ffaa" },
  { id: "repared", nombre: "Beca REPARED", edadLimite: null, rendimiento: "promedio-12", requiereCse: false, egresoMaxAnios: false, condicion: "repared" },
  { id: "cna", nombre: "Beca Comunidades Nativas Amazónicas", edadLimite: null, rendimiento: "medio", requiereCse: false, egresoMaxAnios: false, condicion: "cna" },
  { id: "pa", nombre: "Beca Pueblo Afroperuano", edadLimite: null, rendimiento: "medio", requiereCse: false, egresoMaxAnios: false, condicion: "pa" },
  { id: "eib", nombre: "Beca Educación Intercultural Bilingüe", edadLimite: null, rendimiento: "medio", requiereCse: false, egresoMaxAnios: false, condicion: "eib" },
];

const EDAD_RANGO: Record<Exclude<EligibilityInput["edad"], "no-digo">, [number, number]> = {
  "menos-16": [0, 15],
  "16-17": [16, 17],
  "18-21": [18, 21],
  "22-24": [22, 24],
  "25-30": [25, 30],
  "31-mas": [31, 120],
};

const RENDIMIENTO_NIVEL = { tercio: 3, medio: 2, "promedio-12": 1, debajo: 0 } as const;

export interface ModalidadEvaluada {
  id: string;
  nombre: string;
  estado: Estado;
  motivos: string[];
}

export interface EligibilityResult {
  resultado: Resultado;
  resumen: string;
  explicacion: string[];
  modalidades: ModalidadEvaluada[];
  ruta: string[];
  avisos: string[];
  version: string;
  fuente: string;
}

function worst(a: Estado, b: Estado): Estado {
  if (a === "no" || b === "no") return "no";
  if (a === "verificar" || b === "verificar") return "verificar";
  return "ok";
}

function evaluarModalidad(m: ModalidadRegla, i: EligibilityInput): ModalidadEvaluada {
  let estado: Estado = "ok";
  const motivos: string[] = [];
  const discapacidad = i.condiciones.includes("discapacidad");

  if (m.condicion) {
    if (!i.condiciones.includes(m.condicion as never)) {
      return { id: m.id, nombre: m.nombre, estado: "no", motivos: ["Requiere acreditar una condición específica que no indicaste."] };
    }
    motivos.push("Indicaste la condición de esta modalidad: deberás acreditarla con el documento que piden las bases.");
  }

  if (m.edadLimite !== null && !discapacidad) {
    if (i.edad === "no-digo") {
      estado = worst(estado, "verificar");
      motivos.push(`Edad máxima: menor de ${m.edadLimite} años a la fecha de publicación de las bases.`);
    } else {
      const [min, max] = EDAD_RANGO[i.edad];
      if (min >= m.edadLimite) {
        estado = "no";
        motivos.push(`Tu rango de edad supera el límite (menor de ${m.edadLimite} años).`);
      } else if (max >= m.edadLimite) {
        estado = worst(estado, "verificar");
        motivos.push(`Verifica que eras menor de ${m.edadLimite} años a la fecha de publicación de las bases.`);
      }
    }
  }

  if (m.egresoMaxAnios && !discapacidad) {
    if (i.escolar === "egresado-antes-2023") {
      estado = "no";
      motivos.push("En la Ordinaria se exige haber egresado entre 2023 y 2026 (salvo discapacidad).");
    } else if (i.escolar === "no-digo") {
      estado = worst(estado, "verificar");
      motivos.push("Verifica tu año de egreso: debe estar entre 2023 y 2026.");
    }
  }

  if (i.rendimiento === "no-se") {
    estado = worst(estado, "verificar");
    motivos.push("Confirma tu ubicación de rendimiento en el SIAGIE o con la dirección de tu colegio.");
  } else if (RENDIMIENTO_NIVEL[i.rendimiento] < RENDIMIENTO_NIVEL[m.rendimiento]) {
    estado = "no";
    const req = { tercio: "tercio superior", medio: "medio superior", "promedio-12": "promedio mínimo de 12" }[m.rendimiento];
    motivos.push(`Esta modalidad exige ${req} en tus dos últimos grados concluidos.`);
  }

  if (m.requiereCse) {
    if (i.cse === "no-pobre") {
      estado = "no";
      motivos.push("Exige clasificación SISFOH de pobreza o pobreza extrema vigente.");
    } else if (i.cse === "sin-cse" || i.cse === "no-se") {
      estado = worst(estado, "verificar");
      motivos.push("Necesitas una clasificación SISFOH de pobreza o pobreza extrema vigente.");
    }
  }

  if (m.id === "eib") motivos.push("Solo permite estudiar la carrera de Educación Intercultural Bilingüe.");
  return { id: m.id, nombre: m.nombre, estado, motivos };
}

export function evaluateEligibility(raw: unknown): EligibilityResult {
  const i = EligibilityInputSchema.parse(raw);
  const avisos: string[] = [
    "Esta evaluación es orientativa y no reemplaza la revisión oficial de Pronabec.",
    "La inscripción al ENP de Beca 18-2027 cerró el 18/10/2026. Si no te inscribiste, esta orientación sirve para preparar la próxima convocatoria, cuyas reglas pueden cambiar.",
  ];
  const explicacion: string[] = [];
  const ruta: string[] = [];

  const desconocidos = [i.edad === "no-digo", i.escolar === "no-digo", i.rendimiento === "no-se", i.cse === "no-se"].filter(Boolean).length;
  if (desconocidos >= 3) {
    return {
      resultado: "No hay información suficiente",
      resumen: "Con los datos indicados no es posible orientarte sobre los requisitos.",
      explicacion: ["Faltan al menos tres datos clave (edad, situación escolar, rendimiento o clasificación socioeconómica)."],
      modalidades: [],
      ruta: ["Revisa tu rendimiento académico con tu colegio.", "Consulta tu clasificación socioeconómica en «Consulta Mi Hogar» del SISFOH.", "Vuelve a usar el evaluador con esos datos."],
      avisos,
      version: RULES_VERSION,
      fuente: RULES_SOURCE,
    };
  }

  const generales: Estado[] = [];
  if (i.escolar === "no-concluyo") {
    generales.push("no");
    explicacion.push("Las bases exigen estar cursando el último grado de secundaria o haberla concluido.");
    ruta.push("Infórmate sobre Educación Básica Alternativa (EBA) para concluir la secundaria.");
  } else if (i.escolar === "4to") {
    generales.push("no");
    explicacion.push("Para esta convocatoria había que cursar 5.° de secundaria en 2026 o haber egresado. Desde 4.° puedes prepararte para la siguiente.");
    ruta.push("Cuida tus notas de 4.° y 5.°: cuentan para el requisito de alto rendimiento.");
  }
  if (i.estudiosSuperiores === "si") {
    generales.push("no");
    explicacion.push("Haber cursado o estar cursando estudios superiores antes del 31/12/2026 es un impedimento (salvo REPARED o retiro total con resolución).");
  } else if (i.estudiosSuperiores === "no-digo") {
    generales.push("verificar");
    explicacion.push("Verifica que no hayas cursado estudios superiores (universidad o instituto): es un impedimento salvo excepciones.");
  }
  if (i.edad === "menos-16") {
    generales.push("verificar");
    explicacion.push("No hay edad mínima en las bases, pero debes estar en 5.° de secundaria o haber egresado.");
  }

  let modalidades = MODALIDADES.map((m) => evaluarModalidad(m, i));
  const general = generales.reduce<Estado>((a, b) => worst(a, b), "ok");
  if (general === "no") {
    const soloEstudiosPrevios = i.estudiosSuperiores === "si" && i.escolar !== "4to" && i.escolar !== "no-concluyo";
    modalidades = modalidades.map((m) => {
      if (m.id === "repared" && soloEstudiosPrevios && m.estado !== "no") {
        return { ...m, estado: "verificar" as Estado, motivos: [...m.motivos, "En REPARED solo impide estar cursando estudios superiores, no haberlos cursado antes."] };
      }
      return { ...m, estado: "no" as Estado };
    });
  }

  const ordinaria = modalidades.find((m) => m.id === "ordinaria")!;
  const especialesDeclaradas = modalidades.filter((m) => m.id !== "ordinaria" && m.estado !== "no");
  const viables = modalidades.filter((m) => m.estado !== "no");

  let resultado: Resultado;
  if (!viables.length) resultado = "Existe un posible impedimento";
  else if (ordinaria.estado === "no" && especialesDeclaradas.length) resultado = "Podrías explorar otra modalidad";
  else if (viables.some((m) => m.estado === "ok") && general === "ok") resultado = "Podrías cumplir los requisitos generales";
  else resultado = "Necesitamos verificar algunos requisitos";

  for (const m of modalidades.filter((x) => x.estado !== "no" || x.id === "ordinaria")) {
    explicacion.push(`${m.nombre}: ${m.estado === "ok" ? "según tus respuestas, cumplirías los requisitos evaluados." : m.estado === "verificar" ? "falta verificar algunos puntos." : "no cumplirías algún requisito."} ${m.motivos.join(" ")}`.trim());
  }

  if (ordinaria.estado === "no" && !i.condiciones.length && resultado === "Existe un posible impedimento") {
    explicacion.push("Existen becas especiales (Protección, Huallaga, VRAEM, REPARED, CNA, Pueblo Afroperuano, EIB y FF.AA.) con otros requisitos. Si alguna de esas situaciones aplica a ti, puedes volver a evaluar marcándola.");
  }

  if (i.cse === "sin-cse" || i.cse === "no-se") ruta.push("Solicita o consulta tu clasificación socioeconómica en la ULE de tu municipalidad (trámite gratuito).");
  if (i.rendimiento === "no-se") ruta.push("Pide en tu colegio tu Constancia de Orden de Mérito o revisa tus notas en el SIAGIE.");
  if (i.etapa === "preseleccionado") ruta.push("Postula a una institución elegible y prepara tu constancia de ingreso: la postulación a la Selección empieza el 07/01/2027.");
  else if (i.etapa === "rendi-enp") ruta.push("Atento a la publicación de preseleccionados el 23/12/2026 y, mientras tanto, prepara tu admisión universitaria.");
  else if (i.etapa === "informandome") ruta.push("Prepárate para el examen con los recursos gratuitos de Pronabec y la sección Preparación de BecaGuía.");
  if (i.carrera) ruta.push(`Busca «${i.carrera}» en el directorio de universidades y compara opciones; la lista de carreras elegibles 2027 aún no se publica.`);
  ruta.push("Revisa tu ruta paso a paso en «Mi ruta hacia Beca 18» y confirma cualquier duda con Pronabec (WhatsApp +51 914 121 106).");

  if (resultado === "Existe un posible impedimento") ruta.unshift("Revisa las alternativas educativas: universidades públicas, escalas de pensiones y preparación para futuras convocatorias.");

  const resumen = {
    "Podrías cumplir los requisitos generales": "Según tus respuestas, podrías cumplir los requisitos generales de al menos una modalidad. Aún debes acreditarlos oficialmente.",
    "Necesitamos verificar algunos requisitos": "Algunos datos deben confirmarse antes de saber si cumples los requisitos.",
    "Existe un posible impedimento": "Según tus respuestas, hay al menos un requisito que no cumplirías en las modalidades evaluadas.",
    "Podrías explorar otra modalidad": "No cumplirías algún requisito de la Ordinaria, pero podrías explorar una modalidad especial que indicaste.",
    "No hay información suficiente": "",
  }[resultado];

  return { resultado, resumen, explicacion, modalidades, ruta, avisos, version: RULES_VERSION, fuente: RULES_SOURCE };
}
