import "server-only";
import type {
  ApiResourceResponse,
  GoalStatus,
  GoalType,
  OtpDispatchResponse,
  PaginatedResponse,
  User,
  UserAutocompleteItem,
  UserGoal,
  UserProfile,
  UserRole,
  UserStatus,
  WeightTrainingSet,
  WeightUnit,
} from "@/types/api";
import { ApiError, requestJson } from "./client";

export interface ListUsersParams {
  role?: UserRole;
  search?: string;
  status?: UserStatus;
  page?: number;
  per_page?: number;
}

export interface AutocompleteUsersParams {
  search?: string;
  role?: UserRole;
  limit?: number;
}

export interface ListUserGoalsParams {
  type?: GoalType;
  status?: GoalStatus;
  exercise_name?: string;
  page?: number;
  per_page?: number;
}

export interface ListUserWeightTrainingSetsParams {
  exercise_name?: string;
  weight_unit?: WeightUnit;
  min_reps?: number;
  performed_from?: string;
  performed_to?: string;
  page?: number;
  per_page?: number;
}

export interface RequestCreateUserOtpPayload {
  email: string;
  name?: string;
}

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  otp: string;
}

export interface UpdateUserPayload {
  name?: string;
  email?: string;
  password?: string;
  password_confirmation?: string;
}

export async function listUsers(
  token: string,
  params?: ListUsersParams
): Promise<PaginatedResponse<User>> {
  return requestJson<PaginatedResponse<User>>("/users", {
    method: "GET",
    token,
    query: {
      role: params?.role,
      search: params?.search,
      status: params?.status,
      page: params?.page,
      per_page: params?.per_page,
    },
  });
}

export async function autocompleteUsers(
  token: string,
  params?: AutocompleteUsersParams
): Promise<UserAutocompleteItem[]> {
  const response = await requestJson<ApiResourceResponse<UserAutocompleteItem[]>>(
    "/users/autocomplete",
    {
      method: "GET",
      token,
      query: {
        search: params?.search,
        role: params?.role,
        limit: params?.limit,
      },
    }
  );
  return response.data;
}

export async function requestCreateUserOtp(
  token: string,
  payload: RequestCreateUserOtpPayload
): Promise<OtpDispatchResponse> {
  return requestJson<OtpDispatchResponse>("/users/otp", {
    method: "POST",
    token,
    body: payload,
  });
}

export async function createUser(token: string, payload: CreateUserPayload): Promise<User> {
  const response = await requestJson<ApiResourceResponse<User>>("/users", {
    method: "POST",
    token,
    body: payload,
  });
  return response.data;
}

export async function getUser(token: string, userId: number): Promise<User> {
  const response = await requestJson<ApiResourceResponse<User>>(`/users/${userId}`, {
    method: "GET",
    token,
  });
  return response.data;
}

export async function getUserProfile(token: string, userId: number): Promise<UserProfile | null> {
  try {
    const response = await requestJson<ApiResourceResponse<UserProfile>>(
      `/users/${userId}/profile`,
      {
        method: "GET",
        token,
      }
    );
    return response.data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function listUserGoals(
  token: string,
  userId: number,
  params?: ListUserGoalsParams
): Promise<PaginatedResponse<UserGoal>> {
  return requestJson<PaginatedResponse<UserGoal>>(`/users/${userId}/goals`, {
    method: "GET",
    token,
    query: {
      type: params?.type,
      status: params?.status,
      exercise_name: params?.exercise_name,
      page: params?.page,
      per_page: params?.per_page,
    },
  });
}

export async function listUserWeightTrainingSets(
  token: string,
  userId: number,
  params?: ListUserWeightTrainingSetsParams
): Promise<PaginatedResponse<WeightTrainingSet>> {
  return requestJson<PaginatedResponse<WeightTrainingSet>>(
    `/users/${userId}/weight-training-sets`,
    {
      method: "GET",
      token,
      query: {
        exercise_name: params?.exercise_name,
        weight_unit: params?.weight_unit,
        min_reps: params?.min_reps,
        performed_from: params?.performed_from,
        performed_to: params?.performed_to,
        page: params?.page,
        per_page: params?.per_page,
      },
    }
  );
}

export async function updateUser(
  token: string,
  userId: number,
  payload: UpdateUserPayload
): Promise<User> {
  const response = await requestJson<ApiResourceResponse<User>>(`/users/${userId}`, {
    method: "PATCH",
    token,
    body: payload,
  });
  return response.data;
}

export async function deactivateUser(token: string, userId: number): Promise<User> {
  const response = await requestJson<ApiResourceResponse<User>>(`/users/${userId}/deactivate`, {
    method: "PATCH",
    token,
  });
  return response.data;
}

export async function activateUser(token: string, userId: number): Promise<User> {
  const response = await requestJson<ApiResourceResponse<User>>(`/users/${userId}/activate`, {
    method: "PATCH",
    token,
  });
  return response.data;
}

export async function requestDeleteUserOtp(
  token: string,
  userId: number
): Promise<OtpDispatchResponse> {
  return requestJson<OtpDispatchResponse>(`/users/${userId}/delete-otp`, {
    method: "POST",
    token,
  });
}

export async function deleteUser(token: string, userId: number, otp: string): Promise<void> {
  await requestJson<void>(`/users/${userId}`, {
    method: "DELETE",
    token,
    body: { otp },
  });
}
