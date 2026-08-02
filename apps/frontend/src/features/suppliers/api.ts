import { apiClient } from "../../lib/apiClient";
import type { CreateSupplierInput, Supplier, UpdateSupplierInput } from "./types";

export async function listSuppliers(search?: string) {
  const { data } = await apiClient.get<Supplier[]>("/suppliers", { params: { search } });
  return data;
}

export async function getSupplier(id: number) {
  const { data } = await apiClient.get<Supplier>(`/suppliers/${id}`);
  return data;
}

export async function createSupplier(input: CreateSupplierInput) {
  const { data } = await apiClient.post<Supplier>("/suppliers", input);
  return data;
}

export async function updateSupplier(id: number, input: UpdateSupplierInput) {
  const { data } = await apiClient.patch<Supplier>(`/suppliers/${id}`, input);
  return data;
}

export async function archiveSupplier(id: number) {
  const { data } = await apiClient.delete<Supplier>(`/suppliers/${id}`);
  return data;
}