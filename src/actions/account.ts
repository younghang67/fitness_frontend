"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { fetchCurrentUser } from "@/lib/api/auth";
import { deleteUser, requestDeleteUserOtp, updateUser } from "@/lib/api/users";
import { clearSessionToken } from "@/lib/session";
import type { ActionState, OtpActionState } from "@/types/api";
import { getStringField, handleActionApiError, requireActionToken } from "./helpers";

const OTP_REGEX = /^\d{6}$/;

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

export async function requestOwnAccountDeleteOtpAction(): Promise<OtpActionState> {
  const token = await requireActionToken();

  try {
    const currentUser = await fetchCurrentUser(token);
    const response = await requestDeleteUserOtp(token, currentUser.id);
    return {
      status: "success",
      message: response.message,
      otp: response.data,
      timestamp: Date.now(),
    };
  } catch (error) {
    return handleActionApiError(error);
  }
}

export async function deleteOwnAccountAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const token = await requireActionToken();
  const confirmation = getStringField(formData, "confirmation");
  const otp = getStringField(formData, "otp");

  try {
    const currentUser = await fetchCurrentUser(token);
    const errors: Record<string, string[]> = {};

    if (confirmation.toLowerCase() !== currentUser.email.toLowerCase()) {
      errors.confirmation = ["Email confirmation does not match your account email."];
    }
    if (!OTP_REGEX.test(otp)) {
      errors.otp = ["Enter the 6-digit verification code sent to your email."];
    }

    if (Object.keys(errors).length > 0) {
      return {
        status: "error",
        message: errors.confirmation
          ? `Type "${currentUser.email}" and enter your 6-digit verification code to confirm deletion.`
          : "Enter the 6-digit verification code sent to your email.",
        errors,
        timestamp: Date.now(),
      };
    }

    await deleteUser(token, currentUser.id, otp);
    await clearSessionToken();
  } catch (error) {
    return handleActionApiError(error);
  }

  revalidatePath("/");
  redirect("/?accountDeleted=1");
}
