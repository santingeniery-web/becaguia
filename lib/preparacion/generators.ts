export type Area = "matematico" | "lectora" | "verbal";

export interface Exercise {
  id: string;
  area: Area;
  tema: string;
  enunciado: string;
  texto?: string;
  opciones: string[];
  correcta: number;
  pasos: string[];
}

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const int = (r: () => number, min: number, max: number) => Math.floor(r() * (max - min + 1)) + min;

function shuffleOptions(r: () => number, correct: number, distractors: number[]) {
  const unique = [...new Set(distractors.filter((d) => d !== correct && Number.isFinite(d)))];
  let k = 1;
  while (unique.length < 3) {
    const cand = correct + k * (k % 2 ? 1 : -1) * Math.max(1, Math.round(Math.abs(correct) * 0.1));
    if (cand !== correct && !unique.includes(cand)) unique.push(cand);
    k++;
  }
  const values = [correct, ...unique.slice(0, 3)];
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return { values, correcta: values.indexOf(correct) };
}

type Gen = (r: () => number, id: string) => Exercise;

const porcentaje: Gen = (r, id) => {
  const base = int(r, 4, 40) * 10;
  const pct = [10, 15, 20, 25, 30, 40, 50, 75][int(r, 0, 7)];
  const ans = (base * pct) / 100;
  const { values, correcta } = shuffleOptions(r, ans, [ans + 10, ans - 5, (base * (pct + 5)) / 100, base - ans]);
  return {
    id,
    area: "matematico",
    tema: "Porcentajes",
    enunciado: `¿Cuánto es el ${pct} % de ${base}?`,
    opciones: values.map(String),
    correcta,
    pasos: [`El ${pct} % significa ${pct}/100.`, `${base} × ${pct}/100 = ${base * pct}/100.`, `Resultado: ${ans}.`],
  };
};

const ecuacion: Gen = (r, id) => {
  const x = int(r, 2, 15);
  const a = int(r, 2, 9);
  const b = int(r, 1, 30);
  const c = a * x + b;
  const { values, correcta } = shuffleOptions(r, x, [x + 1, x - 1, Math.round(c / a), x + 2]);
  return {
    id,
    area: "matematico",
    tema: "Ecuaciones lineales",
    enunciado: `Si ${a}x + ${b} = ${c}, ¿cuál es el valor de x?`,
    opciones: values.map(String),
    correcta,
    pasos: [`Resta ${b} a ambos lados: ${a}x = ${c} − ${b} = ${c - b}.`, `Divide entre ${a}: x = ${c - b} ÷ ${a}.`, `x = ${x}.`],
  };
};

const sucesion: Gen = (r, id) => {
  const geometric = r() < 0.4;
  const start = int(r, 1, 9);
  const step = geometric ? int(r, 2, 3) : int(r, 3, 12);
  const terms = Array.from({ length: 5 }, (_, i) => (geometric ? start * step ** i : start + step * i));
  const ans = geometric ? terms[4] * step : terms[4] + step;
  const { values, correcta } = shuffleOptions(r, ans, [ans + step, ans - 1, terms[4] + terms[3], ans + 2]);
  return {
    id,
    area: "matematico",
    tema: "Sucesiones",
    enunciado: `¿Qué número continúa? ${terms.join(", ")}, …`,
    opciones: values.map(String),
    correcta,
    pasos: geometric
      ? [`Cada término se multiplica por ${step}: ${terms[1]} ÷ ${terms[0]} = ${step}.`, `${terms[4]} × ${step} = ${ans}.`]
      : [`Cada término aumenta en ${step}: ${terms[1]} − ${terms[0]} = ${step}.`, `${terms[4]} + ${step} = ${ans}.`],
  };
};

const reglaDeTres: Gen = (r, id) => {
  const obreros = int(r, 2, 6);
  const dias = obreros * int(r, 2, 6);
  const nuevos = [2, 3, 4, 6, 8, 12].filter((n) => n !== obreros && (obreros * dias) % n === 0);
  const n = nuevos[int(r, 0, nuevos.length - 1)] ?? obreros * 2;
  const ans = (obreros * dias) / n;
  const { values, correcta } = shuffleOptions(r, ans, [(dias * n) / obreros, ans + 1, dias, ans - 1]);
  return {
    id,
    area: "matematico",
    tema: "Regla de tres inversa",
    enunciado: `${obreros} personas pintan un colegio en ${dias} días. Trabajando al mismo ritmo, ¿en cuántos días lo pintarían ${n} personas?`,
    opciones: values.map(String),
    correcta,
    pasos: [
      "Más personas → menos días: la relación es inversa.",
      `Trabajo total = ${obreros} × ${dias} = ${obreros * dias} días-persona.`,
      `${obreros * dias} ÷ ${n} = ${ans} días.`,
    ],
  };
};

