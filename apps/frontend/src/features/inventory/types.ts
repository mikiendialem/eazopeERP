export interface InventoryRow {
  id: number;
  productId: number;
  warehouseId: number;
  quantity: number;
  landedUnitCostEtb: number;
  product: {
    id: number;
    sku: string;
    name: string;
    reorderLevel: number;
  };
  warehouse: { name: string };
  updatedAt: string;
}

export interface InventoryTransaction {
  id: number;
  inventoryId: number;
  type: "stock_in" | "stock_out" | "adjustment";
  quantity: number;
  unitCostEtb: number | null;
  referenceType: string | null;
  referenceId: number | null;
  reason: string | null;
  createdAt: string;
}

export interface AdjustInventoryInput {
  productId: number;
  warehouseId: number;
  quantityDelta: number;
  reason: string;
}