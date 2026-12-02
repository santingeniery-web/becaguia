// Convierte el informe de investigación (docs/investigacion/universidades.json) en la base
// que usa la app (data/universidades/universidades.json).
// Uso: node scripts/build-universidades.mjs
// La elegibilidad 2027 se marca "pendiente" mientras Pronabec no publique la lista 2027;
// la lista 2026 se conserva como referencia histórica separada.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..");
const src = JSON.parse(readFileSync(path.join(root, "docs/investigacion/universidades.json"), "utf8"));

const LISTA_2027_PUBLICADA = false;

const ACCENTS = {
  administracion: "administración", ingenieria: "ingeniería", economia: "economía", psicologia: "psicología",
  comunicacion: "comunicación", comunicaciones: "comunicaciones", educacion: "educación", biologia: "biología",
  quimica: "química", fisica: "física", matematica: "matemática", matematicas: "matemáticas", informatica: "informática",
  tecnologia: "tecnología", tecnologias: "tecnologías", gestion: "gestión", tecnico: "técnico", tecnica: "técnica",
  mecanica: "mecánica", electronica: "electrónica", electrica: "eléctrica", metalurgica: "metalúrgica",
  geologica: "geológica", geografica: "geográfica", petroquimica: "petroquímica", estadistica: "estadística",
  computacion: "computación", nutricion: "nutrición", obstetricia: "obstetricia", odontologia: "odontología",
  enfermeria: "enfermería", farmacia: "farmacia", bioquimica: "bioquímica", medicina: "medicina", veterinaria: "veterinaria",
  zootecnia: "zootecnia", agronomia: "agronomía", agricola: "agrícola", ambiental: "ambiental", industrias: "industrias",
  musica: "música", arqueologia: "arqueología", antropologia: "antropología", sociologia: "sociología",
  linguistica: "lingüística", filosofia: "filosofía", historia: "historia", ciencia: "ciencia", ciencias: "ciencias",
  politica: "política", politicas: "políticas", publica: "pública", publicas: "públicas", juridica: "jurídica",
  traduccion: "traducción", interpretacion: "interpretación", produccion: "producción", logistica: "logística",
  hoteleria: "hotelería", gastronomia: "gastronomía", turistica: "turística", diseno: "diseño", grafico: "gráfico",
  audiovisual: "audiovisual", basica: "básica", fisioterapia: "fisioterapia", rehabilitacion: "rehabilitación",
  radiologia: "radiología", optometria: "optometría", tecnologo: "tecnólogo", tecnologa: "tecnóloga", medica: "médica",
  medico: "médico", biomedica: "biomédica", biotecnologia: "biotecnología", electromecanica: "electromecánica",
  mecatronica: "mecatrónica", energia: "energía", minas: "minas", topografica: "topográfica", hidraulica: "hidráulica",
  geofisica: "geofísica", cientifica: "científica", humanistica: "humanística", contabilidad: "contabilidad",
  credito: "crédito", marketing: "marketing", periodismo: "periodismo", edicion: "edición", artistica: "artística",
  danza: "danza", teologia: "teología", religion: "religión", catolica: "católica", ingles: "inglés", espanol: "español",
  lenguas: "lenguas", extranjeras: "extranjeras", logopedia: "logopedia", terapia: "terapia", fisica_: "física",
  telecomunicaciones: "telecomunicaciones", telematica: "telemática", aeronautica: "aeronáutica", naval: "naval",
  maritima: "marítima", acuicultura: "acuicultura", pesquera: "pesquera", sanitaria: "sanitaria", seguridad: "seguridad",
  informacion: "información", investigacion: "investigación", innovacion: "innovación", construccion: "construcción",
  planificacion: "planificación", direccion: "dirección", organizacion: "organización", atencion: "atención",
  primaria: "primaria", inicial: "inicial", secundaria: "secundaria", tecnologica: "tecnológica", automotriz: "automotriz",
  estetica: "estética", genetica: "genética", fonoaudiologia: "fonoaudiología", nautica: "náutica", petroleo: "petróleo",
  analitica: "analítica", datos: "datos", inteligencia: "inteligencia", artificial: "artificial", economica: "económica",
  economico: "económico", financiera: "financiera", ingenierias: "ingenierías", arquitectura: "arquitectura", tecnicas: "técnicas",
};
const LOWER = new Set(["de", "del", "y", "e", "en", "la", "las", "los", "el", "con", "para", "o", "u", "a", "al"]);

