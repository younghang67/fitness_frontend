"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarClock,
  Dumbbell,
  Timer,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { deleteWeightTrainingSetAction } from "@/actions/weight-training-sets";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { buttonClasses } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  formatDateTime,
  formatNumber,
  formatRestDuration,
  formatWeightLoad,
  getRpeMeta,
} from "@/lib/format";
import type { ActionState, WeightTrainingSet } from "@/types/api";

export function TrainingSetCard({
  set,
  showOwner = false,
  readOnly = false,
}: {
  set: WeightTrainingSet;
  showOwner?: boolean;
  readOnly?: boolean;
}) {
  const rpeMeta = getRpeMeta(set.rpe);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deletePending, startDeleteTransition] = useTransition();

  const handleDelete = () => {
    startDeleteTransition(async () => {
      const result: ActionState = await deleteWeightTrainingSetAction(set.id, false);
      if (result.status === "error" && result.message) {
        setDeleteError(result.message);
      }
      setDeleteOpen(false);
    });
  };

  return (
    <Card className="flex flex-col justify-between transition-shadow hover:shadow-sm">
      <CardContent className="flex flex-1 flex-col justify-between space-y-4 p-5">
        <div className="space-y-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
                <Dumbbell className="h-4 w-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <Link
                  href={`/training/${set.id}`}
                  className="text-base font-semibold text-foreground transition-colors hover:text-accent"
                >
                  {set.exercise_name}
                </Link>
                <p className="text-xs text-muted">
                  Set #{set.set_number} · {formatWeightLoad(set.weight, set.weight_unit)} &times;{" "}
                  {set.reps} rep{set.reps === 1 ? "" : "s"}
                </p>
                {showOwner && (
                  <Link
                    href={`/admin/users/${set.user_id}`}
                    className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                  >
                    <UserIcon className="h-3 w-3" aria-hidden="true" />
                    <span>
                      {set.user ? `${set.user.name} (${set.user.email})` : `User #${set.user_id}`}
                    </span>
                  </Link>
                )}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center justify-end gap-1.5">
              <Badge tone="slate">Set {set.set_number}</Badge>
              {rpeMeta && <Badge tone={rpeMeta.tone}>{rpeMeta.label}</Badge>}
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-2 rounded-xl bg-surface-muted p-3 text-center font-mono text-xs tabular-nums">
            <div>
              <dt className="font-sans text-[11px] text-muted">Load &times; Reps</dt>
              <dd className="mt-0.5 font-semibold text-foreground">
                {set.weight === 0 ? "BW" : `${formatNumber(set.weight)} ${set.weight_unit}`} &times;{" "}
                {set.reps}
              </dd>
            </div>
            <div>
              <dt className="font-sans text-[11px] text-muted">Volume</dt>
              <dd className="mt-0.5 font-bold text-accent">
                {formatNumber(set.metrics.volume)} {set.weight_unit}
              </dd>
            </div>
            <div>
              <dt className="font-sans text-[11px] text-muted">Est. 1RM</dt>
              <dd className="mt-0.5 font-semibold text-foreground">
                {set.metrics.estimated_one_rep_max !== null
                  ? `${formatNumber(set.metrics.estimated_one_rep_max)} ${set.weight_unit}`
                  : "—"}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
            <span className="inline-flex items-center gap-1">
              <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
              {formatDateTime(set.performed_at)} UTC
            </span>
            {set.rest_seconds !== null && (
              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                <Timer className="h-3.5 w-3.5" aria-hidden="true" />
                Rest {formatRestDuration(set.rest_seconds)}
              </span>
            )}
          </div>

          {set.notes && (
            <p className="line-clamp-2 text-xs leading-relaxed text-muted">{set.notes}</p>
          )}
        </div>

        <div className="space-y-3 border-t border-border pt-4">
          {!readOnly && deleteError && <Alert tone="error">{deleteError}</Alert>}

          <div className="flex items-center justify-between gap-2">
            <Link
              href={`/training/${set.id}`}
              className={buttonClasses({ variant: "outline", size: "sm" })}
            >
              {readOnly ? "View Details" : "Details & Edit"}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            {readOnly ? (
              <span className="text-[11px] font-medium text-muted">Read-only</span>
            ) : (
              <button
                type="button"
                onClick={() => setDeleteOpen(true)}
                aria-label={`Delete ${set.exercise_name} set #${set.set_number}`}
                className="cursor-pointer rounded-lg p-2 text-muted transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </CardContent>

      {!readOnly && (
        <ConfirmDialog
          open={deleteOpen}
          title="Delete this training set?"
          description={`"${set.exercise_name}" (Set #${set.set_number}, ${formatWeightLoad(
            set.weight,
            set.weight_unit
          )} × ${set.reps} reps) will be permanently removed.`}
          confirmLabel="Delete set"
          pending={deletePending}
          onConfirm={handleDelete}
          onClose={() => setDeleteOpen(false)}
        />
      )}
    </Card>
  );
}
