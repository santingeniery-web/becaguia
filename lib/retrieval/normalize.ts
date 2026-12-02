const STOPWORDS = new Set(
  (
    "a al algo alguna alguno algunos ante antes asi aun bien cada como con contra cual cuales cuando de del desde " +
    "donde dos el ella ellas ello ellos en entre era eres es esa ese eso esta este esto estos estas estoy fue ha hace " +
    "hay la las le les lo los mas me mi mis mucho muy nada ni no nos o os otra otro para pe pero poco por porque que " +
    "quien se sea ser si sin sobre son su sus tambien te tengo tiene tienen todo tu tus un una uno unos unas usted ya yo " +
    "hola gracias porfa porfavor favor oye bueno ok osea xfa plis please quiero quisiera saber puedo puede podria"
  ).split(" "),
);

/** Abreviaturas, jerga juvenil peruana y errores frecuentes → forma canónica. */
const REPLACEMENTS: Array<[RegExp, string]> = [
  [/\bb\s?18\b/g, "beca 18"],
  [/\bbeca18\b/g, "beca 18"],
  [/\bbeca dieciocho\b/g, "beca 18"],
  [/\bpronavec\b|\bpronabeck?\b|\bpronabek\b/g, "pronabec"],
  [/\bsisfo\b|\bsisfoc\b|\bcisfoh\b|\bsisof\b|\bsisfh\b|\bsifoh\b/g, "sisfoh"],
  [/\bcse\b/g, "clasificacion socioeconomica"],
  [/\bxq\b|\bpq\b|\bporq\b|\bxk\b/g, "porque"],
  [/\bq\b|\bk\b|\bke\b/g, "que"],
  [/\btmb\b|\btb\b|\btmbn\b/g, "tambien"],
  [/\bx\b/g, "por"],
  [/\bd\b/g, "de"],
  [/\bcole\b|\bcolejio\b/g, "colegio"],
  [/\bprepa\b|\bpre\b|\bacademia\b/g, "preuniversitario"],
  [/\bcompu\b|\blap\b|\blaptop\b|\bpc\b|\bcomputadora portatil\b|\bportatil\b/g, "laptop computadora"],
  [/\b4to\b|\bcuarto (?=(de )?(secundaria|ano|grado|y quinto))/g, "cuarto_anio "],
  [/\b5to\b|\bquinto (?=(de )?(secundaria|ano|grado))/g, "quinto_anio "],
  [/\bcuarto\b|\bjato\b|\bdepa\b|\bdonde vivir\b|\bdonde dormir\b|\bhospedaje\b|\bvivienda\b|\bresidencia\b/g, "alojamiento"],
  [/\bcomida\b|\bmenu\b|\balmuerzo\b|\bcomer\b/g, "alimentacion"],
  [/\bpasajes?\b|\bmovilidad\b|\btransporte\b|\bbus\b|\bcarro\b/g, "movilidad transporte"],
  [/\bplata\b|\bbillete\b|\blana\b|\bmonedas\b|\bsoles\b/g, "dinero"],
  [/\bchamba\b|\bchambear\b/g, "trabajo"],
  [/\bjale\b/g, "ayuda"],
  [/\bpostu\b|\bpostula\b|\bpostulo\b|\bpostulas\b/g, "postular"],
  [/\binscri(bo|birme|birse|bir|bes|ben)\b|\binsc\b/g, "inscripcion"],
  [/\bexamen nacional\b|\benp\b|\bexam\b|\bexamencito\b/g, "examen preseleccion"],
  [/\buniver\b|\bunis\b|\bu\b/g, "universidad"],
  [/\bing\b|\binge\b|\bingenieria de sistemas\b/g, "ingenieria"],
  [/\bmedi\b|\bmedico\b/g, "medicina"],
  [/\bsoft\b/g, "software"],
  [/\bdesaprob(e|o|ar|ado)\b|\bjal(e|ar|ado|o)\b un curso|\brepet(i|ir) un curso\b/g, "desaprobar curso"],
  [/\bterciosuperior\b|\btercio sup\b/g, "tercio superior"],
  [/\bmediosuperior\b/g, "medio superior"],
  [/\bdni\b/g, "documento identidad dni"],
  [/\bfffaa\b|\bffaa\b|\bff aa\b|\bmilitar(es)?\b|\bservicio militar\b/g, "fuerzas armadas"],
  [/\bvrae\b|\bvraem\b/g, "vraem"],
  [/\bafro\b|\bafroperuano\b|\bafrodescendiente\b/g, "pueblo afroperuano"],
  [/\bcna\b|\bnativ[oa]s?\b|\bamazonic[oa]s?\b/g, "comunidades nativas amazonicas"],
  [/\beib\b|\bbilingue\b|\bintercultural\b/g, "educacion intercultural bilingue"],
  [/\brepared\b|\bviolencia politica\b|\bterrorismo\b/g, "repared"],
  [/\bcar\b|\bcua\b|\balbergue\b|\binabif\b|\btutelar\b/g, "proteccion"],
];

