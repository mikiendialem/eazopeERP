import { prisma } from "../config/db";

export async function createSupplier(input: any) {
  return prisma.supplier.create({ data: input });
}

export async function listSuppliers(search?: string) {
  return prisma.supplier.findMany({
    where: {
      deletedAt: null,
      ...(search && { name: { contains: search, mode: "insensitive" } }),
    },
    orderBy: { name: "asc" },
  });
}

export async function getSupplier(id: number) {
  const supplier = await prisma.supplier.findFirst({ where: { id, deletedAt: null } });
  if (!supplier) throw new Error("Supplier not found");
  return supplier;
}

export async function updateSupplier(id: number, input: any) {
  return prisma.supplier.update({ where: { id }, data: input });
}

export async function archiveSupplier(id: number) {
  return prisma.supplier.update({ where: { id }, data: { isActive: false, deletedAt: new Date() } });
}
