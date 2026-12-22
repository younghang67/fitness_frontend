"use client";

import { useActionState, useState, useTransition } from "react";
import { Trash2, TrendingUp } from "lucide-react";
import { deleteGoalAction, logGoalProgressAction } from "@/actions/goals";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FieldError, FieldLabel, Input } from "@/components/ui/form-fields";
import { INITIAL_ACTION_STATE } from "@/types/api";
import type { UserGoal } from "@/types/api";

export function GoalDetailActions({ goal }: { goal: UserGoal }) {
  const boundLogAction = logGoalProgressAction.bind(null, goal.id);
  const [state, action, pending] = useActionState(boundLogAction, INITIAL_ACTION_STATE);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePending, startDeleteTransition] = useTransition();

  const handleDelete = () => {
    startDeleteTransition(async () => {
      await deleteGoalAction(goal.id, true);
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-accent" aria-hidden="true" />
            <CardTitle className="text-base">Log New Progress</CardTitle>
          </div>
          <CardDescription>
            Record a new value in {goal.unit}. Reaching the target automatically marks this goal as
            achieved.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {state.status === "success" && state.message && (
            <Alert tone="success">{state.message}</Alert>
          )}
          {state.status === "error" && state.message && <Alert tone="error">{state.message}</Alert>}

          <form action={action} className="space-y-3">
            <div>
              <FieldLabel htmlFor="detail-current-value">Current value ({goal.unit})</FieldLabel>
              <Input
                id="detail-current-value"
                name="current_value"
                type="number"
                step="0.01"
                min="0.01"
                max="999999.99"
                defaultValue={goal.current_value}
                suffix={goal.unit}
                required
                hasError={Boolean(state.errors?.current_value)}
              />
              <FieldError errors={state.errors?.current_value} />
            </div>
            <Button type="submit" loading={pending} className="w-full">
              {pending ? "Logging progress..." : "Update progress"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-rose-200 dark:border-rose-500/30">
        <CardHeader>
          <CardTitle className="text-base text-rose-600 dark:text-rose-400">Danger Zone</CardTitle>
          <CardDescription>Permanently delete this goal from your fitness history.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button
            type="button"
            variant="danger"
            className="w-full"
            onClick={() => setDeleteOpen(true)}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Delete goal
          </Button>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete this goal?"
        description={`"${goal.title}" will be permanently deleted and cannot be recovered.`}
        confirmLabel="Delete goal"
        pending={deletePending}
        onConfirm={handleDelete}
        onClose={() => setDeleteOpen(false)}
      />
    </div>
  );
}
