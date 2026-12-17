import "server-only";
import { redirect } from "next/navigation";
import { ApiError } from "@/lib/api/client";
import { clearSessionToken, getSessionToken } from "@/lib/session";
import type { ActionState } from "@/types/api";

export async function requireActionToken(): Promise<string> {
  const token = await getSessionToken();
  if (!token) {
    redirect("/login");
  }
  return token;
}

export async function handleActionApiError(error: unknown): Promise<ActionState> {
  if (error instanceof ApiError) {
    if (error.status === 401) {
      await clearSessionToken();
      redirect("/login?reason=expired");
    }

    return {
      status: "error",
      message: error.message,
      errors: error.errors,
      timestamp: Date.now(),
    };
  }

  throw error;
}

export function getStringField(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export function getOptionalNumberField(formData: FormData, key: string): number | undefined {
  const raw = getStringField(formData, key);
  if (raw === "") {
    return undefined;
  }
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}
