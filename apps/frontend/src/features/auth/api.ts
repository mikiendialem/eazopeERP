import { apiClient } from "../../lib/apiClient";
import type { LoginResponse } from "./types";

export async function loginRequest(email: string, password: string) {
  const { data } = await apiClient.post<LoginResponse>("/auth/login", { email, password });
  return data;
}

export async function logoutRequest(refreshToken: string) {
  await apiClient.post("/auth/logout", { refreshToken });
}
