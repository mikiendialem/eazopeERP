import { z } from "zod";

export const recordCustomerPaymentSchema = z.object({
  invoiceId: z.number().int().positive(),
  amount: z.number().positive(),
  method: z.string().optional(),
  reference: z.string().optional(),
});

export const recordSupplierPaymentSchema = z.object({
  purchaseOrderId: z.number().int().positive(),
  amount: z.number().positive(),
  method: z.string().optional(),
  reference: z.string().optional(),
});

export const createExpenseSchema = z.object({
  category: z.string().min(2),
  amountEtb: z.number().positive(),
  description: z.string().optional(),
  incurredAt: z.coerce.date(),
});

export const inventoryAdjustSchema = z.object({
  productId: z.number().int().positive(),
  warehouseId: z.number().int().positive(),
  quantityDelta: z.number().int().refine((v) => v !== 0, "quantityDelta cannot be zero"),
  reason: z.string().min(3),
});
