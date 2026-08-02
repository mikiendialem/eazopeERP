import { prisma } from "../config/db";

export async function createWarehouse(input: { name: string; location?: string }) {
  return prisma.warehouse.create({ data: input });
}

export async function listWarehouses() {
  return prisma.warehouse.findMany({ where: { isActive: true }, orderBy: { name: "asc" } });
}

export async function updateWarehouse(id: number, input: { name?: string; location?: string; isActive?: boolean }) {
  return prisma.warehouse.update({ where: { id }, data: input });
}
