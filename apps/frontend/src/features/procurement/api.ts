import { apiClient } from "../../lib/apiClient";
import type {
  CreatePurchaseOrderInput,
  CreateShipmentInput,
  PurchaseOrder,
  RecordCustomsInput,
  Shipment,
} from "./types";

// ── Purchase orders ──────────────────────────────
export async function listPurchaseOrders(status?: string) {
  const { data } = await apiClient.get<PurchaseOrder[]>("/purchase-orders", { params: { status } });
  return data;
}

export async function getPurchaseOrder(id: number) {
  const { data } = await apiClient.get<PurchaseOrder>(`/purchase-orders/${id}`);
  return data;
}

export async function createPurchaseOrder(input: CreatePurchaseOrderInput) {
  const { data } = await apiClient.post<PurchaseOrder>("/purchase-orders", input);
  return data;
}

export async function submitPurchaseOrder(id: number) {
  const { data } = await apiClient.post<PurchaseOrder>(`/purchase-orders/${id}/submit`);
  return data;
}

export async function approvePurchaseOrder(id: number) {
  const { data } = await apiClient.post<PurchaseOrder>(`/purchase-orders/${id}/approve`);
  return data;
}

export async function rejectPurchaseOrder(id: number, reason: string) {
  const { data } = await apiClient.post<PurchaseOrder>(`/purchase-orders/${id}/reject`, { reason });
  return data;
}

export async function resubmitPurchaseOrder(id: number) {
  const { data } = await apiClient.post<PurchaseOrder>(`/purchase-orders/${id}/resubmit`);
  return data;
}

export async function markPurchaseOrderSent(id: number) {
  const { data } = await apiClient.post<PurchaseOrder>(`/purchase-orders/${id}/mark-sent`);
  return data;
}

// ── Shipments ────────────────────────────────────
export async function listShipments() {
  const { data } = await apiClient.get<Shipment[]>("/shipments");
  return data;
}

export async function createShipment(input: CreateShipmentInput) {
  const { data } = await apiClient.post<Shipment>("/shipments", input);
  return data;
}

export async function updateShipmentStatus(id: number, status: string) {
  const { data } = await apiClient.patch<Shipment>(`/shipments/${id}/status`, { status });
  return data;
}

export async function recordCustoms(input: RecordCustomsInput) {
  const { data } = await apiClient.post("/shipments/customs", input);
  return data;
}

// ── Receiving ────────────────────────────────────
export async function receiveShipment(shipmentId: number, warehouseId: number) {
  const { data } = await apiClient.post(`/inventory/receive/${shipmentId}`, { warehouseId });
  return data;
}