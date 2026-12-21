import type { ApiValidationErrors } from "../../types/api";
import type { GeneratePlanPayload, GeneratedPlanResponse } from "../../types/plan";
import { ApiError, DEFAULT_API_BASE_URL } from "./http.ts";

export { ApiError };

function resolveGeneratePlanUrl(token?: string): string {
  const publicApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
  if (publicApiUrl) {
    const normalized = publicApiUrl.replace(/\/+$/, "");
    if (/\/api(?:\/v\d+)?$/i.test(normalized)) {
      return `${normalized}/plans/generate`;
    }
    return `${normalized}/api/plans/generate`;
  }

  // In the browser without NEXT_PUBLIC_API_URL, use the same-origin Next.js BFF route
  // so HttpOnly Sanctum session cookies are attached server-side without CORS issues.
  if (typeof window !== "undefined" && !token) {
    return "/api/plans/generate";
  }

  const serverApiBase = (process.env.API_BASE_URL?.trim() || DEFAULT_API_BASE_URL).replace(
    /\/+$/,
    ""
  );
  return `${serverApiBase}/plans/generate`;
}

function normalizePlanResponse(payload: unknown): GeneratedPlanResponse {
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    const candidate =
      record.data && typeof record.data === "object" && !("plan" in record)
        ? (record.data as Record<string, unknown>)
        : record;

    if ("plan" in candidate) {
      if ("calorie_summary" in candidate && candidate.calorie_summary) {
        return {
          calorie_summary: candidate.calorie_summary as GeneratedPlanResponse["calorie_summary"],
          plan: candidate.plan as GeneratedPlanResponse["plan"],
        };
      }
      if ("summary" in candidate && candidate.summary) {
        return {
          calorie_summary: candidate.summary as GeneratedPlanResponse["calorie_summary"],
          plan: candidate.plan as GeneratedPlanResponse["plan"],
        };
      }
    }
  }

  throw new ApiError(502, "Received an unexpected response format from the plan generator API.");
}

export async function generateWeightLossPlan(
  payload: GeneratePlanPayload,
  token?: string
): Promise<GeneratedPlanResponse> {
  const url = resolveGeneratePlanUrl(token);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      cache: "no-store",
    });
  } catch {
    throw new ApiError(
      503,
      "Unable to connect to the Fitness API. Make sure the backend server is running."
    );
  }

  let data: unknown = null;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      data = await response.json();
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const record = data && typeof data === "object" ? (data as Record<string, unknown>) : null;
    const rawMessage = typeof record?.message === "string" ? record.message : null;
    const rawErrors =
      record?.errors && typeof record.errors === "object"
        ? (record.errors as ApiValidationErrors)
        : undefined;

    const fallbackMessage =
      response.status === 422
        ? "Please fix the highlighted validation errors and try again."
        : response.status === 429
          ? "Too many requests. Please wait a moment and try again."
          : response.status === 401
            ? "Your session has expired. Please sign in again."
            : response.status === 403
              ? "You do not have permission to generate a plan."
              : `Failed to generate plan (status ${response.status}).`;

    throw new ApiError(response.status, rawMessage || fallbackMessage, rawErrors);
  }

  return normalizePlanResponse(data);
}