const edades: Gen = (r, id) => {
  const hijo = int(r, 6, 15);
  const k = int(r, 2, 4);
  const padre = hijo * k;
  const sum = padre + hijo;
  const { values, correcta } = shuffleOptions(r, hijo, [hijo + 2, padre, Math.round(sum / 2), hijo - 1]);
  return {
    id,
    area: "matematico",
    tema: "Problemas de edades",
    enunciado: `La edad de una madre es ${k} veces la de su hijo y entre los dos suman ${sum} años. ¿Cuántos años tiene el hijo?`,
    opciones: values.map(String),
    correcta,
    pasos: [`Sea h la edad del hijo; la madre tiene ${k}h.`, `h + ${k}h = ${sum} → ${k + 1}h = ${sum}.`, `h = ${sum} ÷ ${k + 1} = ${hijo}.`],
  };
};

const fracciones: Gen = (r, id) => {
  const d = [2, 3, 4, 5, 6, 8][int(r, 0, 5)];
  const total = d * int(r, 3, 15);
  const num = int(r, 1, d - 1);
  const ans = (total / d) * num;
  const { values, correcta } = shuffleOptions(r, ans, [total - ans, total / d, ans + d, ans - num]);
  return {
    id,
    area: "matematico",
    tema: "Fracciones",
    enunciado: `Un estudiante tiene S/ ${total} y gasta ${num}/${d} en materiales. ¿Cuánto gastó?`,
    opciones: values.map((v) => `S/ ${v}`),
    correcta,
    pasos: [`Divide el total entre el denominador: ${total} ÷ ${d} = ${total / d}.`, `Multiplica por el numerador: ${total / d} × ${num} = ${ans}.`],
  };
};

export const MATH_GENERATORS = [porcentaje, ecuacion, sucesion, reglaDeTres, edades, fracciones];

/** Recalcula la respuesta para verificar la consistencia de un ejercicio generado. */
export function verifyMath(ex: Exercise): boolean {
  const v = ex.opciones[ex.correcta]?.replace("S/ ", "");
  if (v === undefined) return false;
  const n = Number(v);
  const m = ex.enunciado;
  let match: RegExpMatchArray | null;
  if ((match = m.match(/el (\d+) % de (\d+)/))) return n === (Number(match[2]) * Number(match[1])) / 100;
  if ((match = m.match(/Si (\d+)x \+ (\d+) = (\d+)/))) return Number(match[1]) * n + Number(match[2]) === Number(match[3]);
  if ((match = m.match(/(\d+) personas pintan un colegio en (\d+) días.*?(\d+) personas\?/)))
    return n * Number(match[3]) === Number(match[1]) * Number(match[2]);
  if ((match = m.match(/es (\d+) veces .* suman (\d+) años/))) return n * (Number(match[1]) + 1) === Number(match[2]);
  if ((match = m.match(/S\/ (\d+) y gasta (\d+)\/(\d+)/))) return n === (Number(match[1]) / Number(match[3])) * Number(match[2]);
  if ((match = m.match(/continúa\? ([\d, ]+), …/))) {
    const t = match[1].split(",").map((s) => Number(s.trim()));
    const diff = t[1] - t[0];
    const arith = t.every((x, i) => i === 0 || x - t[i - 1] === diff);
    if (arith) return n === t[t.length - 1] + diff;
    const ratio = t[1] / t[0];
    return n === t[t.length - 1] * ratio;
  }
  return false;
}

export function generateMath(seed: number, count: number): Exercise[] {
  const r = rng(seed);
  return Array.from({ length: count }, (_, i) => {
    const gen = MATH_GENERATORS[(i + Math.floor(r() * MATH_GENERATORS.length)) % MATH_GENERATORS.length];
    return gen(r, `m-${seed}-${i}`);
  });
}
