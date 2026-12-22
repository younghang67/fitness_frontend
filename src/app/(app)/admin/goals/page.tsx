import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, Target } from "lucide-react";
import { AdminForbiddenCard } from "@/components/admin/admin-forbidden-card";
import { AdminGoalFilters } from "@/components/admin/admin-goal-filters";
import { GoalCard } from "@/components/goals/goal-card";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageCardsSkeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import { listGoals } from "@/lib/api/goals";
import { getUser } from "@/lib/api/users";
import { requireAuth } from "@/lib/dal";
import type { GoalStatus, GoalType, User } from "@/types/api";

export const metadata: Metadata = {
  title: "All Members' Goals — Admin",
  description: "Admin view to browse and filter fitness goals and PRs across all users.",
};

const VALID_TYPES: GoalType[] = ["weight", "personal_record"];
const VALID_STATUSES: GoalStatus[] = ["active", "achieved", "paused", "abandoned"];

function buildPageUrl(
  page: number,
  filters: {
    user_id?: number;
    user_name?: string;
    type?: string;
    status?: string;
    exercise_name?: string;
  }
): string {
  const params = new URLSearchParams();
  if (filters.user_id) {
    params.set("user_id", String(filters.user_id));
  } else if (filters.user_name) {
    params.set("user_name", filters.user_name);
  }
  if (filters.type) params.set("type", filters.type);
  if (filters.status) params.set("status", filters.status);
  if (filters.exercise_name) params.set("exercise_name", filters.exercise_name);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/admin/goals?${query}` : "/admin/goals";
}

async function AdminGoalsContent({
  searchParams,
}: Pick<PageProps<"/admin/goals">, "searchParams">) {
  const [{ token, user }, params] = await Promise.all([requireAuth(), searchParams]);

  if (user.role !== "admin") {
    return <AdminForbiddenCard userEmail={user.email} resourceLabel="goals across all members" />;
  }

  const rawUserId = typeof params.user_id === "string" ? Number.parseInt(params.user_id, 10) : NaN;
  const userId = Number.isFinite(rawUserId) && rawUserId > 0 ? rawUserId : undefined;
  const userName =
    !userId && typeof params.user_name === "string"
      ? params.user_name.trim() || undefined
      : undefined;
  const rawType = typeof params.type === "string" ? params.type : undefined;
  const rawStatus = typeof params.status === "string" ? params.status : undefined;
  const exerciseName =
    typeof params.exercise_name === "string" ? params.exercise_name.trim() : undefined;
  const rawPage = typeof params.page === "string" ? Number.parseInt(params.page, 10) : 1;
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  const type = VALID_TYPES.includes(rawType as GoalType) ? (rawType as GoalType) : undefined;
  const status = VALID_STATUSES.includes(rawStatus as GoalStatus)
    ? (rawStatus as GoalStatus)
    : undefined;

  let goalsResponse;
  let selectedUser: User | null = null;
  try {
    const [goalsResult, userResult] = await Promise.all([
      listGoals(token, {
        user_id: userId,
        user_name: userName,
        type,
        status,
        exercise_name: exerciseName || undefined,
        page,
        per_page: 12,
      }),
      userId
        ? getUser(token, userId).catch((err) => {
            if (err instanceof ApiError && err.status === 404) {
              return null;
            }
            throw err;
          })
        : Promise.resolve(null),
    ]);
    goalsResponse = goalsResult;
    selectedUser = userResult;
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) {
      return <AdminForbiddenCard userEmail={user.email} resourceLabel="goals across all members" />;
    }
    throw error;
  }

  const goals = goalsResponse.data;
  const { current_page, last_page, total } = goalsResponse.meta;
  const hasFilters = Boolean(userId || userName || type || status || exerciseName);

  return (
    <div className="space-y-6">
      <AdminGoalFilters
        basePath="/admin/goals"
        enableUserAutocomplete
        userId={userId}
        userName={userName}
        selectedUserLabel={selectedUser?.name}
        type={type}
        status={status}
        exerciseName={exerciseName}
      />

      {userId && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-muted/50 px-4 py-3 text-sm">
          <span className="text-muted">
            Filtered to{" "}
            <strong className="text-foreground">
              {selectedUser ? `${selectedUser.name} (${selectedUser.email})` : `User #${userId}`}
            </strong>
          </span>
          <Link
            href={`/admin/users/${userId}`}
            className={buttonClasses({ variant: "outline", size: "sm" })}
          >
            Inspect user profile
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      )}

      {!userId && userName && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-muted/50 px-4 py-3 text-sm">
          <span className="text-muted">
            Filtered to member names matching{" "}
            <strong className="text-foreground">&ldquo;{userName}&rdquo;</strong>
          </span>
          <Link href="/admin/goals" className={buttonClasses({ variant: "outline", size: "sm" })}>
            Clear member filter
          </Link>
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-muted">
        <span>
          Showing <strong className="text-foreground">{goals.length}</strong> of{" "}
          <strong className="text-foreground">{total}</strong> goal{total === 1 ? "" : "s"}
        </span>
        {last_page > 1 && (
          <span>
            Page {current_page} of {last_page}
          </span>
        )}
      </div>

      {goals.length === 0 ? (
        <Card>
          <CardContent className="py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-muted text-muted">
              <Target className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-foreground">No matching goals</h2>
            <p className="mt-1 text-sm text-muted">
              {hasFilters
                ? "Try adjusting or clearing your filters to view goals across all users."
                : "No users have created fitness goals yet."}
            </p>
            {hasFilters && (
              <div className="mt-5 flex justify-center">
                <Link
                  href="/admin/goals"
                  className={buttonClasses({ variant: "outline", size: "sm" })}
                >
                  Clear filters
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {goals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} showOwner readOnly={goal.user_id !== user.id} />
          ))}
        </div>
      )}

      {last_page > 1 && (
        <div className="flex items-center justify-between pt-2">
          {current_page > 1 ? (
            <Link
              href={buildPageUrl(current_page - 1, {
                user_id: userId,
                user_name: userName,
                type,
                status,
                exercise_name: exerciseName,
              })}
              className={buttonClasses({ variant: "outline", size: "sm" })}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Previous
            </Link>
          ) : (
            <span />
          )}

          <span className="text-xs font-medium text-muted">
            Page {current_page} / {last_page}
          </span>

          {current_page < last_page ? (
            <Link
              href={buildPageUrl(current_page + 1, {
                user_id: userId,
                user_name: userName,
                type,
                status,
                exercise_name: exerciseName,
              })}
              className={buttonClasses({ variant: "outline", size: "sm" })}
            >
              Next
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <span />
          )}
        </div>
      )}
    </div>
  );
}

export default function AdminGoalsPage(props: PageProps<"/admin/goals">) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          All Members&apos; Goals
        </h1>
        <p className="mt-1 text-sm text-muted">
          Inspect weight and personal record goals across every user account using live member
          autocomplete. Other members&apos; goals and PRs are read-only for admins.
        </p>
      </div>

      <Suspense fallback={<PageCardsSkeleton />}>
        <AdminGoalsContent searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
