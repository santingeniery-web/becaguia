// Valida todos los archivos de data/ contra los esquemas Zod.
// Uso: npm run validate:data
import { readFileSync } from "node:fs";
import { z } from "zod";
import {
  ConvocatoriaSchema,
  FuenteSchema,
  KnowledgeRecordSchema,
  OportunidadSchema,
  UniversidadSchema,
} from "../lib/validation/schemas.ts";

const read = (p: string) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), "utf8"));

const checks: Array<[string, z.ZodType]> = [
  ["data/convocatorias/beca18-2027.json", ConvocatoriaSchema],
  ["data/convocatorias/beca18-2026.json", ConvocatoriaSchema],
  ["data/conocimiento/registros.json", z.array(KnowledgeRecordSchema)],
  ["data/universidades/universidades.json", z.array(UniversidadSchema)],
  ["data/oportunidades/oportunidades.json", z.array(OportunidadSchema)],
  ["data/fuentes/fuentes.json", z.array(FuenteSchema)],
];

let failed = false;
for (const [file, schema] of checks) {
  const result = schema.safeParse(read(file));
  if (result.success) {
    const n = Array.isArray(result.data) ? `${result.data.length} registros` : "ok";
    console.log(`✓ ${file} (${n})`);
  } else {
    failed = true;
    console.error(`✗ ${file}`);
    for (const issue of result.error.issues.slice(0, 10)) console.error(`   ${issue.path.join(".")}: ${issue.message}`);
  }
}

const ids = read("data/conocimiento/registros.json").map((r: { id: string }) => r.id);
const dup = ids.filter((id: string, i: number) => ids.indexOf(id) !== i);
if (dup.length) {
  failed = true;
  console.error(`✗ IDs duplicados en la base de conocimiento: ${dup.join(", ")}`);
}
process.exit(failed ? 1 : 0);
