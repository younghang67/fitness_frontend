import "server-only";
import type {
  ApiResourceResponse,
  GoalDirection,
  GoalStatus,
  GoalType,
  MeasurementUnit,
  PaginatedResponse,
  UserGoal,
} from "@/types/api";
import { requestJson } from "./client";

export interface ListGoalsParams {
  user_id?: number;
  user_name?: string;
  type?: GoalType;
  status?: GoalStatus;
  exercise_name?: string;
  page?: number;
  per_page?: number;
}

export interface CreateGoalPayload {
  type: GoalType;
  title: string;
  exercise_name?: string;
  direction?: GoalDirection;
  start_value?: number;
  current_value?: number;
  target_value: number;
  unit: MeasurementUnit;
  status?: GoalStatus;
  target_date?: string | null;
  notes?: string | null;
}

export type UpdateGoalPayload = Partial<CreateGoalPayload>;

export async function listGoals(
  token: string,
  params?: ListGoalsParams
): Promise<PaginatedResponse<UserGoal>> {
  return requestJson<PaginatedResponse<UserGoal>>("/goals", {
    method: "GET",
    token,
    query: {
      user_id: params?.user_id,
      user_name: params?.user_name,
      type: params?.type,
      status: params?.status,
      exercise_name: params?.exercise_name,
      page: params?.page,
      per_page: params?.per_page,
    },
  });
}

export async function createGoal(token: string, payload: CreateGoalPayload): Promise<UserGoal> {
  const response = await requestJson<ApiResourceResponse<UserGoal>>("/goals", {
    method: "POST",
    token,
    body: payload,
  });
  return response.data;
}

export async function getGoal(token: string, goalId: number): Promise<UserGoal> {
  const response = await requestJson<ApiResourceResponse<UserGoal>>(`/goals/${goalId}`, {
    method: "GET",
    token,
  });
  return response.data;
}

export async function updateGoal(
  token: string,
  goalId: number,
  payload: UpdateGoalPayload
): Promise<UserGoal> {
  const response = await requestJson<ApiResourceResponse<UserGoal>>(`/goals/${goalId}`, {
    method: "PATCH",
    token,
    body: payload,
  });
  return response.data;
}

export async function deleteGoal(token: string, goalId: number): Promise<void> {
  await requestJson<void>(`/goals/${goalId}`, {
    method: "DELETE",
    token,
  });
}
