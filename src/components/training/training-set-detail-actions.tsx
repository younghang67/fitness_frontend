"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Calculator, Plus, Target, Trash2 } from "lucide-react";
import { deleteWeightTrainingSetAction } from "@/actions/weight-training-sets";
import { Alert } from "@/components/ui/alert";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { formatWeightLoad } from "@/lib/format";
import type { ActionState, WeightTrainingSet } from "@/types/api";

export function TrainingSetDetailActions({ set }: { set: WeightTrainingSet }) {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deletePending, startDeleteTransition] = useTransition();

  const handleDelete = () => {
    startDeleteTransition(async () => {
      const result: ActionState = await deleteWeightTrainingSetAction(set.id, true);
      if (result?.status === "error" && result.message) {
        setDeleteError(result.message);
        setDeleteOpen(false);
      }
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-muted" aria-hidden="true" />
            <CardTitle className="text-base">PR Auto-Sync &amp; Formulas</CardTitle>
          </div>
          <CardDescription>
            How Kinetix computes metrics and keeps your Personal Record goals in lockstep.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-xs leading-relaxed text-muted">
          <div className="rounded-xl bg-surface-muted p-3">
            <p className="font-semibold text-foreground">Set Volume</p>
            <p className="mt-0.5 tabular-nums">weight &times; reps</p>
          </div>
          <div className="rounded-xl bg-surface-muted p-3">
            <p className="font-semibold text-foreground">Estimated 1RM (Epley)</p>
            <p className="mt-0.5 tabular-nums">weight &times; (1 + reps / 30)</p>
            <p className="mt-1">Equals weight when reps = 1, or null for bodyweight sets.</p>
          </div>
          <div className="rounded-xl bg-surface-muted p-3">
            <p className="font-semibold text-foreground">Active PR Goal Sync</p>
            <p className="mt-0.5">
              Saving a set advances matching active <span className="tabular-nums">increase</span>{" "}
              Personal Record goals for <strong>{set.exercise_name}</strong> (kg, lb, or reps).
            </p>
          </div>

          <div className="flex flex-col gap-2 pt-1">
            <Link
              href={`/training/new?exercise=${encodeURIComponent(set.exercise_name)}`}
              className={buttonClasses({ variant: "secondary", size: "sm", className: "w-full" })}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Log another {set.exercise_name} set
            </Link>
            <Link
              href={`/goals?type=personal_record&exercise_name=${encodeURIComponent(
                set.exercise_name
              )}`}
              className={buttonClasses({ variant: "outline", size: "sm", className: "w-full" })}
            >
              <Target className="h-3.5 w-3.5" aria-hidden="true" />
              View matching PR goals
            </Link>
          </div>
        </CardContent>
      </Card>

      <Card className="border-rose-200 dark:border-rose-500/30">
        <CardHeader>
          <CardTitle className="text-base text-rose-600 dark:text-rose-400">Danger Zone</CardTitle>
          <CardDescription>
            Permanently delete this training set from your workout log.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {deleteError && <Alert tone="error">{deleteError}</Alert>}
          <Button
            type="button"
            variant="danger"
            className="w-full"
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Delete training set
          </Button>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete this training set?"
        description={`"${set.exercise_name}" (Set #${set.set_number}, ${formatWeightLoad(
          set.weight,
          set.weight_unit
        )} × ${set.reps} reps) will be permanently deleted and cannot be recovered.`}
        confirmLabel="Delete set"
        pending={deletePending}
        onConfirm={handleDelete}
        onClose={() => setDeleteOpen(false)}
      />
    </div>
  );
}
