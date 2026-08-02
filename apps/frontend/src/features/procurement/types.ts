export interface ProcurementProduct {
  id: number;
  sku: string;
  name: string;
}

export interface Supplier {
  id: number;
  name: string;
}

export interface PurchaseOrderItem {
  id: number;
  productId: number;
  quantity: number;
  unitPriceUsd: number;
  product: ProcurementProduct;
}

export interface PurchaseOrder {
  id: number;
  supplierId: number;
  supplier: Supplier;
  status: "draft" | "pending_approval" | "approved" | "rejected" | "sent" | "receiving" | "closed" | "cancelled";
  currency: string;
  exchangeRateUsed: number;
  totalAmountUsd: number;
  rejectionReason: string | null;
  items: PurchaseOrderItem[];
  shipment?: Shipment | null;
  createdAt: string;
  updatedAt: string;
}

export interface Shipment {
  id: number;
  purchaseOrderId: number;
  containerNo: string | null;
  billOfLading: string | null;
  shippingCompany: string | null;
  portOfEntry: string | null;
  eta: string | null;
  status: "awaiting_dispatch" | "in_transit" | "arrived_port" | "cleared" | "delivered";
  customsClearance?: CustomsClearance | null;
  purchaseOrder?: { supplier: Supplier };
  createdAt: string;
}

export interface CustomsClearance {
  id: number;
  shipmentId: number;
  status: "pending" | "under_review" | "cleared" | "held";
  importTaxEtb: number;
  additionalCostsEtb: number;
  documentsRef: string | null;
  clearedAt: string | null;
}

export interface CreatePurchaseOrderInput {
  supplierId: number;
  items: { productId: number; quantity: number; unitPriceUsd: number }[];
}

export interface CreateShipmentInput {
  purchaseOrderId: number;
  containerNo?: string;
  billOfLading?: string;
  shippingCompany?: string;
  portOfEntry?: string;
  eta?: string;
}

export interface RecordCustomsInput {
  shipmentId: number;
  importTaxEtb: number;
  additionalCostsEtb: number;
  documentsRef?: string;
}