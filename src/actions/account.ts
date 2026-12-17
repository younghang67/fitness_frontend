"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { fetchCurrentUser } from "@/lib/api/auth";
import { deleteUser, updateUser } from "@/lib/api/users";
import { clearSessionToken } from "@/lib/session";
import type { ActionState } from "@/types/api";
import { getStringField, handleActionApiError, requireActionToken } from "./helpers";

export async function updateAccountIdentityAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const token = await requireActionToken();
  const name = getStringField(formData, "name");
  const email = getStringField(formData, "email");

  const errors: Record<string, string[]> = {};
  if (!name) errors.name = ["Name cannot be empty."];
  if (!email) errors.email = ["Email cannot be empty."];

  if (Object.keys(errors).length > 0) {
    return {
      status: "error",
      message: "Please fix the highlighted account fields.",
      errors,
      timestamp: Date.now(),
    };
  }

  try {
    const currentUser = await fetchCurrentUser(token);
    await updateUser(token, currentUser.id, { name, email });
  } catch (error) {
    return handleActionApiError(error);
  }

  revalidatePath("/account");
  revalidatePath("/dashboard");
  revalidatePath("/");

  return {
    status: "success",
    message: "Account details updated successfully.",
    timestamp: Date.now(),
  };
}

export async function updateAccountPasswordAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const token = await requireActionToken();
  const password = String(formData.get("password") ?? "");
  const passwordConfirmation = String(formData.get("password_confirmation") ?? "");

  const errors: Record<string, string[]> = {};
  if (password.length < 8) {
    errors.password = ["New password must be at least 8 characters long."];
  }
  if (password !== passwordConfirmation) {
    errors.password_confirmation = ["Password confirmation does not match."];
  }

  if (Object.keys(errors).length > 0) {
    return {
      status: "error",
      message: "Please fix the highlighted password fields.",
      errors,
      timestamp: Date.now(),
    };
  }

  try {
    const currentUser = await fetchCurrentUser(token);
    await updateUser(token, currentUser.id, {
      password,
      password_confirmation: passwordConfirmation,
    });
  } catch (error) {
    return handleActionApiError(error);
  }

  revalidatePath("/account");

  return {
    status: "success",
    message: "Password updated successfully.",
    timestamp: Date.now(),
  };
}

export async function deleteOwnAccountAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const token = await requireActionToken();
  const confirmation = getStringField(formData, "confirmation");

  try {
    const currentUser = await fetchCurrentUser(token);
    if (confirmation.toLowerCase() !== currentUser.email.toLowerCase()) {
      return {
        status: "error",
        message: `Type "${currentUser.email}" to confirm permanent account deletion.`,
        errors: { confirmation: ["Email confirmation does not match your account email."] },
        timestamp: Date.now(),
      };
    }

    await deleteUser(token, currentUser.id);
    await clearSessionToken();
  } catch (error) {
    return handleActionApiError(error);
  }

  revalidatePath("/");
  redirect("/?accountDeleted=1");
}
