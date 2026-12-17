import { Suspense } from "react";
import { LogOut } from "lucide-react";
import { logoutAction } from "@/actions/auth";
import { AdminNavLinks, AppShell } from "@/components/layout/app-shell";
import { Skeleton } from "@/components/ui/skeleton";
import { getOptionalUser } from "@/lib/dal";

async function SidebarAdminNavItem() {
  const user = await getOptionalUser();

  if (user?.role !== "admin") {
    return null;
  }

  return <AdminNavLinks />;
}

async function SidebarUserBadge() {
  const user = await getOptionalUser();

  if (!user) {
    return null;
  }

  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent">
          {initials || "U"}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
          <p className="truncate text-xs text-muted">{user.email}</p>
        </div>
      </div>

      <form action={logoutAction}>
        <button
          type="submit"
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-border px-3 py-2 text-xs font-semibold text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
          Sign out
        </button>
      </form>
    </div>
  );
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell
      adminNavItem={
        <Suspense fallback={null}>
          <SidebarAdminNavItem />
        </Suspense>
      }
      userBadge={
        <Suspense
          fallback={
            <div className="space-y-2.5">
              <div className="flex items-center gap-3">
                <Skeleton className="h-9 w-9 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <Skeleton className="h-3.5 w-24" />
                  <Skeleton className="h-3 w-32" />
                </div>
              </div>
              <Skeleton className="h-8 w-full" />
            </div>
          }
        >
          <SidebarUserBadge />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}
