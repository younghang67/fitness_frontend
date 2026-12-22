"use server";

import { revalidatePath } from "next/cache";
import { createProfile, deleteProfile, updateProfile } from "@/lib/api/profile";
import { CIRCUMFERENCE_LIMITS } from "@/lib/body-fat";
import type { ActionState, ActivityLevel, ExperienceLevel, Gender } from "@/types/api";
import {
  getOptionalNumberField,
  getStringField,
  handleActionApiError,
  requireActionToken,
} from "./helpers";

function parseNullableNumberField(formData: FormData, key: string): number | null {
  const raw = getStringField(formData, key);
  if (raw === "") {
    return null;
  }
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function parseProfileFormData(formData: FormData) {
  const dateOfBirth = getStringField(formData, "date_of_birth");
  const heightCm = getOptionalNumberField(formData, "height_cm");
  const weightKg = getOptionalNumberField(formData, "weight_kg");
  const bodyFatPercentage = parseNullableNumberField(formData, "body_fat_percentage");
  const neckCircumference = parseNullableNumberField(formData, "neck_circumference");
  const waistCircumference = parseNullableNumberField(formData, "waist_circumference");
  const genderRaw = getStringField(formData, "gender");
  const gender = (
    genderRaw === "male" || genderRaw === "female" ? genderRaw : null
  ) as Gender | null;
  const hipCircumference =
    gender === "female" ? parseNullableNumberField(formData, "hip_circumference") : null;
  const activityLevel = getStringField(formData, "activity_level") as ActivityLevel;
  const experienceLevel = getStringField(formData, "experience_level") as ExperienceLevel;

  const errors: Record<string, string[]> = {};
  if (!dateOfBirth) errors.date_of_birth = ["Date of birth is required."];
  if (!gender) errors.gender = ["Please select your gender."];
  if (
    heightCm === undefined ||
    Number.isNaN(heightCm) ||
    heightCm < CIRCUMFERENCE_LIMITS.height.min ||
    heightCm > CIRCUMFERENCE_LIMITS.height.max
  ) {
    errors.height_cm = [
      `Height must be between ${CIRCUMFERENCE_LIMITS.height.min} and ${CIRCUMFERENCE_LIMITS.height.max} cm.`,
    ];
  }
  if (weightKg === undefined || Number.isNaN(weightKg) || weightKg < 20 || weightKg > 500) {
    errors.weight_kg = ["Weight must be between 20 and 500 kg."];
  }
  if (
    bodyFatPercentage !== null &&
    (Number.isNaN(bodyFatPercentage) ||
      bodyFatPercentage < CIRCUMFERENCE_LIMITS.bodyFat.min ||
      bodyFatPercentage > CIRCUMFERENCE_LIMITS.bodyFat.max)
  ) {
    errors.body_fat_percentage = [
      `Body fat percentage must be between ${CIRCUMFERENCE_LIMITS.bodyFat.min} and ${CIRCUMFERENCE_LIMITS.bodyFat.max}%.`,
    ];
  }
  if (
    neckCircumference !== null &&
    (Number.isNaN(neckCircumference) ||
      neckCircumference < CIRCUMFERENCE_LIMITS.neck.min ||
      neckCircumference > CIRCUMFERENCE_LIMITS.neck.max)
  ) {
    errors.neck_circumference = [
      `Neck circumference must be between ${CIRCUMFERENCE_LIMITS.neck.min} and ${CIRCUMFERENCE_LIMITS.neck.max} cm.`,
    ];
  }
  if (
    waistCircumference !== null &&
    (Number.isNaN(waistCircumference) ||
      waistCircumference < CIRCUMFERENCE_LIMITS.waist.min ||
      waistCircumference > CIRCUMFERENCE_LIMITS.waist.max)
  ) {
    errors.waist_circumference = [
      `Waist circumference must be between ${CIRCUMFERENCE_LIMITS.waist.min} and ${CIRCUMFERENCE_LIMITS.waist.max} cm.`,
    ];
  }
  if (
    hipCircumference !== null &&
    (Number.isNaN(hipCircumference) ||
      hipCircumference < CIRCUMFERENCE_LIMITS.hip.min ||
      hipCircumference > CIRCUMFERENCE_LIMITS.hip.max)
  ) {
    errors.hip_circumference = [
      `Hip circumference must be between ${CIRCUMFERENCE_LIMITS.hip.min} and ${CIRCUMFERENCE_LIMITS.hip.max} cm.`,
    ];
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
      neck_circumference: neckCircumference,
      waist_circumference: waistCircumference,
      hip_circumference: hipCircumference,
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
