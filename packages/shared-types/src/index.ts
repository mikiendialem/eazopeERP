// Types shared between backend (Prisma-derived) and frontend (API consumers).
// Keeping these in one package means an API contract change surfaces as a
// TypeScript error in the frontend immediately, instead of a silent runtime bug.

export type PoStatus =
  | "draft" | "pending_approval" | "approved" | "rejected"
  | "sent" | "receiving" | "closed" | "cancelled";

export type ShipmentStatus =
  | "awaiting_dispatch" | "in_transit" | "arrived_port" | "cleared" | "delivered";

export type CustomsStatus = "pending" | "under_review" | "cleared" | "held";

export type SalesOrderStatus = "quotation" | "confirmed" | "invoiced" | "closed" | "cancelled";

export type InvoiceStatus = "unpaid" | "partial" | "paid" | "overdue";

export type PaymentDirection = "inbound" | "outbound";

export type RoleName =
  | "admin" | "manager" | "procurement_officer"
  | "warehouse_officer" | "sales_officer" | "finance_officer";

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  role: RoleName;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export interface Product {
  id: number;
  sku: string;
  name: string;
  categoryId: number;
  purchasePriceUsd: number;
  sellingPriceEtb: number;
  reorderLevel: number;
  isActive: boolean;
}

export interface PurchaseOrderItemInput {
  productId: number;
  quantity: number;
  unitPriceUsd: number;
}

export interface CreatePurchaseOrderInput {
  supplierId: number;
  items: PurchaseOrderItemInput[];
}

export interface SalesOrderItemInput {
  productId: number;
  quantity: number;
  unitPriceEtb: number;
}

export interface CreateQuotationInput {
  customerId: number;
  warehouseId: number;
  items: SalesOrderItemInput[];
}
