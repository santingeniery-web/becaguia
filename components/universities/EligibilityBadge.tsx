import { CircleHelp, CircleSlash, Clock3, ShieldCheck } from "lucide-react";
import type { EstadoElegibilidad } from "@/lib/validation/schemas";

export const ELIGIBILITY_LABEL: Record<EstadoElegibilidad, string> = {
  confirmada: "Elegibilidad confirmada",
  no_elegible: "No elegible según la lista oficial consultada",
  pendiente: "Elegibilidad pendiente de publicación",
  insuficiente: "Información insuficiente",
};

const STYLE: Record<EstadoElegibilidad, string> = {
  confirmada: "bg-accent-soft text-accent-strong",
  no_elegible: "bg-danger-soft text-danger",
  pendiente: "bg-warn-soft text-warn",
  insuficiente: "bg-surface-2 text-muted",
};

const ICON = { confirmada: ShieldCheck, no_elegible: CircleSlash, pendiente: Clock3, insuficiente: CircleHelp };

export function EligibilityBadge({ estado, convocatoria }: { estado: EstadoElegibilidad; convocatoria?: string | null }) {
  const Icon = ICON[estado];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${STYLE[estado]}`}>
      <Icon size={13} aria-hidden />
      {ELIGIBILITY_LABEL[estado]}
      {convocatoria ? ` · ${convocatoria}` : ""}
    </span>
  );
}
