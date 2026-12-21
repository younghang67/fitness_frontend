import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Dumbbell, Plus } from "lucide-react";
import { TrainingSetCard } from "@/components/training/training-set-card";
import { TrainingSetFilters } from "@/components/training/training-set-filters";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { PageCardsSkeleton } from "@/components/ui/skeleton";
import { listWeightTrainingSets } from "@/lib/api/weight-training-sets";
import { requireAuth } from "@/lib/dal";
import { formatNumber } from "@/lib/format";
import type { WeightUnit } from "@/types/api";

export const metadata: Metadata = {
  title: "Weight Training",
  description:
    "Log and review weight training sets with computed volume, Epley 1RM, and automatic PR syncing.",
};

const VALID_WEIGHT_UNITS: WeightUnit[] = ["kg", "lb"];

function buildPageUrl(
  page: number,
  filters: {
    exercise_name?: string;
    weight_unit?: string;
    min_reps?: number;
    performed_from?: string;
    performed_to?: string;
  }
): string {
  const params = new URLSearchParams();
  if (filters.exercise_name) params.set("exercise_name", filters.exercise_name);
  if (filters.weight_unit) params.set("weight_unit", filters.weight_unit);
  if (filters.min_reps) params.set("min_reps", String(filters.min_reps));
  if (filters.performed_from) params.set("performed_from", filters.performed_from);
  if (filters.performed_to) params.set("performed_to", filters.performed_to);
  if (page > 1) params.set("page", String(page));
  const query = params.toString();
  return query ? `/training?${query}` : "/training";
}

async function TrainingSetsListContent({
  searchParams,
}: Pick<PageProps<"/training">, "searchParams">) {
  const [{ token, user }, params] = await Promise.all([requireAuth(), searchParams]);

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

  const response = await listWeightTrainingSets(token, {
    user_id: user.role === "admin" ? user.id : undefined,
    exercise_name: exerciseName || undefined,
    weight_unit: weightUnit,
    min_reps: minReps,
    performed_from: performedFrom,
    performed_to: performedTo,
    page,
    per_page: 12,
  });

  const sets = response.data;
  const { current_page, last_page, total } = response.meta;

  const totalRepsOnPage = sets.reduce((acc, s) => acc + s.reps, 0);
  const kgVolumeOnPage = sets
    .filter((s) => s.weight_unit === "kg")
    .reduce((acc, s) => acc + s.metrics.volume, 0);
  const lbVolumeOnPage = sets
    .filter((s) => s.weight_unit === "lb")
    .reduce((acc, s) => acc + s.metrics.volume, 0);

  const hasFilters = Boolean(exerciseName || weightUnit || minReps || performedFrom || performedTo);

  return (
    <div className="space-y-6">
      <TrainingSetFilters
        basePath="/training"
        exerciseName={exerciseName}
        weightUnit={weightUnit}
        minReps={minReps}
        performedFrom={performedFrom}
        performedTo={performedTo}
      />

      {sets.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-border bg-surface px-4 py-3.5">
            <p className="text-xs font-semibold text-muted uppercase">Matching Sets</p>
            <p className="mt-1 font-mono text-xl font-bold text-foreground tabular-nums">
              {formatNumber(total, 0)}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-surface px-4 py-3.5">
            <p className="text-xs font-semibold text-muted uppercase">Reps (This Page)</p>
            <p className="mt-1 font-mono text-xl font-bold text-foreground tabular-nums">
              {formatNumber(totalRepsOnPage, 0)}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-surface px-4 py-3.5">
            <p className="text-xs font-semibold text-muted uppercase">Volume (This Page)</p>
            <p className="mt-1 font-mono text-xl font-bold text-accent tabular-nums">
              {kgVolumeOnPage > 0 && lbVolumeOnPage > 0
                ? `${formatNumber(kgVolumeOnPage, 0)} kg · ${formatNumber(lbVolumeOnPage, 0)} lb`
                : lbVolumeOnPage > 0
                  ? `${formatNumber(lbVolumeOnPage, 1)} lb`
                  : `${formatNumber(kgVolumeOnPage, 1)} kg`}
            </p>
          </div>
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
                ? "Try adjusting or clearing your filters to view more recorded sets."
                : "Record your first weight training set to track volume, estimated 1RM, and auto-sync PR goals."}
            </p>
            <div className="mt-5 flex justify-center gap-3">
              <Link
                href="/training/new"
                className={buttonClasses({ variant: "primary", size: "sm" })}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Log training set
              </Link>
              {hasFilters && (
                <Link
                  href="/training"
                  className={buttonClasses({ variant: "outline", size: "sm" })}
                >
                  Clear filters
                </Link>
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {sets.map((set) => (
            <TrainingSetCard key={set.id} set={set} />
          ))}
        </div>
      )}

      {last_page > 1 && (
        <div className="flex items-center justify-between pt-2">
          {current_page > 1 ? (
            <Link
              href={buildPageUrl(current_page - 1, {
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

export default function TrainingPage(props: PageProps<"/training">) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-xs font-semibold tracking-widest text-accent uppercase">
            Strength Log
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Weight Training Sets
          </h1>
          <p className="mt-1 text-sm text-muted">
            Track reps, load, RPE, rest periods, computed volume, and Epley 1RM—automatically
            advancing matching PR goals.
          </p>
        </div>
        <Link href="/training/new" className={buttonClasses({ variant: "primary" })}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Log set
        </Link>
      </div>

      <Suspense fallback={<PageCardsSkeleton />}>
        <TrainingSetsListContent searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
