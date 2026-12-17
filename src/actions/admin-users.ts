"use server";

import { revalidatePath } from "next/cache";
import { createUser, deleteUser, updateUser } from "@/lib/api/users";
import type { UpdateUserPayload } from "@/lib/api/users";
import type { ActionState } from "@/types/api";
import { getStringField, handleActionApiError, requireActionToken } from "./helpers";

export async function adminCreateUserAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const token = await requireActionToken();
  const name = getStringField(formData, "name");
  const email = getStringField(formData, "email");
  const password = String(formData.get("password") ?? "");
  const passwordConfirmation = String(formData.get("password_confirmation") ?? "");

  const errors: Record<string, string[]> = {};
  if (!name) errors.name = ["Name is required."];
  if (!email) errors.email = ["Email is required."];
  if (password.length < 8) errors.password = ["Password must be at least 8 characters."];
  if (password !== passwordConfirmation) {
    errors.password_confirmation = ["Passwords do not match."];
  }

  if (Object.keys(errors).length > 0) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      errors,
      timestamp: Date.now(),
    };
  }

  try {
    await createUser(token, {
      name,
      email,
      password,
      password_confirmation: passwordConfirmation,
    });
  } catch (error) {
    return handleActionApiError(error);
  }

  revalidatePath("/admin");
  revalidatePath("/admin/users");
  return {
    status: "success",
    message: `User "${name}" created successfully.`,
    timestamp: Date.now(),
  };
}

export async function adminUpdateUserAction(
  userId: number,
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const token = await requireActionToken();
  const name = getStringField(formData, "name");
  const email = getStringField(formData, "email");
  const password = String(formData.get("password") ?? "");
  const passwordConfirmation = String(formData.get("password_confirmation") ?? "");

  const errors: Record<string, string[]> = {};
  if (!name) errors.name = ["Name is required."];
  if (!email) errors.email = ["Email is required."];
  if (password) {
    if (password.length < 8) errors.password = ["Password must be at least 8 characters."];
    if (password !== passwordConfirmation) {
      errors.password_confirmation = ["Passwords do not match."];
    }
  }

  if (Object.keys(errors).length > 0) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      errors,
      timestamp: Date.now(),
    };
  }

  const payload: UpdateUserPayload = { name, email };
  if (password) {
    payload.password = password;
    payload.password_confirmation = passwordConfirmation;
  }

  try {
    await updateUser(token, userId, payload);
  } catch (error) {
    return handleActionApiError(error);
  }

  revalidatePath("/admin");
  revalidatePath("/admin/users");
  revalidatePath(`/admin/users/${userId}`);
  return {
    status: "success",
    message: "User account updated.",
    timestamp: Date.now(),
  };
}

export async function adminDeleteUserAction(userId: number): Promise<ActionState> {
  const token = await requireActionToken();

  try {
    await deleteUser(token, userId);
  } catch (error) {
    return handleActionApiError(error);
  }

  revalidatePath("/admin");
  revalidatePath("/admin/users");
  revalidatePath("/admin/goals");
  return {
    status: "success",
    message: "User account deleted.",
    timestamp: Date.now(),
  };
}
