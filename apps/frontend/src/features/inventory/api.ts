import { apiClient } from "../../lib/apiClient";
import type { AdjustInventoryInput, InventoryRow, InventoryTransaction } from "./types";

export async function listInventory(warehouseId?: number) {
  const { data } = await apiClient.get<InventoryRow[]>("/inventory", { params: { warehouseId } });
  return data;
}

export async function getLowStock(warehouseId?: number) {
  const { data } = await apiClient.get<InventoryRow[]>("/inventory/low-stock", { params: { warehouseId } });
  return data;
}

export async function adjustInventory(input: AdjustInventoryInput) {
  const { data } = await apiClient.post<InventoryRow>("/inventory/adjust", input);
  return data;
}

export async function getTransactions(inventoryId: number) {
  const { data } = await apiClient.get<InventoryTransaction[]>(`/inventory/${inventoryId}/transactions`);
  return data;
}