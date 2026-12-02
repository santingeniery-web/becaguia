import Link from "next/link";
import { ArrowRight, CalendarClock, Compass, GraduationCap, ListChecks, MessageCircle, NotebookPen, Search } from "lucide-react";
import { CONVOCATORIA_VIGENTE, TODAY, estadoEtapa, proximaEtapa, universidades } from "@/lib/data";
import { formatDate } from "@/components/ui/PageHeader";

export const revalidate = 3600;

const QUICK = [
  "¿Puedo acceder a Beca 18?",
  "¿Me dan una laptop?",
  "¿Dónde saco mi SISFOH?",
  "Tengo 23 años, ¿todavía puedo acceder?",
  "¿Qué universidad tiene Ingeniería de Software?",
  "Si soy preseleccionado, ¿ya tengo la beca?",
];

export default function Home() {
  const prox = proximaEtapa();
  const hitos = CONVOCATORIA_VIGENTE.cronograma.filter((e) =>
    ["inscripcion-enp", "enp", "preseleccionados", "postulacion-1", "postulacion-2"].includes(e.id),
  );

  return (
    <>
      <section className="border-b border-border bg-surface">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-[1.25fr_1fr] md:py-16">
          <div className="space-y-6">
            <p className="inline-flex items-center gap-2 rounded-full bg-accent-soft px-3 py-1 text-sm font-semibold text-accent-strong">
              <GraduationCap size={16} aria-hidden /> Orientación gratuita sobre Beca 18 en Lima
            </p>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-navy sm:text-5xl">
              Tu futuro empieza aquí.
            </h1>
            <p className="max-w-xl text-lg text-muted">
              Pregunta con tus propias palabras sobre Beca 18, requisitos, fechas y universidades de Lima Metropolitana. BecaGuía
              responde con información de fuentes oficiales y te dice cuál es tu siguiente paso.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/chat"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-base font-bold text-white shadow-sm hover:bg-primary-strong dark:text-[#0d1626]"
              >
                <MessageCircle size={20} aria-hidden /> Hablar con el tutor
              </Link>
              <Link href="/requisitos#evaluador" className="inline-flex items-center gap-2 rounded-xl border border-border px-5 py-3.5 font-semibold hover:border-primary">
                Revisar mis requisitos <ArrowRight size={18} aria-hidden />
              </Link>
            </div>
            <div>
              <p className="mb-2 text-sm font-semibold text-muted">Preguntas frecuentes de estudiantes:</p>
              <ul className="flex flex-wrap gap-2">
                {QUICK.map((q) => (
                  <li key={q}>
                    <Link href={`/chat?q=${encodeURIComponent(q)}`} className="block rounded-full border border-border bg-bg px-3 py-1.5 text-sm hover:border-primary hover:text-primary">
                      {q}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside aria-labelledby="estado-convocatoria" className="self-start rounded-2xl border border-border bg-bg p-5">
            <h2 id="estado-convocatoria" className="flex items-center gap-2 font-bold text-navy">
              <CalendarClock size={18} aria-hidden /> {CONVOCATORIA_VIGENTE.nombre}
            </h2>
            <p className="mt-1 text-sm text-muted">
              Hasta {CONVOCATORIA_VIGENTE.becas_ofrecidas?.toLocaleString("es-PE")} becas · Inscripción al examen cerrada el 18/10/2026
            </p>
            <ol className="mt-4 space-y-3 border-l-2 border-border pl-4">
              {hitos.map((e) => {
                const st = estadoEtapa(e, TODAY);
                return (
                  <li key={e.id} className="relative">
                    <span
                      aria-hidden
                      className={`absolute -left-[23px] top-1.5 h-3 w-3 rounded-full border-2 border-surface ${
                        st === "pasada" ? "bg-muted" : st === "en-curso" ? "bg-accent" : "bg-primary"
                      }`}
                    />
                    <p className="text-sm font-semibold">{e.etapa}</p>
                    <p className="text-xs text-muted">
                      {formatDate(e.inicio)}
                      {e.fin ? ` – ${formatDate(e.fin)}` : ""} · {st === "pasada" ? "concluida" : st === "en-curso" ? "en curso" : "próxima"}
                    </p>
                  </li>
                );
              })}
            </ol>
            {prox && (
              <p className="mt-4 rounded-lg bg-primary-soft px-3 py-2 text-sm">
                <strong>Próximo hito:</strong> {prox.etapa} ({formatDate(prox.inicio)}).
              </p>
            )}
            <Link href="/cronograma" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">
              Ver cronograma completo →
            </Link>
          </aside>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-extrabold text-navy">Todo lo que necesitas para decidir</h2>
        <div className="mt-6 grid gap-x-10 gap-y-8 md:grid-cols-2">
          {[
            { icon: Search, href: "/universidades", t: "Encuentra tu universidad", d: `Busca por carrera, distrito o tipo de gestión entre ${universidades.length} universidades de Lima, y compara hasta tres.` },
            { icon: ListChecks, href: "/requisitos", t: "Requisitos y modalidades", d: "Las 9 modalidades de Beca 18-2027 explicadas sin tecnicismos, con un evaluador orientativo." },
            { icon: Compass, href: "/mi-ruta", t: "Mi ruta hacia Beca 18", d: "Doce pasos con tareas, fechas y recursos. Tu avance se guarda en tu dispositivo, sin cuentas." },
            { icon: NotebookPen, href: "/preparacion", t: "Preparación para el examen", d: "Ejercicios de práctica con solución paso a paso, simulacros y un plan semanal." },
          ].map((f) => (
            <Link key={f.href} href={f.href} className="group flex gap-4">
              <span className="mt-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <f.icon size={22} aria-hidden />
              </span>
              <span>
                <span className="block text-lg font-bold text-navy group-hover:text-primary">{f.t}</span>
                <span className="text-muted">{f.d}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-4">
        <div className="rounded-2xl bg-navy px-6 py-8 text-white dark:text-[#0d1626] md:flex md:items-center md:justify-between md:gap-8">
          <div>
            <h2 className="text-xl font-bold">¿No cumples algún requisito?</h2>
            <p className="mt-1 opacity-90">Hay otras modalidades y alternativas como universidades públicas o escalas de pensiones.</p>
          </div>
          <Link href="/oportunidades" className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 font-semibold text-navy md:mt-0 dark:bg-[#0d1626] dark:text-white">
            Ver alternativas <ArrowRight size={18} aria-hidden />
          </Link>
        </div>
        <p className="mt-6 text-sm text-muted">
          BecaGuía es un proyecto universitario independiente alineado con el ODS 4 (Educación de Calidad). No es Pronabec, no adjudica becas y
          su orientación no es oficial. Datos verificados al {formatDate(CONVOCATORIA_VIGENTE.verificado)}.
        </p>
      </section>
    </>
  );
}
