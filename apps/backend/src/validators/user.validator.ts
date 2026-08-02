import { z } from "zod";

export const createUserSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
  roleId: z.number().int().positive(),
});

export const updateUserSchema = z.object({
  fullName: z.string().min(2).optional(),
  roleId: z.number().int().positive().optional(),
  isActive: z.boolean().optional(),
});
