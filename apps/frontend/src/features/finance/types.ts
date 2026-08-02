export interface FinancialSummary {
  period: { from: string; to: string };
  totalReceivedEtb: number;
  totalPaidToSuppliersUsd: number;
  totalExpensesEtb: number;
  outstandingReceivablesEtb: number;
}

export interface SalesReport {
  period: { from: string; to: string };
  orderCount: number;
  totalRevenue: number;
}

export interface PurchaseReport {
  period: { from: string; to: string };
  poCount: number;
  totalSpendUsd: number;
}

export interface InventoryValuationReport {
  totalValueEtb: number;
  lineCount: number;
  inventories: {
    id: number;
    quantity: number;
    landedUnitCostEtb: number;
    product: { sku: string; name: string };
  }[];
}

export interface RecordCustomerPaymentInput {
  invoiceId: number;
  amount: number;
  method?: string;
  reference?: string;
}

export interface RecordSupplierPaymentInput {
  purchaseOrderId: number;
  amount: number;
  method?: string;
  reference?: string;
}

export interface CreateExpenseInput {
  category: string;
  amountEtb: number;
  description?: string;
  incurredAt: string;
}