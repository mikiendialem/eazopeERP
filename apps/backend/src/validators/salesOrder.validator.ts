import { z } from "zod";

export const createQuotationSchema = z.object({
  customerId: z.number().int().positive(),
  warehouseId: z.number().int().positive(),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().positive(),
        unitPriceEtb: z.number().positive(),
      })
    )
    .min(1),
});

export const generateInvoiceSchema = z.object({
  dueInDays: z.number().int().positive().default(30),
});
