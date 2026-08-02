import { apiClient } from "../../lib/apiClient";
import type { CreateUserInput, ManagedUser, ResetPasswordResult, Role } from "./types";

export async function listUsers() {
  const { data } = await apiClient.get<ManagedUser[]>("/users");
  return data;
}

export async function listRoles() {
  const { data } = await apiClient.get<Role[]>("/roles");
  return data;
}

export async function createUser(input: CreateUserInput) {
  const { data } = await apiClient.post<ManagedUser>("/users", input);
  return data;
}

export async function deactivateUser(id: number) {
  const { data } = await apiClient.delete<ManagedUser>(`/users/${id}`);
  return data;
}

export async function resetUserPassword(id: number) {
  const { data } = await apiClient.post<ResetPasswordResult>(`/users/${id}/reset-password`);
  return data;
}

export async function updateUserRole(id: number, roleId: number) {
  const { data } = await apiClient.patch<ManagedUser>(`/users/${id}`, { roleId });
  return data;
}
