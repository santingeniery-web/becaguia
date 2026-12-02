import { z } from "zod";

export const ConvocatoriaIdSchema = z.enum(["beca18-2027", "beca18-2026", "general"]);
export type ConvocatoriaId = z.infer<typeof ConvocatoriaIdSchema>;

export const VigenciaSchema = z.enum(["vigente", "historico", "pendiente", "referencial"]);

export const CategoriaSchema = z.enum([
  "convocatoria",
  "modalidad",
  "requisitos",
  "beneficios",
  "impedimentos",
  "cronograma",
  "documentacion",
  "clasificacion-socioeconomica",
  "postulacion",
  "examen",
  "obligaciones",
  "universidades",
  "alternativas",
  "canales",
  "preguntas-frecuentes",
]);
export type Categoria = z.infer<typeof CategoriaSchema>;

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Fecha ISO AAAA-MM-DD");

export const FuenteSchema = z.object({
  id: z.string(),
  titulo: z.string(),
  url: z.url(),
  entidad: z.string(),
  tipo: z.enum(["bases", "resolucion", "pagina-oficial", "plataforma", "lista-oficial", "universidad", "normativa"]),
  verificado: isoDate,
  accesible: z.boolean(),
  notas: z.string().optional(),
});
export type Fuente = z.infer<typeof FuenteSchema>;

export const KnowledgeRecordSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  categoria: CategoriaSchema,
  titulo: z.string().min(3),
  contenido: z.string().min(10),
  convocatoria: ConvocatoriaIdSchema,
  modalidades: z.array(z.string()).optional(),
  fuente: z.string(),
  url: z.url(),
  publicado: isoDate.nullable().optional(),
  verificado: isoDate,
  vigencia: VigenciaSchema,
  palabras_clave: z.array(z.string()).default([]),
  preguntas: z.array(z.string()).default([]),
});
export type KnowledgeRecord = z.infer<typeof KnowledgeRecordSchema>;

export const EtapaCronogramaSchema = z.object({
  id: z.string(),
  etapa: z.string(),
  descripcion: z.string(),
  inicio: isoDate.nullable(),
  fin: isoDate.nullable(),
  estado_dato: z.enum(["confirmado", "por-publicar", "referencial"]),
  fuente: z.url(),
  nota: z.string().optional(),
});
export type EtapaCronograma = z.infer<typeof EtapaCronogramaSchema>;

export const ModalidadSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  resumen: z.string(),
  dirigida_a: z.string(),
  edad: z.object({
    limite: z.number().int().nullable(),
    regla: z.string(),
    excepcion_discapacidad: z.string().nullable(),
  }),
  requisitos: z.array(z.string()),
  acreditacion: z.array(z.string()),
  beneficios: z.array(z.string()),
  restricciones: z.array(z.string()).default([]),
  fuente: z.url(),
  estado_dato: z.enum(["confirmado", "parcial", "referencial"]),
});
export type Modalidad = z.infer<typeof ModalidadSchema>;

export const ConvocatoriaSchema = z.object({
  id: ConvocatoriaIdSchema,
  nombre: z.string(),
  estado: z.enum(["en-curso", "finalizada", "proxima"]),
  inicio_estudios: z.string(),
  becas_ofrecidas: z.number().int().nullable(),
  becas_nota: z.string().optional(),
  pagina: z.url(),
  bases_url: z.url().nullable(),
  verificado: isoDate,
  resumen: z.string(),
  requisitos_generales: z.array(z.string()),
  rendimiento_academico: z.array(z.string()),
  impedimentos: z.array(z.string()),
  documentos: z.array(z.string()),
  beneficios_generales: z.array(z.string()),
  inscripcion_gratuita: z.boolean().nullable(),
  etapas: z.array(z.object({ id: z.string(), nombre: z.string(), significado: z.string() })),
  cronograma: z.array(EtapaCronogramaSchema),
  modalidades: z.array(ModalidadSchema),
  limitaciones: z.array(z.string()).default([]),
});
export type Convocatoria = z.infer<typeof ConvocatoriaSchema>;

export const EstadoElegibilidadSchema = z.enum(["confirmada", "no_elegible", "pendiente", "insuficiente"]);
export type EstadoElegibilidad = z.infer<typeof EstadoElegibilidadSchema>;

export const UniversidadSchema = z.object({
  nombre: z.string(),
  siglas: z.string(),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  gestion: z.enum(["publica", "privada"]),
  distrito: z.string().nullable(),
  direccion: z.string().nullable(),
  sedes: z.array(z.object({ nombre: z.string(), distrito: z.string().nullable(), direccion: z.string().nullable() })),
  web: z.url().nullable(),
  admision_url: z.url().nullable(),
  carreras: z.array(z.string()),
  modalidades_estudio: z.array(z.string()),
  elegibilidad: z.object({
    estado: EstadoElegibilidadSchema,
    convocatoria: z.string().nullable(),
    fuente: z.string().nullable(),
    carreras_elegibles: z.array(z.string()).nullable(),
    sedes_elegibles: z.array(z.string()).nullable(),
    notas: z.string().nullable(),
  }),
  referencia_2026: z.object({
    estado: EstadoElegibilidadSchema,
    convocatoria: z.string(),
    fuente: z.string().nullable(),
    programas: z.array(z.object({ carrera: z.string(), detalle: z.string().nullable() })),
    sedes: z.array(z.string()),
  }),
  modalidades_beca_compatibles: z.array(z.string()).nullable(),
  requisitos_admision: z.array(z.string()),
  costo_admision: z.object({ texto: z.string(), fuente: z.string().nullable() }).nullable(),
  contacto: z
    .object({ telefono: z.string().nullable(), correo: z.string().nullable(), web: z.string().nullable() })
    .nullable(),
  licenciada_sunedu: z.boolean().nullable(),
  fuentes: z.array(z.string()),
  verificado: isoDate,
  estado_verificacion: z.enum(["verificado", "parcial", "insuficiente"]),
  area: z.enum(["lima-metropolitana", "callao", "lima-provincias"]).default("lima-metropolitana"),
  notas: z.string().nullable(),
});
export type Universidad = z.infer<typeof UniversidadSchema>;

export const OportunidadSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  entidad: z.string(),
  tipo: z.enum(["beca", "credito", "apoyo", "preparacion", "universidad-publica", "escala-pensiones"]),
  estado: z.enum(["abierta", "cerrada", "recurrente", "permanente", "sin-confirmar"]),
  resumen: z.string(),
  requisitos: z.array(z.string()),
  fechas: z.string().nullable(),
  url: z.url(),
  verificado: isoDate,
  nota: z.string().optional(),
});
export type Oportunidad = z.infer<typeof OportunidadSchema>;

export const ChatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1).max(4000),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

export const MAX_USER_MESSAGE = 1200;

export const ChatRequestSchema = z.object({
  messages: z
    .array(ChatMessageSchema)
    .min(1)
    .max(30)
    .refine((m) => m[m.length - 1].role === "user", "El último mensaje debe ser del usuario")
    .refine((m) => m[m.length - 1].content.length <= MAX_USER_MESSAGE, `Máximo ${MAX_USER_MESSAGE} caracteres por mensaje`),
  mode: z.enum(["auto", "local"]).default("auto"),
});
export type ChatRequest = z.infer<typeof ChatRequestSchema>;

export const SourceRefSchema = z.object({ titulo: z.string(), url: z.url(), verificado: z.string().optional() });
export type SourceRef = z.infer<typeof SourceRefSchema>;
