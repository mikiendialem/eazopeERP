import { PrismaClient } from "@prisma/client";

// Single shared Prisma instance across the app — avoids exhausting DB
// connections by instantiating a new client per request/module.
export const prisma = new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
});
