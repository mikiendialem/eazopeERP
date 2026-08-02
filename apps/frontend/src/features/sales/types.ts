export interface SalesProduct {
  id: number;
  sku: string;
  name: string;
}

export interface Customer {
  id: number;
  name: string;
}

export interface Warehouse {
  id: number;
  name: string;
}

export interface SalesOrderItem {
  id: number;
  productId: number;
  quantity: number;
  unitPriceEtb: number;
  product: SalesProduct;
}

export interface SalesOrder {
  id: number;
  customerId: number;
  customer: Customer;
  warehouseId: number;
  warehouse: Warehouse;
  status: "quotation" | "confirmed" | "invoiced" | "closed" | "cancelled";
  totalAmountEtb: number;
  items: SalesOrderItem[];
  invoice?: Invoice | null;
  createdAt: string;
  updatedAt: string;
}

export interface Invoice {
  id: number;
  salesOrderId: number;
  invoiceNumber: string;
  totalAmountEtb: number;
  amountPaidEtb: number;
  status: "unpaid" | "partial" | "paid" | "overdue";
  dueDate: string;
  createdAt: string;
}

export interface CreateSalesOrderInput {
  customerId: number;
  warehouseId: number;
  items: { productId: number; quantity: number; unitPriceEtb: number }[];
}