const TYPO_DICTIONARY = [
  "beca", "becas", "requisitos", "beneficios", "universidad", "universidades", "carrera", "carreras", "postular",
  "postulacion", "inscripcion", "examen", "preseleccion", "seleccion", "becario", "alojamiento", "alimentacion",
  "movilidad", "laptop", "computadora", "documentos", "clasificacion", "socioeconomica", "sisfoh", "pronabec",
  "cronograma", "fechas", "medicina", "ingenieria", "software", "sistemas", "derecho", "enfermeria", "psicologia",
  "arquitectura", "contabilidad", "administracion", "economia", "educacion", "modalidad", "modalidades", "ordinaria",
  "proteccion", "huallaga", "vraem", "repared", "edad", "secundaria", "colegio", "egresado", "rendimiento", "tercio",
  "superior", "medio", "pobreza", "extrema", "municipalidad", "hogar", "resultados", "convocatoria", "devolver",
  "dinero", "pagar", "gratis", "gratuita", "costo", "aceptar", "nivelacion", "titulo", "ingles", "uniforme",
  "materiales", "preparacion", "simulacro", "matematica", "razonamiento", "comprension", "lectora", "verbal",
  "alternativas", "credito", "permanencia", "discapacidad", "fuerzas", "armadas", "afroperuano", "nativas",
  "ingresar", "ingrese", "admision", "pension", "pensiones", "matricula", "estudiar", "lima", "distrito",
];

export function stripAccents(text: string): string {
  return text.normalize("NFD").replace(/[̀-ͯ]/g, "");
}

function levenshtein(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const prev = new Array(b.length + 1).fill(0).map((_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let rowMin = Infinity;
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
      rowMin = Math.min(rowMin, prev[j]);
    }
    if (rowMin > max) return max + 1;
  }
  return prev[b.length];
}

const dictionarySet = new Set(TYPO_DICTIONARY);

/** Corrige errores ortográficos frecuentes comparando con un vocabulario del dominio. */
export function correctToken(token: string): string {
  if (token.length < 5 || dictionarySet.has(token) || /\d/.test(token)) return token;
  const max = token.length >= 8 ? 2 : 1;
  let best = token;
  let bestDist = max + 1;
  for (const word of TYPO_DICTIONARY) {
    const d = levenshtein(token, word, max);
    if (d < bestDist) {
      bestDist = d;
      best = word;
    }
  }
  return bestDist <= max ? best : token;
}

/** Texto en minúsculas, sin tildes, con jerga y abreviaturas expandidas. */
export function normalizeText(text: string): string {
  let t = stripAccents(text.toLowerCase())
    .replace(/[¿?¡!.,;:()"“”'’«»\[\]{}*_#/\\|+]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  for (const [pattern, replacement] of REPLACEMENTS) t = t.replace(pattern, replacement);
  return t
    .split(" ")
    .map((w) => correctToken(w))
    .join(" ");
}

export function stem(token: string): string {
  let t = token;
  if (t.length > 4 && t.endsWith("es")) t = t.slice(0, -2);
  else if (t.length > 3 && t.endsWith("s")) t = t.slice(0, -1);
  return t.length > 7 ? t.slice(0, 7) : t;
}

export function tokenize(text: string, { keepStopwords = false } = {}): string[] {
  return normalizeText(text)
    .split(" ")
    .filter((w) => w.length > 1 && (keepStopwords || !STOPWORDS.has(w)))
    .map(stem);
}
