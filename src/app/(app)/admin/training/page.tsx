import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, ChevronLeft, ChevronRight, Dumbbell } from "lucide-react";
import { AdminForbiddenCard } from "@/components/admin/admin-forbidden-card";
import { TrainingSetCard } from "@/components/training/training-set-card";
import { TrainingSetFilters } from "@/components/training/training-set-filters";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageCardsSkeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import { getUser } from "@/lib/api/users";
import { listWeightTrainingSets } from "@/lib/api/weight-training-sets";
import { requireAuth } from "@/lib/dal";
import type { User, WeightUnit } from "@/types/api";

export const metadata: Metadata = {
  title: "All Training Sets — Admin",
  description: "Admin view to browse and filter weight training sets recorded across all members.",
};

const VALID_WEIGHT_UNITS: WeightUnit[] = ["kg", "lb"];

function buildPageUrl(
  page: number,
  filters: {
    user_id?: number;
    user_name?: string;
    exercise_name?: string;
    weight_unit?: string;
    min_reps?: number;
    performed_from?: string;
    performed_to?: string;
  }
): string {
  const params = new URLSearchParams();
  if (filters.user_id) {
    params.set("user_id", String(filters.user_id));
  } else if (filters.user_name) {
    params.set("user_name", filters.user_name);
  }
  if (filters.exercise_name) params.set("exercise_name", filters.exercise_name);
  if (filters.weight_unit) params.set("weight_unit", filters.weight_unit);
  if (filters.min_reps) params.set("min_reps", String(filters.min_reps));
  if (filters.performed_from) params.set("performed_from", filters.performed_from);
  if (filters.performed_to) params.set("performed_to", filters.performed_to);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/admin/training?${query}` : "/admin/training";
}

async function AdminTrainingContent({
  searchParams,
}: Pick<PageProps<"/admin/training">, "searchParams">) {
  const [{ token, user }, params] = await Promise.all([requireAuth(), searchParams]);

  if (user.role !== "admin") {
    return (
      <AdminForbiddenCard
        userEmail={user.email}
        resourceLabel="weight training sets across all members"
      />
    );
  }

  const rawUserId = typeof params.user_id === "string" ? Number.parseInt(params.user_id, 10) : NaN;
  const userId = Number.isFinite(rawUserId) && rawUserId > 0 ? rawUserId : undefined;
  const userName =
    !userId && typeof params.user_name === "string"
      ? params.user_name.trim() || undefined
      : undefined;
  const exerciseName =
    typeof params.exercise_name === "string" ? params.exercise_name.trim() : undefined;
  const rawWeightUnit = typeof params.weight_unit === "string" ? params.weight_unit : undefined;
  const weightUnit = VALID_WEIGHT_UNITS.includes(rawWeightUnit as WeightUnit)
    ? (rawWeightUnit as WeightUnit)
    : undefined;
  const rawMinReps =
    typeof params.min_reps === "string" ? Number.parseInt(params.min_reps, 10) : NaN;
  const minReps = Number.isFinite(rawMinReps) && rawMinReps > 0 ? rawMinReps : undefined;
  const performedFrom =
    typeof params.performed_from === "string"
      ? params.performed_from.trim() || undefined
      : undefined;
  const performedTo =
    typeof params.performed_to === "string" ? params.performed_to.trim() || undefined : undefined;
  const rawPage = typeof params.page === "string" ? Number.parseInt(params.page, 10) : 1;
  const page = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  let setsResponse;
  let selectedUser: User | null = null;
  try {
    const [setsResult, userResult] = await Promise.all([
      listWeightTrainingSets(token, {
        user_id: userId,
        user_name: userName,
        exercise_name: exerciseName || undefined,
        weight_unit: weightUnit,
        min_reps: minReps,
        performed_from: performedFrom,
        performed_to: performedTo,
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
    setsResponse = setsResult;
    selectedUser = userResult;
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) {
      return (
        <AdminForbiddenCard
          userEmail={user.email}
          resourceLabel="weight training sets across all members"
        />
      );
    }
    throw error;
  }

  const sets = setsResponse.data;
  const { current_page, last_page, total } = setsResponse.meta;
  const hasFilters = Boolean(
    userId || userName || exerciseName || weightUnit || minReps || performedFrom || performedTo
  );

  return (
    <div className="space-y-6">
      <TrainingSetFilters
        basePath="/admin/training"
        enableUserAutocomplete
        userId={userId}
        userName={userName}
        selectedUserLabel={selectedUser?.name}
        exerciseName={exerciseName}
        weightUnit={weightUnit}
        minReps={minReps}
        performedFrom={performedFrom}
        performedTo={performedTo}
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
            href={`/admin/users/${userId}#training-sets`}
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
          <Link
            href="/admin/training"
            className={buttonClasses({ variant: "outline", size: "sm" })}
          >
            Clear member filter
          </Link>
        </div>
      )}

      <div className="flex items-center justify-between text-xs text-muted">
        <span>
          Showing <strong className="text-foreground">{sets.length}</strong> of{" "}
          <strong className="text-foreground">{total}</strong> training set
          {total === 1 ? "" : "s"}
        </span>
        {last_page > 1 && (
          <span>
            Page {current_page} of {last_page}
          </span>
        )}
      </div>

      {sets.length === 0 ? (
        <Card>
          <CardContent className="py-14 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-muted text-muted">
              <Dumbbell className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-foreground">
              No matching training sets
            </h2>
            <p className="mt-1 text-sm text-muted">
              {hasFilters
                ? "Try adjusting or clearing your filters to view sets across all members."
                : "No users have recorded any weight training sets yet."}
            </p>
            {hasFilters && (
              <div className="mt-5 flex justify-center">
                <Link
                  href="/admin/training"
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
          {sets.map((set) => (
            <TrainingSetCard key={set.id} set={set} showOwner readOnly={set.user_id !== user.id} />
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
                exercise_name: exerciseName,
                weight_unit: weightUnit,
                min_reps: minReps,
                performed_from: performedFrom,
                performed_to: performedTo,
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
                exercise_name: exerciseName,
                weight_unit: weightUnit,
                min_reps: minReps,
                performed_from: performedFrom,
                performed_to: performedTo,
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

export default function AdminTrainingPage(props: PageProps<"/admin/training">) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          All Members&apos; Training Sets
        </h1>
        <p className="mt-1 text-sm text-muted">
          Inspect weight training sets across every user account using live member autocomplete,
          exercise, unit, reps, or date filters. Other members&apos; sets are read-only for admins.
        </p>
      </div>

      <Suspense fallback={<PageCardsSkeleton />}>
        <AdminTrainingContent searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
