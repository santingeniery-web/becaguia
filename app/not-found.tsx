import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <h1 className="text-2xl font-extrabold text-navy">No encontramos esta página</h1>
      <p className="mt-2 text-muted">Puede que el enlace esté mal escrito o que la página ya no exista.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/" className="rounded-lg bg-primary px-5 py-2.5 font-semibold text-white dark:text-[#0d1626]">
          Ir al inicio
        </Link>
        <Link href="/chat" className="rounded-lg border border-border px-5 py-2.5 font-semibold">
          Preguntar al tutor
        </Link>
      </div>
    </div>
  );
}
