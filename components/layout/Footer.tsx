import Link from "next/link";
import { LogoMark } from "./Logo";

const LINKS = [
  { href: "/chat", label: "Tutor virtual" },
  { href: "/requisitos", label: "Requisitos y modalidades" },
  { href: "/universidades", label: "Universidades" },
  { href: "/comparar", label: "Comparar" },
  { href: "/mi-ruta", label: "Mi ruta" },
  { href: "/cronograma", label: "Cronograma" },
  { href: "/preparacion", label: "Preparación" },
  { href: "/oportunidades", label: "Alternativas" },
  { href: "/preguntas-frecuentes", label: "Preguntas frecuentes" },
  { href: "/recursos", label: "Fuentes oficiales" },
  { href: "/nosotros", label: "Sobre el proyecto" },
  { href: "/privacidad", label: "Privacidad" },
];

export function Footer() {
  return (
    <footer className="mt-16 border-t border-border bg-surface">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-[1.2fr_2fr]">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <LogoMark size={28} />
            <span className="font-bold text-navy">BecaGuía</span>
          </div>
          <p className="text-sm text-muted">
            Proyecto universitario de orientación educativa (ODS 4). BecaGuía no es parte de Pronabec, del Gobierno del
            Perú ni de ninguna universidad, y no adjudica becas. Confirma siempre la información en los canales oficiales.
          </p>
        </div>
        <nav aria-label="Pie de página">
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm sm:grid-cols-3">
            {LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="text-muted hover:text-primary">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
