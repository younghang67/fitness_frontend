import "server-only";
import type { ApiResourceResponse, AuthResponse, OtpDispatchResponse, User } from "@/types/api";
import { requestJson } from "./client";

export interface RequestRegisterOtpPayload {
  email: string;
  name?: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  otp: string;
  device_name?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  device_name?: string;
}

export async function requestRegisterOtp(
  payload: RequestRegisterOtpPayload
): Promise<OtpDispatchResponse> {
  return requestJson<OtpDispatchResponse>("/auth/register/otp", {
    method: "POST",
    body: payload,
  });
}

export async function registerUser(payload: RegisterPayload): Promise<AuthResponse> {
  return requestJson<AuthResponse>("/auth/register", {
    method: "POST",
    body: {
      ...payload,
      device_name: payload.device_name ?? "kinetix-web",
    },
  });
}

export async function loginUser(payload: LoginPayload): Promise<AuthResponse> {
  return requestJson<AuthResponse>("/auth/login", {
    method: "POST",
    body: {
      ...payload,
      device_name: payload.device_name ?? "kinetix-web",
    },
  });
}

export async function fetchCurrentUser(token: string): Promise<User> {
  const response = await requestJson<ApiResourceResponse<User>>("/auth/me", {
    method: "GET",
    token,
  });
  return response.data;
}

export async function logoutUser(token: string): Promise<void> {
  await requestJson<void>("/auth/logout", {
    method: "POST",
    token,
  });
}
