"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createWeightTrainingSet,
  deleteWeightTrainingSet,
  updateWeightTrainingSet,
} from "@/lib/api/weight-training-sets";
import type {
  CreateWeightTrainingSetPayload,
  UpdateWeightTrainingSetPayload,
} from "@/lib/api/weight-training-sets";
import type { ActionState, WeightUnit } from "@/types/api";
import {
  getOptionalNumberField,
  getStringField,
  handleActionApiError,
  requireActionToken,
} from "./helpers";

function normalizePerformedAt(raw: string): string | undefined {
  if (!raw) {
    return undefined;
  }
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(raw)) {
    return `${raw}:00Z`;
  }
  return raw;
}

function validateTrainingSetFields(formData: FormData): {
  errors: Record<string, string[]>;
  values: {
    exercise_name: string;
    reps: number | undefined;
    set_number: number | undefined;
    weight: number | undefined;
    weight_unit: WeightUnit | "";
    rpe: number | undefined;
    rest_seconds: number | undefined;
    performed_at: string;
    notes: string;
  };
} {
  const exerciseName = getStringField(formData, "exercise_name");
  const reps = getOptionalNumberField(formData, "reps");
  const setNumber = getOptionalNumberField(formData, "set_number");
  const weight = getOptionalNumberField(formData, "weight");
  const weightUnit = getStringField(formData, "weight_unit") as WeightUnit | "";
  const rpe = getOptionalNumberField(formData, "rpe");
  const restSeconds = getOptionalNumberField(formData, "rest_seconds");
  const performedAt = getStringField(formData, "performed_at");
  const notes = getStringField(formData, "notes");

  const errors: Record<string, string[]> = {};

  if (!exerciseName) {
    errors.exercise_name = ["Exercise name is required."];
  } else if (exerciseName.length > 100) {
    errors.exercise_name = ["Exercise name must be 100 characters or fewer."];
  }

  if (
    reps === undefined ||
    Number.isNaN(reps) ||
    !Number.isInteger(reps) ||
    reps < 1 ||
    reps > 1000
  ) {
    errors.reps = ["Reps must be a whole number between 1 and 1,000."];
  }

  if (
    setNumber !== undefined &&
    (Number.isNaN(setNumber) || !Number.isInteger(setNumber) || setNumber < 1 || setNumber > 100)
  ) {
    errors.set_number = ["Set number must be a whole number between 1 and 100."];
  }

  if (weight !== undefined && (Number.isNaN(weight) || weight < 0 || weight > 999999.99)) {
    errors.weight = ["Weight must be between 0 and 999,999.99."];
  }

  if (weightUnit && weightUnit !== "kg" && weightUnit !== "lb") {
    errors.weight_unit = ["Weight unit must be kg or lb."];
  }

  if (rpe !== undefined && (Number.isNaN(rpe) || rpe < 1 || rpe > 10)) {
    errors.rpe = ["RPE must be between 1 and 10."];
  }

  if (
    restSeconds !== undefined &&
    (Number.isNaN(restSeconds) ||
      !Number.isInteger(restSeconds) ||
      restSeconds < 0 ||
      restSeconds > 3600)
  ) {
    errors.rest_seconds = ["Rest seconds must be a whole number between 0 and 3,600."];
  }

  if (notes.length > 1000) {
    errors.notes = ["Notes must be 1,000 characters or fewer."];
  }

  return {
    errors,
    values: {
      exercise_name: exerciseName,
      reps,
      set_number: setNumber,
      weight,
      weight_unit: weightUnit,
      rpe,
      rest_seconds: restSeconds,
      performed_at: performedAt,
      notes,
    },
  };
}

function revalidateTrainingPaths(setId?: number) {
  revalidatePath("/training");
  if (setId !== undefined) {
    revalidatePath(`/training/${setId}`);
  }
  revalidatePath("/dashboard");
  revalidatePath("/goals");
  revalidatePath("/admin");
  revalidatePath("/admin/training");
  revalidatePath("/admin/goals");
  revalidatePath("/admin/users", "layout");
}

export async function createWeightTrainingSetAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const token = await requireActionToken();
  const { errors, values } = validateTrainingSetFields(formData);

  if (Object.keys(errors).length > 0) {
    return {
      status: "error",
      message: "Please fix the highlighted training set fields.",
      errors,
      timestamp: Date.now(),
    };
  }

  const payload: CreateWeightTrainingSetPayload = {
    exercise_name: values.exercise_name,
    reps: values.reps!,
  };

  if (values.set_number !== undefined) payload.set_number = values.set_number;
  if (values.weight !== undefined) payload.weight = values.weight;
  if (values.weight_unit) payload.weight_unit = values.weight_unit;
  if (values.rpe !== undefined) payload.rpe = values.rpe;
  if (values.rest_seconds !== undefined) payload.rest_seconds = values.rest_seconds;
  const normalizedDate = normalizePerformedAt(values.performed_at);
  if (normalizedDate) payload.performed_at = normalizedDate;
  if (values.notes) payload.notes = values.notes;

  let createdSetId: number;
  try {
    const created = await createWeightTrainingSet(token, payload);
    createdSetId = created.id;
  } catch (error) {
    return handleActionApiError(error);
  }

  revalidateTrainingPaths();
  redirect(`/training/${createdSetId}`);
}

export async function updateWeightTrainingSetAction(
  setId: number,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const token = await requireActionToken();
  const { errors, values } = validateTrainingSetFields(formData);

  if (Object.keys(errors).length > 0) {
    return {
      status: "error",
      message: "Please fix the highlighted training set fields.",
      errors,
      timestamp: Date.now(),
    };
  }

  const payload: UpdateWeightTrainingSetPayload = {
    exercise_name: values.exercise_name,
    reps: values.reps!,
    set_number: values.set_number ?? 1,
    weight: values.weight ?? 0,
    weight_unit: values.weight_unit || "kg",
    rpe: values.rpe ?? null,
    rest_seconds: values.rest_seconds ?? null,
    notes: values.notes === "" ? null : values.notes,
  };

  const normalizedDate = normalizePerformedAt(values.performed_at);
  if (normalizedDate) {
    payload.performed_at = normalizedDate;
  }

  try {
    await updateWeightTrainingSet(token, setId, payload);
  } catch (error) {
    return handleActionApiError(error);
  }

  revalidateTrainingPaths(setId);

  return {
    status: "success",
    message: "Training set updated. Volume, estimated 1RM, and matching PR goals have been synced.",
    timestamp: Date.now(),
  };
}

export async function deleteWeightTrainingSetAction(
  setId: number,
  redirectAfter = false
): Promise<ActionState> {
  const token = await requireActionToken();

  try {
    await deleteWeightTrainingSet(token, setId);
  } catch (error) {
    return handleActionApiError(error);
  }

  revalidateTrainingPaths();

  if (redirectAfter) {
    redirect("/training");
  }

  return {
    status: "success",
    message: "Training set deleted.",
    timestamp: Date.now(),
  };
}
