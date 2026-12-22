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
    <div className="flex items-center gap-3 rounded-xl p-1.5">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-[11px] font-semibold text-ink-foreground">
        {initials || "U"}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
        <p className="truncate text-xs text-muted">{user.email}</p>
      </div>
      <form action={logoutAction}>
        <button
          type="submit"
          aria-label="Sign out"
          title="Sign out"
          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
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
            <div className="flex items-center gap-3 p-1.5">
              <Skeleton className="h-8 w-8 rounded-full" />
              <div className="flex-1 space-y-1.5">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-3 w-32" />
              </div>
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
