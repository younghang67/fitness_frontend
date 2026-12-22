import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AdminForbiddenCard } from "@/components/admin/admin-forbidden-card";
import { AdminUserFilters } from "@/components/admin/admin-user-filters";
import { AdminUsersPanel } from "@/components/admin/admin-users-panel";
import { buttonClasses } from "@/components/ui/button";
import { PageCardsSkeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import { listUsers } from "@/lib/api/users";
import { requireAuth } from "@/lib/dal";
import type { UserRole, UserStatus } from "@/types/api";

export const metadata: Metadata = {
  title: "Admin Users",
  description:
    "Admin directory for viewing, filtering, creating, deactivating, reactivating, and removing user accounts.",
};

const VALID_ROLES: UserRole[] = ["admin", "member"];
const VALID_STATUSES: UserStatus[] = ["active", "deactivated"];

function buildPageUrl(
  page: number,
  filters: { role?: string; status?: string; search?: string }
): string {
  const params = new URLSearchParams();
  if (filters.role) params.set("role", filters.role);
  if (filters.status) params.set("status", filters.status);
  if (filters.search) params.set("search", filters.search);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/admin/users?${query}` : "/admin/users";
}

async function AdminUsersContent({
  searchParams,
}: Pick<PageProps<"/admin/users">, "searchParams">) {
  const [{ token, user }, params] = await Promise.all([requireAuth(), searchParams]);

  if (user.role !== "admin") {
    return (
      <AdminForbiddenCard
        userEmail={user.email}
        resourceLabel="user account management on /api/v1/users"
      />
    );
  }

  const rawRole = typeof params.role === "string" ? params.role : undefined;
  const role = VALID_ROLES.includes(rawRole as UserRole) ? (rawRole as UserRole) : undefined;
  const rawStatus = typeof params.status === "string" ? params.status : undefined;
  const status = VALID_STATUSES.includes(rawStatus as UserStatus)
    ? (rawStatus as UserStatus)
    : undefined;
  const search = typeof params.search === "string" ? params.search.trim() : undefined;
  const rawPage = typeof params.page === "string" ? Number.parseInt(params.page, 10) : 1;
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  let response;
  try {
    response = await listUsers(token, {
      role,
      status,
      search: search || undefined,
      page,
      per_page: 15,
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) {
      return (
        <AdminForbiddenCard
          userEmail={user.email}
          resourceLabel="user account management on /api/v1/users"
        />
      );
    }
    throw error;
  }

  const { current_page, last_page, total } = response.meta;

  return (
    <div className="space-y-5">
      <AdminUserFilters role={role} status={status} search={search} />

      <AdminUsersPanel
        users={response.data}
        currentUserId={user.id}
        currentUserEmail={user.email}
      />

      <div className="flex items-center justify-between text-xs text-muted">
        <span>
          Total users: <strong className="text-foreground">{total}</strong>
        </span>
        {last_page > 1 && (
          <div className="flex items-center gap-2">
            {current_page > 1 && (
              <Link
                href={buildPageUrl(current_page - 1, { role, status, search })}
                className={buttonClasses({ variant: "outline", size: "sm" })}
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </Link>
            )}
            <span>
              Page {current_page} / {last_page}
            </span>
            {current_page < last_page && (
              <Link
                href={buildPageUrl(current_page + 1, { role, status, search })}
                className={buttonClasses({ variant: "outline", size: "sm" })}
              >
                Next
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminUsersPage(props: PageProps<"/admin/users">) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Users &amp; Profiles
        </h1>
        <p className="mt-1 text-sm text-muted">
          Filter accounts by role, status, or search query, inspect individual member profiles,
          goals, and training sets, or create, deactivate, reactivate, and remove accounts.
        </p>
      </div>

      <Suspense fallback={<PageCardsSkeleton />}>
        <AdminUsersContent searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
