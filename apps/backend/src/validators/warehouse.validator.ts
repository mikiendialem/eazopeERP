import { z } from "zod";

export const createWarehouseSchema = z.object({
  name: z.string().min(2),
  location: z.string().optional(),
});

export const updateWarehouseSchema = createWarehouseSchema.partial();
