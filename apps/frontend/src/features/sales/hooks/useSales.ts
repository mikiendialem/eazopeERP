import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "../api";
import type { CreateSalesOrderInput } from "../types";

const SALES_KEY = ["sales-orders"];

export function useSalesOrders(status?: string) {
  return useQuery({
    queryKey: ["sales-orders", status],
    queryFn: () => api.listSalesOrders(status),
  });
}

export function useCreateQuotation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateSalesOrderInput) => api.createQuotation(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SALES_KEY }),
  });
}

export function useConfirmSalesOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.confirmSalesOrder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SALES_KEY });
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
    },
  });
}

export function useCancelSalesOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.cancelSalesOrder(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SALES_KEY }),
  });
}

export function useGenerateInvoice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dueInDays }: { id: number; dueInDays?: number }) => api.generateInvoice(id, dueInDays),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: SALES_KEY }),
  });
}