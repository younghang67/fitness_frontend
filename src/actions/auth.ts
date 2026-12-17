"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { loginUser, logoutUser, registerUser } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import { getSafeRedirectPath } from "@/lib/format";
import { clearSessionToken, getSessionToken, setSessionToken } from "@/lib/session";
import type { ActionState } from "@/types/api";
import { getStringField } from "./helpers";

export async function registerAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const name = getStringField(formData, "name");
  const email = getStringField(formData, "email");
  const password = String(formData.get("password") ?? "");
  const passwordConfirmation = String(formData.get("password_confirmation") ?? "");
  const deviceName = getStringField(formData, "device_name") || "kinetix-web";

  const fieldErrors: Record<string, string[]> = {};
  if (!name) fieldErrors.name = ["Please enter your full name."];
  if (!email) fieldErrors.email = ["Please enter your email address."];
  if (password.length < 8) {
    fieldErrors.password = ["Password must be at least 8 characters long."];
  }
  if (password !== passwordConfirmation) {
    fieldErrors.password_confirmation = ["Passwords do not match."];
  }

  if (Object.keys(fieldErrors).length > 0) {
    return {
      status: "error",
      message: "Please fix the highlighted fields.",
      errors: fieldErrors,
      timestamp: Date.now(),
    };
  }

  try {
    const auth = await registerUser({
      name,
      email,
      password,
      password_confirmation: passwordConfirmation,
      device_name: deviceName,
    });
    await setSessionToken(auth.token);
  } catch (error) {
    if (error instanceof ApiError) {
      return {
        status: "error",
        message: error.message,
        errors: error.errors,
        timestamp: Date.now(),
      };
    }
    throw error;
  }

  revalidatePath("/");
  redirect("/dashboard");
}

export async function loginAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const email = getStringField(formData, "email");
  const password = String(formData.get("password") ?? "");
  const nextPath = getSafeRedirectPath(getStringField(formData, "next"), "/dashboard");

  const fieldErrors: Record<string, string[]> = {};
  if (!email) fieldErrors.email = ["Please enter your email address."];
  if (!password) fieldErrors.password = ["Please enter your password."];

  if (Object.keys(fieldErrors).length > 0) {
    return {
      status: "error",
      message: "Please enter both your email and password.",
      errors: fieldErrors,
      timestamp: Date.now(),
    };
  }

  try {
    const auth = await loginUser({
      email,
      password,
      device_name: "kinetix-web",
    });
    await setSessionToken(auth.token);
  } catch (error) {
    if (error instanceof ApiError) {
      const message =
        error.status === 429
          ? "Too many login attempts. Please wait one minute before trying again."
          : error.message;
      return {
        status: "error",
        message,
        errors: error.errors,
        timestamp: Date.now(),
      };
    }
    throw error;
  }

  revalidatePath("/");
  redirect(nextPath);
}

export async function logoutAction(): Promise<void> {
  const token = await getSessionToken();

  if (token) {
    try {
      await logoutUser(token);
    } catch {
      // Clear local session even if backend token was already revoked or offline
    }
  }

  await clearSessionToken();
  revalidatePath("/");
  redirect("/login");
}
