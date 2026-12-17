import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus, Target } from "lucide-react";
import { GoalCard } from "@/components/goals/goal-card";
import { GoalFilters } from "@/components/goals/goal-filters";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageCardsSkeleton } from "@/components/ui/skeleton";
import { listGoals } from "@/lib/api/goals";
import { requireAuth } from "@/lib/dal";
import type { GoalStatus, GoalType } from "@/types/api";

export const metadata: Metadata = {
  title: "Goals & PRs",
  description: "Track weight targets and exercise personal records.",
};

const VALID_TYPES: GoalType[] = ["weight", "personal_record"];
const VALID_STATUSES: GoalStatus[] = ["active", "achieved", "paused", "abandoned"];

function buildPageUrl(
  page: number,
  filters: { type?: string; status?: string; exercise_name?: string }
): string {
  const params = new URLSearchParams();
  if (filters.type) params.set("type", filters.type);
  if (filters.status) params.set("status", filters.status);
  if (filters.exercise_name) params.set("exercise_name", filters.exercise_name);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/goals?${query}` : "/goals";
}

async function GoalsListContent({ searchParams }: Pick<PageProps<"/goals">, "searchParams">) {
  const [{ token, user }, params] = await Promise.all([requireAuth(), searchParams]);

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

  const response = await listGoals(token, {
    user_id: user.role === "admin" ? user.id : undefined,
    type,
    status,
    exercise_name: exerciseName || undefined,
    page,
    per_page: 12,
  });

  const goals = response.data;
  const { current_page, last_page, total } = response.meta;

  return (
    <div className="space-y-6">
      <GoalFilters type={type} status={status} exerciseName={exerciseName} />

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
              {type || status || exerciseName
                ? "Try clearing your filters or search term to see all goals."
                : "Create your first body weight or personal record target to begin tracking."}
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Link href="/goals/new" className={buttonClasses({ variant: "primary", size: "sm" })}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                New goal
              </Link>
              {(type || status || exerciseName) && (
                <Link href="/goals" className={buttonClasses({ variant: "outline", size: "sm" })}>
                  Clear filters
                </Link>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {goals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} />
          ))}
        </div>
      )}

      {last_page > 1 && (
        <div className="flex items-center justify-between pt-2">
          {current_page > 1 ? (
            <Link
              href={buildPageUrl(current_page - 1, {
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

export default function GoalsPage(props: PageProps<"/goals">) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs font-semibold tracking-widest text-accent uppercase">
            Targets &amp; Progression
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Goals &amp; Personal Records
          </h1>
          <p className="mt-1 text-sm text-muted">
            Filter by goal type, status, or exercise and log new milestones inline.
          </p>
        </div>
        <Link href="/goals/new" className={buttonClasses({ variant: "primary" })}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          New goal
        </Link>
      </div>

      <Suspense fallback={<PageCardsSkeleton />}>
        <GoalsListContent searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
