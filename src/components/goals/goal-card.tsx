"use client";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import { ArrowUpRight, Calendar, Dumbbell, Scale, Trash2, User as UserIcon } from "lucide-react";
import { deleteGoalAction, logGoalProgressAction } from "@/actions/goals";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Input } from "@/components/ui/form-fields";
import { ProgressBar } from "@/components/ui/progress-bar";
import {
  formatDate,
  formatGoalType,
  formatGoalValue,
  formatNumber,
  getGoalStatusMeta,
} from "@/lib/format";
import { INITIAL_ACTION_STATE } from "@/types/api";
import type { UserGoal } from "@/types/api";

export function GoalCard({
  goal,
  showOwner = false,
  readOnly = false,
}: {
  goal: UserGoal;
  showOwner?: boolean;
  readOnly?: boolean;
}) {
  const statusMeta = getGoalStatusMeta(goal.status);
  const boundLogAction = logGoalProgressAction.bind(null, goal.id);
  const [logState, logAction, logPending] = useActionState(boundLogAction, INITIAL_ACTION_STATE);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePending, startDeleteTransition] = useTransition();

  const handleDelete = () => {
    startDeleteTransition(async () => {
      await deleteGoalAction(goal.id, false);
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
                {goal.type === "weight" ? (
                  <Scale className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Dumbbell className="h-4 w-4" aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0">
                <Link
                  href={`/goals/${goal.id}`}
                  className="text-base font-semibold text-foreground transition-colors hover:text-accent"
                >
                  {goal.title}
                </Link>
                <p className="text-xs text-muted">
                  {formatGoalType(goal.type)}
                  {goal.exercise_name ? ` · ${goal.exercise_name}` : ""}
                </p>
                {showOwner && (
                  <Link
                    href={`/admin/users/${goal.user_id}`}
                    className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                  >
                    <UserIcon className="h-3 w-3" aria-hidden="true" />
                    <span>
                      {goal.user
                        ? `${goal.user.name} (${goal.user.email})`
                        : `User #${goal.user_id}`}
                    </span>
                  </Link>
                )}
              </div>
            </div>
            <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted">Progress</span>
              <span className="font-mono font-semibold text-foreground tabular-nums">
                {formatNumber(goal.progress.progress_percentage, 1)}%
              </span>
            </div>
            <ProgressBar
              percentage={goal.progress.progress_percentage}
              achieved={goal.progress.is_achieved}
            />
          </div>

          <dl className="grid grid-cols-3 gap-2 rounded-xl bg-surface-muted p-3 text-center font-mono text-xs tabular-nums">
            <div>
              <dt className="font-sans text-[11px] text-muted">Start</dt>
              <dd className="mt-0.5 font-semibold text-foreground">
                {formatGoalValue(goal.start_value, goal.unit)}
              </dd>
            </div>
            <div>
              <dt className="font-sans text-[11px] text-muted">Current</dt>
              <dd className="mt-0.5 font-bold text-accent">
                {formatGoalValue(goal.current_value, goal.unit)}
              </dd>
            </div>
            <div>
              <dt className="font-sans text-[11px] text-muted">Target</dt>
              <dd className="mt-0.5 font-semibold text-foreground">
                {formatGoalValue(goal.target_value, goal.unit)}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted">
            <span>
              Remaining:{" "}
              <strong className="font-mono text-foreground tabular-nums">
                {formatGoalValue(goal.progress.remaining_value, goal.unit)}
              </strong>
            </span>
            {goal.target_date && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                {formatDate(goal.target_date)}
              </span>
            )}
          </div>
        </div>

        {/* Inline Progress Update + Actions */}
        <div className="space-y-3 border-t border-border pt-4">
          {!readOnly && (
            <>
              {logState.status === "success" && logState.message && (
                <Alert tone="success">{logState.message}</Alert>
              )}
              {logState.status === "error" && logState.message && (
                <Alert tone="error">{logState.message}</Alert>
              )}

              <form action={logAction} className="flex items-center gap-2">
                <label htmlFor={`log-goal-${goal.id}`} className="sr-only">
                  Log new value in {goal.unit}
                </label>
                <Input
                  id={`log-goal-${goal.id}`}
                  name="current_value"
                  type="number"
                  step="0.01"
                  min="0.01"
                  max="999999.99"
                  defaultValue={goal.current_value}
                  placeholder={`New ${goal.unit}`}
                  inputSize="sm"
                  suffix={goal.unit}
                  required
                />
                <Button type="submit" size="sm" variant="secondary" loading={logPending}>
                  Log
                </Button>
              </form>
            </>
          )}

          <div className="flex items-center justify-between gap-2">
            <Link
              href={`/goals/${goal.id}`}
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
                aria-label={`Delete ${goal.title}`}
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
          title="Delete this goal?"
          description={`"${goal.title}" and its tracked progress will be permanently removed.`}
          confirmLabel="Delete goal"
          pending={deletePending}
          onConfirm={handleDelete}
          onClose={() => setDeleteOpen(false)}
        />
      )}
    </Card>
  );
}
