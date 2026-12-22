"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dumbbell, LayoutGrid, Target, Users } from "lucide-react";

const ADMIN_TABS = [
  { href: "/admin", label: "Overview", icon: LayoutGrid, exact: true },
  { href: "/admin/users", label: "Users & Profiles", icon: Users, exact: false },
  { href: "/admin/goals", label: "All Members' Goals", icon: Target, exact: false },
  { href: "/admin/training", label: "All Training Sets", icon: Dumbbell, exact: false },
];

function StaticTabs() {
  return (
    <nav aria-label="Admin section navigation" className="flex flex-wrap gap-2">
      {ADMIN_TABS.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-3.5 py-2 text-sm font-medium text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}

function ActiveTabs() {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin section navigation" className="flex flex-wrap gap-2">
      {ADMIN_TABS.map(({ href, label, icon: Icon, exact }) => {
        const active = exact
          ? pathname === href
          : pathname === href || pathname.startsWith(`${href}/`);

        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors ${
              active
                ? "border-transparent bg-ink font-medium text-ink-foreground"
                : "border-border bg-surface text-muted hover:bg-surface-muted hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function AdminSubnav() {
  return (
    <Suspense fallback={<StaticTabs />}>
      <ActiveTabs />
    </Suspense>
  );
}
