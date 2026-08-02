import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "../api";
import type { AdjustInventoryInput } from "../types";

export function useInventory(warehouseId?: number) {
  return useQuery({
    queryKey: ["inventory", warehouseId],
    queryFn: () => api.listInventory(warehouseId),
  });
}

export function useLowStock(warehouseId?: number) {
  return useQuery({
    queryKey: ["inventory-low-stock", warehouseId],
    queryFn: () => api.getLowStock(warehouseId),
  });
}

export function useAdjustInventory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: AdjustInventoryInput) => api.adjustInventory(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      queryClient.invalidateQueries({ queryKey: ["inventory-low-stock"] });
    },
  });
}

export function useTransactions(inventoryId: number | null) {
  return useQuery({
    queryKey: ["inventory-transactions", inventoryId],
    queryFn: () => api.getTransactions(inventoryId!),
    enabled: inventoryId !== null,
  });
}