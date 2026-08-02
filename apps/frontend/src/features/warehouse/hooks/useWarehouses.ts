import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "../api";
import type { CreateWarehouseInput, UpdateWarehouseInput } from "../types";

export function useWarehouses() {
  return useQuery({ queryKey: ["warehouses"], queryFn: api.listWarehouses });
}

export function useCreateWarehouse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateWarehouseInput) => api.createWarehouse(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["warehouses"] }),
  });
}

export function useUpdateWarehouse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UpdateWarehouseInput }) => api.updateWarehouse(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["warehouses"] }),
  });
}