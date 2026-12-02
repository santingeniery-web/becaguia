import { z } from "zod";
import { universidades } from "@/lib/data";
import { normalizeText } from "@/lib/retrieval/normalize";

const QuerySchema = z.object({
  q: z.string().max(80).optional(),
  carrera: z.string().max(80).optional(),
  gestion: z.enum(["publica", "privada"]).optional(),
  distrito: z.string().max(60).optional(),
  estado: z.enum(["confirmada", "no_elegible", "pendiente", "insuficiente"]).optional(),
});

const has = (hay: string, needle: string) => normalizeText(hay).includes(normalizeText(needle));

export function GET(req: Request) {
  const params = Object.fromEntries(new URL(req.url).searchParams);
  const parsed = QuerySchema.safeParse(params);
  if (!parsed.success) return Response.json({ message: "Parámetros no válidos." }, { status: 400 });
  const { q, carrera, gestion, distrito, estado } = parsed.data;
  const data = universidades.filter(
    (u) =>
      (!q || has(`${u.nombre} ${u.siglas}`, q)) &&
      (!carrera || [...u.carreras, ...u.referencia_2026.programas.map((p) => p.carrera)].some((c) => has(c, carrera))) &&
      (!gestion || u.gestion === gestion) &&
      (!distrito || u.distrito === distrito || u.sedes.some((s) => s.distrito === distrito)) &&
      (!estado || u.elegibilidad.estado === estado),
  );
  return Response.json(
    { total: data.length, verificado: "2026-12-01", universidades: data },
    { headers: { "cache-control": "public, max-age=3600" } },
  );
}
