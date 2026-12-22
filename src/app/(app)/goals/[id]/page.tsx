import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, CheckCircle2, Dumbbell, Plus, Scale, Shield } from "lucide-react";
import { GoalDetailActions } from "@/components/goals/goal-detail-actions";
import { GoalForm } from "@/components/goals/goal-form";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress-bar";
import { PageCardsSkeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import { getGoal } from "@/lib/api/goals";
import { requireAuth } from "@/lib/dal";
import {
  formatDate,
  formatGoalType,
  formatGoalValue,
  formatNumber,
  getGoalStatusMeta,
} from "@/lib/format";

export const metadata: Metadata = {
  title: "Goal Details",
  description: "Inspect progress, log updates, or edit your fitness goal.",
};

async function GoalDetailContent({ params }: Pick<PageProps<"/goals/[id]">, "params">) {
  const [{ token, user }, resolvedParams] = await Promise.all([requireAuth(), params]);
  const goalId = Number.parseInt(resolvedParams.id, 10);

  if (!Number.isFinite(goalId) || goalId <= 0) {
    notFound();
  }

  let goal;
  try {
    goal = await getGoal(token, goalId);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 403)) {
      notFound();
    }
    throw error;
  }

  const statusMeta = getGoalStatusMeta(goal.status);
  const isViewingAnotherMembersGoal = user.role === "admin" && goal.user_id !== user.id;

  return (
    <div className="space-y-6">
      {isViewingAnotherMembersGoal && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-sm dark:border-amber-500/30 dark:bg-amber-500/10">
          <div className="flex items-center gap-2.5 text-amber-900 dark:text-amber-200">
            <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Viewing goal owned by{" "}
              <strong>
                {goal.user ? `${goal.user.name} (${goal.user.email})` : `User #${goal.user_id}`}
              </strong>
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <Link
              href={`/admin/users/${goal.user_id}`}
              className="text-amber-900 underline-offset-2 hover:underline dark:text-amber-200"
            >
              View Member Profile
            </Link>
            <Link
              href="/admin/goals"
              className="text-amber-900 underline-offset-2 hover:underline dark:text-amber-200"
            >
              All Member Goals
            </Link>
          </div>
        </div>
      )}

      {/* Header Summary Card */}
      <Card>
        <CardContent className="space-y-5 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-muted text-foreground">
                {goal.type === "weight" ? (
                  <Scale className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Dumbbell className="h-5 w-5" aria-hidden="true" />
                )}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                    {goal.title}
                  </h1>
                  <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                </div>
                <p className="mt-1 text-sm text-muted">
                  {formatGoalType(goal.type)}
                  {goal.exercise_name ? ` · ${goal.exercise_name}` : ""} · Direction:{" "}
                  <span className="capitalize">{goal.direction}</span>
                </p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-3xl font-semibold tracking-tight text-foreground tabular-nums">
                {formatNumber(goal.progress.progress_percentage, 1)}%
              </p>
              <p className="text-xs text-muted">Completion</p>
            </div>
          </div>

          <ProgressBar
            percentage={goal.progress.progress_percentage}
            achieved={goal.progress.is_achieved}
            className="h-3"
          />

          <dl className="grid gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-surface-muted p-3.5">
              <dt className="text-xs text-muted">Start</dt>
              <dd className="mt-1 text-lg font-semibold tracking-tight text-foreground tabular-nums">
                {formatGoalValue(goal.start_value, goal.unit)}
              </dd>
            </div>
            <div className="rounded-xl bg-surface-muted p-3.5">
              <dt className="text-xs text-muted">Current</dt>
              <dd className="mt-1 text-lg font-semibold tracking-tight text-accent tabular-nums">
                {formatGoalValue(goal.current_value, goal.unit)}
              </dd>
            </div>
            <div className="rounded-xl bg-surface-muted p-3.5">
              <dt className="text-xs text-muted">Target</dt>
              <dd className="mt-1 text-lg font-semibold tracking-tight text-foreground tabular-nums">
                {formatGoalValue(goal.target_value, goal.unit)}
              </dd>
            </div>
            <div className="rounded-xl bg-surface-muted p-3.5">
              <dt className="text-xs text-muted">Remaining</dt>
              <dd className="mt-1 text-lg font-semibold tracking-tight text-foreground tabular-nums">
                {formatGoalValue(goal.progress.remaining_value, goal.unit)}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-xs text-muted">
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                Target date: {formatDate(goal.target_date)}
              </span>
              {goal.achieved_at && (
                <span className="inline-flex items-center gap-1.5 font-medium text-accent">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Achieved on {formatDate(goal.achieved_at)}
                </span>
              )}
              <span>Created {formatDate(goal.created_at)}</span>
            </div>

            {!isViewingAnotherMembersGoal &&
              goal.type === "personal_record" &&
              goal.exercise_name && (
                <Link
                  href={`/training/new?exercise=${encodeURIComponent(goal.exercise_name)}`}
                  className={buttonClasses({ variant: "outline", size: "sm" })}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Log {goal.exercise_name} set
                </Link>
              )}
          </div>
        </CardContent>
      </Card>

      {/* Edit Form + Quick Log / Delete (Owner only) or Read-Only Inspection */}
      {isViewingAnotherMembersGoal ? (
        <div className="space-y-6">
          <Alert tone="info" title="Read-only admin view">
            Admins can inspect any member&apos;s goals and personal records, but only the goal owner
            can edit, log progress, or delete them.
          </Alert>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Goal Metadata &amp; Notes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <dt className="text-xs text-muted">Goal ID</dt>
                  <dd className="mt-1 font-semibold text-foreground tabular-nums">#{goal.id}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Direction</dt>
                  <dd className="mt-1 font-medium text-foreground capitalize">{goal.direction}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Measurement Unit</dt>
                  <dd className="mt-1 font-medium text-foreground tabular-nums">{goal.unit}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Last Updated</dt>
                  <dd className="mt-1 font-medium text-foreground">
                    {formatDate(goal.updated_at)}
                  </dd>
                </div>
              </dl>

              {goal.notes && (
                <div className="rounded-xl border border-border bg-surface-muted/40 p-3.5 text-sm text-foreground">
                  <p className="text-sm text-muted">Notes</p>
                  <p className="mt-1 whitespace-pre-wrap">{goal.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <GoalForm goal={goal} profileWeightKg={user.profile?.weight_kg ?? null} />
          </div>
          <div>
            <GoalDetailActions goal={goal} />
          </div>
        </div>
      )}
    </div>
  );
}

export default function GoalDetailPage(props: PageProps<"/goals/[id]">) {
  return (
    <div className="space-y-6">
      <Link
        href="/goals"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to goals
      </Link>

      <Suspense fallback={<PageCardsSkeleton />}>
        <GoalDetailContent params={props.params} />
      </Suspense>
    </div>
  );
}
