import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as api from "../api";
import type { CreatePurchaseOrderInput, CreateShipmentInput, RecordCustomsInput } from "../types";

const PO_KEY = ["purchase-orders"];
const SHIPMENT_KEY = ["shipments"];

export function usePurchaseOrders(status?: string) {
  return useQuery({
    queryKey: ["purchase-orders", status],
    queryFn: () => api.listPurchaseOrders(status),
  });
}

export function useShipments() {
  return useQuery({ queryKey: SHIPMENT_KEY, queryFn: api.listShipments });
}

export function useCreatePurchaseOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreatePurchaseOrderInput) => api.createPurchaseOrder(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PO_KEY }),
  });
}

export function useSubmitPurchaseOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.submitPurchaseOrder(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PO_KEY }),
  });
}

export function useApprovePurchaseOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.approvePurchaseOrder(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PO_KEY }),
  });
}

export function useRejectPurchaseOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, reason }: { id: number; reason: string }) => api.rejectPurchaseOrder(id, reason),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PO_KEY }),
  });
}

export function useResubmitPurchaseOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.resubmitPurchaseOrder(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PO_KEY }),
  });
}

export function useMarkPurchaseOrderSent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => api.markPurchaseOrderSent(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: PO_KEY }),
  });
}

export function useCreateShipment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateShipmentInput) => api.createShipment(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SHIPMENT_KEY });
      queryClient.invalidateQueries({ queryKey: PO_KEY });
    },
  });
}

export function useUpdateShipmentStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) => api.updateShipmentStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SHIPMENT_KEY });
      queryClient.invalidateQueries({ queryKey: PO_KEY });
    },
  });
}

export function useRecordCustoms() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RecordCustomsInput) => api.recordCustoms(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SHIPMENT_KEY });
      queryClient.invalidateQueries({ queryKey: PO_KEY });
    },
  });
}

export function useReceiveShipment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ shipmentId, warehouseId }: { shipmentId: number; warehouseId: number }) =>
      api.receiveShipment(shipmentId, warehouseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SHIPMENT_KEY });
      queryClient.invalidateQueries({ queryKey: PO_KEY });
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
    },
  });
}