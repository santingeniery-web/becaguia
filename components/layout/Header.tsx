"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, MessageCircle, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

export const NAV = [
  { href: "/requisitos", label: "Requisitos" },
  { href: "/universidades", label: "Universidades" },
  { href: "/mi-ruta", label: "Mi ruta" },
  { href: "/cronograma", label: "Cronograma" },
  { href: "/preparacion", label: "Preparación" },
  { href: "/oportunidades", label: "Alternativas" },
  { href: "/preguntas-frecuentes", label: "Preguntas" },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/95 backdrop-blur">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-white"
      >
        Saltar al contenido
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link href="/" aria-label="BecaGuía, ir al inicio" className="shrink-0">
          <Logo />
        </Link>
        <nav aria-label="Principal" className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {NAV.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium ${
                      active ? "bg-primary-soft text-primary" : "text-muted hover:text-text"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Link
            href="/chat"
            className="hidden items-center gap-2 whitespace-nowrap rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-strong sm:inline-flex dark:text-[#0d1626]"
          >
            <MessageCircle size={16} aria-hidden /> Hablar con el tutor
          </Link>
          <ThemeToggle />
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border xl:hidden"
            aria-expanded={open}
            aria-controls="menu-movil"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
          </button>
        </div>
      </div>
      {open && (
        <nav id="menu-movil" aria-label="Menú móvil" className="border-t border-border bg-surface xl:hidden">
          <ul className="mx-auto grid max-w-6xl gap-1 px-4 py-3">
            <li>
              <Link href="/chat" className="flex items-center gap-2 rounded-md bg-primary px-3 py-3 font-semibold text-white dark:text-[#0d1626]">
                <MessageCircle size={16} aria-hidden /> Hablar con el tutor
              </Link>
            </li>
            {[...NAV, { href: "/comparar", label: "Comparar universidades" }, { href: "/recursos", label: "Fuentes oficiales" }].map(
              (item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={pathname.startsWith(item.href) ? "page" : undefined}
                    className="block rounded-md px-3 py-3 text-text hover:bg-surface-2"
                  >
                    {item.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>
      )}
    </header>
  );
}
