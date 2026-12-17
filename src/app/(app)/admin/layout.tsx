import { Suspense } from "react";
import { Shield } from "lucide-react";
import { AdminSubnav } from "@/components/admin/admin-subnav";
import { getOptionalUser } from "@/lib/dal";

async function AdminConsoleBar() {
  const user = await getOptionalUser();
  if (user?.role !== "admin") {
    return null;
  }

  return (
    <div className="flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-center">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
          <Shield className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <p className="font-mono text-[11px] font-semibold tracking-widest text-amber-700 uppercase dark:text-amber-300">
            Admin Console
          </p>
          <p className="text-xs text-muted">Organization-wide accounts, profiles, and goals</p>
        </div>
      </div>

      <AdminSubnav />
    </div>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-6">
      <Suspense fallback={null}>
        <AdminConsoleBar />
      </Suspense>
      {children}
    </div>
  );
}
