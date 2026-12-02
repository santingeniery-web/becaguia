export function PageHeader({ title, intro, eyebrow }: { title: string; intro?: React.ReactNode; eyebrow?: string }) {
  return (
    <div className="border-b border-border bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:py-10">
        {eyebrow && <p className="text-sm font-semibold uppercase tracking-wide text-accent-strong">{eyebrow}</p>}
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">{title}</h1>
        {intro && <div className="mt-3 max-w-3xl text-muted">{intro}</div>}
      </div>
    </div>
  );
}

export function Section({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <section className={`mx-auto max-w-6xl px-4 py-8 ${className}`}>{children}</section>;
}

export function Notice({ children, tone = "info" }: { children: React.ReactNode; tone?: "info" | "warn" }) {
  return (
    <div
      role="note"
      className={`rounded-xl border px-4 py-3 text-sm ${
        tone === "warn" ? "border-warn/40 bg-warn-soft text-text" : "border-primary/30 bg-primary-soft text-text"
      }`}
    >
      {children}
    </div>
  );
}

export function SourceLine({ url, verificado, label = "Fuente" }: { url: string; verificado?: string; label?: string }) {
  let host = url;
  try {
    host = new URL(url).hostname.replace(/^www\./, "");
  } catch {}
  return (
    <p className="text-xs text-muted">
      {label}:{" "}
      <a href={url} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-2">
        {host}
      </a>
      {verificado && <> · verificado el {formatDate(verificado)}</>}
    </p>
  );
}

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "set", "oct", "nov", "dic"];

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "por publicar";
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}
