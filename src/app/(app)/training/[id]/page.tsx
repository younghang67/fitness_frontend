import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarClock, Dumbbell, Shield, Timer } from "lucide-react";
import { TrainingSetDetailActions } from "@/components/training/training-set-detail-actions";
import { TrainingSetForm } from "@/components/training/training-set-form";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageCardsSkeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/client";
import { getWeightTrainingSet } from "@/lib/api/weight-training-sets";
import { requireAuth } from "@/lib/dal";
import {
  formatDate,
  formatDateTime,
  formatNumber,
  formatRestDuration,
  formatWeightLoad,
  getRpeMeta,
} from "@/lib/format";

export const metadata: Metadata = {
  title: "Training Set Details",
  description: "Inspect computed volume and estimated 1RM, or update and manage this training set.",
};

async function TrainingSetDetailContent({ params }: Pick<PageProps<"/training/[id]">, "params">) {
  const [{ token, user }, resolvedParams] = await Promise.all([requireAuth(), params]);
  const setId = Number.parseInt(resolvedParams.id, 10);

  if (!Number.isFinite(setId) || setId <= 0) {
    notFound();
  }

  let trainingSet;
  try {
    trainingSet = await getWeightTrainingSet(token, setId);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 403)) {
      notFound();
    }
    throw error;
  }

  const rpeMeta = getRpeMeta(trainingSet.rpe);
  const isViewingAnotherMembersSet = user.role === "admin" && trainingSet.user_id !== user.id;

  return (
    <div className="space-y-6">
      {isViewingAnotherMembersSet && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-sm dark:border-amber-500/30 dark:bg-amber-500/10">
          <div className="flex items-center gap-2.5 text-amber-900 dark:text-amber-200">
            <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Viewing training set owned by{" "}
              <strong>
                {trainingSet.user
                  ? `${trainingSet.user.name} (${trainingSet.user.email})`
                  : `User #${trainingSet.user_id}`}
              </strong>
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs font-semibold">
            <Link
              href={`/admin/users/${trainingSet.user_id}`}
              className="text-amber-900 underline-offset-2 hover:underline dark:text-amber-200"
            >
              View Member Profile
            </Link>
            <Link
              href="/admin/training"
              className="text-amber-900 underline-offset-2 hover:underline dark:text-amber-200"
            >
              All Member Sets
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
                <Dumbbell className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                    {trainingSet.exercise_name}
                  </h1>
                  <Badge tone="slate">Set #{trainingSet.set_number}</Badge>
                  {rpeMeta && <Badge tone={rpeMeta.tone}>{rpeMeta.label}</Badge>}
                </div>
                <p className="mt-1 text-sm text-muted">
                  {formatWeightLoad(trainingSet.weight, trainingSet.weight_unit)} &times;{" "}
                  {trainingSet.reps} rep{trainingSet.reps === 1 ? "" : "s"}
                </p>
              </div>
            </div>

            <div className="text-right">
              <p className="text-3xl font-semibold tracking-tight text-accent tabular-nums">
                {formatNumber(trainingSet.metrics.volume)}{" "}
                <span className="text-base font-normal text-muted">{trainingSet.weight_unit}</span>
              </p>
              <p className="text-xs text-muted">Total Set Volume</p>
            </div>
          </div>

          <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-surface-muted p-3.5">
              <dt className="text-xs text-muted">Load</dt>
              <dd className="mt-1 text-lg font-semibold tracking-tight text-foreground tabular-nums">
                {formatWeightLoad(trainingSet.weight, trainingSet.weight_unit)}
              </dd>
            </div>
            <div className="rounded-xl bg-surface-muted p-3.5">
              <dt className="text-xs text-muted">Repetitions</dt>
              <dd className="mt-1 text-lg font-semibold tracking-tight text-foreground tabular-nums">
                {formatNumber(trainingSet.reps, 0)} reps
              </dd>
            </div>
            <div className="rounded-xl bg-surface-muted p-3.5">
              <dt className="text-xs text-muted">Estimated 1RM (Epley)</dt>
              <dd className="mt-1 text-lg font-semibold tracking-tight text-accent tabular-nums">
                {trainingSet.metrics.estimated_one_rep_max !== null
                  ? `${formatNumber(trainingSet.metrics.estimated_one_rep_max)} ${trainingSet.weight_unit}`
                  : "—"}
              </dd>
            </div>
            <div className="rounded-xl bg-surface-muted p-3.5">
              <dt className="text-xs text-muted">Rest Interval</dt>
              <dd className="mt-1 text-lg font-semibold tracking-tight text-foreground tabular-nums">
                {formatRestDuration(trainingSet.rest_seconds)}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
              Performed: {formatDateTime(trainingSet.performed_at)} UTC
            </span>
            {trainingSet.rest_seconds !== null && (
              <span className="inline-flex items-center gap-1.5">
                <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                Rest: {trainingSet.rest_seconds}s
              </span>
            )}
            <span>Recorded {formatDate(trainingSet.created_at)}</span>
            <span>Set ID #{trainingSet.id}</span>
          </div>

          {trainingSet.notes && (
            <div className="rounded-xl border border-border bg-surface-muted/40 p-3.5 text-sm text-foreground">
              <p className="text-sm text-muted">Session Notes</p>
              <p className="mt-1 whitespace-pre-wrap">{trainingSet.notes}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Form + Actions (Owner only) or Read-Only Inspection */}
      {isViewingAnotherMembersSet ? (
        <div className="space-y-6">
          <Alert tone="info" title="Read-only admin view">
            Admins can inspect any member&apos;s recorded weight training sets, but only the set
            owner can update or delete them.
          </Alert>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Computed Metrics &amp; Record Metadata</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <dt className="text-xs text-muted">Set ID</dt>
                  <dd className="mt-1 font-semibold text-foreground tabular-nums">
                    #{trainingSet.id}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Set Number</dt>
                  <dd className="mt-1 font-medium text-foreground tabular-nums">
                    #{trainingSet.set_number}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">RPE</dt>
                  <dd className="mt-1 font-medium text-foreground tabular-nums">
                    {trainingSet.rpe !== null ? formatNumber(trainingSet.rpe, 1) : "—"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted">Last Updated</dt>
                  <dd className="mt-1 font-medium text-foreground">
                    {formatDate(trainingSet.updated_at)}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <TrainingSetForm set={trainingSet} />
          </div>
          <div>
            <TrainingSetDetailActions set={trainingSet} />
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrainingSetDetailPage(props: PageProps<"/training/[id]">) {
  return (
    <div className="space-y-6">
      <Link
        href="/training"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to training log
      </Link>

      <Suspense fallback={<PageCardsSkeleton />}>
        <TrainingSetDetailContent params={props.params} />
      </Suspense>
    </div>
  );
}
