export interface Category {
  id: number;
  name: string;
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
  category: { name: string };
}

export interface CreateProductInput {
  sku: string;
  name: string;
  categoryId: number;
  purchasePriceUsd: number;
  sellingPriceEtb: number;
  reorderLevel: number;
}

export interface UpdateProductInput {
  sku?: string;
  name?: string;
  categoryId?: number;
  purchasePriceUsd?: number;
  sellingPriceEtb?: number;
  reorderLevel?: number;
}