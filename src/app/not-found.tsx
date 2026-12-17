import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";
import { buttonClasses } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-1 items-center justify-center bg-background px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-border bg-surface p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="mt-4 font-mono text-xs font-semibold tracking-widest text-accent uppercase">
          404 Not Found
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-foreground">Page not found</h1>
        <p className="mt-2 text-sm text-muted">
          The page or fitness resource you requested does not exist or may have been removed.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/" className={buttonClasses({ variant: "primary" })}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Return home
          </Link>
          <Link href="/dashboard" className={buttonClasses({ variant: "outline" })}>
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
