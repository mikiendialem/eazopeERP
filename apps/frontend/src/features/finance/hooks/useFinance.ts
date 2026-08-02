import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "../api";
import type { CreateExpenseInput, RecordCustomerPaymentInput, RecordSupplierPaymentInput } from "../types";

export function useFinancialSummary(from?: string, to?: string) {
  return useQuery({
    queryKey: ["finance-summary", from, to],
    queryFn: () => api.getFinancialSummary(from, to),
  });
}

export function useSalesReport(from?: string, to?: string) {
  return useQuery({
    queryKey: ["finance-sales-report", from, to],
    queryFn: () => api.getSalesReport(from, to),
  });
}

export function usePurchaseReport(from?: string, to?: string) {
  return useQuery({
    queryKey: ["finance-purchase-report", from, to],
    queryFn: () => api.getPurchaseReport(from, to),
  });
}

export function useInventoryValuation(warehouseId?: number) {
  return useQuery({
    queryKey: ["finance-valuation", warehouseId],
    queryFn: () => api.getInventoryValuation(warehouseId),
  });
}

export function useRecordCustomerPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RecordCustomerPaymentInput) => api.recordCustomerPayment(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["finance-summary"] });
      queryClient.invalidateQueries({ queryKey: ["sales-orders"] });
    },
  });
}

export function useRecordSupplierPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RecordSupplierPaymentInput) => api.recordSupplierPayment(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["finance-summary"] });
      queryClient.invalidateQueries({ queryKey: ["purchase-orders"] });
    },
  });
}

export function useCreateExpense() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateExpenseInput) => api.createExpense(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["finance-summary"] }),
  });
}