import { evaluateEligibility, EligibilityInputSchema } from "@/lib/eligibility/engine";
import { checkRateLimit, clientKey } from "@/lib/security";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const rl = checkRateLimit(`elig:${clientKey(req.headers)}`, 120);
  if (!rl.ok) return Response.json({ message: "Demasiadas solicitudes. Espera un momento." }, { status: 429 });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ message: "Solicitud no válida." }, { status: 400 });
  }
  const parsed = EligibilityInputSchema.safeParse(body);
  if (!parsed.success) return Response.json({ message: "Respuestas incompletas o no válidas." }, { status: 400 });
  return Response.json(evaluateEligibility(parsed.data), { headers: { "cache-control": "no-store" } });
}
