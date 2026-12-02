"use client";

import Link from "next/link";
import { GitCompareArrows } from "lucide-react";
import { useCompare } from "./UniversityExplorer";

export function CompareButton({ slug }: { slug: string }) {
  const { list, toggle } = useCompare();
  const selected = list.includes(slug);
  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={() => toggle(slug)}
        aria-pressed={selected}
        disabled={!selected && list.length >= 3}
        className={`inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-40 ${
          selected ? "bg-primary-soft text-primary" : "border border-border"
        }`}
      >
        <GitCompareArrows size={16} aria-hidden /> {selected ? "Quitar de comparación" : "Añadir a comparar"}
      </button>
      {list.length > 0 && (
        <Link href={`/comparar?u=${list.join(",")}`} className="block text-center text-sm font-semibold text-primary hover:underline">
          Ir al comparador ({list.length}/3)
        </Link>
      )}
    </div>
  );
}
