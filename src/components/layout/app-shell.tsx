"use client";

import { createContext, Suspense, useContext, useState } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Dumbbell,
  LayoutDashboard,
  Menu,
  Shield,
  Sparkles,
  Target,
  Trophy,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "./brand-logo";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/profile", label: "Fitness Profile", icon: Activity },
  { href: "/training", label: "Weight Training", icon: Dumbbell },
  { href: "/goals", label: "Goals & PRs", icon: Target },
  { href: "/plans/generate", label: "Plan Generator", icon: Sparkles },
  { href: "/account", label: "Account", icon: UserCog },
];

const ADMIN_NAV_ITEMS = [
  { href: "/admin", label: "Admin Overview", icon: Shield },
  { href: "/admin/users", label: "Users & Profiles", icon: Users },
  { href: "/admin/goals", label: "All Goals", icon: Trophy },
  { href: "/admin/training", label: "All Training Sets", icon: Dumbbell },
];

const OnNavigateContext = createContext<(() => void) | undefined>(undefined);

function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/dashboard" || href === "/admin") {
    return pathname === href;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function navLinkClasses(active: boolean): string {
  return `group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors duration-150 ${
    active
      ? "bg-surface-muted font-medium text-foreground"
      : "text-muted hover:bg-surface-muted/70 hover:text-foreground"
  }`;
}

function StaticNavLinks({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
        <Link key={href} href={href} onClick={onNavigate} className={navLinkClasses(false)}>
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </Link>
      ))}
    </>
  );
}

function ActiveNavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <>
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          onClick={onNavigate}
          className={navLinkClasses(isNavItemActive(pathname, href))}
        >
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </Link>
      ))}
    </>
  );
}

export function AdminNavLinks() {
  const pathname = usePathname();
  const onNavigate = useContext(OnNavigateContext);

  return (
    <div className="mt-6 space-y-0.5">
      <p className="px-3 pb-1.5 text-xs font-medium text-muted/80">Admin</p>
      {ADMIN_NAV_ITEMS.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          onClick={onNavigate}
          className={navLinkClasses(isNavItemActive(pathname, href))}
        >
          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </Link>
      ))}
    </div>
  );
}

export function AppShell({
  adminNavItem,
  userBadge,
  children,
}: {
  adminNavItem?: ReactNode;
  userBadge: ReactNode;
  children: ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeMobile = () => setMobileOpen(false);

  return (
    <div className="flex min-h-screen flex-1 bg-background">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-border bg-background lg:flex">
        <div className="flex h-16 items-center px-5">
          <BrandLogo href="/dashboard" />
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-2">
          <nav aria-label="Application navigation" className="space-y-0.5">
            <Suspense fallback={<StaticNavLinks />}>
              <ActiveNavLinks />
            </Suspense>
            {adminNavItem}
          </nav>
        </div>
        <div className="border-t border-border p-3">{userBadge}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={closeMobile}
            className="fixed inset-0 bg-zinc-950/40 backdrop-blur-sm"
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-border bg-background shadow-lift">
            <div className="flex h-16 items-center justify-between px-5">
              <BrandLogo href="/dashboard" />
              <button
                type="button"
                aria-label="Close navigation"
                onClick={closeMobile}
                className="cursor-pointer rounded-lg p-1.5 text-muted hover:bg-surface-muted hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-2">
              <OnNavigateContext value={closeMobile}>
                <nav aria-label="Application navigation" className="space-y-0.5">
                  <Suspense fallback={<StaticNavLinks onNavigate={closeMobile} />}>
                    <ActiveNavLinks onNavigate={closeMobile} />
                  </Suspense>
                  {adminNavItem}
                </nav>
              </OnNavigateContext>
            </div>
            <div className="border-t border-border p-3">{userBadge}</div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-background/80 px-4 backdrop-blur-xl lg:hidden">
          <BrandLogo href="/dashboard" />
          <button
            type="button"
            aria-label="Open navigation"
            onClick={() => setMobileOpen(true)}
            className="cursor-pointer rounded-lg p-2 text-foreground transition-colors hover:bg-surface-muted"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 animate-fade-up px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
          {children}
        </main>
      </div>
    </div>
  );
}
