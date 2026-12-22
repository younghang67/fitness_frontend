"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import {
  createWeightTrainingSetAction,
  updateWeightTrainingSetAction,
} from "@/actions/weight-training-sets";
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
import { WEIGHT_UNIT_OPTIONS } from "@/lib/constants";
import { computeTrainingSetPreviewMetrics, formatNumber, toDateTimeLocalValue } from "@/lib/format";
import { INITIAL_ACTION_STATE } from "@/types/api";
import type { WeightTrainingSet, WeightUnit } from "@/types/api";

export function TrainingSetForm({
  set,
  defaultExerciseName,
}: {
  set?: WeightTrainingSet;
  defaultExerciseName?: string;
}) {
  const isEditing = Boolean(set);
  const [weightInput, setWeightInput] = useState<string>(
    set !== undefined ? String(set.weight) : ""
  );
  const [repsInput, setRepsInput] = useState<string>(set !== undefined ? String(set.reps) : "");
  const [weightUnit, setWeightUnit] = useState<WeightUnit>(set?.weight_unit ?? "kg");

  const actionFn = isEditing
    ? updateWeightTrainingSetAction.bind(null, set!.id)
    : createWeightTrainingSetAction;
  const [state, action, pending] = useActionState(actionFn, INITIAL_ACTION_STATE);

  const previewWeight = weightInput.trim() === "" ? 0 : Number(weightInput);
  const previewReps = repsInput.trim() === "" ? 0 : Number(repsInput);
  const preview = computeTrainingSetPreviewMetrics(previewWeight, previewReps);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEditing ? "Edit Training Set" : "Set Performance Details"}</CardTitle>
        <CardDescription>
          {isEditing
            ? "Update repetitions, load, RPE, rest duration, or notes. Volume, estimated 1RM, and matching active PR goals recalculate automatically."
            : "Record an individual set. Matching active personal record goals (increase) for the same exercise advance automatically."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {state.status === "success" && state.message && (
          <Alert tone="success">{state.message}</Alert>
        )}
        {state.status === "error" && state.message && (
          <Alert tone="error" title="Could not save training set">
            {state.message}
          </Alert>
        )}

        <form action={action} className="space-y-5">
          {/* Exercise Name & Set Number */}
          <div className="grid gap-4 sm:grid-cols-12">
            <div className="sm:col-span-8">
              <FieldLabel htmlFor="set-exercise-name">Exercise name</FieldLabel>
              <Input
                id="set-exercise-name"
                name="exercise_name"
                type="text"
                maxLength={100}
                defaultValue={set?.exercise_name ?? defaultExerciseName ?? ""}
                placeholder="e.g. Bench Press, Back Squat, Pull-Up"
                required
                hasError={Boolean(state.errors?.exercise_name)}
              />
              <FieldHint>
                Matches active Personal Record goals case-insensitively to auto-sync new PRs.
              </FieldHint>
              <FieldError errors={state.errors?.exercise_name} />
            </div>

            <div className="sm:col-span-4">
              <FieldLabel htmlFor="set-number">Set number (optional)</FieldLabel>
              <Input
                id="set-number"
                name="set_number"
                type="number"
                step="1"
                min="1"
                max="100"
                defaultValue={set?.set_number ?? 1}
                placeholder="1"
                hasError={Boolean(state.errors?.set_number)}
              />
              <FieldHint>1–100 (defaults to 1).</FieldHint>
              <FieldError errors={state.errors?.set_number} />
            </div>
          </div>

          {/* Reps, Weight, Weight Unit */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <FieldLabel htmlFor="set-reps">Repetitions</FieldLabel>
              <Input
                id="set-reps"
                name="reps"
                type="number"
                step="1"
                min="1"
                max="1000"
                value={repsInput}
                onChange={(e) => setRepsInput(e.target.value)}
                placeholder="e.g. 10"
                required
                hasError={Boolean(state.errors?.reps)}
              />
              <FieldError errors={state.errors?.reps} />
            </div>

            <div>
              <FieldLabel htmlFor="set-weight">Weight (optional)</FieldLabel>
              <Input
                id="set-weight"
                name="weight"
                type="number"
                step="0.01"
                min="0"
                max="999999.99"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                placeholder="0 for bodyweight"
                hasError={Boolean(state.errors?.weight)}
              />
              <FieldHint>Leave 0 or blank for bodyweight sets.</FieldHint>
              <FieldError errors={state.errors?.weight} />
            </div>

            <div>
              <FieldLabel htmlFor="set-weight-unit">Weight unit</FieldLabel>
              <Select
                id="set-weight-unit"
                name="weight_unit"
                value={weightUnit}
                onChange={(e) => setWeightUnit(e.target.value as WeightUnit)}
                hasError={Boolean(state.errors?.weight_unit)}
              >
                {WEIGHT_UNIT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
              <FieldError errors={state.errors?.weight_unit} />
            </div>
          </div>

          {/* Live Computed Metrics Preview */}
          <div className="rounded-2xl border border-border bg-surface-muted/60 p-4">
            <div className="flex items-center gap-2 text-sm text-muted">
              <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
              <span>Live Metrics Preview</span>
            </div>
            <dl className="mt-3 grid grid-cols-2 gap-4 tabular-nums">
              <div>
                <dt className="font-sans text-xs text-muted">Set Volume (weight &times; reps)</dt>
                <dd className="mt-0.5 text-lg font-semibold tracking-tight text-foreground">
                  {formatNumber(preview.volume)} {weightUnit}
                </dd>
              </div>
              <div>
                <dt className="font-sans text-xs text-muted">Estimated 1RM (Epley)</dt>
                <dd className="mt-0.5 text-lg font-semibold tracking-tight text-accent">
                  {preview.estimated_one_rep_max !== null
                    ? `${formatNumber(preview.estimated_one_rep_max)} ${weightUnit}`
                    : "—"}
                </dd>
              </div>
            </dl>
          </div>

          {/* RPE, Rest Seconds, Performed At */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <FieldLabel htmlFor="set-rpe">RPE (optional)</FieldLabel>
              <Input
                id="set-rpe"
                name="rpe"
                type="number"
                step="0.5"
                min="1"
                max="10"
                defaultValue={set?.rpe ?? ""}
                placeholder="e.g. 8.5"
                hasError={Boolean(state.errors?.rpe)}
              />
              <FieldHint>Rate of Perceived Exertion (1–10).</FieldHint>
              <FieldError errors={state.errors?.rpe} />
            </div>

            <div>
              <FieldLabel htmlFor="set-rest-seconds">Rest seconds (optional)</FieldLabel>
              <Input
                id="set-rest-seconds"
                name="rest_seconds"
                type="number"
                step="1"
                min="0"
                max="3600"
                defaultValue={set?.rest_seconds ?? ""}
                placeholder="e.g. 90"
                hasError={Boolean(state.errors?.rest_seconds)}
              />
              <FieldHint>0–3,600 seconds.</FieldHint>
              <FieldError errors={state.errors?.rest_seconds} />
            </div>

            <div>
              <FieldLabel htmlFor="set-performed-at">Performed at (UTC, optional)</FieldLabel>
              <Input
                id="set-performed-at"
                name="performed_at"
                type="datetime-local"
                defaultValue={toDateTimeLocalValue(set?.performed_at)}
                hasError={Boolean(state.errors?.performed_at)}
              />
              <FieldHint>Defaults to current timestamp if blank.</FieldHint>
              <FieldError errors={state.errors?.performed_at} />
            </div>
          </div>

          {/* Notes */}
          <div>
            <FieldLabel htmlFor="set-notes">Notes (optional)</FieldLabel>
            <Textarea
              id="set-notes"
              name="notes"
              maxLength={1000}
              defaultValue={set?.notes ?? ""}
              placeholder="Tempo cues, bar speed, form adjustments, or grip notes..."
              hasError={Boolean(state.errors?.notes)}
            />
            <FieldError errors={state.errors?.notes} />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button type="submit" loading={pending}>
              {pending ? "Saving..." : isEditing ? "Save set changes" : "Record training set"}
            </Button>
            <Link href="/training" className={buttonClasses({ variant: "outline" })}>
              Cancel
            </Link>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
