import { apiClient } from "../../lib/apiClient";
import type { CreateWarehouseInput, UpdateWarehouseInput, Warehouse } from "./types";

export async function listWarehouses() {
  const { data } = await apiClient.get<Warehouse[]>("/warehouses");
  return data;
}

export async function createWarehouse(input: CreateWarehouseInput) {
  const { data } = await apiClient.post<Warehouse>("/warehouses", input);
  return data;
}

export async function updateWarehouse(id: number, input: UpdateWarehouseInput) {
  const { data } = await apiClient.patch<Warehouse>(`/warehouses/${id}`, input);
  return data;
}