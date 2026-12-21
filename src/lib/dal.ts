import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import type { User } from "@/types/api";
import { fetchCurrentUser } from "./api/auth";
import { ApiError } from "./api/client";
import { getSessionToken } from "./session";

export interface AuthenticatedContext {
  token: string;
  user: User;
}

export const getOptionalUser = cache(async (): Promise<User | null> => {
  const token = await getSessionToken();
  if (!token) {
    return null;
  }

  try {
    return await fetchCurrentUser(token);
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 401 || error.status === 403 || error.status === 503)
    ) {
      return null;
    }
    throw error;
  }
});

export const requireAuth = cache(async (): Promise<AuthenticatedContext> => {
  const token = await getSessionToken();
  if (!token) {
    redirect("/login");
  }

  try {
    const user = await fetchCurrentUser(token);
    return { token, user };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      redirect("/api/auth/session-expired");
    }
    if (error instanceof ApiError && error.status === 403) {
      redirect("/api/auth/session-expired?reason=deactivated");
    }
    throw error;
  }
});
