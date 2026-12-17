"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { createGoalAction, updateGoalAction } from "@/actions/goals";
import { Alert } from "@/components/ui/alert";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  FieldError,
  FieldHint,
  FieldLabel,
  Input,
  Select,
  Textarea,
} from "@/components/ui/form-fields";
import {
  getUnitOptionsForGoalType,
  GOAL_DIRECTION_OPTIONS,
  GOAL_STATUS_OPTIONS,
  GOAL_TYPE_OPTIONS,
} from "@/lib/constants";
import { INITIAL_ACTION_STATE } from "@/types/api";
import type { GoalType, MeasurementUnit, UserGoal } from "@/types/api";

export function GoalForm({
  goal,
  profileWeightKg,
}: {
  goal?: UserGoal;
  profileWeightKg?: number | null;
}) {
  const isEditing = Boolean(goal);
  const [goalType, setGoalType] = useState<GoalType>(goal?.type ?? "personal_record");
  const [unit, setUnit] = useState<MeasurementUnit>(goal?.unit ?? "kg");

  const actionFn = isEditing ? updateGoalAction.bind(null, goal!.id) : createGoalAction;
  const [state, action, pending] = useActionState(actionFn, INITIAL_ACTION_STATE);

  const unitOptions = getUnitOptionsForGoalType(goalType);

  const handleTypeChange = (nextType: GoalType) => {
    setGoalType(nextType);
    if (nextType === "weight" && unit !== "kg" && unit !== "lb") {
      setUnit("kg");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEditing ? "Edit Goal Details" : "Goal Configuration"}</CardTitle>
        <CardDescription>
          {isEditing
            ? "Adjust target values, status, or exercise metadata. Achievement status updates automatically."
            : "Set a body weight milestone or exercise personal record. Direction is auto-inferred if left on Auto."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {state.status === "success" && state.message && (
          <Alert tone="success">{state.message}</Alert>
        )}
        {state.status === "error" && state.message && (
          <Alert tone="error" title="Could not save goal">
            {state.message}
          </Alert>
        )}

        <form action={action} className="space-y-5">
          {/* Type & Title */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel htmlFor="goal-type">Goal type</FieldLabel>
              <Select
                id="goal-type"
                name="type"
                value={goalType}
                onChange={(e) => handleTypeChange(e.target.value as GoalType)}
                hasError={Boolean(state.errors?.type)}
              >
                {GOAL_TYPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
              <FieldError errors={state.errors?.type} />
            </div>

            <div>
              <FieldLabel htmlFor="goal-title">Goal title</FieldLabel>
              <Input
                id="goal-title"
                name="title"
                type="text"
                maxLength={120}
                defaultValue={goal?.title ?? ""}
                placeholder={goalType === "weight" ? "e.g. Summer Cut" : "e.g. 100kg Bench Press"}
                required
                hasError={Boolean(state.errors?.title)}
              />
              <FieldError errors={state.errors?.title} />
            </div>
          </div>

          {/* Conditional Exercise Name */}
          {goalType === "personal_record" && (
            <div>
              <FieldLabel htmlFor="goal-exercise">Exercise name</FieldLabel>
              <Input
                id="goal-exercise"
                name="exercise_name"
                type="text"
                maxLength={100}
                defaultValue={goal?.exercise_name ?? ""}
                placeholder="e.g. Bench Press, Back Squat, 5K Run"
                required
                hasError={Boolean(state.errors?.exercise_name)}
              />
              <FieldHint>
                Required for Personal Record goals (searchable on the Goals page).
              </FieldHint>
              <FieldError errors={state.errors?.exercise_name} />
            </div>
          )}

          {/* Numeric Values */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <FieldLabel htmlFor="goal-start">
                Start value{" "}
                {!isEditing && goalType === "weight" && profileWeightKg ? "(optional)" : ""}
              </FieldLabel>
              <Input
                id="goal-start"
                name="start_value"
                type="number"
                step="0.01"
                min="0.01"
                max="999999.99"
                defaultValue={goal?.start_value ?? ""}
                placeholder={
                  !isEditing && goalType === "weight" && profileWeightKg
                    ? `Defaults to ${profileWeightKg} kg`
                    : "e.g. 80"
                }
                required={isEditing || goalType === "personal_record" || !profileWeightKg}
                hasError={Boolean(state.errors?.start_value)}
              />
              {!isEditing && goalType === "weight" && profileWeightKg && (
                <FieldHint>
                  Leave blank to default to your profile weight ({profileWeightKg} kg).
                </FieldHint>
              )}
              <FieldError errors={state.errors?.start_value} />
            </div>

            <div>
              <FieldLabel htmlFor="goal-current">
                Current value {!isEditing ? "(optional)" : ""}
              </FieldLabel>
              <Input
                id="goal-current"
                name="current_value"
                type="number"
                step="0.01"
                min="0.01"
                max="999999.99"
                defaultValue={goal?.current_value ?? ""}
                placeholder="Defaults to start value"
                required={isEditing}
                hasError={Boolean(state.errors?.current_value)}
              />
              <FieldError errors={state.errors?.current_value} />
            </div>

            <div>
              <FieldLabel htmlFor="goal-target">Target value</FieldLabel>
              <Input
                id="goal-target"
                name="target_value"
                type="number"
                step="0.01"
                min="0.01"
                max="999999.99"
                defaultValue={goal?.target_value ?? ""}
                placeholder={goalType === "weight" ? "e.g. 75" : "e.g. 100"}
                required
                hasError={Boolean(state.errors?.target_value)}
              />
              <FieldError errors={state.errors?.target_value} />
            </div>
          </div>

          {/* Unit, Direction, Status, Target Date */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <FieldLabel htmlFor="goal-unit">Unit</FieldLabel>
              <Select
                id="goal-unit"
                name="unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value as MeasurementUnit)}
                required
                hasError={Boolean(state.errors?.unit)}
              >
                {unitOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
              <FieldError errors={state.errors?.unit} />
            </div>

            <div>
              <FieldLabel htmlFor="goal-direction">Direction</FieldLabel>
              <Select
                id="goal-direction"
                name="direction"
                defaultValue={goal?.direction ?? ""}
                required={isEditing}
                hasError={Boolean(state.errors?.direction)}
              >
                {!isEditing && <option value="">Auto-infer from values</option>}
                {GOAL_DIRECTION_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
              <FieldError errors={state.errors?.direction} />
            </div>

            <div>
              <FieldLabel htmlFor="goal-status">Status</FieldLabel>
              <Select
                id="goal-status"
                name="status"
                defaultValue={goal?.status ?? "active"}
                hasError={Boolean(state.errors?.status)}
              >
                {GOAL_STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
              <FieldError errors={state.errors?.status} />
            </div>

            <div>
              <FieldLabel htmlFor="goal-target-date">Target date (optional)</FieldLabel>
              <Input
                id="goal-target-date"
                name="target_date"
                type="date"
                defaultValue={goal?.target_date ?? ""}
                hasError={Boolean(state.errors?.target_date)}
              />
              <FieldError errors={state.errors?.target_date} />
            </div>
          </div>

          {/* Notes */}
          <div>
            <FieldLabel htmlFor="goal-notes">Notes (optional)</FieldLabel>
            <Textarea
              id="goal-notes"
              name="notes"
              maxLength={1000}
              defaultValue={goal?.notes ?? ""}
              placeholder="Training block notes, weekly deficit plan, or cue reminders..."
              hasError={Boolean(state.errors?.notes)}
            />
            <FieldError errors={state.errors?.notes} />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button type="submit" loading={pending}>
              {pending ? "Saving..." : isEditing ? "Save goal changes" : "Create goal"}
            </Button>
            <Link href="/goals" className={buttonClasses({ variant: "outline" })}>
              Cancel
            </Link>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
