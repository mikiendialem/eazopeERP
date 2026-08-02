import { z } from "zod";

export const createPurchaseOrderSchema = z.object({
  supplierId: z.number().int().positive(),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        quantity: z.number().int().positive(),
        unitPriceUsd: z.number().positive(),
      })
    )
    .min(1),
});

export const rejectPurchaseOrderSchema = z.object({
  reason: z.string().min(3),
});

export const createShipmentSchema = z.object({
  purchaseOrderId: z.number().int().positive(),
  containerNo: z.string().optional(),
  billOfLading: z.string().optional(),
  shippingCompany: z.string().optional(),
  portOfEntry: z.string().optional(),
  eta: z.coerce.date().optional(),
});

export const updateShipmentStatusSchema = z.object({
  status: z.enum(["awaiting_dispatch", "in_transit", "arrived_port", "cleared", "delivered"]),
});

export const recordCustomsSchema = z.object({
  shipmentId: z.number().int().positive(),
  importTaxEtb: z.number().min(0),
  additionalCostsEtb: z.number().min(0),
  documentsRef: z.string().optional(),
});
