import { z } from "zod";

export const createSupplierSchema = z.object({
  name: z.string().min(2),
  country: z.string().min(2),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().optional(),
  paymentTerms: z.string().optional(),
});

export const updateSupplierSchema = createSupplierSchema.partial();
