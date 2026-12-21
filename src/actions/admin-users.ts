"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { activateUser, createUser, deactivateUser, deleteUser } from "@/lib/api/users";
import type { ActionState } from "@/types/api";
import { getStringField, handleActionApiError, requireActionToken } from "./helpers";

function revalidateAdminUserPaths(userId?: number) {
  revalidatePath("/admin");
  revalidatePath("/admin/users");
  if (userId !== undefined) {
    revalidatePath(`/admin/users/${userId}`);
  }
  revalidatePath("/admin/goals");
  revalidatePath("/admin/training");
}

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

  revalidateAdminUserPaths();
  return {
    status: "success",
    message: `User "${name}" created successfully.`,
    timestamp: Date.now(),
  };
}

export async function adminDeactivateUserAction(userId: number): Promise<ActionState> {
  const token = await requireActionToken();

  try {
    await deactivateUser(token, userId);
  } catch (error) {
    return handleActionApiError(error);
  }

  revalidateAdminUserPaths(userId);
  return {
    status: "success",
    message: "User account deactivated and all active access tokens revoked.",
    timestamp: Date.now(),
  };
}

export async function adminActivateUserAction(userId: number): Promise<ActionState> {
  const token = await requireActionToken();

  try {
    await activateUser(token, userId);
  } catch (error) {
    return handleActionApiError(error);
  }

  revalidateAdminUserPaths(userId);
  return {
    status: "success",
    message: "User account reactivated. They can now sign in again.",
    timestamp: Date.now(),
  };
}

export async function adminDeleteUserAction(
  userId: number,
  redirectAfter = false
): Promise<ActionState> {
  const token = await requireActionToken();

  try {
    await deleteUser(token, userId);
  } catch (error) {
    return handleActionApiError(error);
  }

  revalidateAdminUserPaths();

  if (redirectAfter) {
    redirect("/admin/users");
  }

  return {
    status: "success",
    message: "User account deleted.",
    timestamp: Date.now(),
  };
}
