import { z } from "zod";

export const createCustomerSchema = z.object({
  name: z.string().min(2),
  companyName: z.string().optional(),
  contactEmail: z.string().email().optional(),
  contactPhone: z.string().optional(),
  creditLimitEtb: z.number().min(0).default(0),
  paymentTerms: z.string().optional(),
});

export const updateCustomerSchema = createCustomerSchema.partial();
