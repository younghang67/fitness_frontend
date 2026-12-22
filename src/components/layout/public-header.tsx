import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getOptionalUser } from "@/lib/dal";
import { buttonClasses } from "@/components/ui/button";
import { BrandLogo } from "./brand-logo";

async function HeaderAuthActions() {
  const user = await getOptionalUser();

  if (user) {
    return (
      <div className="flex items-center gap-3">
        <span className="hidden text-sm text-muted sm:inline">Hi, {user.name}</span>
        <Link href="/dashboard" className={buttonClasses({ variant: "primary", size: "sm" })}>
          Dashboard
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2.5">
      <Link href="/login" className={buttonClasses({ variant: "ghost", size: "sm" })}>
        Sign in
      </Link>
      <Link href="/register" className={buttonClasses({ variant: "primary", size: "sm" })}>
        Get started
      </Link>
    </div>
  );
}

function HeaderAuthFallback() {
  return (
    <div className="flex items-center gap-2.5">
      <Link href="/login" className={buttonClasses({ variant: "ghost", size: "sm" })}>
        Sign in
      </Link>
      <Link href="/register" className={buttonClasses({ variant: "primary", size: "sm" })}>
        Get started
      </Link>
    </div>
  );
}

export function PublicHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <BrandLogo href="/" />
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          <a
            href="#features"
            className="text-sm text-muted transition-colors hover:text-foreground"
          >
            Features
          </a>
          <a
            href="#how-it-works"
            className="text-sm text-muted transition-colors hover:text-foreground"
          >
            How It Works
          </a>
        </nav>
        <Suspense fallback={<HeaderAuthFallback />}>
          <HeaderAuthActions />
        </Suspense>
      </div>
    </header>
  );
}
