import { apiClient } from "../../lib/apiClient";
import type { CreateCustomerInput, Customer, UpdateCustomerInput } from "./types";

export async function listCustomers(search?: string) {
  const { data } = await apiClient.get<Customer[]>("/customers", { params: { search } });
  return data;
}

export async function getCustomer(id: number) {
  const { data } = await apiClient.get<Customer>(`/customers/${id}`);
  return data;
}

export async function createCustomer(input: CreateCustomerInput) {
  const { data } = await apiClient.post<Customer>("/customers", input);
  return data;
}

export async function updateCustomer(id: number, input: UpdateCustomerInput) {
  const { data } = await apiClient.patch<Customer>(`/customers/${id}`, input);
  return data;
}

export async function archiveCustomer(id: number) {
  const { data } = await apiClient.delete<Customer>(`/customers/${id}`);
  return data;
}