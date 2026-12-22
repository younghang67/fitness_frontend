import Link from "next/link";

export function BrandLogo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2">
      <span className="relative flex h-7 w-7 items-center justify-center rounded-lg bg-ink text-ink-foreground transition-transform duration-200 group-hover:-rotate-6">
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
          <path
            d="M4 16.5 9 11l4 4 7-8"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-accent ring-2 ring-background" />
      </span>
      <span className="text-[15px] font-semibold tracking-tight text-foreground">Kinetix</span>
    </Link>
  );
}