function prettyCareer(raw) {
  const words = raw.trim().toLowerCase().split(/\s+/);
  return words
    .map((w, i) => {
      const base = ACCENTS[w] ?? w;
      if (i > 0 && LOWER.has(base)) return base;
      return base.charAt(0).toUpperCase() + base.slice(1);
    })
    .join(" ")
    .replace(/\bTi\b/g, "TI");
}

const isUpper = (s) => s === s.toUpperCase();

const out = src.map((u) => {
  const programas = (u.elegibilidad?.carreras_elegibles ?? []).map((line) => {
    const [carrera, detalle] = line.split(" — ");
    return { carrera: prettyCareer(carrera), detalle: detalle ? detalle.toLowerCase().replace(/(^|; )(\p{L})/gu, (m, a, b) => a + b.toUpperCase()) : null };
  });
  const fromWeb = u.carreras.map((c) => (isUpper(c) ? prettyCareer(c) : c.trim()));
  const known = new Set(fromWeb.map((c) => c.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()));
  const fromList = programas.map((p) => p.carrera).filter((c) => !known.has(c.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()));
  const carreras = [...new Set([...fromWeb, ...fromList])].sort((a, b) => a.localeCompare(b, "es"));
  return {
    nombre: u.nombre.replace(/ (De|Del|La|Las|Los|Y) /g, (m) => m.toLowerCase()),
    siglas: u.siglas ?? "UPP",
    slug: u.slug,
    gestion: u.gestion,
    distrito: u.distrito,
    direccion: u.direccion,
    sedes: u.sedes ?? [],
    web: u.web,
    admision_url: u.admision_url,
    carreras,
    modalidades_estudio: [...new Set(u.modalidades_estudio)].sort(),
    elegibilidad: LISTA_2027_PUBLICADA
      ? u.elegibilidad
      : {
          estado: "pendiente",
          convocatoria: "Beca 18-2027",
          fuente: "https://www.pronabec.gob.pe/beca-18-lista-ies/",
          carreras_elegibles: null,
          sedes_elegibles: null,
          notas:
            "La lista de instituciones, sedes y carreras elegibles de Beca 18-2027 aún no se publica (consultado el 01/12/2026). " +
            (u.gestion === "privada"
              ? "En 2027, en universidades privadas solo serán elegibles carreras priorizadas y no tradicionales, por lo que la lista puede cambiar respecto a 2026."
              : "Al menos el 50 % de las becas 2027 se destinan a instituciones públicas."),
        },
    referencia_2026: {
      estado: u.elegibilidad?.estado ?? "insuficiente",
      convocatoria: "Beca 18-2026 (histórica)",
      fuente: u.elegibilidad?.fuente ?? null,
      programas,
      sedes: u.elegibilidad?.sedes_elegibles ?? [],
    },
    modalidades_beca_compatibles: u.modalidades_beca_compatibles,
    requisitos_admision: u.requisitos_admision ?? [],
    costo_admision: u.costo_admision,
    contacto: u.contacto,
    licenciada_sunedu: u.licenciada_sunedu,
    fuentes: u.fuentes ?? [],
    verificado: u.verificado,
    estado_verificacion: u.estado_verificacion,
    area: "lima-metropolitana",
    notas: u.notas,
  };
});

mkdirSync(path.join(root, "data/universidades"), { recursive: true });
writeFileSync(path.join(root, "data/universidades/universidades.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`Universidades: ${out.length}; carreras: ${out.reduce((n, u) => n + u.carreras.length, 0)}; programas 2026: ${out.reduce((n, u) => n + u.referencia_2026.programas.length, 0)}`);
