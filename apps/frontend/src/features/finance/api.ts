import { apiClient } from "../../lib/apiClient";
import type {
  CreateExpenseInput,
  FinancialSummary,
  InventoryValuationReport,
  PurchaseReport,
  RecordCustomerPaymentInput,
  RecordSupplierPaymentInput,
  SalesReport,
} from "./types";

export async function getFinancialSummary(from?: string, to?: string) {
  const { data } = await apiClient.get<FinancialSummary>("/finance/reports/summary", { params: { from, to } });
  return data;
}

export async function getSalesReport(from?: string, to?: string) {
  const { data } = await apiClient.get<SalesReport>("/finance/reports/sales", { params: { from, to } });
  return data;
}

export async function getPurchaseReport(from?: string, to?: string) {
  const { data } = await apiClient.get<PurchaseReport>("/finance/reports/purchases", { params: { from, to } });
  return data;
}

export async function getInventoryValuation(warehouseId?: number) {
  const { data } = await apiClient.get<InventoryValuationReport>("/finance/reports/inventory-valuation", {
    params: { warehouseId },
  });
  return data;
}

export async function recordCustomerPayment(input: RecordCustomerPaymentInput) {
  const { data } = await apiClient.post("/finance/payments/customer", input);
  return data;
}

export async function recordSupplierPayment(input: RecordSupplierPaymentInput) {
  const { data } = await apiClient.post("/finance/payments/supplier", input);
  return data;
}

export async function createExpense(input: CreateExpenseInput) {
  const { data } = await apiClient.post("/finance/expenses", input);
  return data;
}