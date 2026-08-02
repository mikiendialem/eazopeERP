import { apiClient } from "../../lib/apiClient";
import type { CreateSalesOrderInput, Invoice, SalesOrder } from "./types";

export async function listSalesOrders(status?: string) {
  const { data } = await apiClient.get<SalesOrder[]>("/sales-orders", { params: { status } });
  return data;
}

export async function getSalesOrder(id: number) {
  const { data } = await apiClient.get<SalesOrder>(`/sales-orders/${id}`);
  return data;
}

export async function createQuotation(input: CreateSalesOrderInput) {
  const { data } = await apiClient.post<SalesOrder>("/sales-orders", input);
  return data;
}

export async function confirmSalesOrder(id: number) {
  const { data } = await apiClient.post<{ order: SalesOrder; creditWarning: unknown }>(`/sales-orders/${id}/confirm`);
  return data;
}

export async function cancelSalesOrder(id: number) {
  const { data } = await apiClient.post<SalesOrder>(`/sales-orders/${id}/cancel`);
  return data;
}

export async function generateInvoice(id: number, dueInDays = 30) {
  const { data } = await apiClient.post<Invoice>(`/sales-orders/${id}/generate-invoice`, { dueInDays });
  return data;
}