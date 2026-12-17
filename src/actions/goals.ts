"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createGoal, deleteGoal, updateGoal } from "@/lib/api/goals";
import type { CreateGoalPayload, UpdateGoalPayload } from "@/lib/api/goals";
import type {
  ActionState,
  GoalDirection,
  GoalStatus,
  GoalType,
  MeasurementUnit,
} from "@/types/api";
import {
  getOptionalNumberField,
  getStringField,
  handleActionApiError,
  requireActionToken,
} from "./helpers";

export async function createGoalAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const token = await requireActionToken();

  const type = getStringField(formData, "type") as GoalType;
  const title = getStringField(formData, "title");
  const exerciseName = getStringField(formData, "exercise_name");
  const direction = getStringField(formData, "direction") as GoalDirection | "";
  const startValue = getOptionalNumberField(formData, "start_value");
  const currentValue = getOptionalNumberField(formData, "current_value");
  const targetValue = getOptionalNumberField(formData, "target_value");
  const unit = getStringField(formData, "unit") as MeasurementUnit;
  const status = getStringField(formData, "status") as GoalStatus | "";
  const targetDate = getStringField(formData, "target_date");
  const notes = getStringField(formData, "notes");

  const errors: Record<string, string[]> = {};
  if (type !== "weight" && type !== "personal_record") {
    errors.type = ["Select either Weight or Personal Record."];
  }
  if (!title) errors.title = ["Goal title is required."];
  if (type === "personal_record" && !exerciseName) {
    errors.exercise_name = ["Exercise name is required for Personal Record goals."];
  }
  if (targetValue === undefined || Number.isNaN(targetValue) || targetValue <= 0) {
    errors.target_value = ["Target value must be greater than 0."];
  }
  if (startValue !== undefined && (Number.isNaN(startValue) || startValue <= 0)) {
    errors.start_value = ["Start value must be greater than 0."];
  }
  if (currentValue !== undefined && (Number.isNaN(currentValue) || currentValue <= 0)) {
    errors.current_value = ["Current value must be greater than 0."];
  }
  if (!unit) errors.unit = ["Select a measurement unit."];
  if (type === "weight" && unit && unit !== "kg" && unit !== "lb") {
    errors.unit = ["Weight goals must use kg or lb."];
  }

  if (Object.keys(errors).length > 0) {
    return {
      status: "error",
      message: "Please fix the highlighted goal fields.",
      errors,
      timestamp: Date.now(),
    };
  }

  const payload: CreateGoalPayload = {
    type,
    title,
    target_value: targetValue!,
    unit,
  };

  if (type === "personal_record") {
    payload.exercise_name = exerciseName;
  }
  if (direction) payload.direction = direction;
  if (startValue !== undefined) payload.start_value = startValue;
  if (currentValue !== undefined) payload.current_value = currentValue;
  if (status) payload.status = status;
  if (targetDate) payload.target_date = targetDate;
  if (notes) payload.notes = notes;

  let createdGoalId: number;
  try {
    const created = await createGoal(token, payload);
    createdGoalId = created.id;
  } catch (error) {
    return handleActionApiError(error);
  }

  revalidatePath("/goals");
  revalidatePath("/dashboard");
  revalidatePath("/admin");
  revalidatePath("/admin/goals");
  revalidatePath("/admin/users", "layout");
  redirect(`/goals/${createdGoalId}`);
}

export async function updateGoalAction(
  goalId: number,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const token = await requireActionToken();

  const type = getStringField(formData, "type") as GoalType;
  const title = getStringField(formData, "title");
  const exerciseName = getStringField(formData, "exercise_name");
  const direction = getStringField(formData, "direction") as GoalDirection;
  const startValue = getOptionalNumberField(formData, "start_value");
  const currentValue = getOptionalNumberField(formData, "current_value");
  const targetValue = getOptionalNumberField(formData, "target_value");
  const unit = getStringField(formData, "unit") as MeasurementUnit;
  const status = getStringField(formData, "status") as GoalStatus;
  const targetDate = getStringField(formData, "target_date");
  const notes = getStringField(formData, "notes");

  const errors: Record<string, string[]> = {};
  if (!title) errors.title = ["Goal title is required."];
  if (type === "personal_record" && !exerciseName) {
    errors.exercise_name = ["Exercise name is required for Personal Record goals."];
  }
  if (startValue === undefined || Number.isNaN(startValue) || startValue <= 0) {
    errors.start_value = ["Start value must be greater than 0."];
  }
  if (currentValue === undefined || Number.isNaN(currentValue) || currentValue <= 0) {
    errors.current_value = ["Current value must be greater than 0."];
  }
  if (targetValue === undefined || Number.isNaN(targetValue) || targetValue <= 0) {
    errors.target_value = ["Target value must be greater than 0."];
  }
  if (type === "weight" && unit !== "kg" && unit !== "lb") {
    errors.unit = ["Weight goals must use kg or lb."];
  }

  if (Object.keys(errors).length > 0) {
    return {
      status: "error",
      message: "Please fix the highlighted goal fields.",
      errors,
      timestamp: Date.now(),
    };
  }

  const payload: UpdateGoalPayload = {
    type,
    title,
    direction,
    start_value: startValue,
    current_value: currentValue,
    target_value: targetValue,
    unit,
    status,
    target_date: targetDate === "" ? null : targetDate,
    notes: notes === "" ? null : notes,
  };

  if (type === "personal_record") {
    payload.exercise_name = exerciseName;
  }

  try {
    await updateGoal(token, goalId, payload);
  } catch (error) {
    return handleActionApiError(error);
  }

  revalidatePath("/goals");
  revalidatePath(`/goals/${goalId}`);
  revalidatePath("/dashboard");
  revalidatePath("/admin");
  revalidatePath("/admin/goals");
  revalidatePath("/admin/users", "layout");

  return {
    status: "success",
    message: "Goal updated and progress re-evaluated.",
    timestamp: Date.now(),
  };
}

export async function logGoalProgressAction(
  goalId: number,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const token = await requireActionToken();
  const currentValue = getOptionalNumberField(formData, "current_value");

  if (currentValue === undefined || Number.isNaN(currentValue) || currentValue <= 0) {
    return {
      status: "error",
      message: "Enter a progress value greater than 0.",
      errors: { current_value: ["Current value must be greater than 0."] },
      timestamp: Date.now(),
    };
  }

  let achieved = false;
  try {
    const updated = await updateGoal(token, goalId, { current_value: currentValue });
    achieved = updated.status === "achieved";
  } catch (error) {
    return handleActionApiError(error);
  }

  revalidatePath("/goals");
  revalidatePath(`/goals/${goalId}`);
  revalidatePath("/dashboard");
  revalidatePath("/admin");
  revalidatePath("/admin/goals");
  revalidatePath("/admin/users", "layout");

  return {
    status: "success",
    message: achieved
      ? "Goal achieved! Your milestone has been marked complete."
      : "Progress logged successfully.",
    timestamp: Date.now(),
  };
}

export async function deleteGoalAction(
  goalId: number,
  redirectAfter = false
): Promise<ActionState> {
  const token = await requireActionToken();

  try {
    await deleteGoal(token, goalId);
  } catch (error) {
    return handleActionApiError(error);
  }

  revalidatePath("/goals");
  revalidatePath("/dashboard");
  revalidatePath("/admin");
  revalidatePath("/admin/goals");
  revalidatePath("/admin/users", "layout");

  if (redirectAfter) {
    redirect("/goals");
  }

  return {
    status: "success",
    message: "Goal deleted.",
    timestamp: Date.now(),
  };
}
