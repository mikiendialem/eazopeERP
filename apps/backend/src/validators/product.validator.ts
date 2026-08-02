import { z } from "zod";

export const createProductSchema = z.object({
  sku: z.string().min(2).max(30),
  name: z.string().min(2),
  categoryId: z.number().int().positive(),
  purchasePriceUsd: z.number().positive(),
  sellingPriceEtb: z.number().positive(),
  reorderLevel: z.number().int().min(0).default(0),
});

export const updateProductSchema = createProductSchema.partial();

export const createCategorySchema = z.object({
  name: z.string().min(2),
});
