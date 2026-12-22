"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  activateUser,
  createUser,
  deactivateUser,
  deleteUser,
  requestCreateUserOtp,
  requestDeleteUserOtp,
} from "@/lib/api/users";
import type { ActionState, OtpActionState } from "@/types/api";
import { getStringField, handleActionApiError, requireActionToken } from "./helpers";

const OTP_REGEX = /^\d{6}$/;

function revalidateAdminUserPaths(userId?: number) {
  revalidatePath("/admin");
  revalidatePath("/admin/users");
  if (userId !== undefined) {
    revalidatePath(`/admin/users/${userId}`);
  }
  revalidatePath("/admin/goals");
  revalidatePath("/admin/training");
}

export async function adminRequestCreateUserOtpAction(input: {
  email: string;
  name?: string;
}): Promise<OtpActionState> {
  const token = await requireActionToken();
  const email = input.email.trim();
  const name = input.name?.trim() || undefined;

  if (!email) {
    return {
      status: "error",
      message: "Enter the new user's email address before sending a verification code.",
      errors: { email: ["Email is required."] },
      timestamp: Date.now(),
    };
  }

  try {
    const response = await requestCreateUserOtp(token, { email, name });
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

export async function adminCreateUserAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const token = await requireActionToken();
  const name = getStringField(formData, "name");
  const email = getStringField(formData, "email");
  const password = String(formData.get("password") ?? "");
  const passwordConfirmation = String(formData.get("password_confirmation") ?? "");
  const otp = getStringField(formData, "otp");

  const errors: Record<string, string[]> = {};
  if (!name) errors.name = ["Name is required."];
  if (!email) errors.email = ["Email is required."];
  if (password.length < 8) errors.password = ["Password must be at least 8 characters."];
  if (password !== passwordConfirmation) {
    errors.password_confirmation = ["Passwords do not match."];
  }
  if (!OTP_REGEX.test(otp)) {
    errors.otp = ["Enter the 6-digit verification code sent to the user's email."];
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
      otp,
    });
  } catch (error) {
    return handleActionApiError(error);
  }

  revalidateAdminUserPaths();
  return {
    status: "success",
    message: `User "${name}" created and email verified successfully.`,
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

export async function adminRequestDeleteUserOtpAction(userId: number): Promise<OtpActionState> {
  const token = await requireActionToken();

  try {
    const response = await requestDeleteUserOtp(token, userId);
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

export async function adminDeleteUserAction(
  userId: number,
  otp: string,
  redirectAfter = false
): Promise<ActionState> {
  const token = await requireActionToken();
  const normalizedOtp = otp.trim();

  if (!OTP_REGEX.test(normalizedOtp)) {
    return {
      status: "error",
      message: "Enter the 6-digit verification code sent to your email.",
      errors: { otp: ["Enter a valid 6-digit numeric verification code."] },
      timestamp: Date.now(),
    };
  }

  try {
    await deleteUser(token, userId, normalizedOtp);
  } catch (error) {
    return handleActionApiError(error);
  }

  revalidateAdminUserPaths();

  if (redirectAfter) {
    redirect("/admin/users");
  }

  return {
    status: "success",
    message: "User account permanently deleted.",
    timestamp: Date.now(),
  };
}
