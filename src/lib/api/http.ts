import type { ApiValidationErrors } from "../../types/api";

export const DEFAULT_API_BASE_URL = "http://127.0.0.1:8000/api/v1";

export function getApiBaseUrl(): string {
  const configured = process.env.API_BASE_URL?.trim();
  if (!configured) {
    return DEFAULT_API_BASE_URL;
  }
  return configured.replace(/\/+$/, "");
}

export class ApiError extends Error {
  readonly status: number;
  readonly errors?: ApiValidationErrors;

  constructor(status: number, message: string, errors?: ApiValidationErrors) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  token?: string | null;
  body?: unknown;
  query?: Record<string, string | number | undefined | null>;
  fetchImpl?: typeof fetch;
  baseUrl?: string;
}

function buildUrl(
  baseUrl: string,
  path: string,
  query?: Record<string, string | number | undefined | null>
): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${baseUrl}${normalizedPath}`);

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && String(value).trim() !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }

  return url.toString();
}

export async function requestJson<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const {
    method = "GET",
    token,
    body,
    query,
    fetchImpl = fetch,
    baseUrl = getApiBaseUrl(),
  } = options;

  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetchImpl(buildUrl(baseUrl, path, query), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "digest" in error &&
      typeof (error as { digest?: unknown }).digest === "string"
    ) {
      throw error;
    }
    throw new ApiError(
      503,
      `Unable to connect to the Fitness API at ${baseUrl}. Make sure the Laravel backend server is running.`
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  let payload: unknown = null;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }
  }

  if (!response.ok) {
    const record =
      payload && typeof payload === "object" ? (payload as Record<string, unknown>) : null;
    const rawMessage = typeof record?.message === "string" ? record.message : null;
    const rawErrors =
      record?.errors && typeof record.errors === "object"
        ? (record.errors as ApiValidationErrors)
        : undefined;

    const fallbackMessage =
      response.status === 429
        ? "Too many attempts. Please wait a minute and try again."
        : response.status === 401
          ? "Your session has expired. Please sign in again."
          : response.status === 403
            ? "You do not have permission to perform this action."
            : `Request failed with status ${response.status}.`;

    throw new ApiError(response.status, rawMessage || fallbackMessage, rawErrors);
  }

  return payload as T;
}
