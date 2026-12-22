import "server-only";
import { io } from "next/cache";
import { requestJson as baseRequestJson } from "./http";
import type { ApiRequestOptions } from "./http";

export { ApiError, DEFAULT_API_BASE_URL, getApiBaseUrl } from "./http";
export type { ApiRequestOptions } from "./http";

export async function requestJson<T>(path: string, options?: ApiRequestOptions): Promise<T> {
  // Exclude uncached backend fetches from both build-time and runtime prefetch prerenders
  // (prevents undici fetch internals from triggering synchronous Date.now() prerender errors).
  await io();
  return baseRequestJson<T>(path, options);
}
