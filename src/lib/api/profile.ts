import "server-only";
import type {
  ActivityLevel,
  ApiResourceResponse,
  ExperienceLevel,
  Gender,
  UserProfile,
} from "@/types/api";
import { ApiError, requestJson } from "./client";

export interface CreateProfilePayload {
  date_of_birth: string;
  height_cm: number;
  weight_kg: number;
  body_fat_percentage?: number | null;
  neck_circumference?: number | null;
  waist_circumference?: number | null;
  hip_circumference?: number | null;
  gender?: Gender | null;
  activity_level: ActivityLevel;
  experience_level: ExperienceLevel;
}

export type UpdateProfilePayload = Partial<CreateProfilePayload>;

export async function getProfile(token: string): Promise<UserProfile | null> {
  try {
    const response = await requestJson<ApiResourceResponse<UserProfile>>("/profile", {
      method: "GET",
      token,
    });
    return response.data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function createProfile(
  token: string,
  payload: CreateProfilePayload
): Promise<UserProfile> {
  const response = await requestJson<ApiResourceResponse<UserProfile>>("/profile", {
    method: "POST",
    token,
    body: payload,
  });
  return response.data;
}

export async function updateProfile(
  token: string,
  payload: UpdateProfilePayload
): Promise<UserProfile> {
  const response = await requestJson<ApiResourceResponse<UserProfile>>("/profile", {
    method: "PATCH",
    token,
    body: payload,
  });
  return response.data;
}

export async function deleteProfile(token: string): Promise<void> {
  await requestJson<void>("/profile", {
    method: "DELETE",
    token,
  });
}
