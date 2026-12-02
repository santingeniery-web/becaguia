export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <rect width="40" height="40" rx="10" fill="#175DCC" />
      <path d="M8 13.5c4-1.6 8-1.4 12 1.2v15.6c-4-2.6-8-2.8-12-1.2z" fill="#FFFFFF" />
      <path d="M32 13.5c-4-1.6-8-1.4-12 1.2v15.6c4-2.6 8-2.8 12-1.2z" fill="#DCE8FB" />
      <path d="M20 6.5l4.2 6.1h-2.6v6.2h-3.2v-6.2h-2.6z" fill="#16A085" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2">
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="text-lg font-extrabold tracking-tight text-navy">BecaGuía</span>
        <span className="hidden text-[11px] font-medium text-muted sm:block">Tu futuro empieza aquí</span>
      </span>
    </span>
  );
}
