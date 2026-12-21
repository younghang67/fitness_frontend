import "server-only";
import type {
  ApiResourceResponse,
  PaginatedResponse,
  WeightTrainingSet,
  WeightUnit,
} from "@/types/api";
import { requestJson } from "./client";

export interface ListWeightTrainingSetsParams {
  user_id?: number;
  user_name?: string;
  exercise_name?: string;
  weight_unit?: WeightUnit;
  min_reps?: number;
  performed_from?: string;
  performed_to?: string;
  page?: number;
  per_page?: number;
}

export interface CreateWeightTrainingSetPayload {
  exercise_name: string;
  reps: number;
  set_number?: number | null;
  weight?: number | null;
  weight_unit?: WeightUnit | null;
  rpe?: number | null;
  rest_seconds?: number | null;
  performed_at?: string | null;
  notes?: string | null;
}

export type UpdateWeightTrainingSetPayload = Partial<CreateWeightTrainingSetPayload>;

export async function listWeightTrainingSets(
  token: string,
  params?: ListWeightTrainingSetsParams
): Promise<PaginatedResponse<WeightTrainingSet>> {
  return requestJson<PaginatedResponse<WeightTrainingSet>>("/weight-training-sets", {
    method: "GET",
    token,
    query: {
      user_id: params?.user_id,
      user_name: params?.user_name,
      exercise_name: params?.exercise_name,
      weight_unit: params?.weight_unit,
      min_reps: params?.min_reps,
      performed_from: params?.performed_from,
      performed_to: params?.performed_to,
      page: params?.page,
      per_page: params?.per_page,
    },
  });
}

export async function createWeightTrainingSet(
  token: string,
  payload: CreateWeightTrainingSetPayload
): Promise<WeightTrainingSet> {
  const response = await requestJson<ApiResourceResponse<WeightTrainingSet>>(
    "/weight-training-sets",
    {
      method: "POST",
      token,
      body: payload,
    }
  );
  return response.data;
}

export async function getWeightTrainingSet(
  token: string,
  setId: number
): Promise<WeightTrainingSet> {
  const response = await requestJson<ApiResourceResponse<WeightTrainingSet>>(
    `/weight-training-sets/${setId}`,
    {
      method: "GET",
      token,
    }
  );
  return response.data;
}

export async function updateWeightTrainingSet(
  token: string,
  setId: number,
  payload: UpdateWeightTrainingSetPayload
): Promise<WeightTrainingSet> {
  const response = await requestJson<ApiResourceResponse<WeightTrainingSet>>(
    `/weight-training-sets/${setId}`,
    {
      method: "PATCH",
      token,
      body: payload,
    }
  );
  return response.data;
}

export async function deleteWeightTrainingSet(token: string, setId: number): Promise<void> {
  await requestJson<void>(`/weight-training-sets/${setId}`, {
    method: "DELETE",
    token,
  });
}
