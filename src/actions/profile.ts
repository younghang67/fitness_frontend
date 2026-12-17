"use server";

import { revalidatePath } from "next/cache";
import { createProfile, deleteProfile, updateProfile } from "@/lib/api/profile";
import type { ActionState, ActivityLevel, ExperienceLevel, Gender } from "@/types/api";
import {
  getOptionalNumberField,
  getStringField,
  handleActionApiError,
  requireActionToken,
} from "./helpers";

function parseProfileFormData(formData: FormData) {
  const dateOfBirth = getStringField(formData, "date_of_birth");
  const heightCm = getOptionalNumberField(formData, "height_cm");
  const weightKg = getOptionalNumberField(formData, "weight_kg");
  const bodyFatRaw = getStringField(formData, "body_fat_percentage");
  const bodyFatPercentage = bodyFatRaw === "" ? null : Number(bodyFatRaw);
  const genderRaw = getStringField(formData, "gender");
  const gender = (genderRaw === "" ? null : genderRaw) as Gender | null;
  const activityLevel = getStringField(formData, "activity_level") as ActivityLevel;
  const experienceLevel = getStringField(formData, "experience_level") as ExperienceLevel;

  const errors: Record<string, string[]> = {};
  if (!dateOfBirth) errors.date_of_birth = ["Date of birth is required."];
  if (heightCm === undefined || Number.isNaN(heightCm) || heightCm < 50 || heightCm > 300) {
    errors.height_cm = ["Height must be between 50 and 300 cm."];
  }
  if (weightKg === undefined || Number.isNaN(weightKg) || weightKg < 20 || weightKg > 500) {
    errors.weight_kg = ["Weight must be between 20 and 500 kg."];
  }
  if (
    bodyFatPercentage !== null &&
    (Number.isNaN(bodyFatPercentage) || bodyFatPercentage < 1 || bodyFatPercentage > 75)
  ) {
    errors.body_fat_percentage = ["Body fat percentage must be between 1 and 75%."];
  }
  if (!activityLevel) errors.activity_level = ["Please select your activity level."];
  if (!experienceLevel) errors.experience_level = ["Please select your experience level."];

  return {
    errors,
    payload: {
      date_of_birth: dateOfBirth,
      height_cm: heightCm ?? 0,
      weight_kg: weightKg ?? 0,
      body_fat_percentage: bodyFatPercentage,
      gender,
      activity_level: activityLevel,
      experience_level: experienceLevel,
    },
  };
}

export async function createProfileAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const token = await requireActionToken();
  const { errors, payload } = parseProfileFormData(formData);

  if (Object.keys(errors).length > 0) {
    return {
      status: "error",
      message: "Please review the highlighted profile fields.",
      errors,
      timestamp: Date.now(),
    };
  }

  try {
    await createProfile(token, payload);
  } catch (error) {
    return handleActionApiError(error);
  }

  revalidatePath("/profile");
  revalidatePath("/dashboard");
  revalidatePath("/goals");

  return {
    status: "success",
    message: "Fitness profile created! Computed metrics and active weight goals are now synced.",
    timestamp: Date.now(),
  };
}

export async function updateProfileAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const token = await requireActionToken();
  const { errors, payload } = parseProfileFormData(formData);

  if (Object.keys(errors).length > 0) {
    return {
      status: "error",
      message: "Please review the highlighted profile fields.",
      errors,
      timestamp: Date.now(),
    };
  }

  try {
    await updateProfile(token, payload);
  } catch (error) {
    return handleActionApiError(error);
  }

  revalidatePath("/profile");
  revalidatePath("/dashboard");
  revalidatePath("/goals");

  return {
    status: "success",
    message: "Profile updated! Any active weight goals were automatically synced.",
    timestamp: Date.now(),
  };
}

export async function quickWeightUpdateAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const token = await requireActionToken();
  const weightKg = getOptionalNumberField(formData, "weight_kg");

  if (weightKg === undefined || Number.isNaN(weightKg) || weightKg < 20 || weightKg > 500) {
    return {
      status: "error",
      message: "Enter a valid body weight between 20 and 500 kg.",
      errors: { weight_kg: ["Weight must be between 20 and 500 kg."] },
      timestamp: Date.now(),
    };
  }

  try {
    await updateProfile(token, { weight_kg: weightKg });
  } catch (error) {
    return handleActionApiError(error);
  }

  revalidatePath("/dashboard");
  revalidatePath("/profile");
  revalidatePath("/goals");

  return {
    status: "success",
    message: `Weight logged at ${weightKg} kg. Active weight goals have been synced.`,
    timestamp: Date.now(),
  };
}

export async function deleteProfileAction(): Promise<ActionState> {
  const token = await requireActionToken();

  try {
    await deleteProfile(token);
  } catch (error) {
    return handleActionApiError(error);
  }

  revalidatePath("/profile");
  revalidatePath("/dashboard");

  return {
    status: "success",
    message: "Your fitness profile has been deleted.",
    timestamp: Date.now(),
  };
}
